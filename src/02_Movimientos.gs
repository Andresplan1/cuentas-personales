/**
 * ============================================================
 *  CUENTAS PERSONALES — Registro y consulta de movimientos
 * ============================================================
 */

/**
 * Guarda uno o varios movimientos.
 * @param {Array<Object>} movs  [{fecha, monto, categoria, tipo, comercio, metodo,
 *                                descripcion, recurrente, esencialidad, origen}]
 * @param {Object=} imagen      {base64, mimeType, nombre} opcional (comprobante)
 * @return {Object} {ok, guardados, mes, totalMes, comprobanteUrl}
 */
function guardarMovimientos(movs, imagen) {
  if (!movs || !movs.length) throw new Error('No hay nada que guardar.');

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = hoja_(HOJAS.MOV);
    var tz = Session.getScriptTimeZone() || 'America/Bogota';
    var moneda = getMoneda_();
    var detalle = getCategoriasDetalle();
    var detalleIng = getCategoriasIngresoDetalle();
    var catsIng = Object.keys(detalleIng);
    var reglas = getReglas();

    var urlComprobante = '';
    if (imagen && imagen.base64 && String(getAjuste_('Guardar comprobantes en Drive', 'Sí')).toLowerCase().indexOf('s') === 0) {
      urlComprobante = guardarComprobante_(imagen);
    }

    var ahora = new Date();
    var filas = [];
    var formulasMes = [];
    var primeraFila = sh.getLastRow() + 1;

    movs.forEach(function (m, idx) {
      var fecha = parseFecha_(m.fecha) || ahora;
      var monto = parseMonto_(m.monto);
      if (!monto) return;

      var flujo = normalizarFlujo_(m.flujo);
      var categoria = String(m.categoria || '').trim();
      var esen = '';

      if (flujo === 'Ingreso') {
        // Los ingresos tienen su propia lista de categorías y no llevan esencialidad
        if (!categoria || !detalleIng[categoria]) categoria = catsIng[0] || 'Otros ingresos';
      } else {
        if (!categoria || !detalle[categoria]) {
          categoria = autoCategorizar_(reglas, [m.comercio, m.descripcion, m.tipo].join(' '), detalle) || categoria || 'Otros';
        }
        esen = String(m.esencialidad || '').trim();
        if (ESENCIALIDADES.indexOf(esen) === -1) {
          esen = (detalle[categoria] && detalle[categoria].esencialidad) || 'Importante';
        }
      }

      var fila = new Array(N_COLS).fill('');
      fila[COL.ID - 1] = nuevoId_(ahora, idx);
      fila[COL.FECHA - 1] = fecha;
      fila[COL.MES - 1] = '';               // se llena con fórmula
      fila[COL.MONTO - 1] = monto;
      fila[COL.MONEDA - 1] = m.moneda || moneda;
      fila[COL.CATEGORIA - 1] = categoria;
      fila[COL.TIPO - 1] = String(m.tipo || '').trim();
      fila[COL.COMERCIO - 1] = limpiarComercio_(m.comercio);
      fila[COL.METODO - 1] = String(m.metodo || '').trim();
      fila[COL.DESCRIPCION - 1] = String(m.descripcion || '').trim();
      fila[COL.RECURRENTE - 1] = (m.recurrente === true || m.recurrente === 'Sí') ? 'Sí' : 'No';
      fila[COL.ESENCIALIDAD - 1] = esen;
      fila[COL.ORIGEN - 1] = String(m.origen || 'Manual');
      fila[COL.COMPROBANTE - 1] = urlComprobante;
      fila[COL.REGISTRADO - 1] = ahora;
      fila[COL.FLUJO - 1] = flujo;
      filas.push(fila);
    });

    if (!filas.length) throw new Error('Ningún movimiento tenía un monto válido.');

    sh.getRange(primeraFila, 1, filas.length, N_COLS).setValues(filas);

    // Fórmula de Mes (se mantiene correcta aunque edites la fecha a mano)
    for (var i = 0; i < filas.length; i++) {
      var f = primeraFila + i;
      formulasMes.push(['=IF($B' + f + '="","",TEXT($B' + f + ',"yyyy-mm"))']);
    }
    sh.getRange(primeraFila, COL.MES, filas.length, 1).setFormulas(formulasMes);
    sh.getRange(primeraFila, COL.FECHA, filas.length, 1).setNumberFormat('yyyy-mm-dd');
    sh.getRange(primeraFila, COL.MONTO, filas.length, 1).setNumberFormat(fmtMoneda_());
    sh.getRange(primeraFila, COL.REGISTRADO, filas.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');

    SpreadsheetApp.flush();

    var mes = Utilities.formatDate(parseFecha_(movs[0].fecha) || ahora, tz, 'yyyy-MM');
    return {
      ok: true,
      guardados: filas.length,
      mes: mes,
      totalMes: totalDelMes_(mes),
      comprobanteUrl: urlComprobante
    };
  } finally {
    lock.releaseLock();
  }
}

