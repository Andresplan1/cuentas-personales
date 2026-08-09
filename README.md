# 💰 Cuentas Personales

App de gastos personales para el celular. **Tomas una foto de la factura y queda registrada.**

Backend: Google Sheets. Interfaz: web app de Google Apps Script (se instala como ícono en el celular).
Lectura de facturas: Gemini (capa gratuita). **Costo total: $0.**

---

## Qué hace

Registra **lo que sale y lo que entra**: gastos y también sueldo, primas, freelance o cualquier ingreso. Así ves de dónde viene cada peso y en qué se va.

| Hoja | Para qué sirve |
|---|---|
| **Resumen Mensual** | Entró / Salió / Te queda / % que ahorras. Luego el desglose de ingresos por categoría y el de gastos, cada uno con su **% de lo que entró**, presupuesto vs. real, top 10 comercios y el detalle del mes. |
| **Histórico por Tipo** | 13 meses × categorías en tres bloques: gastos, ingresos y balance, con promedio, desviación vs. promedio y minigráfico de tendencia. Los meses se corren solos. |
| **Qué Eliminar** | El análisis de ahorro: suscripciones detectadas, cargos que dejaste de usar pero siguen cobrando, gastos hormiga, servicios que se solapan y alertas de presupuesto. Con ahorro estimado mensual y anual. |
| **Movimientos** | La base de datos en formato largo. Una fila por gasto. Es la fuente de todo lo demás. |
| **Config** | Categorías, presupuestos, métodos de pago, reglas de auto-categorización y ajustes. Todo editable. |

Desde el celular la app tiene tres pestañas: **Registrar**, **Este mes** y **Ahorro**.

---

## Instalación (15 minutos, una sola vez)

### Paso 1 — Abre el editor de Apps Script

En tu Google Sheet: **Extensiones → Apps Script**.

### Paso 2 — Pega el código

**Opción rápida (recomendada): solo 2 archivos.**

1. Borra todo lo que haya en `Código.gs` y pega el contenido de **`bundle/Codigo.gs`**.
2. Clic en **+ → HTML**, nómbralo exactamente **`index`** (sin `.html`), borra lo que traiga y pega **`bundle/index.html`**.
3. Guarda (💾).

