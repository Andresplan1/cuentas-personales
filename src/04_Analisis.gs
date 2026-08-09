/**
 * ============================================================
 *  CUENTAS PERSONALES — Motor de "¿qué puedo eliminar?"
 * ============================================================
 *  Detecta:
 *   1. Suscripciones y cargos recurrentes
 *   2. Gasto marcado como "Prescindible"
 *   3. Gastos hormiga (muchas compras pequeñas)
 *   4. Servicios que se solapan (varios streaming, etc.)
 *   5. Categorías por encima del presupuesto o disparadas
 * ============================================================
 */

function recalcularAnalisis() {
  var sh = hoja_(HOJAS.ELIM);
  var tz = Session.getScriptTimeZone() || 'America/Bogota';
  var datos = leerMovimientos_();
  var detalle = getCategoriasDetalle();

  var ventana = Math.max(2, Number(getAjuste_('Meses a analizar', 6)) || 6);
  var minMeses = Math.max(2, Number(getAjuste_('Meses para considerar recurrente', 3)) || 3);
  var umbralHormiga = Number(getAjuste_('Umbral gasto hormiga', 25000)) || 25000;

  var mesActual = Utilities.formatDate(new Date(), tz, 'yyyy-MM');
  var meses = [];
  for (var i = ventana - 1; i >= 0; i--) meses.push(mesRelativo_(mesActual, -i));
  var mesesSet = {};
  meses.forEach(function (m) { mesesSet[m] = true; });

  // El análisis de recortes es sobre GASTOS; los ingresos entran solo como contexto
  var todoVentana = datos.filter(function (m) { return mesesSet[m.mes]; });
  var enVentana = todoVentana.filter(function (m) { return m.flujo !== 'Ingreso'; });
  var ingresosVentana = todoVentana.filter(function (m) { return m.flujo === 'Ingreso'; });
  var mesesConIngreso = contarMesesConDatos_(ingresosVentana) || 1;
  var ingresoMensual = ingresosVentana.reduce(function (s, m) { return s + m.monto; }, 0) / mesesConIngreso;
  var nMeses = contarMesesConDatos_(enVentana) || 1;

  limpiarHojaEliminar_(sh);

  if (!enVentana.length) {
    sh.getRange(3, 1).setValue('Todavía no hay movimientos registrados. Registra unos cuantos gastos y vuelve a correr el análisis.')
      .setFontColor(C.gris).setFontStyle('italic');
    return { ok: true, hallazgos: 0 };
  }

  // ---------- 1. Recurrentes ----------
  var grupos = agruparPorComercio_(enVentana);
  var recurrentes = [];
  var clavesRecurrentes = {};

  Object.keys(grupos).forEach(function (k) {
    var g = grupos[k];
    var nMesesGrupo = Object.keys(g.meses).length;
    var marcado = g.marcadoRecurrente > 0;
    if (nMesesGrupo < minMeses && !(marcado && nMesesGrupo >= 2)) return;

    var cv = coefVariacion_(g.montos);
    if (cv > 0.45 && !marcado) return;   // muy variable → es consumo, no suscripción

    // Un cargo fijo se cobra ~1 vez al mes. Si compras ahí muchas veces al mes
    // es consumo (ej. domicilios), y lo analizamos como gasto hormiga más abajo.
    if (g.montos.length / nMesesGrupo > 1.6 && !marcado) return;

    var costoMensual = g.total / nMesesGrupo;
    var ultimoMes = meses[meses.length - 1];
    var penultimo = meses[meses.length - 2];
    var activoReciente = !!(g.meses[ultimoMes] || g.meses[penultimo]);

    recurrentes.push({
      clave: k,
      nombre: g.nombre,
      categoria: g.categoria,
      esencialidad: g.esencialidad,
      mesesActivos: nMesesGrupo,
      costoMensual: costoMensual,
      estabilidad: cv,
      activoReciente: activoReciente,
      ultimaFecha: g.ultimaFecha,
      veces: g.montos.length
    });
    clavesRecurrentes[k] = true;
  });

  // ---------- 2..5. Hallazgos ----------
  var hallazgos = [];

  recurrentes.forEach(function (r) {
    var factor = r.esencialidad === 'Prescindible' ? 1 : (r.esencialidad === 'Importante' ? 0.5 : 0);
    if (!r.activoReciente) factor = Math.max(factor, 0.9);   // dejó de usarse pero sigue cobrando
    if (factor <= 0) return;

    var reco;
    if (!r.activoReciente) {
      reco = 'No aparece en los últimos 2 meses pero venía cobrándose. Verifica si sigue activa y cancélala.';
    } else if (r.esencialidad === 'Prescindible') {
      reco = 'Suscripción prescindible. Cancélala o pásate a un plan más barato / compartido.';
    } else {
      reco = 'Cargo fijo. Renegocia el plan, busca competencia o baja de nivel: suele haber 30–50% de margen.';
    }

    hallazgos.push({
      concepto: r.nombre,
      tipo: 'Suscripción / cargo recurrente',
      categoria: r.categoria,
      frecuencia: r.mesesActivos + ' de ' + meses.length + ' meses',
      costoMensual: r.costoMensual,
      recomendacion: reco,
      ahorro: r.costoMensual * factor
    });
  });

  // Nada se cuenta dos veces: lo que ya salió como recurrente u hormiga
  // no vuelve a aparecer en el bloque de "prescindibles".
  var yaContado = {};
  Object.keys(clavesRecurrentes).forEach(function (k) { yaContado[k] = true; });

  // Gastos hormiga (muchas compras pequeñas en el mismo lugar)
  var hormiga = {};
  enVentana.forEach(function (m) {
    if (m.monto >= umbralHormiga) return;
    var k = normalizar_(m.comercio) || normalizar_(m.categoria);
    if (yaContado[k]) return;
    if (!hormiga[k]) hormiga[k] = { nombre: m.comercio || m.categoria, categoria: m.categoria, total: 0, n: 0 };
    hormiga[k].total += m.monto;
    hormiga[k].n++;
  });
  Object.keys(hormiga).forEach(function (k) {
    var g = hormiga[k];
    if (g.n < Math.max(5, nMeses * 2)) return;
    var mensual = g.total / nMeses;
    if (mensual < umbralHormiga) return;
    yaContado[k] = true;
    hallazgos.push({
      concepto: g.nombre,
      tipo: 'Gasto hormiga',
      categoria: g.categoria,
      frecuencia: g.n + ' compras pequeñas en ' + nMeses + ' meses',
      costoMensual: mensual,
      recomendacion: 'Compras chiquitas que suman. Bajarlas a la mitad (o llevar una alternativa desde casa) libera plata sin cambiarte la vida.',
      ahorro: mensual * 0.4
    });
  });

  // Lo que marcaste como prescindible y todavía no salió arriba
  var prescPorCat = {};
  enVentana.forEach(function (m) {
    var k = normalizar_(m.comercio) || normalizar_(m.categoria);
    if (yaContado[k]) return;
    var esen = m.esencialidad || (detalle[m.categoria] && detalle[m.categoria].esencialidad) || '';
    if (esen !== 'Prescindible') return;
    if (!prescPorCat[m.categoria]) prescPorCat[m.categoria] = { total: 0, n: 0 };
    prescPorCat[m.categoria].total += m.monto;
    prescPorCat[m.categoria].n++;
  });
  Object.keys(prescPorCat).forEach(function (cat) {
    var g = prescPorCat[cat];
    var mensual = g.total / nMeses;
    if (mensual < umbralHormiga / 2) return;
    hallazgos.push({
      concepto: cat,
      tipo: 'Gasto marcado como prescindible',
      categoria: cat,
      frecuencia: g.n + ' compras en ' + nMeses + ' meses',
      costoMensual: mensual,
      recomendacion: 'Tú mismo marcaste esta categoría como prescindible. Ponle un tope mensual en la hoja Config y recórtala a la mitad.',
      ahorro: mensual * 0.6
    });
  });

  // Servicios que se solapan
  var porCatRec = {};
  recurrentes.forEach(function (r) {
    if (['Suscripciones', 'Entretenimiento', 'Internet y telefonía'].indexOf(r.categoria) === -1) return;
    (porCatRec[r.categoria] = porCatRec[r.categoria] || []).push(r);
  });
  var solapados = [];
  Object.keys(porCatRec).forEach(function (cat) {
    var lista = porCatRec[cat];
    if (lista.length < 2) return;
    var total = lista.reduce(function (s, r) { return s + r.costoMensual; }, 0);
    var mayor = lista.reduce(function (a, r) { return Math.max(a, r.costoMensual); }, 0);
    solapados.push({
      categoria: cat,
      nombres: lista.map(function (r) { return r.nombre; }).join(', '),
      cuantos: lista.length,
      total: total,
      siDejasUno: total - mayor
    });
  });

  // Alertas de presupuesto / tendencia
  var alertas = [];
  var ultimoMesCompleto = meses[meses.length - 1];
  var totalCatMes = {}, totalCatVentana = {}, mesesCat = {};
  enVentana.forEach(function (m) {
    if (m.mes === ultimoMesCompleto) totalCatMes[m.categoria] = (totalCatMes[m.categoria] || 0) + m.monto;
    totalCatVentana[m.categoria] = (totalCatVentana[m.categoria] || 0) + m.monto;
    (mesesCat[m.categoria] = mesesCat[m.categoria] || {})[m.mes] = true;
  });
  Object.keys(totalCatVentana).forEach(function (cat) {
    var d = detalle[cat] || { presupuesto: 0 };
    var gastoMes = totalCatMes[cat] || 0;
    var promedio = totalCatVentana[cat] / Math.max(1, Object.keys(mesesCat[cat]).length);
    if (d.presupuesto > 0 && gastoMes > d.presupuesto) {
      alertas.push([cat, 'Por encima del presupuesto', d.presupuesto, gastoMes, gastoMes - d.presupuesto,
        'Te pasaste ' + porcentaje_(gastoMes / d.presupuesto - 1) + ' del tope que tú mismo pusiste.']);
    }
    if (promedio > 0 && gastoMes > promedio * 1.4 && gastoMes > umbralHormiga) {
      alertas.push([cat, 'Disparada vs. su promedio', promedio, gastoMes, gastoMes - promedio,
        'Este mes gastaste ' + porcentaje_(gastoMes / promedio - 1) + ' más que tu promedio. Revisa qué pasó.']);
    }
  });

  // ---------- Escribir la hoja ----------
  hallazgos.sort(function (a, b) { return b.ahorro - a.ahorro; });
  var ahorroMensual = hallazgos.reduce(function (s, h) { return s + h.ahorro; }, 0);

  escribirHojaEliminar_(sh, {
    ahorroMensual: ahorroMensual,
    ingresoMensual: ingresoMensual,
    hallazgos: hallazgos,
    recurrentes: recurrentes.sort(function (a, b) { return b.costoMensual - a.costoMensual; }),
    solapados: solapados,
    alertas: alertas,
    meses: meses,
    nMeses: nMeses,
    tz: tz
  });

  return { ok: true, hallazgos: hallazgos.length, ahorroMensual: ahorroMensual };
}

