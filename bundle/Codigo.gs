/**
 * ==============================================================
 *  CUENTAS PERSONALES — archivo único generado desde src/
 *  NO edites este archivo a mano: edita src/ y corre  bash build.sh
 * ==============================================================
 */


// ===============================================================
//  00_Config.gs
// ===============================================================

/**
 * ============================================================
 *  CUENTAS PERSONALES — Configuración y constantes
 * ============================================================
 *  Todo lo configurable vive aquí o en la hoja "Config".
 *  La API key de Gemini NO se guarda en la hoja ni en el código:
 *  se guarda en Script Properties (menú → Configurar API key).
 * ============================================================
 */

var HOJAS = {
  MOV: 'Movimientos',
  MES: 'Resumen Mensual',
  MES_VIEJO: 'Gastos Mensuales',   // se renombra sola al actualizar
  HIST: 'Histórico por Tipo',
  ELIM: 'Qué Eliminar',
  CONFIG: 'Config'
};

/** Columnas de la hoja Movimientos (1-indexed) */
var COL = {
  ID: 1,
  FECHA: 2,
  MES: 3,
  MONTO: 4,
  MONEDA: 5,
  CATEGORIA: 6,
  TIPO: 7,
  COMERCIO: 8,
  METODO: 9,
  DESCRIPCION: 10,
  RECURRENTE: 11,
  ESENCIALIDAD: 12,
  ORIGEN: 13,
  COMPROBANTE: 14,
  REGISTRADO: 15,
  FLUJO: 16          // Gasto | Ingreso — va al final para no correr las columnas viejas
};
var N_COLS = 16;

var ENCABEZADOS_MOV = [
  'ID', 'Fecha', 'Mes', 'Monto', 'Moneda', 'Categoría', 'Tipo',
  'Comercio', 'Método de pago', 'Descripción', 'Recurrente',
  'Esencialidad', 'Origen', 'Comprobante', 'Registrado', 'Flujo'
];

/** Letra de la columna Flujo, para las fórmulas */
var COL_FLUJO_L = 'P';

var FLUJOS = ['Gasto', 'Ingreso'];

/** Cuántas filas de categorías reservan los tableros */
var MAX_CATEGORIAS = 40;
var MAX_CAT_INGRESO = 15;

/** Nombre de la carpeta de Drive donde se guardan los comprobantes */
var CARPETA_COMPROBANTES = 'Comprobantes - Cuentas Personales';

/** Clave en Script Properties donde vive la API key */
var PROP_API_KEY = 'GEMINI_API_KEY';
var PROP_MODELO_OK = 'GEMINI_MODELO_VERIFICADO';
var PROP_CARPETA = 'DRIVE_FOLDER_ID';

/**
 * Modelos candidatos: se prueban en orden hasta que uno responda.
 * Los alias "-latest" son los que apuntan siempre al modelo vigente, así que
 * van primero: los modelos con número fijo se van cerrando a usuarios nuevos
 * (404 "no longer available to new users") o se quedan con cuota 0 en la capa
 * gratuita, y ahí el script pierde tiempo antes de encontrar uno bueno.
 */
var MODELOS_GEMINI = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash'
];

/** Modelos que ya sabemos que fallan; si están en Config se reemplazan solos */
var MODELOS_OBSOLETOS = [
  'gemini-2.5-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash-exp'
];

/** Paleta */
var C = {
  azul: '#1a73e8',
  azulSuave: '#e8f0fe',
  gris: '#5f6368',
  grisSuave: '#f1f3f4',
  verde: '#188038',
  verdeSuave: '#e6f4ea',
  rojo: '#c5221f',
  rojoSuave: '#fce8e6',
  ambar: '#e37400',
  ambarSuave: '#fef7e0',
  texto: '#202124',
  borde: '#dadce0',
  blanco: '#ffffff'
};

/** Categorías por defecto: [nombre, presupuesto, esencialidad] */
var CATEGORIAS_DEFECTO = [
  ['Arriendo / Vivienda', 0, 'Esencial'],
  ['Servicios públicos', 0, 'Esencial'],
  ['Internet y telefonía', 0, 'Importante'],
  ['Mercado', 0, 'Esencial'],
  ['Restaurantes y domicilios', 0, 'Prescindible'],
  ['Transporte', 0, 'Importante'],
  ['Combustible', 0, 'Importante'],
  ['Salud', 0, 'Esencial'],
  ['Seguros', 0, 'Importante'],
  ['Educación', 0, 'Importante'],
  ['Suscripciones', 0, 'Prescindible'],
  ['Entretenimiento', 0, 'Prescindible'],
  ['Ropa y calzado', 0, 'Prescindible'],
  ['Cuidado personal', 0, 'Importante'],
  ['Hogar y aseo', 0, 'Importante'],
  ['Mascotas', 0, 'Importante'],
  ['Manutención / cuota alimentaria', 0, 'Esencial'],
  ['Deudas y créditos', 0, 'Esencial'],
  ['Ahorro e inversión', 0, 'Esencial'],
  ['Impuestos', 0, 'Esencial'],
  ['Regalos y donaciones', 0, 'Prescindible'],
  ['Viajes', 0, 'Prescindible'],
  ['Tecnología', 0, 'Prescindible'],
  ['Otros', 0, 'Importante']
];

/** De dónde entra la plata: [nombre, meta mensual] */
var CATEGORIAS_INGRESO_DEFECTO = [
  ['Sueldo', 0],
  ['Bonificaciones y primas', 0],
  ['Freelance / independiente', 0],
  ['Arriendos recibidos', 0],
  ['Dividendos e intereses', 0],
  ['Ventas', 0],
  ['Reembolsos', 0],
  ['Regalos recibidos', 0],
  ['Otros ingresos', 0]
];

var METODOS_DEFECTO = [
  'Efectivo', 'Tarjeta débito', 'Tarjeta crédito', 'Nequi', 'Daviplata',
  'Transferencia / PSE', 'Bancolombia a la mano', 'Débito automático', 'Otro'
];

/** Reglas de auto-categorización: [texto que contiene, categoría] */
var REGLAS_DEFECTO = [
  ['netflix', 'Suscripciones'],
  ['spotify', 'Suscripciones'],
  ['disney', 'Suscripciones'],
  ['hbo', 'Suscripciones'],
  ['max ', 'Suscripciones'],
  ['prime video', 'Suscripciones'],
  ['youtube premium', 'Suscripciones'],
  ['chatgpt', 'Suscripciones'],
  ['openai', 'Suscripciones'],
  ['claude', 'Suscripciones'],
  ['icloud', 'Suscripciones'],
  ['google one', 'Suscripciones'],
  ['uber', 'Transporte'],
  ['didi', 'Transporte'],
  ['cabify', 'Transporte'],
  ['indriver', 'Transporte'],
  ['taxi', 'Transporte'],
  ['terpel', 'Combustible'],
  ['primax', 'Combustible'],
  ['biomax', 'Combustible'],
  ['texaco', 'Combustible'],
  ['esso', 'Combustible'],
  ['mobil', 'Combustible'],
  ['exito', 'Mercado'],
  ['éxito', 'Mercado'],
  ['carulla', 'Mercado'],
  ['jumbo', 'Mercado'],
  ['olimpica', 'Mercado'],
  ['olímpica', 'Mercado'],
  ['d1', 'Mercado'],
  ['ara', 'Mercado'],
  ['justo & bueno', 'Mercado'],
  ['makro', 'Mercado'],
  ['pricesmart', 'Mercado'],
  ['rappi', 'Restaurantes y domicilios'],
  ['ifood', 'Restaurantes y domicilios'],
  ['mcdonald', 'Restaurantes y domicilios'],
  ['juan valdez', 'Restaurantes y domicilios'],
  ['starbucks', 'Restaurantes y domicilios'],
  ['crepes', 'Restaurantes y domicilios'],
  ['dominos', 'Restaurantes y domicilios'],
  ['claro', 'Internet y telefonía'],
  ['movistar', 'Internet y telefonía'],
  ['tigo', 'Internet y telefonía'],
  ['wom', 'Internet y telefonía'],
  ['etb', 'Internet y telefonía'],
  ['epm', 'Servicios públicos'],
  ['enel', 'Servicios públicos'],
  ['codensa', 'Servicios públicos'],
  ['vanti', 'Servicios públicos'],
  ['acueducto', 'Servicios públicos'],
  ['afinia', 'Servicios públicos'],
  ['air-e', 'Servicios públicos'],
  ['farmatodo', 'Salud'],
  ['cruz verde', 'Salud'],
  ['la rebaja', 'Salud'],
  ['colsanitas', 'Salud'],
  ['sura', 'Seguros'],
  ['smartfit', 'Cuidado personal'],
  ['bodytech', 'Cuidado personal'],
  ['falabella', 'Ropa y calzado'],
  ['zara', 'Ropa y calzado'],
  ['h&m', 'Ropa y calzado'],
  ['arturo calle', 'Ropa y calzado'],
  ['mercadolibre', 'Tecnología'],
  ['mercado libre', 'Tecnología'],
  ['amazon', 'Tecnología'],
  ['avianca', 'Viajes'],
  ['latam', 'Viajes'],
  ['wingo', 'Viajes'],
  ['booking', 'Viajes'],
  ['airbnb', 'Viajes']
];