/** Borra un movimiento por ID */
function borrarMovimiento(id) {
  var sh = hoja_(HOJAS.MOV);
  var ult = sh.getLastRow();
  if (ult < 2) return { ok: false };
  var ids = sh.getRange(2, COL.ID, ult - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(id)) {
      sh.deleteRow(i + 2);
      return { ok: true };
    }
  }
  return { ok: false };
}

/** Últimos N movimientos, más recientes primero */
function ultimosMovimientos(n) {
  n = n || 25;
  var sh = hoja_(HOJAS.MOV);
  var ult = sh.getLastRow();
  if (ult < 2) return [];
  var desde = Math.max(2, ult - 400);
  var vals = sh.getRange(desde, 1, ult - desde + 1, N_COLS).getValues();
  var tz = Session.getScriptTimeZone() || 'America/Bogota';
  var out = vals.map(function (r) {
    return {
      id: r[COL.ID - 1],
      fecha: r[COL.FECHA - 1] instanceof Date ? Utilities.formatDate(r[COL.FECHA - 1], tz, 'yyyy-MM-dd') : String(r[COL.FECHA - 1]),
      monto: Number(r[COL.MONTO - 1]) || 0,
      categoria: r[COL.CATEGORIA - 1],
      comercio: r[COL.COMERCIO - 1],
      metodo: r[COL.METODO - 1],
      descripcion: r[COL.DESCRIPCION - 1],
      esencialidad: r[COL.ESENCIALIDAD - 1],
      flujo: normalizarFlujo_(r[COL.FLUJO - 1]),
      registrado: r[COL.REGISTRADO - 1] instanceof Date ? r[COL.REGISTRADO - 1].getTime() : 0
    };
  });
  out.sort(function (a, b) { return b.registrado - a.registrado; });
  return out.slice(0, n);
}

