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