/** Ajustes por defecto: [clave, valor, ayuda] */
var AJUSTES_DEFECTO = [
  ['Moneda', 'COP', 'Símbolo/código de la moneda que usas'],
  ['Modelo Gemini', 'gemini-flash-latest', 'Si falla, el script prueba otros modelos automáticamente'],
  ['Umbral gasto hormiga', 25000, 'Compras por debajo de este monto cuentan como "gasto hormiga"'],
  ['Meses para considerar recurrente', 3, 'Cuántos meses distintos debe repetirse un comercio'],
  ['Guardar comprobantes en Drive', 'Sí', 'Sí = guarda la foto de la factura y deja el link'],
  ['Meses a analizar', 6, 'Ventana de análisis para la hoja "Qué Eliminar"']
];

var ESENCIALIDADES = ['Esencial', 'Importante', 'Prescindible'];

// ------------------------------------------------------------
//  Lectores de configuración
// ------------------------------------------------------------

function hoja_(nombre) {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(nombre);
  if (!sh) throw new Error('Falta la hoja "' + nombre + '". Corre el menú → Instalar / actualizar estructura.');
  return sh;
}

function getConfigSheet_() {
  return hoja_(HOJAS.CONFIG);
}

/** Devuelve las categorías configuradas (array de strings) */
function getCategorias() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 1, MAX_CATEGORIAS, 1).getValues();
  return vals.map(function (r) { return String(r[0]).trim(); }).filter(function (v) { return v !== ''; });
}

/** Devuelve {categoria: {presupuesto, esencialidad}} */
function getCategoriasDetalle() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 1, MAX_CATEGORIAS, 3).getValues();
  var out = {};
  vals.forEach(function (r) {
    var nom = String(r[0]).trim();
    if (!nom) return;
    out[nom] = {
      presupuesto: Number(r[1]) || 0,
      esencialidad: String(r[2]).trim() || 'Importante'
    };
  });
  return out;
}

function getMetodos() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 5, 30, 1).getValues();
  return vals.map(function (r) { return String(r[0]).trim(); }).filter(function (v) { return v !== ''; });
}

/** Reglas de auto-categorización: [{patron, categoria}] */
function getReglas() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 7, 120, 2).getValues();
  return vals
    .filter(function (r) { return String(r[0]).trim() !== '' && String(r[1]).trim() !== ''; })
    .map(function (r) {
      return { patron: String(r[0]).trim().toLowerCase(), categoria: String(r[1]).trim() };
    });
}

/** Ajustes como objeto {clave: valor} */
function getAjustes() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 10, 20, 2).getValues();
  var out = {};
  vals.forEach(function (r) {
    var k = String(r[0]).trim();
    if (k) out[k] = r[1];
  });
  return out;
}

function getAjuste_(clave, porDefecto) {
  try {
    var a = getAjustes();
    var v = a[clave];
    return (v === '' || v === null || v === undefined) ? porDefecto : v;
  } catch (e) {
    return porDefecto;
  }
}

function getApiKey_() {
  return PropertiesService.getScriptProperties().getProperty(PROP_API_KEY) || '';
}

function getMoneda_() {
  return String(getAjuste_('Moneda', 'COP'));
}

/** Escribe un ajuste en la hoja Config (lo crea si no existe) */
function setAjuste_(clave, valor) {
  try {
    var sh = getConfigSheet_();
    var vals = sh.getRange(3, 10, 20, 1).getValues();
    for (var i = 0; i < vals.length; i++) {
      if (String(vals[i][0]).trim() === clave) {
        sh.getRange(3 + i, 11).setValue(valor);
        return true;
      }
      if (String(vals[i][0]).trim() === '') {
        sh.getRange(3 + i, 10, 1, 2).setValues([[clave, valor]]);
        return true;
      }
    }
  } catch (e) { }
  return false;
}

/** Si Config tiene un modelo que ya no sirve, lo cambia por uno vigente */
function migrarModeloObsoleto_() {
  try {
    var actual = String(getAjuste_('Modelo Gemini', '')).trim();
    if (actual && MODELOS_OBSOLETOS.indexOf(actual) > -1) {
      setAjuste_('Modelo Gemini', MODELOS_GEMINI[0]);
      PropertiesService.getScriptProperties().deleteProperty(PROP_MODELO_OK);
      return MODELOS_GEMINI[0];
    }
  } catch (e) { }
  return '';
}

// ------------------------------------------------------------
//  Categorías de ingreso (columnas N y O de la hoja Config)
// ------------------------------------------------------------

function getCategoriasIngreso() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 14, MAX_CAT_INGRESO, 1).getValues();
  return vals.map(function (r) { return String(r[0]).trim(); }).filter(function (v) { return v !== ''; });
}

/** {categoria: {meta}} */
function getCategoriasIngresoDetalle() {
  var sh = getConfigSheet_();
  var vals = sh.getRange(3, 14, MAX_CAT_INGRESO, 2).getValues();
  var out = {};
  vals.forEach(function (r) {
    var nom = String(r[0]).trim();
    if (nom) out[nom] = { meta: Number(r[1]) || 0 };
  });
  return out;
}

/** Todas las categorías, gastos e ingresos, para validaciones */
function getTodasLasCategorias() {
  return getCategorias().concat(getCategoriasIngreso());
}

/** Normaliza el flujo a 'Gasto' o 'Ingreso' */
function normalizarFlujo_(v) {
  var t = normalizar_(v);
  if (t.indexOf('ingres') > -1 || t.indexOf('entrad') > -1 || t.indexOf('income') > -1) return 'Ingreso';
  return 'Gasto';
}


// ===============================================================
//  01_Setup.gs
// ===============================================================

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


// ===============================================================
//  02_Movimientos.gs
// ===============================================================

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


// ===============================================================
//  03_Gemini.gs
// ===============================================================

/**
 * ============================================================
 *  CUENTAS PERSONALES — Lectura de facturas y screenshots con Gemini
 * ============================================================
 *  La API key vive en Script Properties (nunca en el código ni
 *  en la hoja), así el repo se puede subir a GitHub sin riesgo.
 * ============================================================
 */

var GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';

/**
 * Analiza una imagen y devuelve los movimientos detectados.
 * @param {string} base64    imagen en base64 (sin el prefijo data:)
 * @param {string} mimeType  p.ej. image/jpeg
 * @return {Object} {ok, movimientos:[...], notas, modelo}
 */
