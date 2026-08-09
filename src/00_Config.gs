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
