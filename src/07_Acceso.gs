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