function analizarImagen(base64, mimeType, k) {
  verificarAcceso_(k);
  var key = getApiKey_();
  if (!key) {
    return { ok: false, error: 'Falta la API key de Gemini. En la hoja: menú "💰 Cuentas Personales" → "Configurar API key de Gemini".' };
  }
  if (!base64) return { ok: false, error: 'No llegó ninguna imagen.' };

  var categorias = getCategorias();
  var categoriasIngreso = getCategoriasIngreso();
  var metodos = getMetodos();
  var moneda = getMoneda_();
  var hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/Bogota', 'yyyy-MM-dd');

  var prompt = construirPrompt_(categorias, categoriasIngreso, metodos, moneda, hoy);
  var payload = {
    contents: [{
      role: 'user',
      parts: [
        { text: prompt },
        { inline_data: { mime_type: mimeType || 'image/jpeg', data: base64 } }
      ]
    }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 4096,
      responseMimeType: 'application/json',
      responseSchema: esquemaRespuesta_(categorias.concat(categoriasIngreso), metodos)
    }
  };

  var res = llamarGemini_(payload, key);
  if (!res.ok) return res;

  var datos;
  try {
    datos = JSON.parse(res.texto);
  } catch (e) {
    var m = res.texto.match(/\{[\s\S]*\}/);
    if (!m) return { ok: false, error: 'Gemini respondió algo que no pude leer.', crudo: res.texto.slice(0, 400) };
    datos = JSON.parse(m[0]);
  }

  var reglas = getReglas();
  var detalle = getCategoriasDetalle();
  var detalleIng = getCategoriasIngresoDetalle();
  var metodosOk = getMetodos();
  var movs = (datos.movimientos || []).map(function (m) {
    var flujo = normalizarFlujo_(m.flujo);
    var cat = String(m.categoria || '').trim();

    // Si la categoría que eligió pertenece a la otra lista, mandó la categoría
    if (flujo === 'Gasto' && detalleIng[cat] && !detalle[cat]) flujo = 'Ingreso';
    if (flujo === 'Ingreso' && detalle[cat] && !detalleIng[cat]) flujo = 'Gasto';

    if (flujo === 'Ingreso') {
      if (!cat || !detalleIng[cat]) cat = Object.keys(detalleIng)[0] || 'Otros ingresos';
    } else if (!cat || !detalle[cat]) {
      cat = autoCategorizar_(reglas, [m.comercio, m.descripcion, m.tipo].join(' '), detalle) || 'Otros';
    } else {
      var forzada = autoCategorizar_(reglas, m.comercio, detalle);
      if (forzada) cat = forzada;   // las reglas del usuario mandan
    }
    return {
      fecha: m.fecha || hoy,
      monto: parseMonto_(m.monto),
      flujo: flujo,
      categoria: cat,
      tipo: String(m.tipo || '').trim(),
      comercio: limpiarComercio_(m.comercio),
      metodo: normalizarMetodo_(m.metodo, metodosOk),
      descripcion: String(m.descripcion || '').trim(),
      recurrente: !!m.recurrente,
      esencialidad: flujo === 'Ingreso' ? '' : ((detalle[cat] && detalle[cat].esencialidad) || 'Importante'),
      confianza: m.confianza || 'media'
    };
  }).filter(function (m) { return m.monto > 0; });

  return {
    ok: true,
    movimientos: movs,
    notas: datos.notas || '',
    tipoDocumento: datos.tipo_documento || '',
    modelo: res.modelo
  };
}

function construirPrompt_(categorias, categoriasIngreso, metodos, moneda, hoy) {
  return [
    'Eres un asistente de finanzas personales en Colombia. Analiza la imagen y extrae los MOVIMIENTOS de dinero:',
    'tanto lo que SALE (gastos) como lo que ENTRA (ingresos).',
    '',
    'La imagen puede ser: una factura o recibo de compra, una tirilla POS, un comprobante de transferencia,',
    'un screenshot de Nequi / Daviplata / Bancolombia / Davivienda / una app bancaria, un extracto de tarjeta,',
    'una factura de servicios públicos, un desprendible de nómina o comprobante de pago de sueldo,',
    'una consignación recibida, o simplemente una foto de un precio.',
    '',
    'REGLAS IMPORTANTES:',
    '0. Cada movimiento lleva un campo "flujo": "Gasto" si la plata SALE, "Ingreso" si la plata ENTRA.',
    '   Son ingresos: sueldo/nómina, primas y bonificaciones, pagos recibidos, consignaciones y transferencias',
    '   a tu favor, reembolsos, intereses, arriendos cobrados, ventas. Todo lo demás es gasto.',
    '   Pista: en las apps bancarias los ingresos suelen ir en verde o con signo +, los gastos en rojo o con −.',
    '1. Si la imagen muestra UNA sola compra (factura/recibo), devuelve UN solo movimiento con el TOTAL PAGADO',
    '   (no los ítems por separado, no el subtotal, no el IVA suelto).',
    '2. Si la imagen muestra una LISTA de movimientos (extracto o historial de la app del banco),',
    '   devuelve UNA entrada por cada línea, marcando bien si es Gasto o Ingreso. Ignora los saldos y los',
    '   totales acumulados: solo movimientos individuales.',
    '3. Los montos colombianos usan punto como separador de miles: "$45.900" son cuarenta y cinco mil novecientos.',
    '   Devuelve el monto como número, sin símbolos ni separadores. Ejemplo: 45900',
    '4. La fecha en formato YYYY-MM-DD. Si la imagen no muestra fecha, usa ' + hoy + '.',
    '   Ojo: en Colombia las fechas se escriben dd/mm/aaaa.',
    '5. "comercio" es el nombre corto del establecimiento o de a quién le pagaste (ej: "Éxito", "Rappi", "EPM", "Uber").',
    '6. "tipo" es una descripción corta de qué compraste (ej: "mercado semanal", "almuerzo", "recarga de saldo").',
    '7. Si es un GASTO, la categoría SOLO puede salir de esta lista: ' + categorias.join(' | '),
    '   Si es un INGRESO, la categoría SOLO puede salir de esta otra: ' + categoriasIngreso.join(' | '),
    '8. Elige el método de pago SOLO de esta lista: ' + metodos.join(' | '),
    '9. "recurrente" = true solo si es claramente una suscripción o un pago mensual fijo.',
    '10. "confianza": "alta" si leíste el monto con claridad, "media" si dudas, "baja" si estás adivinando.',
    '11. Moneda de referencia: ' + moneda + '. Si el documento está en otra moneda, indícalo en "notas".',
    '12. Si no logras identificar ningún gasto, devuelve la lista vacía y explica por qué en "notas".',
    '',
    'Responde ÚNICAMENTE con el JSON del esquema. Sin texto adicional.'
  ].join('\n');
}

function esquemaRespuesta_(categorias, metodos) {
  return {
    type: 'OBJECT',
    properties: {
      tipo_documento: {
        type: 'STRING',
        description: 'factura, recibo, transferencia, extracto, screenshot de app, otro'
      },
      movimientos: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            fecha: { type: 'STRING', description: 'YYYY-MM-DD' },
            monto: { type: 'NUMBER', description: 'Monto total pagado, solo el número' },
            comercio: { type: 'STRING', description: 'Dónde compraste, o de quién viene el ingreso' },
            tipo: { type: 'STRING', description: 'Qué se compró, en pocas palabras' },
            flujo: { type: 'STRING', enum: ['Gasto', 'Ingreso'], description: 'Gasto si la plata sale, Ingreso si entra' },
            categoria: { type: 'STRING', enum: categorias },
            metodo: { type: 'STRING', enum: metodos },
            descripcion: { type: 'STRING' },
            recurrente: { type: 'BOOLEAN' },
            confianza: { type: 'STRING', enum: ['alta', 'media', 'baja'] }
          },
          required: ['monto', 'comercio', 'categoria', 'flujo']
        }
      },
      notas: { type: 'STRING', description: 'Advertencias o cosas que no quedaron claras' }
    },
    required: ['movimientos']
  };
}

/**
 * Llama a Gemini probando varios modelos hasta que uno funcione.
 * Recuerda cuál funcionó para no reintentar la próxima vez.
 */
