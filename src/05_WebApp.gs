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