/** Resumen del mes para la app: total, por categoría, comparación */
function resumenMes(mes) {
  var tz = Session.getScriptTimeZone() || 'America/Bogota';
  mes = mes || Utilities.formatDate(new Date(), tz, 'yyyy-MM');

  var datos = leerMovimientos_();
  var detalle = getCategoriasDetalle();
  var detalleIng = getCategoriasIngresoDetalle();

  var porCat = {}, porCatIng = {};
  var gastos = 0, ingresos = 0, conteo = 0;

  datos.forEach(function (m) {
    if (m.mes !== mes) return;
    conteo++;
    if (m.flujo === 'Ingreso') {
      ingresos += m.monto;
      porCatIng[m.categoria] = (porCatIng[m.categoria] || 0) + m.monto;
    } else {
      gastos += m.monto;
      porCat[m.categoria] = (porCat[m.categoria] || 0) + m.monto;
    }
  });

  var mesAnt = mesRelativo_(mes, -1);
  var gastosAnt = 0, ingresosAnt = 0;
  datos.forEach(function (m) {
    if (m.mes !== mesAnt) return;
    if (m.flujo === 'Ingreso') ingresosAnt += m.monto; else gastosAnt += m.monto;
  });

  // Una categoría Esencial con presupuesto es una OBLIGACIÓN: arriendo, servicios,
  // cuota de manutención. Ahí "disponible" no significa "puedo gastar más",
  // significa "todavía me falta pagar". Se trata distinto en toda la app.
  var fijosComprometidos = 0, fijosPagados = 0;
  Object.keys(detalle).forEach(function (k) {
    var d = detalle[k];
    if (d.esencialidad !== 'Esencial' || !d.presupuesto) return;
    fijosComprometidos += d.presupuesto;
    fijosPagados += Math.min(porCat[k] || 0, d.presupuesto);
  });

  var lista = Object.keys(porCat).map(function (k) {
    var d = detalle[k] || {};
    var pres = d.presupuesto || 0;
    var esen = d.esencialidad || '';
    return {
      categoria: k,
      total: porCat[k],
      presupuesto: pres,
      esencialidad: esen,
      esFijo: esen === 'Esencial' && pres > 0,
      pendiente: (esen === 'Esencial' && pres > 0) ? Math.max(0, pres - porCat[k]) : null,
      pctIngreso: ingresos ? porCat[k] / ingresos : null
    };
  }).sort(function (a, b) { return b.total - a.total; });

  // Las obligaciones que aún no tienen ningún movimiento este mes también cuentan
  Object.keys(detalle).forEach(function (k) {
    var d = detalle[k];
    if (d.esencialidad !== 'Esencial' || !d.presupuesto || porCat[k]) return;
    lista.push({
      categoria: k, total: 0, presupuesto: d.presupuesto, esencialidad: 'Esencial',
      esFijo: true, pendiente: d.presupuesto, pctIngreso: ingresos ? 0 : null
    });
  });

  var listaIng = Object.keys(porCatIng).map(function (k) {
    return {
      categoria: k,
      total: porCatIng[k],
      meta: (detalleIng[k] && detalleIng[k].meta) || 0,
      pct: ingresos ? porCatIng[k] / ingresos : null
    };
  }).sort(function (a, b) { return b.total - a.total; });

  return {
    mes: mes,
    total: gastos,              // se mantiene por compatibilidad
    gastos: gastos,
    ingresos: ingresos,
    balance: ingresos - gastos,
    tasaAhorro: ingresos ? (ingresos - gastos) / ingresos : null,
    conteo: conteo,
    totalAnterior: gastosAnt,
    ingresosAnterior: ingresosAnt,
    variacion: gastosAnt ? (gastos / gastosAnt - 1) : null,
    presupuestoTotal: Object.keys(detalle).reduce(function (s, k) { return s + detalle[k].presupuesto; }, 0),
    fijosComprometidos: fijosComprometidos,
    fijosPagados: fijosPagados,
    fijosPendientes: Math.max(0, fijosComprometidos - fijosPagados),
    categorias: lista,
    categoriasIngreso: listaIng,
    moneda: getMoneda_()
  };
}

/** Datos que la app necesita al abrir */
function datosIniciales() {
  var tz = Session.getScriptTimeZone() || 'America/Bogota';
  return {
    categorias: getCategorias(),
    categoriasIngreso: getCategoriasIngreso(),
    flujos: FLUJOS,
    metodos: getMetodos(),
    esencialidades: ESENCIALIDADES,
    moneda: getMoneda_(),
    hoy: Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'),
    mesActual: Utilities.formatDate(new Date(), tz, 'yyyy-MM'),
    tieneApiKey: !!getApiKey_(),
    urlHoja: SpreadsheetApp.getActive().getUrl()
  };
}

// ------------------------------------------------------------
//  Helpers
// ------------------------------------------------------------

/** Lee Movimientos como objetos {mes, monto, categoria, comercio, ...} */
function leerMovimientos_() {
  var sh = hoja_(HOJAS.MOV);
  var ult = sh.getLastRow();
  if (ult < 2) return [];
  var vals = sh.getRange(2, 1, ult - 1, N_COLS).getValues();
  var tz = Session.getScriptTimeZone() || 'America/Bogota';
  var out = [];
  vals.forEach(function (r) {
    var monto = Number(r[COL.MONTO - 1]);
    if (!monto) return;
    var fecha = r[COL.FECHA - 1];
    // La columna Mes es una fórmula. Si por lo que sea no trae un yyyy-mm
    // legible (fórmula sin recalcular, celda editada a mano, texto raro),
    // la derivamos de la fecha en vez de tragarnos un mes inválido.
    var mes = String(r[COL.MES - 1] || '').trim();
    if (!/^\d{4}-\d{2}$/.test(mes) && fecha instanceof Date) {
      mes = Utilities.formatDate(fecha, tz, 'yyyy-MM');
    }
    out.push({
      id: r[COL.ID - 1],
      fecha: fecha,
      mes: mes,
      monto: monto,
      categoria: String(r[COL.CATEGORIA - 1] || 'Otros').trim(),
      tipo: String(r[COL.TIPO - 1] || '').trim(),
      comercio: String(r[COL.COMERCIO - 1] || '').trim(),
      metodo: String(r[COL.METODO - 1] || '').trim(),
      descripcion: String(r[COL.DESCRIPCION - 1] || '').trim(),
      recurrente: String(r[COL.RECURRENTE - 1] || '').trim(),
      esencialidad: String(r[COL.ESENCIALIDAD - 1] || '').trim(),
      flujo: normalizarFlujo_(r[COL.FLUJO - 1])
    });
  });
  return out;
}