function llamarGemini_(payload, key) {
  var props = PropertiesService.getScriptProperties();
  var preferido = String(getAjuste_('Modelo Gemini', MODELOS_GEMINI[0])).trim();
  var verificado = props.getProperty(PROP_MODELO_OK);

  var candidatos = [];
  [verificado, preferido].concat(MODELOS_GEMINI).forEach(function (m) {
    if (m && candidatos.indexOf(m) === -1) candidatos.push(m);
  });

  var ultimoError = '';
  var hubo429 = false, cuotaCero = false, detalle429 = '';
  for (var i = 0; i < candidatos.length; i++) {
    var modelo = candidatos[i];
    var url = GEMINI_BASE + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(key);
    var resp;
    try {
      resp = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      });
    } catch (e) {
      ultimoError = String(e);
      continue;
    }

    var code = resp.getResponseCode();
    var body = resp.getContentText();

    if (code === 200) {
      var json = JSON.parse(body);
      var cand = json.candidates && json.candidates[0];
      var texto = '';
      if (cand && cand.content && cand.content.parts) {
        texto = cand.content.parts.map(function (p) { return p.text || ''; }).join('');
      }
      if (!texto) {
        ultimoError = 'Respuesta vacía (' + (cand ? cand.finishReason : 'sin candidatos') + ')';
        continue;
      }
      props.setProperty(PROP_MODELO_OK, modelo);
      if (String(getAjuste_('Modelo Gemini', '')).trim() !== modelo) setAjuste_('Modelo Gemini', modelo);
      return { ok: true, texto: texto, modelo: modelo };
    }

    if (code === 400 || code === 404) {
      // Modelo inexistente / no disponible para esta key → probar el siguiente
      ultimoError = 'HTTP ' + code + ' con ' + modelo + ': ' + extraerError_(body);
      continue;
    }
    if (code === 429) {
      // OJO: no abortamos. Muchas veces la cuota está en 0 solo para ciertos
      // modelos, así que seguimos probando los demás candidatos.
      hubo429 = true;
      detalle429 = extraerError_(body);
      if (cuotaEnCero_(body)) cuotaCero = true;
      ultimoError = 'HTTP 429 con ' + modelo + ': ' + detalle429;
      continue;
    }
    if (code === 403) {
      var d403 = extraerError_(body);
      if (d403.indexOf('SERVICE_DISABLED') > -1 || d403.indexOf('has not been used') > -1) {
        return {
          ok: false,
          error: 'El proyecto de tu API key no tiene habilitada la "Generative Language API". ' +
                 'Lo más fácil: crea una key nueva en aistudio.google.com/apikey con tu cuenta personal de Gmail.\n\nDetalle: ' + d403
        };
      }
      return { ok: false, error: 'La API key fue rechazada (403).\n\nDetalle: ' + d403 };
    }
    ultimoError = 'HTTP ' + code + ' con ' + modelo + ': ' + extraerError_(body);
  }

  if (hubo429) {
    if (cuotaCero) {
      return {
        ok: false,
        error: 'Tu API key tiene la cuota en CERO, no es que hayas gastado el cupo.\n\n' +
               'Esto pasa cuando la key se crea desde un proyecto de Google Cloud que no tiene ' +
               'habilitada la capa gratuita — típicamente una cuenta corporativa de Google Workspace ' +
               '(como @equitel.com.co), donde la organización la tiene bloqueada.\n\n' +
               'Solución: entra a aistudio.google.com/apikey con tu cuenta PERSONAL de Gmail ' +
               '(la misma del Sheet), crea una key nueva ahí y vuelve a configurarla en el menú.\n\n' +
               'Detalle técnico: ' + detalle429
      };
    }
    return {
      ok: false,
      error: 'Gemini respondió "límite alcanzado" en todos los modelos.\n\n' +
             'Si acabas de crear la key, espera 2–3 minutos (a veces tarda en activarse) y prueba otra vez. ' +
             'Si vuelve a pasar, corre el menú → 🩺 Diagnóstico de Gemini.\n\n' +
             'Detalle técnico: ' + detalle429
    };
  }

  return { ok: false, error: 'No pude contactar a Gemini.\n\n' + ultimoError };
}

/** Guarda la API key (llamado desde el menú o desde la app) */
function guardarApiKey(key) {
  key = String(key || '').trim();
  if (!key) throw new Error('La API key no puede estar vacía.');
  PropertiesService.getScriptProperties().setProperty(PROP_API_KEY, key);
  PropertiesService.getScriptProperties().deleteProperty(PROP_MODELO_OK);
  return true;
}

/** Prueba rápida de conexión (sin imagen) */
function probarGemini() {
  var key = getApiKey_();
  if (!key) return { ok: false, error: 'Todavía no has configurado la API key.' };
  var res = llamarGemini_({
    contents: [{ role: 'user', parts: [{ text: 'Responde exactamente: OK' }] }],
    generationConfig: { temperature: 0, maxOutputTokens: 16 }
  }, key);
  if (res.ok) return { ok: true, mensaje: 'Conexión correcta usando el modelo ' + res.modelo + '.' };
  return res;
}

/** Devuelve el método de pago solo si coincide con la lista de Config */
function normalizarMetodo_(valor, lista) {
  var v = String(valor || '').trim();
  if (!v) return '';
  for (var i = 0; i < lista.length; i++) {
    if (normalizar_(lista[i]) === normalizar_(v)) return lista[i];
  }
  for (var j = 0; j < lista.length; j++) {
    if (normalizar_(lista[j]).indexOf(normalizar_(v)) > -1 || normalizar_(v).indexOf(normalizar_(lista[j])) > -1) return lista[j];
  }
  return '';
}


// ------------------------------------------------------------
//  Diagnóstico
// ------------------------------------------------------------

/** Convierte el JSON de error de Google en algo legible */
function extraerError_(body) {
  try {
    var j = JSON.parse(body);
    var e = j.error || {};
    var txt = (e.status ? e.status + ' — ' : '') + (e.message || '');
    (e.details || []).forEach(function (d) {
      (d.violations || []).forEach(function (v) {
        txt += '\n      · ' + (v.quotaMetric || v.quotaId || '?') +
               '  →  límite: ' + (v.quotaValue !== undefined ? v.quotaValue : '?');
      });
      if (d.retryDelay) txt += '\n      · reintentar en ' + d.retryDelay;
    });
    return txt || body.slice(0, 300);
  } catch (x) {
    return String(body).slice(0, 300);
  }
}

/** ¿El 429 dice que la cuota es 0 (no que se agotó)? */
function cuotaEnCero_(body) {
  try {
    var j = JSON.parse(body);
    var cero = false;
    ((j.error || {}).details || []).forEach(function (d) {
      (d.violations || []).forEach(function (v) {
        if (String(v.quotaValue) === '0') cero = true;
      });
    });
    if (cero) return true;
  } catch (x) { }
  return /limit:\s*0\b/i.test(String(body));
}

/**
 * Revisa la API key de punta a punta y devuelve un informe en texto.
 * Menú → 🩺 Diagnóstico de Gemini
 */