// ------------------------------------------------------------
//  Escritura de la hoja
// ------------------------------------------------------------
function limpiarHojaEliminar_(sh) {
  var filas = sh.getMaxRows() - 1;
  if (filas > 0) {
    var r = sh.getRange(2, 1, filas, sh.getMaxColumns());
    r.breakApart();          // sin esto, las fusiones de la corrida anterior tapan los datos nuevos
    r.clear();
    r.setWrap(false).setVerticalAlignment('bottom');
  }
  sh.setFrozenRows(0);
}

function escribirHojaEliminar_(sh, d) {
  var f = 3;

  // KPIs
  sh.getRange(f, 1, 1, 2).merge().setValue('💵  Ahorro potencial mensual').setBackground(C.grisSuave).setFontColor(C.gris).setHorizontalAlignment('center');
  sh.getRange(f, 3, 1, 2).merge().setValue('📅  Ahorro potencial al año').setBackground(C.grisSuave).setFontColor(C.gris).setHorizontalAlignment('center');
  sh.getRange(f, 5, 1, 2).merge().setValue('🔎  Oportunidades encontradas').setBackground(C.grisSuave).setFontColor(C.gris).setHorizontalAlignment('center');
  sh.getRange(f, 7, 1, 2).merge()
    .setValue(d.ingresoMensual ? '📈  Equivale a este % de tu ingreso' : '🕒  Última actualización')
    .setBackground(C.grisSuave).setFontColor(C.gris).setHorizontalAlignment('center');

  sh.getRange(f + 1, 1, 1, 2).merge().setValue(d.ahorroMensual).setNumberFormat(fmtMoneda_());
  sh.getRange(f + 1, 3, 1, 2).merge().setValue(d.ahorroMensual * 12).setNumberFormat(fmtMoneda_());
  sh.getRange(f + 1, 5, 1, 2).merge().setValue(d.hallazgos.length);
  if (d.ingresoMensual) {
    sh.getRange(f + 1, 7, 1, 2).merge()
      .setValue(d.ahorroMensual / d.ingresoMensual).setNumberFormat('0.0%');
  } else {
    sh.getRange(f + 1, 7, 1, 2).merge().setValue(Utilities.formatDate(new Date(), d.tz, 'yyyy-MM-dd HH:mm'));
  }
  sh.getRange(f + 1, 1, 1, 8).setFontSize(17).setFontWeight('bold').setFontColor(C.verde)
    .setHorizontalAlignment('center')
    .setBorder(null, null, true, null, null, null, C.verde, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  sh.setRowHeight(f + 1, 40);

  f += 3;
  sh.getRange(f, 1, 1, 8).merge()
    .setValue('Análisis de los últimos ' + d.meses.length + ' meses (' + d.meses[0] + ' a ' + d.meses[d.meses.length - 1] + ').' +
      (d.ingresoMensual ? '  Tu ingreso promedio en ese periodo fue de $' + Math.round(d.ingresoMensual).toLocaleString('es-CO') + ' al mes.' : '') +
      '  Los porcentajes de ahorro son estimados prudentes, no recortes totales.')
    .setFontColor(C.gris).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(f, 32);

  // --- Sección 1: oportunidades ---
  f += 2;
  subtitulo_(sh, f, 1, '1️⃣  Oportunidades de ahorro, de mayor a menor', 8);
  f++;
  encabezadoTabla_(sh, f, 1, ['Concepto', 'Tipo de hallazgo', 'Categoría', 'Frecuencia', 'Costo mensual', 'Costo anual', 'Qué hacer', 'Ahorro/mes estimado']);
  f++;
  if (d.hallazgos.length) {
    var filas = d.hallazgos.map(function (h) {
      return [h.concepto, h.tipo, h.categoria, h.frecuencia, h.costoMensual, h.costoMensual * 12, h.recomendacion, h.ahorro];
    });
    sh.getRange(f, 1, filas.length, 8).setValues(filas).setVerticalAlignment('top').setWrap(false);
    sh.getRange(f, 7, filas.length, 1).setWrap(true);
    sh.getRange(f, 5, filas.length, 2).setNumberFormat(fmtMoneda_());
    sh.getRange(f, 8, filas.length, 1).setNumberFormat(fmtMoneda_()).setFontWeight('bold').setFontColor(C.verde);
    f += filas.length;
  } else {
    sh.getRange(f, 1, 1, 8).merge().setValue('Sin hallazgos claros todavía. Con 2–3 meses de datos el análisis se vuelve mucho más útil.')
      .setFontColor(C.gris).setFontStyle('italic');
    f++;
  }

  // --- Sección 2: inventario de recurrentes ---
  f += 2;
  subtitulo_(sh, f, 1, '2️⃣  Todo lo que se repite mes a mes (revísalo uno por uno)', 8);
  f++;
  encabezadoTabla_(sh, f, 1, ['Comercio', 'Categoría', 'Esencialidad', 'Meses activos', 'Costo mensual', 'Costo anual', '¿Sigue activo?', 'Última vez']);
  f++;
  if (d.recurrentes.length) {
    var fr = d.recurrentes.map(function (r) {
      return [r.nombre, r.categoria, r.esencialidad, r.mesesActivos, r.costoMensual, r.costoMensual * 12,
      r.activoReciente ? 'Sí' : '⚠️ No aparece hace 2+ meses',
      r.ultimaFecha ? Utilities.formatDate(r.ultimaFecha, d.tz, 'yyyy-MM-dd') : ''];
    });
    sh.getRange(f, 1, fr.length, 8).setValues(fr);
    sh.getRange(f, 5, fr.length, 2).setNumberFormat(fmtMoneda_());
    sh.getRange(f, 4, fr.length, 1).setHorizontalAlignment('center');
    var totalRec = d.recurrentes.reduce(function (s, r) { return s + r.costoMensual; }, 0);
    f += fr.length;
    sh.getRange(f, 1).setValue('TOTAL QUE SE REPITE CADA MES');
    sh.getRange(f, 5).setValue(totalRec).setNumberFormat(fmtMoneda_());
    sh.getRange(f, 6).setValue(totalRec * 12).setNumberFormat(fmtMoneda_());
    sh.getRange(f, 1, 1, 8).setFontWeight('bold').setBackground(C.azulSuave);
    f++;
  } else {
    sh.getRange(f, 1, 1, 8).merge().setValue('Todavía no detecto cargos que se repitan mes a mes.')
      .setFontColor(C.gris).setFontStyle('italic');
    f++;
  }

  // --- Sección 3: servicios que se solapan ---
  if (d.solapados.length) {
    f += 2;
    subtitulo_(sh, f, 1, '3️⃣  Servicios que se solapan (podrías quedarte con uno)', 8);
    f++;
    encabezadoTabla_(sh, f, 1, ['Categoría', 'Servicios', 'Cuántos', 'Costo mensual junto', 'Si dejas solo uno ahorras', '', '', '']);
    f++;
    var fs = d.solapados.map(function (s) {
      return [s.categoria, s.nombres, s.cuantos, s.total, s.siDejasUno, '', '', ''];
    });
    sh.getRange(f, 1, fs.length, 8).setValues(fs);
    sh.getRange(f, 4, fs.length, 2).setNumberFormat(fmtMoneda_());
    sh.getRange(f, 2, fs.length, 1).setWrap(true);
    f += fs.length;
    sh.getRange(f, 1, 1, 8).merge().setValue('Nota: este ahorro ya está contemplado dentro de la sección 1, no lo sumes dos veces.')
      .setFontColor(C.gris).setFontStyle('italic').setFontSize(9);
    f++;
  }

  // --- Sección 4: alertas ---
  if (d.alertas.length) {
    f += 2;
    subtitulo_(sh, f, 1, '4️⃣  Alertas del mes (presupuesto y tendencia)', 8);
    f++;
    encabezadoTabla_(sh, f, 1, ['Categoría', 'Alerta', 'Referencia', 'Este mes', 'Diferencia', 'Comentario', '', '']);
    f++;
    var fa = d.alertas.map(function (a) { return [a[0], a[1], a[2], a[3], a[4], a[5], '', '']; });
    sh.getRange(f, 1, fa.length, 8).setValues(fa);
    sh.getRange(f, 3, fa.length, 3).setNumberFormat(fmtMoneda_());
    sh.getRange(f, 6, fa.length, 1).setWrap(true);
    sh.getRange(f, 5, fa.length, 1).setFontColor(C.rojo).setFontWeight('bold');
    f += fa.length;
  }

  f += 2;
  sh.getRange(f, 1, 1, 8).merge()
    .setValue('Cómo mejorar este análisis: marca la "Esencialidad" de cada gasto en la hoja Movimientos y ponle presupuesto a tus categorías en la hoja Config. Entre más completes eso, más certeras son las recomendaciones.')
    .setFontColor(C.gris).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(f, 32);
}

// ------------------------------------------------------------
//  Helpers de análisis
// ------------------------------------------------------------
function agruparPorComercio_(movs) {
  var g = {};
  movs.forEach(function (m) {
    var k = normalizar_(m.comercio);
    if (!k) return;
    if (!g[k]) {
      g[k] = {
        nombre: m.comercio, total: 0, montos: [], meses: {},
        cats: {}, esens: {}, marcadoRecurrente: 0, ultimaFecha: null
      };
    }
    var o = g[k];
    o.total += m.monto;
    o.montos.push(m.monto);
    o.meses[m.mes] = true;
    o.cats[m.categoria] = (o.cats[m.categoria] || 0) + 1;
    if (m.esencialidad) o.esens[m.esencialidad] = (o.esens[m.esencialidad] || 0) + 1;
    if (m.recurrente === 'Sí') o.marcadoRecurrente++;
    if (m.fecha instanceof Date && (!o.ultimaFecha || m.fecha > o.ultimaFecha)) o.ultimaFecha = m.fecha;
  });
  Object.keys(g).forEach(function (k) {
    g[k].categoria = masFrecuente_(g[k].cats) || 'Otros';
    g[k].esencialidad = masFrecuente_(g[k].esens) || 'Importante';
  });
  return g;
}

function masFrecuente_(obj) {
  var mejor = null, max = -1;
  Object.keys(obj).forEach(function (k) { if (obj[k] > max) { max = obj[k]; mejor = k; } });
  return mejor;
}

function contarMesesConDatos_(movs) {
  var s = {};
  movs.forEach(function (m) { if (m.mes) s[m.mes] = true; });
  return Object.keys(s).length;
}

function coefVariacion_(arr) {
  if (!arr.length) return 1;
  var media = arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
  if (!media) return 1;
  var varianza = arr.reduce(function (a, b) { return a + Math.pow(b - media, 2); }, 0) / arr.length;
  return Math.sqrt(varianza) / media;
}

function porcentaje_(x) {
  return Math.round(x * 100) + '%';
}
