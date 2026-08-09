/**
 * ============================================================
 *  CUENTAS PERSONALES — Instalación de la estructura
 * ============================================================
 *  instalarEstructura() crea/actualiza las 5 hojas.
 *  Es idempotente: puedes correrlo las veces que quieras,
 *  NUNCA borra los datos de la hoja "Movimientos".
 * ============================================================
 */

function instalarEstructura() {
  var ss = SpreadsheetApp.getActive();

  // Config va antes que los tableros porque ellos la referencian.
  // Cada paso va aislado: si uno falla, los demás igual se construyen y al
  // final se reporta qué pasó, en vez de dejar la hoja a medio armar.
  var pasos = [
    ['renombrar hoja del mes', function () { migrarNombreHojaMes_(ss); }],
    ['Movimientos', function () { crearHojaMovimientos_(ss); }],
    ['Config', function () { crearHojaConfig_(ss); }],
    ['Histórico por Tipo', function () { crearHojaHistorico_(ss); }],
    ['Gastos Mensuales', function () { crearHojaMes_(ss); }],
    ['Qué Eliminar', function () { crearHojaEliminar_(ss); }],
    ['validaciones', function () { aplicarValidacionesMovimientos_(); }],
    ['ajustes', function () { migrarModeloObsoleto_(); }],
    ['orden de hojas', function () { ordenarHojas_(ss); }]
  ];
  var fallos = [];
  pasos.forEach(function (p) {
    try { p[1](); } catch (e) { fallos.push(p[0] + ': ' + e.message); }
  });

  try { recalcularAnalisis(); } catch (e) { /* aún sin datos */ }

  SpreadsheetApp.flush();
  if (fallos.length) throw new Error('Se armó casi todo, pero falló:\n• ' + fallos.join('\n• '));
  return 'Estructura lista ✅';
}

/** "Gastos Mensuales" pasó a llamarse "Resumen Mensual" al agregar ingresos */
function migrarNombreHojaMes_(ss) {
  var vieja = ss.getSheetByName(HOJAS.MES_VIEJO);
  if (vieja && !ss.getSheetByName(HOJAS.MES)) vieja.setName(HOJAS.MES);
}

function ordenarHojas_(ss) {
  var orden = [HOJAS.MES, HOJAS.HIST, HOJAS.ELIM, HOJAS.MOV, HOJAS.CONFIG];
  orden.forEach(function (nombre, i) {
    var sh = ss.getSheetByName(nombre);
    if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); }
  });
  ss.setActiveSheet(ss.getSheetByName(HOJAS.MES));
}

function fmtMoneda_() { return '"$"#,##0'; }

/**
 * Barra de título.
 *
 * OJO: NO se combinan las celdas. Una celda combinada a lo ancho de toda la
 * hoja hace que setFrozenColumns() reviente con "No puedes inmovilizar columnas
 * que solo contengan parte de una celda combinada". Como las celdas vecinas
 * quedan vacías, el texto desborda igual y se ve idéntico.
 */
function tituloHoja_(sh, texto, ultimaCol) {
  var r = sh.getRange(1, 1, 1, ultimaCol);
  r.breakApart();                    // deshace combinaciones de versiones viejas
  r.setBackground(C.azul).setFontColor(C.blanco)
    .setFontSize(15).setFontWeight('bold')
    .setVerticalAlignment('middle').setHorizontalAlignment('left');
  sh.getRange(1, 1).setValue(texto);
  sh.setRowHeight(1, 42);
}

/** Inmoviliza sin tumbar todo si la hoja tiene alguna combinación rara */
function inmovilizar_(sh, filas, columnas) {
  try { if (filas) sh.setFrozenRows(filas); } catch (e) { console.warn(sh.getName() + ': filas → ' + e); }
  try { if (columnas) sh.setFrozenColumns(columnas); } catch (e) { console.warn(sh.getName() + ': columnas → ' + e); }
}

function encabezadoTabla_(sh, fila, col, valores) {
  var r = sh.getRange(fila, col, 1, valores.length);
  r.setValues([valores])
    .setFontWeight('bold').setFontColor(C.texto)
    .setBackground(C.grisSuave)
    .setBorder(null, null, true, null, null, null, C.borde, SpreadsheetApp.BorderStyle.SOLID);
  return r;
}

/** Franja de subtítulo. Sin combinar: el texto desborda sobre las celdas vacías. */
function subtitulo_(sh, fila, col, texto, ancho) {
  var r = sh.getRange(fila, col, 1, ancho || 1);
  r.breakApart();
  r.setBackground(C.azulSuave).setFontColor(C.azul).setFontWeight('bold').setFontSize(11);
  sh.getRange(fila, col).setValue(texto);
}