function diagnosticoGemini() {
  var key = getApiKey_();
  var L = [];
  L.push('=== DIAGNÓSTICO DE GEMINI ===');
  L.push('Fecha: ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/Bogota', 'yyyy-MM-dd HH:mm'));
  L.push('');

  if (!key) {
    L.push('❌ No hay API key configurada.');
    L.push('   Menú → 🔑 Configurar API key de Gemini');
    return L.join('\n');
  }
  L.push('API key: ' + key.slice(0, 6) + '…' + key.slice(-4) + '  (' + key.length + ' caracteres)');
  if (key.indexOf('AIza') !== 0 && key.indexOf('AQ.') !== 0) {
    L.push('⚠️  Formato de key poco común. Las de AI Studio empiezan por "AIza" o por "AQ.".');
  }
  L.push('');

  // 1) ¿Qué modelos ve esta key?
  L.push('--- 1. Modelos disponibles para tu key ---');
  var disponibles = [];
  try {
    var r = UrlFetchApp.fetch(
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key),
      { muteHttpExceptions: true });
    L.push('HTTP ' + r.getResponseCode());
    if (r.getResponseCode() === 200) {
      disponibles = (JSON.parse(r.getContentText()).models || [])
        .filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') > -1; })
        .map(function (m) { return String(m.name).replace('models/', ''); });
      var flash = disponibles.filter(function (n) { return n.indexOf('flash') > -1 && n.indexOf('image') === -1 && n.indexOf('tts') === -1; });
      L.push('Total con generateContent: ' + disponibles.length);
      L.push('Modelos "flash" (los que usa la app):');
      L.push('   ' + (flash.length ? flash.join(', ') : '(ninguno)'));
    } else {
      L.push(extraerError_(r.getContentText()));
    }
  } catch (e) {
    L.push('Error de red: ' + e);
  }
  L.push('');

  // 2) Probar de verdad cada candidato
  L.push('--- 2. Prueba real de generación ---');
  var candidatos = [];
  MODELOS_GEMINI.forEach(function (m) { if (candidatos.indexOf(m) === -1) candidatos.push(m); });
  disponibles.forEach(function (m) {
    if (m.indexOf('flash') > -1 && m.indexOf('tts') === -1 && m.indexOf('image') === -1 &&
        m.indexOf('audio') === -1 && m.indexOf('omni') === -1 &&
        candidatos.indexOf(m) === -1 && candidatos.length < 10) candidatos.push(m);
  });

  var ganador = '';
  candidatos.forEach(function (modelo) {
    if (ganador) { L.push('   ' + modelo + ' → (omitido, ya funcionó otro)'); return; }
    try {
      var resp = UrlFetchApp.fetch(
        GEMINI_BASE + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(key),
        {
          method: 'post', contentType: 'application/json',
          payload: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Di OK' }] }],
            generationConfig: { temperature: 0, maxOutputTokens: 8 }
          }),
          muteHttpExceptions: true
        });
      var c = resp.getResponseCode();
      if (c === 200) { ganador = modelo; L.push('   ✅ ' + modelo + ' → HTTP 200, FUNCIONA'); }
      else L.push('   ❌ ' + modelo + ' → HTTP ' + c + '  ' + extraerError_(resp.getContentText()));
    } catch (e) {
      L.push('   ❌ ' + modelo + ' → error de red: ' + e);
    }
  });
  L.push('');

  // 3) Veredicto
  L.push('--- 3. Veredicto ---');
  if (ganador) {
    PropertiesService.getScriptProperties().setProperty(PROP_MODELO_OK, ganador);
    setAjuste_('Modelo Gemini', ganador);
    L.push('✅ Todo bien. La app va a usar: ' + ganador);
    L.push('   (lo dejé guardado como modelo preferido y escrito en la hoja Config)');
  } else {
    var texto = L.join('\n');
    if (/limit:\s*0/i.test(texto) || /límite: 0/.test(texto)) {
      L.push('❌ CUOTA EN CERO — no es que hayas gastado el cupo, es que tu key nunca tuvo cupo.');
      L.push('');
      L.push('   Esto pasa cuando la API key se crea desde una cuenta de Google Workspace');
      L.push('   corporativa (ej. @equitel.com.co): la organización tiene bloqueada la capa');
      L.push('   gratuita de la Gemini API en sus proyectos de Google Cloud.');
      L.push('');
      L.push('   SOLUCIÓN:');
      L.push('   1. Cierra sesión o abre una ventana de incógnito.');
      L.push('   2. Entra a https://aistudio.google.com/apikey con tu cuenta PERSONAL de Gmail');
      L.push('      (la misma dueña de este Sheet).');
      L.push('   3. Create API key → en un proyecto nuevo.');
      L.push('   4. Menú → 🔑 Configurar API key de Gemini y pega la nueva.');
    } else if (/RESOURCE_EXHAUSTED|429/.test(texto)) {
      L.push('❌ Todos los modelos responden 429.');
      L.push('   Si la key es recién creada, espera 2–3 minutos y repite el diagnóstico:');
      L.push('   a veces tarda en propagarse. Si sigue igual, crea la key con tu cuenta personal.');
    } else if (/API_KEY_INVALID|API key not valid/i.test(texto)) {
      L.push('❌ La key no es válida. Vuelve a copiarla completa desde AI Studio.');
    } else if (/SERVICE_DISABLED|has not been used/i.test(texto)) {
      L.push('❌ Falta habilitar la "Generative Language API" en el proyecto de la key.');
      L.push('   Lo más rápido es crear una key nueva desde aistudio.google.com/apikey.');
    } else {
      L.push('❌ Ningún modelo respondió. Revisa el detalle de arriba.');
    }
  }
  L.push('');
  L.push('Mientras tanto la app funciona igual registrando los gastos a mano (botón ✏️).');
  return L.join('\n');
}


// ===============================================================
//  04_Analisis.gs
// ===============================================================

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


// ===============================================================
//  05_WebApp.gs
// ===============================================================

/**
 * ============================================================
 *  CUENTAS PERSONALES — Punto de entrada de la app móvil
 * ============================================================
 */

/**
 * Deja que la app se pueda mostrar dentro de un iframe.
 * Lo necesita el cascarón PWA de GitHub Pages: sin esto Apps Script manda
 * X-Frame-Options y el iframe sale en blanco.
 */
function permitirIframe_(salida) {
  try { salida.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL); } catch (e) { }
  return salida;
}

/**
 * Añade metaetiquetas sin arriesgarse.
 *
 * addMetaTag() solo acepta una lista blanca de Google que cambia con el tiempo:
 * cualquier otra lanza "La metaetiqueta que especificaste no se admite en este
 * contexto" y tumba la app entera con un Exception en pantalla. Como son puro
 * adorno (salvo viewport), las agregamos una por una y nos tragamos el error.
 */
function metasMoviles_(salida) {
  var metas = [
    ['viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'],
    ['apple-mobile-web-app-capable', 'yes'],
    ['mobile-web-app-capable', 'yes'],
    ['apple-mobile-web-app-title', 'Mis Cuentas'],
    ['apple-mobile-web-app-status-bar-style', 'black-translucent'],
    ['theme-color', '#1a73e8']
  ];
  for (var i = 0; i < metas.length; i++) {
    try { salida.addMetaTag(metas[i][0], metas[i][1]); } catch (err) { /* no admitida */ }
  }
  return salida;
}

function doGet(e) {
  // Sin token válido no se ve nada: solo la pantalla de PIN.
  if (!accesoValido_(e)) return pantallaBloqueo_();

  var plantilla = HtmlService.createTemplateFromFile('index');
  plantilla.token = getToken_();
  plantilla.icono = getIconoUrl_();
  return permitirIframe_(conIcono_(metasMoviles_(plantilla.evaluate().setTitle('Mis Cuentas'))));
}

/** URL pública de la web app, ya con el token (para el menú y el QR) */
function getUrlWebApp() {
  return urlConToken();
}

/**
 * Verifica que la estructura exista; si no, la crea.
 * La app lo llama al abrir para que nunca falle en un Sheet nuevo.
 */
function asegurarEstructura() {
  var ss = SpreadsheetApp.getActive();
  var faltan = [HOJAS.MOV, HOJAS.CONFIG, HOJAS.HIST, HOJAS.MES, HOJAS.ELIM]
    .filter(function (n) { return !ss.getSheetByName(n); });
  if (faltan.length) instalarEstructura();
  return true;
}

/** Wrapper que la app llama al abrir */
function iniciarApp(k) {
  verificarAcceso_(k);
  asegurarEstructura();
  var d = datosIniciales();
  d.resumen = resumenMes(d.mesActual);
  d.ultimos = ultimosMovimientos(15);
  return d;
}

/** Guardar + refrescar en una sola llamada (menos viajes desde el celular) */
function guardarYRefrescar(movs, imagen, k) {
  verificarAcceso_(k);
  var r = guardarMovimientos(movs, imagen);
  r.resumen = resumenMes(r.mes);
  r.ultimos = ultimosMovimientos(15);
  return r;
}

function borrarYRefrescar(id, mes, k) {
  verificarAcceso_(k);
  var r = borrarMovimiento(id);
  r.resumen = resumenMes(mes);
  r.ultimos = ultimosMovimientos(15);
  return r;
}