**Opción para desarrollar desde GitHub:** mira la sección [Trabajar desde GitHub](#trabajar-desde-github-con-clasp) más abajo.

### Paso 3 — Ajusta la zona horaria

En el editor: ⚙️ **Configuración del proyecto** → zona horaria **(GMT-05:00) Bogotá**.

### Paso 4 — Crea la estructura

Vuelve al Sheet y **recárgalo** (F5). Aparece el menú **💰 Cuentas Personales**.

**💰 Cuentas Personales → 🔧 Instalar / actualizar estructura**

Google te va a pedir permisos la primera vez: *Revisar permisos → tu cuenta → Configuración avanzada → Ir a (nombre del proyecto) → Permitir*. Sale la advertencia de "app no verificada" porque el script es tuyo y no está publicado en la tienda de Google; es normal.

En unos segundos quedan creadas las 5 hojas.

### Paso 5 — API key de Gemini (gratis, sin tarjeta)

1. Entra a **https://aistudio.google.com/apikey**
2. **Create API key** → cópiala.
3. En el Sheet: **💰 Cuentas Personales → 🔑 Configurar API key de Gemini** → pégala.

> ⚠️ **Créala con tu cuenta personal de Gmail**, la misma dueña del Sheet — no con una cuenta corporativa de Google Workspace. Las organizaciones suelen tener bloqueada la capa gratuita de la Gemini API, y la key sale con **cuota 0**: falla desde la primera llamada con un error 429 que *parece* "se te acabó el cupo" pero en realidad es "nunca tuviste cupo". Si te pasa, corre **menú → 🩺 Diagnóstico de Gemini**, que te lo distingue.

Te confirma solo si la conexión funcionó.

> La key se guarda en las *Script Properties* del proyecto, **nunca** en el código ni en la hoja. Por eso puedes subir este repo a GitHub sin exponer nada.

### Paso 6 — Publica la app

En el editor de Apps Script: **Implementar → Nueva implementación** → ⚙️ → **Aplicación web**

- Descripción: `Mis cuentas`
- Ejecutar como: **Yo**
- Quién tiene acceso: **Cualquier persona**

**Implementar**.

> **¿"Cualquier persona" no es inseguro?** No, y es a propósito. Con *Solo yo*, Google exige que el navegador del celular tenga como cuenta **predeterminada** justo la que hizo el despliegue; si tienes varias sesiones abiertas (personal + corporativa), sale `No se pudo abrir el archivo en este momento` y no hay forma limpia de arreglarlo desde el celular.
>
> La app se protege sola, sin depender de la cuenta de Google:
>
> - El enlace lleva un **token aleatorio de 32 caracteres** (`?k=…`). Ese es el que guardas en la pantalla de inicio.
> - Sin token, la URL solo muestra una **pantalla de PIN**. Nada de datos.
> - Todas las funciones que leen o escriben verifican el token, así que la pantalla de PIN no es una puerta trasera.
> - 10 PIN fallidos → bloqueo de 15 minutos.
> - ¿Se te escapó el enlace? Menú → **🔁 Generar enlace nuevo** y el viejo muere.
>
> Lo único que debes cuidar: **no publiques ni compartas esa URL**, porque es la llave.

### Paso 7 — Instálala en el celular

Primero **registra la URL** (paso obligatorio, no lo saltes):

1. En el editor: **Implementar → Administrar las implementaciones** → botón **Copiar** debajo de *App web → URL*.
2. En el Sheet: **💰 Cuentas Personales → 🔗 Registrar la URL de la app** → pégala.

> ¿Por qué a mano? Porque `ScriptApp.getService().getUrl()` **miente**: llamado desde el menú de Sheets suele devolver la URL de un despliegue viejo o archivado. Esa URL da `No se pudo abrir el archivo en este momento` aunque tu despliegue actual esté perfecto — y como el error parece de permisos, uno se va a buscar por el lado equivocado. Registrarla a mano lo elimina.

Después, **📱 Abrir la app en el celular** te muestra el QR (ya con el token) y tu **PIN de respaldo**.

Escanéalo con el celular y luego:

- **Android (Chrome):** ⋮ → *Agregar a la pantalla principal*
- **iPhone (Safari):** botón compartir → *Agregar a inicio*

Queda como una app más. **Ya no importa con qué cuenta de Google esté el celular.**

### Paso 8 — Instalarla como app de verdad (ícono propio, sin barra de Chrome)

**El favicon no sirve para esto.** Chrome en Android no usa el favicon para el ícono de la pantalla de inicio: necesita un **Web App Manifest**, y el manifiesto tiene que estar en el documento principal. Apps Script sirve la app dentro de un iframe cuyo documento padre es de Google, así que desde el script no hay forma de ponerlo. Sin manifiesto, Chrome pone la "G" genérica o una letra, y ningún borrado de caché lo cambia.

La carpeta `pwa/` resuelve eso: es un cascarón mínimo con manifiesto e íconos que carga tu app por dentro en un iframe. Lo publicas en GitHub Pages (gratis) y **eso** es lo que instalas.

**Publicarlo (una vez):**

1. Sube este repo a GitHub.
2. En el repo: **Settings → Pages** → Source: *Deploy from a branch* → rama `main`, carpeta `/ (root)` → Save.
3. Espera un par de minutos. Tu app queda en `https://TU-USUARIO.github.io/TU-REPO/pwa/`.
4. Abre esa URL **en el celular**.
5. Pega el enlace de tu app (menú → 📱 Abrir la app en el celular → copiar) y dale **Conectar**. Se guarda solo en ese teléfono.
6. Chrome: ⋮ → **Instalar aplicación**. Ahora sí sale el ícono propio y abre a pantalla completa.

> El token nunca queda en el repo: lo pegas dentro de la app ya instalada y vive en el `localStorage` de tu teléfono. Puedes cambiarlo con el botón ⚙️ de la esquina.

**Requisito del lado de Apps Script:** `doGet` llama a `setXFrameOptionsMode(ALLOWALL)` para que la app se pueda mostrar dentro del cascarón. Ya viene puesto.

**Menú → 🎨 Instalar el ícono de la app** sigue existiendo: pone el favicon, que es lo que se ve en la pestaña del navegador de escritorio. Para el celular, lo que manda es la PWA.

### Paso 9 (opcional) — Análisis automático

**💰 Cuentas Personales → ⏰ Activar recálculo automático diario**: la hoja *Qué Eliminar* se actualiza sola cada mañana.

---

## Cómo se usa

**Registrar un gasto:** abres la app → 📷 → foto de la factura → esperas ~5 segundos → revisas monto, comercio y categoría → **Guardar**.

También sirve con:

- Pantallazos de Nequi, Daviplata, Bancolombia o cualquier app bancaria
- Comprobantes de transferencia
- Facturas de servicios públicos
- Extractos: si la imagen tiene **varios** movimientos, los registra **todos de una** (ignora ingresos y abonos)

**Registrar un ingreso:** botón 💵 — o si le tomas foto a un desprendible de nómina o a una consignación recibida, la IA lo marca como ingreso sola. Dentro de cada movimiento hay un selector **Salió / Entró** por si se equivoca.

**A mano:** botón ✏️ — monto, categoría y listo.

**Esencialidad** (Esencial / Importante / Prescindible) es lo que alimenta el análisis de ahorro. Vale la pena marcarla bien: entre más completa, más certeras las recomendaciones.

### Gastos fijos vs. gasto variable

Una categoría marcada **Esencial** *y* con presupuesto en Config deja de ser un tope y pasa a ser una **obligación**: arriendo, servicios, cuotas de manutención, seguros.

La diferencia importa. En una categoría normal, lo que sobra del presupuesto es plata que todavía puedes gastar. En una obligación, lo que falta es plata que **debes**. Por eso la app las trata distinto:

- Dice *"🔒 te falta pagar $250.000 de $500.000"*, no *"te quedan $250.000"*.
- Aparecen aunque no tengan ningún movimiento en el mes — si no has pagado los servicios, quieres verlo.
- No se pintan de rojo por pasarse del presupuesto: pagar de más no es un descuadre.
- Suman una línea de **Gastos fijos: pagado / comprometido** en el resumen del mes, y el análisis de ahorro nunca sugiere recortarlas.

En la hoja *Resumen Mensual* la columna se llama **Falta / disponible** justo por esto, y la fila 7 te dice cuánto llevas y cuánto te falta.

---

## Cómo decide qué puedes eliminar

| Hallazgo | Cómo lo detecta | Ahorro que asume |
|---|---|---|
| Suscripción / cargo recurrente | Mismo comercio en ≥3 meses distintos, monto estable (variación <45%) y ~1 cobro al mes | 100% si es Prescindible, 50% si es Importante, 0% si es Esencial |
| Cargo zombi | Venía cobrándose pero no aparece en los últimos 2 meses | 90% |
| Gasto hormiga | Muchas compras pequeñas (bajo el umbral configurable) en el mismo lugar | 40% |
| Categoría prescindible | Lo que marcaste como Prescindible y no salió arriba | 60% |
| Servicios solapados | 2+ suscripciones en la misma categoría | Informativo (no se suma dos veces) |
| Alerta de presupuesto | Gasto del mes > presupuesto, o > 1.4× su propio promedio | Informativo |

Nada se cuenta dos veces: si un comercio ya salió como recurrente, no vuelve a aparecer como hormiga ni como prescindible.

Los porcentajes son **estimados prudentes**, no recortes totales. Ajusta los umbrales en la hoja **Config**.

---

## Personalización

Todo se cambia en la hoja **Config**, sin tocar código:

- **Categorías de gasto** — agrega, quita o renombra (hasta 40). Cámbiale el nombre y el desplegable de la app se actualiza solo.
- **Categorías de ingreso** (columnas N y O) — Sueldo, primas, freelance, arriendos, ventas… con meta mensual opcional (hasta 15).
- **Presupuesto mensual** — por categoría. Si lo dejas en 0, no hay alerta.
- **Esencialidad por defecto** — la que se aplica cuando registras un gasto de esa categoría.
- **Métodos de pago** — tu lista.
- **Reglas de auto-categorización** — `si el texto contiene…` → `categoría`. Ya vienen ~70 comercios colombianos cargados (Éxito, D1, Rappi, Terpel, EPM, Claro, Nequi…). Estas reglas **mandan sobre lo que diga la IA**.
- **Ajustes** — moneda, modelo de Gemini, umbral de gasto hormiga, meses para considerar recurrente, guardar o no los comprobantes en Drive, ventana de análisis.

> Sobre el **modelo de Gemini**: el valor por defecto es `gemini-flash-latest`, un alias que Google mantiene siempre apuntando al modelo vigente. Los nombres con número fijo (`gemini-2.5-flash`, `gemini-2.0-flash`…) se van cerrando a usuarios nuevos o se quedan con cuota 0 en la capa gratuita, así que conviene no fijarlos. Si el que tienes deja de funcionar, la app prueba los demás sola y guarda el que sirva — tanto en Config como en las Script Properties.

Después de cambiar categorías, corre **🔧 Instalar / actualizar estructura** otra vez. Nunca borra tus movimientos.

---

## Estructura del repo

```
cuentas-personales/
├── src/                    ← código fuente modular (esto es lo que edita clasp)
│   ├── appsscript.json     ← manifiesto: scopes, zona horaria, config de la web app
│   ├── 00_Config.gs        ← constantes, categorías y reglas por defecto, lectores de Config
│   ├── 01_Setup.gs         ← crea y formatea las 5 hojas (idempotente)
│   ├── 02_Movimientos.gs   ← guardar / borrar / leer, parseo de montos y fechas
│   ├── 03_Gemini.gs        ← visión: prompt, esquema JSON, fallback entre modelos
│   ├── 04_Analisis.gs      ← motor de "¿qué puedo eliminar?"
│   ├── 05_WebApp.gs        ← doGet y endpoints que llama el celular
│   ├── 06_Menu.gs          ← menú dentro de Sheets
│   ├── 07_Acceso.gs        ← token secreto, PIN, URL registrada y pantalla de bloqueo
│   ├── 08_Icono.gs         ← ícono de la app (PNG embebido) y favicon
│   └── index.html          ← la app móvil completa (HTML + CSS + JS en un archivo)
├── bundle/                 ← lo mismo, listo para copiar y pegar (2 archivos)
│   ├── Codigo.gs
│   └── index.html
├── pwa/                    ← cascarón para GitHub Pages: la app instalable
│   ├── index.html          ← carga la app de Apps Script en un iframe
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icon-*.png
├── .clasp.json.example
├── .gitignore
└── README.md
```

⚠️ **`bundle/` se genera desde `src/`.** Si editas `src/`, regenera el bundle:

```bash
bash build.sh
```

---

## Trabajar desde GitHub (con clasp)

```bash
# 1. Instala clasp
npm install -g @google/clasp
clasp login

# 2. Consigue el Script ID
#    Editor de Apps Script → ⚙️ Configuración del proyecto → "ID de la secuencia de comandos"

# 3. Conecta el repo
cp .clasp.json.example .clasp.json
#    edita .clasp.json y pega tu scriptId

# 4. Subir cambios locales a Apps Script
clasp push

# 5. Traer cambios hechos en el editor web
clasp pull

# 6. Publicar una versión nueva de la app
clasp deploy -i <DEPLOYMENT_ID> -d "v2"
```

Flujo normal:

```bash
git checkout -b mejora-x
# editas src/
bash build.sh          # regenera bundle/
clasp push             # sube a Apps Script
git commit -am "..." && git push
```

`.clasp.json` está en `.gitignore` porque lleva tu Script ID. **Nunca** metas la API key de Gemini en el repo: vive en las Script Properties del proyecto.

---

## Solución de problemas

| Síntoma | Qué hacer |
|---|---|
| No aparece el menú 💰 | Recarga el Sheet (F5). Si sigue, corre `onOpen` una vez desde el editor. |
| "Falta la API key" | Menú → 🔑 Configurar API key de Gemini. |
| "Llegaste al límite gratuito" / error 429 | Corre **menú → 🩺 Diagnóstico de Gemini**. Te dice si es un límite real o si tu key tiene la cuota en **cero** (ver abajo). |
| 429 en la primerísima prueba | Puede ser cuota 0 (key creada desde una cuenta corporativa de Workspace) **o** que ese modelo concreto tenga `limit: 0` en la capa gratuita. El 🩺 Diagnóstico los distingue y prueba los demás modelos automáticamente. |
| `404 — no longer available to new users` | Google cerró ese modelo a cuentas nuevas. No hagas nada: la app salta al siguiente y guarda el que sirva. |
| `Exception: La metaetiqueta que especificaste no se admite en este contexto` | `addMetaTag()` solo acepta una lista blanca de Google que va cambiando. Desde v6 las metas se agregan una por una dentro de un `try`, así que una rechazada ya no tumba la app. Si lo ves, tienes una versión vieja del código. |
| `No puedes inmovilizar columnas que solo contengan parte de una celda combinada` | La barra de título estaba combinada a lo ancho, y Google no deja inmovilizar columnas que la partan. Corregido en v8: el título ya no se combina. Si lo ves, tienes código viejo. |
| La app abre pero los desplegables de categoría y método salen vacíos | `instalarEstructura()` murió a mitad de camino, así que la hoja Config quedó sin llenar. Corre **🔧 Instalar / actualizar estructura** desde el menú del Sheet: desde v8 cada hoja se construye aislada y te dice cuál falló. |
| La app pide iniciar sesión en el celular | Normal: el acceso es "Solo yo". Inicia sesión con la misma cuenta de Google. |
| **"No se pudo abrir el archivo en este momento"** al abrir el `/exec` | **Causa nº 1: la URL apunta a un despliegue viejo.** Compara el ID de tu URL con el de *Implementar → Administrar las implementaciones*: si no coinciden, usa el menú → **🔗 Registrar la URL de la app**. Causa nº 2: el despliegue quedó como *Solo yo* — cámbialo a *Cualquier persona* con **Versión: Nueva**. |
| La app pide el PIN cada vez | Estás abriendo la URL sin el `?k=…`. Usa el enlace del QR (menú → 📱 Abrir la app) y guarda **ese** en la pantalla de inicio. |
| Perdiste el PIN | Menú → 🔐 Ver / cambiar el PIN: te lo muestra. |
| Se te escapó el enlace | Menú → 🔁 Generar enlace nuevo. Invalida el anterior en todos lados. |
| Leyó mal un monto | Corrígelo antes de guardar. Si pasa seguido, sube la calidad de la foto o usa un pantallazo del banco en vez de la factura. |
| Cambié algo en `src/` y no se refleja | `bash build.sh` y `clasp push`, o vuelve a pegar `bundle/Codigo.gs`. Después: **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva**. |
| `#REF!` en un tablero | Menú → 🔧 Instalar / actualizar estructura. |
| Agregué categorías y no salen en los tableros | Menú → 🔧 Instalar / actualizar estructura (máximo 40 categorías). |

---

## Privacidad

- Los datos viven en **tu** Google Sheet, en **tu** Drive.
- Los comprobantes van a una carpeta privada de tu Drive (se puede desactivar en Config).
- Las imágenes se envían a la API de Gemini solo para leerlas. Ver los [términos de la API de Gemini](https://ai.google.dev/gemini-api/terms).
- La app se despliega con acceso por enlace, protegida con un token aleatorio de 32 caracteres y un PIN. Nadie ve tus datos sin ese enlace.

---

## Licencia

MIT. Es tuyo, haz lo que quieras.