// ------------------------------------------------------------
//  1) MOVIMIENTOS — la base de datos
// ------------------------------------------------------------
function crearHojaMovimientos_(ss) {
  var sh = ss.getSheetByName(HOJAS.MOV);
  if (!sh) sh = ss.insertSheet(HOJAS.MOV);

  sh.getRange(1, 1, 1, N_COLS).setValues([ENCABEZADOS_MOV])
    .setFontWeight('bold').setFontColor(C.blanco).setBackground(C.azul)
    .setVerticalAlignment('middle');
  sh.setRowHeight(1, 34);
  inmovilizar_(sh, 1, 0);

  var anchos = [110, 90, 70, 100, 65, 165, 130, 165, 130, 240, 95, 110, 85, 110, 140, 85];
  anchos.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  sh.getRange(2, COL.FECHA, sh.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd');
  sh.getRange(2, COL.MONTO, sh.getMaxRows() - 1, 1).setNumberFormat(fmtMoneda_());
  sh.getRange(2, COL.REGISTRADO, sh.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(2, COL.MES, sh.getMaxRows() - 1, 1).setHorizontalAlignment('center');

  // Movimientos de antes de que existieran los ingresos: todos eran gastos
  var ult = sh.getLastRow();
  if (ult > 1) {
    var flujos = sh.getRange(2, COL.FLUJO, ult - 1, 1).getValues();
    var faltan = false;
    for (var i = 0; i < flujos.length; i++) {
      if (String(flujos[i][0]).trim() === '') { flujos[i][0] = 'Gasto'; faltan = true; }
    }
    if (faltan) sh.getRange(2, COL.FLUJO, ult - 1, 1).setValues(flujos);
  }

  // Banda de color suave (una sola vez)
  try {
    if (sh.getBandings().length === 0) {
      sh.getRange(1, 1, Math.max(sh.getMaxRows(), 200), N_COLS)
        .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
    }
  } catch (e) { }

  return sh;
}

function aplicarValidacionesMovimientos_() {
  var sh = hoja_(HOJAS.MOV);
  var cfg = getConfigSheet_();
  var filas = Math.max(sh.getMaxRows() - 1, 1);

  // Lista fija (gastos + ingresos): una validación de rango no puede abarcar
  // dos rangos separados, y si solo mira los gastos marca error en los ingresos.
  var todas = getTodasLasCategorias();
  if (todas.length) {
    var vCat = SpreadsheetApp.newDataValidation()
      .requireValueInList(todas, true).setAllowInvalid(true).build();
    sh.getRange(2, COL.CATEGORIA, filas, 1).setDataValidation(vCat);
  }

  var vFlujo = SpreadsheetApp.newDataValidation()
    .requireValueInList(FLUJOS, true).setAllowInvalid(false).build();
  sh.getRange(2, COL.FLUJO, filas, 1).setDataValidation(vFlujo);

  var vMet = SpreadsheetApp.newDataValidation()
    .requireValueInRange(cfg.getRange('E3:E32'), true)
    .setAllowInvalid(true).build();
  sh.getRange(2, COL.METODO, filas, 1).setDataValidation(vMet);

  var vRec = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Sí', 'No'], true).setAllowInvalid(true).build();
  sh.getRange(2, COL.RECURRENTE, filas, 1).setDataValidation(vRec);

  var vEse = SpreadsheetApp.newDataValidation()
    .requireValueInList(ESENCIALIDADES, true).setAllowInvalid(true).build();
  sh.getRange(2, COL.ESENCIALIDAD, filas, 1).setDataValidation(vEse);

  // Color por esencialidad y por flujo
  var rango = sh.getRange(2, COL.ESENCIALIDAD, filas, 1);
  var rFlujo = sh.getRange(2, COL.FLUJO, filas, 1);
  var reglas = sh.getConditionalFormatRules().filter(function (r) {
    var rs = r.getRanges();
    var c = rs.length === 1 ? rs[0].getColumn() : 0;
    return c !== COL.ESENCIALIDAD && c !== COL.FLUJO;
  });
  reglas.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Ingreso').setBackground(C.verdeSuave).setFontColor(C.verde).setBold(true).setRanges([rFlujo]).build());
  reglas.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Gasto').setFontColor(C.gris).setRanges([rFlujo]).build());
  reglas.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Prescindible').setBackground(C.rojoSuave).setFontColor(C.rojo).setRanges([rango]).build());
  reglas.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Esencial').setBackground(C.verdeSuave).setFontColor(C.verde).setRanges([rango]).build());
  reglas.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Importante').setBackground(C.ambarSuave).setFontColor(C.ambar).setRanges([rango]).build());
  sh.setConditionalFormatRules(reglas);
}

// ------------------------------------------------------------
//  2) CONFIG
// ------------------------------------------------------------
function crearHojaConfig_(ss) {
  var sh = ss.getSheetByName(HOJAS.CONFIG);
  var nueva = false;
  if (!sh) { sh = ss.insertSheet(HOJAS.CONFIG); nueva = true; }

  tituloHoja_(sh, '⚙️  Configuración — edita libremente estas listas', 11);

  encabezadoTabla_(sh, 2, 1, ['Categoría', 'Presupuesto mensual', 'Esencialidad por defecto']);
  encabezadoTabla_(sh, 2, 5, ['Métodos de pago']);
  encabezadoTabla_(sh, 2, 7, ['Si el texto contiene…', 'Asignar categoría']);
  encabezadoTabla_(sh, 2, 10, ['Ajuste', 'Valor']);
  encabezadoTabla_(sh, 2, 14, ['Categoría de ingreso', 'Meta mensual']);

  if (nueva || sh.getRange('A3').getValue() === '') {
    sh.getRange(3, 1, CATEGORIAS_DEFECTO.length, 3).setValues(CATEGORIAS_DEFECTO);
  }
  if (nueva || sh.getRange('E3').getValue() === '') {
    sh.getRange(3, 5, METODOS_DEFECTO.length, 1)
      .setValues(METODOS_DEFECTO.map(function (m) { return [m]; }));
  }
  if (nueva || sh.getRange('G3').getValue() === '') {
    sh.getRange(3, 7, REGLAS_DEFECTO.length, 2).setValues(REGLAS_DEFECTO);
  }
  if (nueva || sh.getRange('J3').getValue() === '') {
    sh.getRange(3, 10, AJUSTES_DEFECTO.length, 2)
      .setValues(AJUSTES_DEFECTO.map(function (a) { return [a[0], a[1]]; }));
    sh.getRange(3, 12, AJUSTES_DEFECTO.length, 1)
      .setValues(AJUSTES_DEFECTO.map(function (a) { return [a[2]]; }))
      .setFontColor(C.gris).setFontSize(9).setFontStyle('italic');
  }

  if (nueva || sh.getRange('N3').getValue() === '') {
    sh.getRange(3, 14, CATEGORIAS_INGRESO_DEFECTO.length, 2).setValues(CATEGORIAS_INGRESO_DEFECTO);
  }

  sh.getRange(3, 2, MAX_CATEGORIAS, 1).setNumberFormat(fmtMoneda_());
  sh.getRange(3, 15, MAX_CAT_INGRESO, 1).setNumberFormat(fmtMoneda_());
  var vEse = SpreadsheetApp.newDataValidation()
    .requireValueInList(ESENCIALIDADES, true).setAllowInvalid(false).build();
  sh.getRange(3, 3, MAX_CATEGORIAS, 1).setDataValidation(vEse);

  [190, 130, 150, 20, 170, 20, 190, 170, 20, 230, 130, 320, 20, 190, 130]
    .forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  inmovilizar_(sh, 2, 0);

  sh.getRange(2, 12).setValue('¿Para qué sirve?').setFontWeight('bold').setBackground(C.grisSuave);

  return sh;
}

// ------------------------------------------------------------
//  3) HISTÓRICO POR TIPO — gastos, ingresos y balance
// ------------------------------------------------------------
function crearHojaHistorico_(ss) {
  var sh = ss.getSheetByName(HOJAS.HIST);
  if (!sh) sh = ss.insertSheet(HOJAS.HIST);
  sh.clearConditionalFormatRules();

  var ultCol = 19; // A..S
  var MOV = 'Movimientos!';
  tituloHoja_(sh, '📈  Histórico por tipo — últimos 13 meses', ultCol);

  sh.getRange('A3').setValue('Los meses se corren solos. Arriba lo que sale, abajo lo que entra, y al final el balance.')
    .setFontColor(C.gris).setFontStyle('italic');

  // Fila 4: encabezados y meses
  encabezadoTabla_(sh, 4, 1, ['Categoría de gasto', 'Esencialidad']);
  var fMeses = [];
  for (var k = 12; k >= 0; k--) fMeses.push('=TEXT(EDATE(TODAY(),-' + k + '),"yyyy-mm")');
  sh.getRange(4, 3, 1, 13).setFormulas([fMeses])
    .setFontWeight('bold').setBackground(C.grisSuave).setHorizontalAlignment('center')
    .setBorder(null, null, true, null, null, null, C.borde, SpreadsheetApp.BorderStyle.SOLID);
  encabezadoTabla_(sh, 4, 16, ['Total 13 meses', 'Promedio mensual', 'Último vs. promedio', 'Tendencia']);

  // --- Bloque de GASTOS ---
  var fG = 5;
  sh.getRange(fG, 1, MAX_CATEGORIAS, 19).setFormulas(
    filasHistorico_(fG, MAX_CATEGORIAS, 'Config!$A$3:$A', 'Config!$C$3:$C', 'Gasto', 4));
  var fTotG = fG + MAX_CATEGORIAS;
  sh.getRange(fTotG, 1).setValue('TOTAL GASTOS').setFontWeight('bold');
  sh.getRange(fTotG, 3, 1, 15).setFormulas([totalesFila_(fG, fG + MAX_CATEGORIAS - 1)]);
  sh.getRange(fTotG, 1, 1, 19).setFontWeight('bold').setBackground(C.rojoSuave).setFontColor(C.rojo);

  // --- Bloque de INGRESOS ---
  var fSubI = fTotG + 2;
  subtitulo_(sh, fSubI, 1, '💵  De dónde entra la plata', 2);
  encabezadoTabla_(sh, fSubI + 1, 1, ['Categoría de ingreso', 'Meta mensual']);
  var fI = fSubI + 2;
  sh.getRange(fI, 1, MAX_CAT_INGRESO, 19).setFormulas(
    filasHistorico_(fI, MAX_CAT_INGRESO, 'Config!$N$3:$N', 'Config!$O$3:$O', 'Ingreso', 4));
  var fTotI = fI + MAX_CAT_INGRESO;
  sh.getRange(fTotI, 1).setValue('TOTAL INGRESOS').setFontWeight('bold');
  sh.getRange(fTotI, 3, 1, 15).setFormulas([totalesFila_(fI, fI + MAX_CAT_INGRESO - 1)]);
  sh.getRange(fTotI, 1, 1, 19).setFontWeight('bold').setBackground(C.verdeSuave).setFontColor(C.verde);

  // --- BALANCE ---
  var fBal = fTotI + 2;
  sh.getRange(fBal, 1).setValue('BALANCE (entra − sale)').setFontWeight('bold');
  sh.getRange(fBal + 1, 1).setValue('% del ingreso que te queda').setFontWeight('bold');
  var bal = [], pct = [];
  for (var c = 0; c < 15; c++) {
    var L = columnaLetra_(3 + c);
    bal.push('=' + L + fTotI + '-' + L + fTotG);
    pct.push('=IF(' + L + fTotI + '=0,"",(' + L + fTotI + '-' + L + fTotG + ')/' + L + fTotI + ')');
  }
  sh.getRange(fBal, 3, 1, 15).setFormulas([bal]).setNumberFormat(fmtMoneda_());
  sh.getRange(fBal + 1, 3, 1, 15).setFormulas([pct]).setNumberFormat('+0%;-0%;0%').setHorizontalAlignment('center');
  sh.getRange(fBal, 1, 2, 19).setFontWeight('bold').setBackground(C.azulSuave)
    .setBorder(true, null, true, null, null, null, C.azul, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);

  // Formatos generales
  sh.getRange(fG, 3, fBal - fG + 1, 15).setNumberFormat(fmtMoneda_());
  sh.getRange(fG, 18, MAX_CATEGORIAS + 1, 1).setNumberFormat('+0%;-0%;0%').setHorizontalAlignment('center');
  sh.getRange(fI, 18, MAX_CAT_INGRESO + 1, 1).setNumberFormat('+0%;-0%;0%').setHorizontalAlignment('center');
  sh.getRange(fBal + 1, 3, 1, 15).setNumberFormat('+0%;-0%;0%');

  sh.setColumnWidth(1, 200); sh.setColumnWidth(2, 115);
  for (var w = 3; w <= 15; w++) sh.setColumnWidth(w, 82);
  sh.setColumnWidth(16, 115); sh.setColumnWidth(17, 125); sh.setColumnWidth(18, 130); sh.setColumnWidth(19, 110);
  inmovilizar_(sh, 4, 2);

  // Semáforo: en gastos subir es malo; en ingresos subir es bueno
  var rG = sh.getRange(fG, 18, MAX_CATEGORIAS, 1);
  var rI = sh.getRange(fI, 18, MAX_CAT_INGRESO, 1);
  var rBal = sh.getRange(fBal, 3, 1, 15);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0.25)
      .setBackground(C.rojoSuave).setFontColor(C.rojo).setRanges([rG]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(-0.15)
      .setBackground(C.verdeSuave).setFontColor(C.verde).setRanges([rG]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0.1)
      .setBackground(C.verdeSuave).setFontColor(C.verde).setRanges([rI]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(-0.1)
      .setBackground(C.rojoSuave).setFontColor(C.rojo).setRanges([rI]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0)
      .setFontColor(C.rojo).setRanges([rBal]).build()
  ]);

  return sh;
}

/** Genera las filas de un bloque del histórico (gastos o ingresos) */
function filasHistorico_(filaIni, cuantas, rangoCat, rangoAux, flujo, filaMeses) {
  var MOV = 'Movimientos!';
  var out = [];
  for (var i = 0; i < cuantas; i++) {
    var f = filaIni + i;
    var off = filaIni - 3;   // para que ROW()-off apunte a la fila 3 de Config
    var fila = [
      '=IFERROR(INDEX(' + rangoCat + ',ROW()-' + off + '),"")',
      '=IF($A' + f + '="","",IFERROR(INDEX(' + rangoAux + ',ROW()-' + off + '),""))'
    ];
    for (var c = 0; c < 13; c++) {
      var L = columnaLetra_(3 + c);
      fila.push('=IF($A' + f + '="","",SUMIFS(' + MOV + '$D$2:$D,' + MOV + '$F$2:$F,$A' + f +
        ',' + MOV + '$C$2:$C,' + L + '$' + filaMeses + ',' + MOV + '$' + COL_FLUJO_L + '$2:$' + COL_FLUJO_L + ',"' + flujo + '"))');
    }
    fila.push('=IF($A' + f + '="","",SUM($C' + f + ':$O' + f + '))');
    fila.push('=IF($A' + f + '="","",IFERROR(AVERAGEIF($C' + f + ':$O' + f + ',">0"),0))');
    fila.push('=IF(OR($A' + f + '="",$Q' + f + '=0),"",$O' + f + '/$Q' + f + '-1)');
    fila.push('=IF($A' + f + '="","",SPARKLINE($C' + f + ':$O' + f +
      ',{"charttype","column";"color","' + (flujo === 'Ingreso' ? '#188038' : '#1a73e8') + '";"empty","zero"}))');
    out.push(fila);
  }
  return out;
}

function totalesFila_(desde, hasta) {
  var out = [];
  for (var c = 0; c < 15; c++) {
    var L = columnaLetra_(3 + c);
    out.push('=SUM(' + L + desde + ':' + L + hasta + ')');
  }
  return out;
}

// ------------------------------------------------------------
//  4) RESUMEN MENSUAL — entra, sale y en qué se va
// ------------------------------------------------------------
function crearHojaMes_(ss) {
  var sh = ss.getSheetByName(HOJAS.MES);
  if (!sh) sh = ss.insertSheet(HOJAS.MES);
  sh.clearConditionalFormatRules();

  var MOV = 'Movimientos!';
  var FL = MOV + '$' + COL_FLUJO_L + '$2:$' + COL_FLUJO_L;
  tituloHoja_(sh, '💰  Resumen del mes', 8);

  sh.getRange('A3').setValue('Mes a ver:').setFontWeight('bold');
  var mesActual = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/Bogota', 'yyyy-MM');
  if (String(sh.getRange('B3').getValue()).trim() === '') sh.getRange('B3').setValue(mesActual);
  sh.getRange('B3').setBackground(C.ambarSuave).setFontWeight('bold').setHorizontalAlignment('center')
    .setBorder(true, true, true, true, false, false, C.ambar, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('C3').setValue('◀ elige el mes de la lista').setFontColor(C.gris).setFontStyle('italic');
  try {
    sh.getRange('B3').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInRange(ss.getSheetByName(HOJAS.HIST).getRange('C4:O4'), true)
      .setAllowInvalid(true).build());
  } catch (e) { }

  // ---- KPIs: entra, sale, queda ----
  var kpis = [
    ['💵 Entró', '=SUMIFS(' + MOV + '$D$2:$D,' + MOV + '$C$2:$C,$B$3,' + FL + ',"Ingreso")', fmtMoneda_(), C.verde],
    ['💸 Salió', '=SUMIFS(' + MOV + '$D$2:$D,' + MOV + '$C$2:$C,$B$3,' + FL + ',"Gasto")', fmtMoneda_(), C.rojo],
    ['🏦 Quedó', '=$A$6-$C$6', fmtMoneda_(), C.azul],
    ['📊 % que te queda', '=IF($A$6=0,"—",($A$6-$C$6)/$A$6)', '+0%;-0%;0%', C.azul]
  ];
  kpis.forEach(function (k, i) {
    var col = 1 + i * 2;
    sh.getRange(5, col, 1, 2).merge().setValue(k[0])
      .setFontColor(C.gris).setFontSize(10).setHorizontalAlignment('center').setBackground(C.grisSuave);
    sh.getRange(6, col, 1, 2).merge().setFormula(k[1])
      .setFontSize(18).setFontWeight('bold').setHorizontalAlignment('center')
      .setNumberFormat(k[2]).setFontColor(k[3])
      .setBorder(null, null, true, null, null, null, k[3], SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  });
  sh.setRowHeight(6, 40);

  // Filas donde va a quedar la tabla de gastos (se necesitan ya para la fila 7)
  var fSubG_ = 10 + MAX_CAT_INGRESO + 2;

  // Obligaciones fijas: categorías Esenciales con presupuesto (arriendo, servicios,
  // cuota de manutención…). Lo que falte de esas NO es plata disponible, es deuda
  // del mes. La fila de gastos va alineada 1:1 con Config!A3:A, así que se puede
  // cruzar directo. Se usa (B>C)*(B-C) en vez de MAX() porque MAX no funciona
  // elemento a elemento dentro de SUMPRODUCT.
  var cfgIni = 3, cfgFin = 2 + MAX_CATEGORIAS;
  var gIni = fSubG_ + 2, gFin = gIni + MAX_CATEGORIAS - 1;
  var condFija = '(Config!$C$' + cfgIni + ':$C$' + cfgFin + '="Esencial")*(Config!$B$' + cfgIni + ':$B$' + cfgFin + '>0)';
  var comprometido = 'SUMIFS(Config!$B$' + cfgIni + ':$B$' + cfgFin + ',Config!$C$' + cfgIni + ':$C$' + cfgFin + ',"Esencial")';
  var falta = 'SUMPRODUCT(' + condFija + '*($B$' + gIni + ':$B$' + gFin + '>$C$' + gIni + ':$C$' + gFin + ')' +
              '*($B$' + gIni + ':$B$' + gFin + '-$C$' + gIni + ':$C$' + gFin + '))';

  sh.getRange(7, 1).setFormula(
    '=IF(' + comprometido + '=0,' +
    '"💡 Ponle presupuesto a tus gastos fijos en Config (arriendo, servicios, cuotas) y aquí te digo cuánto te falta pagar cada mes.",' +
    'IF(' + falta + '=0,' +
    '"🔒 Gastos fijos del mes: "&TEXT(' + comprometido + ',"$#,##0")&"   ·   ✅ ya los pagaste todos",' +
    '"🔒 Gastos fijos del mes: "&TEXT(' + comprometido + ',"$#,##0")&"   ·   ⚠️ te falta pagar "&TEXT(' + falta + ',"$#,##0")))')
    .setFontColor(C.gris).setFontStyle('italic');

  // ---- INGRESOS por categoría ----
  subtitulo_(sh, 8, 1, '💵  De dónde entró la plata', 8);
  encabezadoTabla_(sh, 9, 1, ['Categoría', 'Meta mensual', 'Recibido', 'vs. meta', '% del total', 'Peso', 'Movs.', '']);
  var fI = 10;
  var filasI = [];
  for (var i = 0; i < MAX_CAT_INGRESO; i++) {
    var f = fI + i;
    filasI.push([
      '=IFERROR(INDEX(Config!$N$3:$N,ROW()-' + (fI - 3) + '),"")',
      '=IF($A' + f + '="","",IFERROR(INDEX(Config!$O$3:$O,ROW()-' + (fI - 3) + '),0))',
      '=IF($A' + f + '="","",SUMIFS(' + MOV + '$D$2:$D,' + MOV + '$F$2:$F,$A' + f + ',' + MOV + '$C$2:$C,$B$3,' + FL + ',"Ingreso"))',
      '=IF($A' + f + '="","",IF($B' + f + '=0,"—",$C' + f + '-$B' + f + '))',
      '=IF(OR($A' + f + '="",$A$6=0),"",$C' + f + '/$A$6)',
      '=IF($A' + f + '="","",REPT("█",MIN(20,ROUND(IF($A$6=0,0,$C' + f + '/$A$6)*20))))',
      '=IF($A' + f + '="","",COUNTIFS(' + MOV + '$F$2:$F,$A' + f + ',' + MOV + '$C$2:$C,$B$3,' + FL + ',"Ingreso"))',
      ''
    ]);
  }
  sh.getRange(fI, 1, MAX_CAT_INGRESO, 8).setFormulas(filasI);
  var fTotI = fI + MAX_CAT_INGRESO;
  sh.getRange(fTotI, 1).setValue('TOTAL QUE ENTRÓ').setFontWeight('bold');
  sh.getRange(fTotI, 2).setFormula('=SUM(B' + fI + ':B' + (fTotI - 1) + ')');
  sh.getRange(fTotI, 3).setFormula('=SUM(C' + fI + ':C' + (fTotI - 1) + ')');
  sh.getRange(fTotI, 7).setFormula('=SUM(G' + fI + ':G' + (fTotI - 1) + ')');
  sh.getRange(fTotI, 1, 1, 8).setFontWeight('bold').setBackground(C.verdeSuave).setFontColor(C.verde);
  sh.getRange(fI, 2, MAX_CAT_INGRESO + 1, 3).setNumberFormat(fmtMoneda_());
  sh.getRange(fI, 5, MAX_CAT_INGRESO + 1, 1).setNumberFormat('0%').setHorizontalAlignment('center');
  sh.getRange(fI, 6, MAX_CAT_INGRESO + 1, 1).setFontColor(C.verde).setFontSize(9);
  sh.getRange(fI, 7, MAX_CAT_INGRESO + 1, 1).setHorizontalAlignment('center');

  // ---- GASTOS por categoría ----
  var fSubG = fSubG_;
  if (fSubG !== fTotI + 2) throw new Error('Las filas de la tabla de gastos no cuadran con la fórmula de gastos fijos.');
  subtitulo_(sh, fSubG, 1, '💸  En qué se fue', 8);
  encabezadoTabla_(sh, fSubG + 1, 1,
    ['Categoría', 'Presupuesto', 'Gastado', 'Falta / disponible', '% presupuesto', '% de lo que entró', 'Progreso', 'Movs.']);
  var fG = fSubG + 2;
  var filasG = [];
  for (var j = 0; j < MAX_CATEGORIAS; j++) {
    var g = fG + j;
    filasG.push([
      '=IFERROR(INDEX(Config!$A$3:$A,ROW()-' + (fG - 3) + '),"")',
      '=IF($A' + g + '="","",IFERROR(INDEX(Config!$B$3:$B,ROW()-' + (fG - 3) + '),0))',
      '=IF($A' + g + '="","",SUMIFS(' + MOV + '$D$2:$D,' + MOV + '$F$2:$F,$A' + g + ',' + MOV + '$C$2:$C,$B$3,' + FL + ',"Gasto"))',
      '=IF($A' + g + '="","",IF($B' + g + '=0,"—",$B' + g + '-$C' + g + '))',
      '=IF(OR($A' + g + '="",$B' + g + '=0),"",$C' + g + '/$B' + g + ')',
      '=IF(OR($A' + g + '="",$A$6=0),"",$C' + g + '/$A$6)',
      '=IF($A' + g + '="","",IF($B' + g + '=0,REPT("▪",MIN(20,ROUND($C' + g + '/MAX(1,MAX($C$' + fG + ':$C$' + (fG + MAX_CATEGORIAS - 1) + '))*20))),REPT("█",MIN(20,ROUND($C' + g + '/$B' + g + '*20)))))',
      '=IF($A' + g + '="","",COUNTIFS(' + MOV + '$F$2:$F,$A' + g + ',' + MOV + '$C$2:$C,$B$3,' + FL + ',"Gasto"))'
    ]);
  }
  sh.getRange(fG, 1, MAX_CATEGORIAS, 8).setFormulas(filasG);
  var fTotG = fG + MAX_CATEGORIAS;
  sh.getRange(fTotG, 1).setValue('TOTAL QUE SALIÓ').setFontWeight('bold');
  sh.getRange(fTotG, 2).setFormula('=SUM(B' + fG + ':B' + (fTotG - 1) + ')');
  sh.getRange(fTotG, 3).setFormula('=SUM(C' + fG + ':C' + (fTotG - 1) + ')');
  sh.getRange(fTotG, 4).setFormula('=IF($B$' + fTotG + '=0,"—",$B$' + fTotG + '-$C$' + fTotG + ')');
  sh.getRange(fTotG, 5).setFormula('=IF($B$' + fTotG + '=0,"",$C$' + fTotG + '/$B$' + fTotG + ')');
  sh.getRange(fTotG, 6).setFormula('=IF($A$6=0,"",$C$' + fTotG + '/$A$6)');
  sh.getRange(fTotG, 8).setFormula('=SUM(H' + fG + ':H' + (fTotG - 1) + ')');
  sh.getRange(fTotG, 1, 1, 8).setFontWeight('bold').setBackground(C.rojoSuave).setFontColor(C.rojo);
  sh.getRange(fG, 2, MAX_CATEGORIAS + 1, 3).setNumberFormat(fmtMoneda_());
  sh.getRange(fG, 5, MAX_CATEGORIAS + 1, 2).setNumberFormat('0%').setHorizontalAlignment('center');
  sh.getRange(fG, 7, MAX_CATEGORIAS + 1, 1).setFontColor(C.azul).setFontSize(9);
  sh.getRange(fG, 8, MAX_CATEGORIAS + 1, 1).setHorizontalAlignment('center');

  // ---- Top comercios ----
  var fTop = fTotG + 2;
  subtitulo_(sh, fTop, 1, '🏪  Top 10 comercios del mes', 8);
  sh.getRange(fTop + 1, 1).setFormula(
    '=IFERROR(QUERY(' + MOV + '$A$2:$P,' +
    '"select H, sum(D), count(A) where C = \'"&$B$3&"\' and ' + COL_FLUJO_L + ' = \'Gasto\' ' +
    'and H is not null and H <> \'\' group by H order by sum(D) desc limit 10 ' +
    'label H \'Comercio\', sum(D) \'Total\', count(A) \'Veces\'"),"Sin gastos este mes")');
  sh.getRange(fTop + 2, 2, 11, 1).setNumberFormat(fmtMoneda_());

  // ---- Movimientos del mes ----
  var fMov = fTop + 14;
  subtitulo_(sh, fMov, 1, '🧾  Todos los movimientos del mes', 8);
  sh.getRange(fMov + 1, 1).setFormula(
    '=IFERROR(QUERY(' + MOV + '$A$2:$P,' +
    '"select B, ' + COL_FLUJO_L + ', D, F, H, J where C = \'"&$B$3&"\' order by B desc ' +
    'label B \'Fecha\', ' + COL_FLUJO_L + ' \'Flujo\', D \'Monto\', F \'Categoría\', H \'Comercio/Origen\', J \'Descripción\'"),' +
    '"Aún no hay movimientos en este mes")');
  sh.getRange(fMov + 2, 1, 400, 1).setNumberFormat('yyyy-mm-dd');
  sh.getRange(fMov + 2, 3, 400, 1).setNumberFormat(fmtMoneda_());

  [210, 120, 120, 120, 115, 140, 90, 75].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  inmovilizar_(sh, 3, 0);

  // Semáforos
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(1)
      .setBackground(C.rojoSuave).setFontColor(C.rojo).setBold(true)
      .setRanges([sh.getRange(fG, 5, MAX_CATEGORIAS, 1)]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberBetween(0.85, 1)
      .setBackground(C.ambarSuave).setFontColor(C.ambar)
      .setRanges([sh.getRange(fG, 5, MAX_CATEGORIAS, 1)]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0.85)
      .setBackground(C.verdeSuave).setFontColor(C.verde)
      .setRanges([sh.getRange(fG, 5, MAX_CATEGORIAS, 1)]).build()
  ]);

  return sh;
}

// ------------------------------------------------------------
//  5) QUÉ ELIMINAR (el contenido lo escribe 05_Analisis.gs)
// ------------------------------------------------------------
function crearHojaEliminar_(ss) {
  var sh = ss.getSheetByName(HOJAS.ELIM);
  if (!sh) sh = ss.insertSheet(HOJAS.ELIM);
  tituloHoja_(sh, '✂️  Qué puedo eliminar — oportunidades de ahorro', 8);
  [230, 130, 165, 120, 140, 140, 330, 150].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  return sh;
}

// ------------------------------------------------------------
//  Utilidades
// ------------------------------------------------------------
function columnaLetra_(n) {
  var s = '';
  while (n > 0) {
    var m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = (n - m - 1) / 26;
  }
  return s;
}