/** Análisis resumido para mostrar dentro de la app */
function analisisResumido(k) {
  verificarAcceso_(k);
  var r = recalcularAnalisis();
  var sh = hoja_(HOJAS.ELIM);
  var vals = sh.getDataRange().getValues();
  var items = [];
  var enTabla = false;
  for (var i = 0; i < vals.length && items.length < 12; i++) {
    var fila = vals[i];
    var a = String(fila[0] || '');
    if (a.indexOf('1️⃣') === 0) { enTabla = true; i++; continue; }   // saltar encabezado
    if (!enTabla) continue;
    if (a.indexOf('2️⃣') === 0) break;
    if (a === 'Concepto' || a === '') continue;
    if (typeof fila[7] !== 'number') continue;
    items.push({
      concepto: a,
      tipo: String(fila[1] || ''),
      costoMensual: Number(fila[4]) || 0,
      recomendacion: String(fila[6] || ''),
      ahorro: Number(fila[7]) || 0
    });
  }
  return {
    ok: true,
    ahorroMensual: r.ahorroMensual || 0,
    ahorroAnual: (r.ahorroMensual || 0) * 12,
    items: items,
    moneda: getMoneda_()
  };
}


// ===============================================================
//  06_Menu.gs
// ===============================================================

/**
 * ============================================================
 *  CUENTAS PERSONALES — Menú dentro de Google Sheets
 * ============================================================
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('💰 Cuentas Personales')
    .addItem('🔧  Instalar / actualizar estructura', 'menuInstalar')
    .addSeparator()
    .addItem('🔑  Configurar API key de Gemini', 'menuApiKey')
    .addItem('🧪  Probar conexión con Gemini', 'menuProbarGemini')
    .addItem('🩺  Diagnóstico de Gemini', 'menuDiagnostico')
    .addSeparator()
    .addItem('✂️  Recalcular "Qué Eliminar"', 'menuRecalcular')
    .addItem('🎨  Instalar el ícono de la app', 'menuIcono')
    .addItem('🔗  Registrar la URL de la app', 'menuUrlApp')
    .addItem('📱  Abrir la app en el celular', 'menuAbrirApp')
    .addItem('🔐  Ver / cambiar el PIN', 'menuPin')
    .addItem('🔁  Generar enlace nuevo', 'menuRotarToken')
    .addSeparator()
    .addItem('⏰  Activar recálculo automático diario', 'menuActivarTrigger')
    .addItem('🛑  Desactivar recálculo automático', 'menuDesactivarTrigger')
    .addToUi();
}

function menuInstalar() {
  var ui = SpreadsheetApp.getUi();
  instalarEstructura();
  ui.alert('Listo ✅',
    'Se crearon/actualizaron las hojas:\n\n' +
    '• Gastos Mensuales — tablero del mes\n' +
    '• Histórico por Tipo — 13 meses por categoría\n' +
    '• Qué Eliminar — oportunidades de ahorro\n' +
    '• Movimientos — la base de datos\n' +
    '• Config — categorías, presupuestos y reglas\n\n' +
    'Siguiente paso: configura tu API key de Gemini.',
    ui.ButtonSet.OK);
}

function menuApiKey() {
  var ui = SpreadsheetApp.getUi();
  var actual = getApiKey_();
  var r = ui.prompt(
    'API key de Gemini',
    'Pega aquí tu API key (gratis en https://aistudio.google.com/apikey).' +
    (actual ? '\n\nYa tienes una configurada; si pegas otra la reemplaza.' : ''),
    ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var key = r.getResponseText().trim();
  if (!key) { ui.alert('No escribiste nada.'); return; }
  guardarApiKey(key);
  var t = probarGemini();
  ui.alert(t.ok ? 'Guardada ✅' : 'Guardada, pero…', t.ok ? t.mensaje : t.error, ui.ButtonSet.OK);
}

function menuProbarGemini() {
  var t = probarGemini();
  SpreadsheetApp.getUi().alert(t.ok ? '✅ Todo bien' : '⚠️ Problema', t.ok ? t.mensaje : t.error,
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function menuDiagnostico() {
  var informe = diagnosticoGemini();
  var html = HtmlService.createHtmlOutput(
    '<div style="font-family:Roboto,Arial,sans-serif;padding:14px">' +
    '<p style="margin:0 0 10px;color:#5f6368;font-size:13px">' +
    'Copia este informe si necesitas ayuda para interpretarlo.</p>' +
    '<textarea readonly onclick="this.select()" style="width:100%;height:390px;font-family:' +
    'Consolas,Menlo,monospace;font-size:11.5px;border:1px solid #dadce0;border-radius:8px;' +
    'padding:10px;white-space:pre;overflow:auto">' +
    informe.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
    '</textarea></div>')
    .setWidth(680).setHeight(480);
  SpreadsheetApp.getUi().showModalDialog(html, '🩺 Diagnóstico de Gemini');
}

function menuRecalcular() {
  var r = recalcularAnalisis();
  SpreadsheetApp.getActive().setActiveSheet(hoja_(HOJAS.ELIM));
  SpreadsheetApp.getActive().toast(
    r.hallazgos + ' oportunidades encontradas.', 'Análisis actualizado', 5);
}

function menuAbrirApp() {
  var ui = SpreadsheetApp.getUi();
  var url = urlConToken();
  if (!url) {
    ui.alert('Todavía no has desplegado la app',
      'Editor de Apps Script → Implementar → Nueva implementación → Aplicación web\n\n' +
      '  • Ejecutar como: Yo\n' +
      '  • Quién tiene acceso: CUALQUIER PERSONA\n\n' +
      'Tranquilo: el enlace lleva un token secreto de 32 caracteres y quien no lo tenga ' +
      'solo ve una pantalla de PIN.\n\n' +
      'Si YA la desplegaste, usa el menú → 🔗 Registrar la URL de la app.',
      ui.ButtonSet.OK);
    return;
  }
  var pin = getPin_();
  var confiable = urlEsConfiable_();
  var aviso = confiable ? '' :
    '<div style="background:#fce8e6;border-left:3px solid #c5221f;color:#8c1d18;' +
    'padding:9px 11px;border-radius:6px;font-size:11.5px;text-align:left;margin-bottom:10px;line-height:1.5">' +
    '<b>Esta URL la adivinó el script</b> y puede apuntar a un despliegue viejo ' +
    '(es la causa del error "No se pudo abrir el archivo"). Cierra esto y usa ' +
    'el menú → <b>🔗 Registrar la URL de la app</b> para pegar la real.</div>';

  var html = HtmlService.createHtmlOutput(
    '<style>' +
    'body{font-family:Google Sans,Roboto,Arial,sans-serif;margin:0;padding:18px;color:#202124;text-align:center}' +
    'img{border-radius:12px;border:1px solid #dadce0}' +
    'input{width:100%;padding:8px;border:1px solid #dadce0;border-radius:8px;font-size:10px;margin-top:10px}' +
    '.pin{font-size:30px;font-weight:700;letter-spacing:7px;color:#1a73e8;background:#e8f0fe;' +
    'padding:10px;border-radius:12px;margin:6px 0 2px}' +
    '.lbl{font-size:11px;color:#5f6368;text-transform:uppercase;letter-spacing:.5px}' +
    '.pasos{text-align:left;font-size:12px;color:#3c4043;background:#f1f3f4;border-radius:10px;' +
    'padding:12px 14px;margin-top:14px;line-height:1.65}' +
    '.abrir{display:inline-block;background:#1a73e8;color:#fff;padding:9px 22px;border-radius:18px;' +
    'text-decoration:none;font-size:13px;margin-top:12px}' +
    '</style>' + aviso +
    '<img src="https://api.qrserver.com/v1/create-qr-code/?size=210x210&data=' +
    encodeURIComponent(url) + '" width="210" height="210" alt="QR">' +
    '<input value="' + url + '" readonly onclick="this.select()">' +
    '<div style="margin-top:14px"><div class="lbl">PIN de respaldo</div>' +
    '<div class="pin">' + pin + '</div>' +
    '<div style="font-size:11px;color:#80868b">Solo lo necesitas si abres el enlace sin el token</div></div>' +
    '<div class="pasos"><b>Para instalarla:</b><br>' +
    '1. Escanea el QR con el celular.<br>' +
    '2. Debe abrir la app directamente, sin pedir cuenta.<br>' +
    '3. Android: ⋮ → <i>Agregar a la pantalla principal</i>.<br>' +
    '&nbsp;&nbsp;&nbsp;iPhone: Compartir → <i>Agregar a inicio</i>.<br><br>' +
    '<b>Ojo:</b> ese enlace es la llave. No lo compartas ni lo publiques. ' +
    'Si se te escapa, usa el menú → 🔁 Generar enlace nuevo.</div>' +
    '<a class="abrir" href="' + url + '" target="_blank">Abrir en este computador</a>')
    .setWidth(320).setHeight(620);
  ui.showModalDialog(html, '📱 Mis Cuentas');
}

function menuIcono() {
  var ui = SpreadsheetApp.getUi();
  try {
    var url = instalarIcono();
    var html = HtmlService.createHtmlOutput(
      '<div style="font-family:Google Sans,Roboto,Arial,sans-serif;padding:20px;text-align:center">' +
      '<img src="' + url + '" width="110" height="110" style="border-radius:24px;box-shadow:0 3px 12px rgba(0,0,0,.2)"><br>' +
      '<p style="margin:16px 0 6px;font-weight:600;font-size:15px">Ícono instalado ✅</p>' +
      '<p style="margin:0;font-size:12.5px;color:#5f6368;line-height:1.6;text-align:left">' +
      'Falta un paso para que el celular lo tome:<br><br>' +
      '<b>1.</b> Implementar → Administrar las implementaciones → ✏️ → <b>Versión: Nueva</b> → Implementar.<br>' +
      '<b>2.</b> En el celular, <b>borra el acceso directo viejo</b> (mantén pulsado → Quitar).<br>' +
      '<b>3.</b> Abre la app, ⋮ → Agregar a la pantalla principal.<br><br>' +
      'El paso 2 es clave: Android guarda en caché el ícono del acceso directo y no lo actualiza solo.' +
      '</p></div>').setWidth(340).setHeight(420);
    ui.showModalDialog(html, '🎨 Ícono de la app');
  } catch (e) {
    ui.alert('No se pudo instalar el ícono', e.message, ui.ButtonSet.OK);
  }
}

function menuUrlApp() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('URL de la app',
    'En el editor de Apps Script:\n' +
    'Implementar → Administrar las implementaciones → botón "Copiar" que está\n' +
    'debajo de "App web → URL".\n\n' +
    'Pégala aquí. Debe terminar en /exec\n\n' +
    'Por qué a mano: Apps Script a veces reporta la URL de un despliegue viejo,\n' +
    'y esa es justo la que da "No se pudo abrir el archivo en este momento".',
    ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  try {
    setUrlApp(r.getResponseText());
    ui.alert('URL registrada ✅', 'Ahora abre el menú → 📱 Abrir la app en el celular.', ui.ButtonSet.OK);
    menuAbrirApp();
  } catch (e) {
    ui.alert('No se pudo guardar', e.message, ui.ButtonSet.OK);
  }
}

function menuPin() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('PIN de la app',
    'Tu PIN actual es: ' + getPin_() + '\n\n' +
    'Escribe uno nuevo (4 a 8 dígitos) o cancela para dejarlo como está.',
    ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  try {
    setPin(r.getResponseText());
    ui.alert('PIN actualizado ✅');
  } catch (e) {
    ui.alert('No se pudo', e.message, ui.ButtonSet.OK);
  }
}

function menuRotarToken() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.alert('Generar enlace nuevo',
    'Esto invalida el enlace actual en TODOS tus dispositivos: vas a tener que volver a ' +
    'guardar el ícono en el celular.\n\n¿Seguimos?',
    ui.ButtonSet.YES_NO);
  if (r !== ui.Button.YES) return;
  rotarToken();
  menuAbrirApp();
}

function menuActivarTrigger() {
  menuDesactivarTrigger();
  ScriptApp.newTrigger('recalcularAnalisis').timeBased().atHour(6).everyDays(1).create();
  SpreadsheetApp.getActive().toast('El análisis se actualizará solo cada mañana.', 'Listo', 5);
}

function menuDesactivarTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'recalcularAnalisis') ScriptApp.deleteTrigger(t);
  });
}


// ===============================================================
//  07_Acceso.gs
// ===============================================================

/**
 * ============================================================
 *  CUENTAS PERSONALES — Acceso por enlace secreto + PIN
 * ============================================================
 *  Con la app desplegada como "Cualquier persona con el enlace",
 *  el celular ya no necesita estar logueado con la cuenta correcta
 *  (que es lo que provoca el error "No se pudo abrir el archivo").
 *
 *  A cambio, la app se protege sola:
 *   • Un TOKEN aleatorio de 32 caracteres viaja en la URL (?k=...).
 *     Ese es el enlace que guardas en la pantalla de inicio.
 *   • Si alguien abre la URL sin token, ve una pantalla de PIN.
 *   • Todas las funciones que leen o escriben datos verifican el
 *     token, así que la pantalla de PIN no sirve de puerta trasera.
 *   • 10 intentos fallidos de PIN → bloqueo de 15 minutos.
 * ============================================================
 */