function totalDelMes_(mes) {
  var t = 0;
  leerMovimientos_().forEach(function (m) { if (m.mes === mes) t += m.monto; });
  return t;
}

function mesRelativo_(mes, delta) {
  var p = String(mes).split('-');
  var d = new Date(Number(p[0]), Number(p[1]) - 1 + delta, 1);
  return Utilities.formatString('%04d-%02d', d.getFullYear(), d.getMonth() + 1);
}

function nuevoId_(fecha, idx) {
  return 'M' + Utilities.formatDate(fecha, Session.getScriptTimeZone() || 'America/Bogota', 'yyyyMMddHHmmss')
    + '-' + (idx + 1) + '-' + Math.floor(Math.random() * 900 + 100);
}

function parseMonto_(v) {
  if (typeof v === 'number') return Math.abs(Math.round(v * 100) / 100);
  var s = String(v || '').trim();
  if (!s) return 0;
  s = s.replace(/[^\d.,\-]/g, '');
  if (!s) return 0;
  var tienePunto = s.indexOf('.') > -1, tieneComa = s.indexOf(',') > -1;
  if (tienePunto && tieneComa) {
    // el separador decimal es el último que aparece
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (tieneComa) {
    var partes = s.split(',');
    // "45,900" en Colombia suele ser miles; "45,9" es decimal
    if (partes[partes.length - 1].length === 3 && partes.length >= 2) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
  } else if (tienePunto) {
    var pp = s.split('.');
    if (pp[pp.length - 1].length === 3 && pp.length >= 2) s = s.replace(/\./g, '');
  }
  var n = parseFloat(s);
  return isNaN(n) ? 0 : Math.abs(Math.round(n * 100) / 100);
}

function parseFecha_(v) {
  if (v instanceof Date && !isNaN(v.getTime())) return v;
  var s = String(v || '').trim();
  if (!s) return null;
  var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (m) {
    var y = Number(m[3]); if (y < 100) y += 2000;
    return new Date(y, Number(m[2]) - 1, Number(m[1]));   // dd/mm/yyyy (Colombia)
  }
  var d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function limpiarComercio_(s) {
  s = String(s || '').trim().replace(/\s+/g, ' ');
  if (!s) return '';
  return s.length > 60 ? s.slice(0, 60) : s;
}

/** Normaliza para agrupar: minúsculas, sin tildes, sin números sueltos */
function normalizar_(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\b\d{2,}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function autoCategorizar_(reglas, texto, detalle) {
  var t = normalizar_(texto);
  if (!t) return '';
  for (var i = 0; i < reglas.length; i++) {
    if (t.indexOf(normalizar_(reglas[i].patron)) > -1) {
      if (!detalle || detalle[reglas[i].categoria]) return reglas[i].categoria;
    }
  }
  return '';
}

function guardarComprobante_(imagen) {
  try {
    var props = PropertiesService.getScriptProperties();
    var id = props.getProperty(PROP_CARPETA);
    var carpeta;
    if (id) {
      try { carpeta = DriveApp.getFolderById(id); } catch (e) { carpeta = null; }
    }
    if (!carpeta) {
      carpeta = DriveApp.createFolder(CARPETA_COMPROBANTES);
      props.setProperty(PROP_CARPETA, carpeta.getId());
    }
    var nombre = imagen.nombre ||
      ('comprobante-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/Bogota', 'yyyyMMdd-HHmmss') + '.jpg');
    var blob = Utilities.newBlob(Utilities.base64Decode(imagen.base64), imagen.mimeType || 'image/jpeg', nombre);
    var archivo = carpeta.createFile(blob);
    return archivo.getUrl();
  } catch (e) {
    console.warn('No se pudo guardar el comprobante: ' + e);
    return '';
  }
}
