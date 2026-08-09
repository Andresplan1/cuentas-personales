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