var PROP_TOKEN = 'APP_TOKEN';
var PROP_PIN = 'APP_PIN';
var PROP_URL_APP = 'APP_URL_BASE';

// ------------------------------------------------------------
//  Token y PIN
// ------------------------------------------------------------

function generarToken_(n) {
  var abc = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var s = '';
  var semilla = Utilities.getUuid().replace(/-/g, '');
  for (var i = 0; i < n; i++) {
    var x = (semilla.charCodeAt(i % semilla.length) + Math.floor(Math.random() * 4096)) % abc.length;
    s += abc.charAt(x);
  }
  return s;
}

function getToken_() {
  var p = PropertiesService.getScriptProperties();
  var t = p.getProperty(PROP_TOKEN);
  if (!t) { t = generarToken_(32); p.setProperty(PROP_TOKEN, t); }
  return t;
}

function getPin_() {
  var p = PropertiesService.getScriptProperties();
  var v = p.getProperty(PROP_PIN);
  if (!v) {
    v = String(Math.floor(100000 + Math.random() * 900000));
    p.setProperty(PROP_PIN, v);
  }
  return v;
}

/** Cambia el PIN (4 a 8 dígitos) */
function setPin(pin) {
  pin = String(pin || '').replace(/\D/g, '');
  if (pin.length < 4 || pin.length > 8) throw new Error('El PIN debe tener entre 4 y 8 dígitos.');
  PropertiesService.getScriptProperties().setProperty(PROP_PIN, pin);
  return true;
}

/** Genera un token nuevo: invalida el enlace viejo en todos los dispositivos */
function rotarToken() {
  var t = generarToken_(32);
  PropertiesService.getScriptProperties().setProperty(PROP_TOKEN, t);
  return urlConToken();
}

/**
 * URL base de la app.
 *
 * OJO: ScriptApp.getService().getUrl() NO es de fiar. Cuando se llama desde el
 * menú de Sheets (no desde una petición web) Google suele devolver la URL de un
 * despliegue viejo o archivado, y esa URL da "No se pudo abrir el archivo en
 * este momento" aunque el despliegue actual esté perfecto.
 *
 * Por eso mandamos la URL que el usuario registró a mano desde
 * Implementar → Administrar implementaciones. Solo si no hay ninguna
 * registrada caemos en la detección automática.
 */
function getUrlBase_() {
  var guardada = PropertiesService.getScriptProperties().getProperty(PROP_URL_APP);
  if (guardada) return guardada;
  try { return ScriptApp.getService().getUrl() || ''; } catch (e) { return ''; }
}

/** ¿La URL la registró el usuario, o la adivinó el script? */
function urlEsConfiable_() {
  return !!PropertiesService.getScriptProperties().getProperty(PROP_URL_APP);
}

/** Guarda la URL copiada de "Administrar las implementaciones" */
function setUrlApp(url) {
  url = String(url || '').trim().split('?')[0].split('#')[0];
  if (!/^https:\/\/script\.google\.com\/macros\/(u\/\d+\/)?s\/[A-Za-z0-9_-]{20,}\/exec$/.test(url)) {
    throw new Error('Esa no parece la URL de la app.\n\nDebe verse así:\n' +
      'https://script.google.com/macros/s/AKfy…/exec\n\n' +
      'Cópiala del botón "Copiar" que está debajo de "App web → URL" en ' +
      'Implementar → Administrar las implementaciones.');
  }
  // Quitamos el /u/N/: con acceso "Cualquier persona" estorba más que ayuda
  url = url.replace(/\/macros\/u\/\d+\/s\//, '/macros/s/');
  PropertiesService.getScriptProperties().setProperty(PROP_URL_APP, url);
  return urlConToken();
}

/** La URL que hay que guardar en la pantalla de inicio */
function urlConToken() {
  var base = getUrlBase_();
  if (!base) return '';
  return base + '?k=' + getToken_();
}

// ------------------------------------------------------------
//  Verificación
// ------------------------------------------------------------

/** ¿La petición trae el token bueno? */
function accesoValido_(e) {
  var k = e && e.parameter ? String(e.parameter.k || '') : '';
  return !!k && k === getToken_();
}

/** Guardia para las funciones que llama la app desde el celular */
function verificarAcceso_(k) {
  if (String(k || '') !== getToken_()) {
    throw new Error('Sesión no válida. Vuelve a abrir la app desde el ícono de tu pantalla de inicio.');
  }
  return true;
}

/** Pantalla de PIN → si acierta, devuelve la URL con token */
function verificarPin(pin) {
  var cache = CacheService.getScriptCache();
  var fallos = Number(cache.get('pin_fallos') || 0);
  if (fallos >= 10) {
    return { ok: false, error: 'Demasiados intentos fallidos. Espera 15 minutos.' };
  }
  if (String(pin || '').replace(/\D/g, '') === getPin_()) {
    cache.remove('pin_fallos');
    return { ok: true, url: urlConToken() };
  }
  cache.put('pin_fallos', String(fallos + 1), 900);
  return { ok: false, error: 'PIN incorrecto. Te quedan ' + (10 - fallos - 1) + ' intentos.' };
}

// ------------------------------------------------------------
//  Pantalla de bloqueo
// ------------------------------------------------------------

function pantallaBloqueo_() {
  var html =
    '<!DOCTYPE html><html lang="es"><head><base target="_top"><meta charset="utf-8">' +
    '<style>' +
    '*{box-sizing:border-box}' +
    'body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
    'background:linear-gradient(135deg,#1a73e8,#4285f4);' +
    "font-family:'Google Sans',Roboto,-apple-system,Arial,sans-serif;padding:20px}" +
    '.c{background:#fff;border-radius:22px;padding:32px 26px;width:100%;max-width:330px;' +
    'text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.22)}' +
    '.i{font-size:44px;margin-bottom:6px}' +
    'h1{font-size:20px;margin:0 0 4px;color:#202124}' +
    'p{font-size:13px;color:#5f6368;margin:0 0 22px;line-height:1.5}' +
    'input{width:100%;padding:16px;font-size:30px;text-align:center;letter-spacing:9px;' +
    'border:2px solid #dadce0;border-radius:14px;outline:none;font-family:inherit;color:#1a73e8;font-weight:700}' +
    'input:focus{border-color:#1a73e8;background:#e8f0fe}' +
    'button{width:100%;margin-top:14px;padding:15px;font-size:16px;font-weight:600;border:none;' +
    'border-radius:14px;background:#1a73e8;color:#fff;font-family:inherit;cursor:pointer}' +
    'button:disabled{opacity:.5}' +
    '.e{color:#c5221f;font-size:13px;margin-top:12px;min-height:18px}' +
    '.n{font-size:11px;color:#80868b;margin-top:20px;line-height:1.5}' +
    '</style></head><body><div class="c">' +
    '<div class="i">🔒</div><h1>Mis Cuentas</h1>' +
    '<p>Escribe tu PIN para entrar</p>' +
    '<input id="p" type="tel" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••••">' +
    '<button id="b" onclick="ir()">Entrar</button>' +
    '<div class="e" id="e"></div>' +
    '<div class="n">Después de entrar, guarda la página en tu pantalla de inicio: así no vuelve a pedirte el PIN.</div>' +
    '</div><script>' +
    'var p=document.getElementById("p");p.focus();' +
    'p.addEventListener("keydown",function(ev){if(ev.key==="Enter")ir();});' +
    'function ir(){' +
    'var v=p.value.replace(/\\D/g,"");' +
    'if(v.length<4){document.getElementById("e").textContent="Escribe el PIN completo.";return;}' +
    'document.getElementById("b").disabled=true;' +
    'document.getElementById("e").textContent="Verificando…";' +
    'google.script.run.withSuccessHandler(function(r){' +
    'if(r.ok){if(window.top===window.self){window.top.location.href=r.url;}else{window.location.href=r.url;}}' +
    'else{document.getElementById("e").textContent=r.error;' +
    'document.getElementById("b").disabled=false;p.value="";p.focus();}})' +
    '.withFailureHandler(function(err){' +
    'document.getElementById("e").textContent="Error: "+err.message;' +
    'document.getElementById("b").disabled=false;})' +
    '.verificarPin(v);}' +
    '</scr' + 'ipt></body></html>';

  return permitirIframe_(conIcono_(metasMoviles_(HtmlService.createHtmlOutput(html).setTitle('Mis Cuentas'))));
}


// ===============================================================
//  08_Icono.gs
// ===============================================================

/**
 * ============================================================
 *  CUENTAS PERSONALES — Ícono de la app
 * ============================================================
 *  Android y iOS toman el ícono del acceso directo del favicon
 *  de la página. Como Apps Script sirve la app dentro de un
 *  iframe, un <link rel="icon"> dentro del HTML no sirve: hay
 *  que usar HtmlOutput.setFaviconUrl(), que pide una URL pública.
 *
 *  instalarIcono() sube el PNG a tu Drive, lo comparte por enlace
 *  (es solo un dibujo, no lleva datos) y guarda la URL.
 * ============================================================
 */

var PROP_ICONO_URL = 'APP_ICONO_URL';
var PROP_ICONO_ID = 'APP_ICONO_ID';
var ICONO_NOMBRE = 'icono-mis-cuentas.png';

/** PNG 256x256 del ícono, en base64 */
var ICONO_B64 =
  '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';

/** Sube el ícono a Drive y devuelve su URL pública */
function instalarIcono() {
  var props = PropertiesService.getScriptProperties();
  var blob = Utilities.newBlob(Utilities.base64Decode(ICONO_B64), 'image/png', ICONO_NOMBRE);

  var id = props.getProperty(PROP_ICONO_ID);
  var archivo = null;
  if (id) {
    try { archivo = DriveApp.getFileById(id); } catch (e) { archivo = null; }
  }
  if (archivo) {
    try { archivo.setTrashed(true); } catch (e) { }
    archivo = null;
  }
  archivo = DriveApp.createFile(blob);

  try {
    archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    throw new Error('No pude compartir el ícono por enlace. Si tu cuenta tiene restricciones ' +
      'de uso compartido, ábrelo en Drive ("' + ICONO_NOMBRE + '") y compártelo con ' +
      '"Cualquier persona con el enlace". Detalle: ' + e.message);
  }

  var url = 'https://lh3.googleusercontent.com/d/' + archivo.getId();
  props.setProperty(PROP_ICONO_ID, archivo.getId());
  props.setProperty(PROP_ICONO_URL, url);
  return url;
}

function getIconoUrl_() {
  return PropertiesService.getScriptProperties().getProperty(PROP_ICONO_URL) || '';
}

/** Le pone el favicon a la página, si ya está instalado */
function conIcono_(salida) {
  var url = getIconoUrl_();
  if (url) { try { salida.setFaviconUrl(url); } catch (e) { } }
  return salida;
}

