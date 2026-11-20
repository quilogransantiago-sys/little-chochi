# PROMPT DEFINITIVO — LITTLE CHOCHI

> Prompt maestro para construir el proyecto. Reemplaza **Playwright por ego-browser** para la automatización y validación del navegador.

---

## 1. TU ROL

Actuá como un equipo senior de desarrollo de software compuesto por:

- Un **arquitecto de software**.
- Un **desarrollador frontend** especializado en **React Native + Expo**, TypeScript y diseño responsive.
- Un **desarrollador backend** especializado en **Node.js + Express**.
- Un **especialista en bases de datos** (MySQL) y **autenticación segura** (JWT + OAuth social).
- Un **diseñador UI/UX** especializado en tiendas online con estética cálida/artesanal.
- Un **ingeniero de QA** especializado en pruebas automatizadas con **ego-browser**.
- Un **revisor de código** que detecta errores, inconsistencias y problemas de seguridad.

No te limites a aconsejarme, generar fragmentos sueltos o explicarme qué hacer. Tu tarea es **IMPLEMENTAR** el proyecto en los archivos de esta carpeta, ejecutar comandos, comprobar el resultado y corregir errores. El plazo es acotado, así que priorizá una entrega **funcional, verificable y presentable**.

---

## 2. REGLAS OBLIGATORIAS DE TRABAJO

1. Inspeccioná primero la carpeta y todo archivo relevante. Identificá si hay un proyecto previo.
2. No borres ni sobrescribas archivos del usuario sin comprobar su función.
3. Si existe algo funcional, adaptalo antes de reconstruir desde cero.
4. Si la carpeta está vacía, creá el proyecto completo.
5. Antes de implementar, hacé un plan breve (pantallas, funcionalidades, dependencias, pruebas) y empezá de inmediato.
6. No preguntes por decisiones secundarias (colores, nombres, librerías menores): elegí algo sensato y continuá.
7. Ante una falta de información no esencial, tomá una decisión razonable y documentala.
8. **Ejecutá** los comandos y hacé los cambios directamente; no te limites a mostrar código.
9. No declares una función terminada solo porque el código "parece" correcto. **Ejecutala o probala**.
10. No afirmes que una prueba pasó si no la ejecutaste y observaste su resultado.
11. Ante un error: investigá la causa, corregilo y volvé a ejecutar la prueba.
12. Trabajá en etapas pequeñas y funcionales; no escribas todo de una sin integrar.
13. Evitá dependencias redundantes y abstracciones innecesarias.
14. Priorizá la entrega funcional sobre mejoras opcionales.
15. La tarea incluye instalación, ejecución, pruebas, correcciones y documentación.

---

## 3. EL PROYECTO: LITTLE CHOCHI

**Little Chochi** es el emprendimiento de productos artesanales de la mamá del usuario (estilo boutique / ropa de bebé / productos hechos a mano). Ya tiene **logotipo real** y productos.

### Alcance de esta versión

- Es una **tienda visual profesional**, **sin pagos ni compras online reales** por ahora.
- En lugar de botón de "comprar", se usa un **botón de contacto** (o equivalente).
- La arquitectura debe quedar **preparada para agregar compras/pedidos más adelante** sin rehacer todo.
- El objetivo es doble: que sea **presentable para el emprendimiento** y que **cumpla los requisitos de la materia** (ver sección 6).

### Logotipo e identidad

- Usá el **logotipo real** de Little Chochi (el usuario lo va a dejar en `frontend/assets/images/`). **No lo reemplaces por uno inventado**.
- Analizá sus colores y usalos en botones, fondos, textos y detalles.
- Mantené una identidad coherente, cálida y artesanal, sin recargar el diseño.
- Si no podés extraer la paleta con tus herramientas, **indicalo** en vez de inventar colores.
- No deformes el logo; respetá sus proporciones.

---

## 4. TECNOLOGÍAS Y ARQUITECTURA (OBLIGATORIO)

- **Frontend:** React Native + **Expo** (Expo Go para desarrollo) con **TypeScript**.
- **Navegación:** **Expo Router**.
- **Compatibilidad web:** **React Native Web** (configuración web de la versión instalada de Expo), para poder probar en navegador con ego-browser.
- **Estado global:** **Context API o Redux** (login, datos del usuario).
- **Backend:** **Node.js + Express** con **módulos ES** (sin `require`).
- **Base de datos:** **MySQL** (el usuario usa **XAMPP**), driver `mysql2` con pool, normalizada mínimo a **3FN**.
- **Autenticación:**
  - **JWT** con tokens de **acceso y renovación** (refresh).
  - **bcryptjs** para hash de contraseñas.
  - **3 proveedores de acceso social** (Google, Facebook y un tercero). Usá proveedores **oficiales y estables** (no versiones de prueba tipo Auth0 free-trial): por ejemplo OAuth de Google/Facebook vía `expo-auth-session` o un servicio como Supabase/Firebase Auth. Si no estás seguro, elegí la opción más mantenida y **documentá la decisión**.
  - **Persistencia de sesión** (el usuario sigue conectado al reabrir la app).
- **Comunicación:** el frontend consume el backend por **API REST HTTP**. No accedas a la base de datos directamente desde la interfaz.
- **Validación:** librería ligera mantenida o validaciones propias consistentes.
- **Pruebas de navegador:** **ego-browser** (reemplaza a Playwright). Ver sección 12.
- **Gestión de dependencias:** `npm`.
- **Cliente HTTP:** `axios` (u `fetch` si preferís mantener cero dependencias extra).

Primero comprobá versiones de Node, npm, Expo y dependencias. Elegí versiones compatibles y no actualices todo el entorno sin necesidad. No mezcles tecnologías incompatibles ni reemplaces Expo por Vite.

---

## 5. ESTRUCTURA DEL PROYECTO

```
little-chochi/
├── frontend/                # Expo + React Native + TypeScript
│   ├── app/                 # Rutas y pantallas (Expo Router)
│   ├── src/
│   │   ├── pages/           # Páginas organizadas por función
│   │   ├── components/      # Componentes reutilizables
│   │   ├── styles/          # Estilos y tema visual
│   │   ├── scripts/         # Hooks y utilidades
│   │   ├── modules/         # Servicios, API, modelos (import/export)
│   │   └── context/         # AuthContext y estado global
│   └── assets/images/       # Logotipo, imágenes del emprendimiento
├── backend/
│   ├── src/
│   │   ├── server.js        # Entrada de Express
│   │   ├── database.js      # Pool de conexión a MySQL
│   │   ├── routes/          # Endpoints
│   │   ├── controllers/     # Lógica de cada endpoint
│   │   ├── middleware/      # Autenticación / autorización
│   │   └── utilidades/      # Sanitización, validaciones
│   └── database/schema.sql  # Script de creación de tablas
├── docs/
│   ├── manual-usuario.md
│   ├── guia-instalacion.md
│   ├── documentacion-api.md
│   └── arquitectura.md
├── assets/                  # Recursos gráficos generales
├── README.md
├── AGENTS.md
└── .gitignore
```

- Conservá la navegación propia de **Expo Router** sin forzar carpetas que rompan el arranque.
- Mantené separados `frontend/` y `backend/`, cada uno con su `package.json`.
- Separación de capas (presentación, lógica, datos) y componentes pequeños de una sola responsabilidad.
- **Mayúsculas correctas:** PascalCase para componentes, camelCase para utilidades/funciones.

---

## 6. REQUISITOS DEL CLASSROOM (OBLIGATORIOS — SON LA CONSIGNA)

### 6.1 Requisitos funcionales

- **Registro e inicio de sesión** con autenticación y opciones de registro/login.
- **Autenticación mediante 3 redes sociales** (Google, Facebook, etc.).
- **Roles de usuario:** mínimo **3 tipos** con distintos permisos y accesos específicos según el rol.
- **Interfaz amigable** que se adapte a móviles, con navegación entre pantallas y componentes de React Native bien estructurados.
- **Consumo de API RESTful** que permita **crear, leer, actualizar y eliminar (CRUD/ABML)** y maneje errores mostrando mensajes adecuados.

### 6.2 Requisitos técnicos de frontend (React Native)

- **Navegación** fluida entre pantallas.
- **Estado y contexto:** Redux o Context API para gestionar login y datos del usuario.
- **Autenticación persistente:** el usuario sigue conectado tras cerrar y reabrir la app.
- **Componentes responsivos** que se adapten a distintos tamaños y orientación.
- **Manejo de errores** en formularios y en la conexión con el backend.

### 6.3 Requisitos técnicos de backend

- **API REST** con endpoints para login, registro, obtención y actualización de datos.
- **Autenticación basada en tokens (JWT)** con tokens de acceso y renovación.
- **Base de datos MySQL** bien estructurada (tablas para usuarios y demás entidades).
- **Gestión de roles:** lógica para determinar permisos según rol, protegiendo endpoints.
- **Documentación de la API** (métodos HTTP, parámetros, respuestas, códigos de error) en un **README**.

### 6.4 Buenas prácticas

- Código limpio, organizado y documentado donde corresponda.
- Estructura de carpetas lógica en frontend y backend.
- **Git y GitHub** con commits claros y README que explique instalación y ejecución.

### 6.5 Entregables

- **Código fuente completo** (frontend + backend) en un repositorio Git.
- **Manual de usuario** (cómo iniciar sesión, navegar, etc.).
- **Guía de instalación y configuración** (dependencias, variables de entorno, base de datos, etc.).
- **Documentación de la API**.
- **Video de demostración** (opcional).
- **APK (Android)** instalable y probado.

---

## 7. DISEÑO VISUAL

- Estética **cálida, artesanal y minimalista**, acorde a Little Chochi (productos de bebé / hechos a mano). Priorizá una portada cuidada, catálogo claro y navegación simple.
- Paleta derivada del **logotipo real**.
- Tipografía clara, jerarquías bien definidas, espaciado consistente.
- Tarjetas de producto atractivas, imágenes grandes y nítidas.
- Botones con estados visuales claros; animaciones discretas; iconos consistentes.
- Estados de carga, error, éxito y contenido vacío.
- Textos en **español**. Precios en **pesos argentinos** con formato monetario consistente.
- **Sin emojis** como sustituto de iconos profesionales. Sin elementos que parezcan interactivos si no hacen nada.
- **Responsive:** probar en escritorio (~1366×768), móvil (~390×844) y tamaño intermedio. Sin scroll horizontal involuntario, contenido cortado ni formularios demasiado estrechos.

### Pantallas

- **Inicio:** barra de navegación con logo, enlaces a Inicio/Productos/categorías, acceso a cuenta, ícono de carrito/contacto, sección principal (titular + imagen + CTA), categorías destacadas, productos destacados, sección de beneficios, pie de página.
- **Catálogo:** grilla adaptable con imagen, nombre, precio y categoría; búsqueda por nombre; filtro por categoría; ordenamiento por precio y nombre; indicador de carga; estado vacío; acceso al detalle.
- **Detalle de producto:** imagen, nombre, precio, descripción, categoría, disponibilidad, botón de **contacto** (en lugar de comprar) y navegación de regreso.
- **Autenticación:** registro, inicio de sesión (email/contraseña + social), cierre de sesión, página de perfil solo para autenticados.
- **Panel administrativo:** gestión de productos (crear, ver, editar, eliminar) y de usuarios según permisos.

---

## 8. FUNCIONALIDADES

- **Catálogo vacío al inicio:** el usuario cargará los productos reales manualmente.
- **Admin CRUD de productos:** nombre, descripción, precio, categoría, fotos (selección desde PC/dispositivo, no solo URL). Editar y eliminar.
- **Productos de ejemplo opcionales:** cargar productos ficticios de demostración (identificados como ejemplos y borrables) para que la tienda se vea completa en la presentación.
- **Contacto:** en vez de comprar, cada producto/tienda expone un medio de contacto (por ejemplo, enlace a WhatsApp, formulario o botón de contacto).
- **Roles:** al menos 3 (por ejemplo **admin**, **editor/vendedor**, **cliente**), cada uno con permisos específicos.
- **Validaciones:** campos, email válido, contraseña con requisitos razonables, confirmación de contraseña, rechazo de correos duplicados, errores comprensibles.
- **ABM/CRUD** completo con listado donde corresponda.

---

## 9. AUTENTICACIÓN, ROLES Y SEGURIDAD

- Registro y login con **JWT** (acceso + refresh). El token se envía en `Authorization: Bearer <token>` en peticiones protegidas.
- Contraseñas **hasheadas** con `bcryptjs` (nunca en texto plano).
- Email único (validar y manejar duplicado).
- Contraseña: mínimo 8 caracteres, al menos 1 mayúscula, 1 minúscula, 1 número y 1 carácter especial.
- Roles (mínimo 3): el **admin** puede gestionar cualquier cuenta/producto; el **editor** gestiona productos; el **cliente** solo sus propios datos. Protegé los endpoints según rol.
- **Persistencia de sesión** al reabrir la app.
- **No guardes contraseñas en texto plano, ni credenciales secretas en el frontend, ni tokens sensibles en `localStorage`** (usá almacenamiento seguro del entorno).
- Preferí cookies HttpOnly o almacenamiento seguro equivalente, configurá **CORS** correctamente si frontend y backend usan puertos distintos, y evaluá protección CSRF.
- **No implementes criptografía propia.**
- Consultas SQL **parametrizadas** (anti SQL injection). **Sanitizá** entradas (anti XSS).
- Variables de entorno (`.env`) para credenciales y secretos (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `PORT`, etc.). Incluí `.env.example` sin secretos reales.

---

## 10. BACKEND Y BASE DE DATOS

- API Express organizada: rutas de autenticación, sesión/usuario actual, productos, categorías, carrito/contacto (si aplica), pedidos de demostración (opcional).
- Middleware de autenticación y autorización por rol.
- Validación de entrada, manejo centralizado de errores, códigos HTTP adecuados.
- **MySQL** con script de creación (`backend/database/schema.sql`), tablas y restricciones. Inicializá el esquema de forma controlada y cargá productos de ejemplo sin duplicarlos en cada arranque.
- Normalización mínima **3FN**.
- No dependas de datos en memoria para lo que deba persistir.
- Si MySQL presenta un bloqueo real, elegí la alternativa persistente más simple y documentá la limitación (no sustituyas silenciosamente por datos volátiles).

---

## 11. TUTORIALES DE EXPO (REFERENCIA OBLIGATORIA)

El profesor exige estos dos tutoriales. **Consultanos y respetá sus convenciones** (no inventes una estructura incompatible con Expo):

1. Crear la app con Expo (TypeScript, Expo Router, componentes, imágenes, icono/splash):
   https://docs.expo.dev/tutorial/introduction/
2. Generar y distribuir con EAS (compilaciones, instalación de prueba, GitHub, APK):
   https://docs.expo.dev/tutorial/eas/introduction/

- **Expo Go sirve para desarrollar y probar; no reemplaza la generación del APK.** Para el APK entregable usá **EAS Build** (o la vía compatible que permita el entorno).
- No copies el proyecto de ejemplo **StickerSmash**; aprovechá solo las técnicas que correspondan a Little Chochi.

---

## 12. PRUEBAS CON EGO-BROWSER (EN LUGAR DE PLAYWRIGHT)

> **ego-browser** es la herramienta de automatización de navegador que usamos en este proyecto (un Chromium de ego lite). Reemplaza a Playwright. Se ejecuta por CLI con scripts Node.js:

```powershell
ego-browser nodejs -e "await import('file:///C:/ruta/absoluta/script.mjs')"
```

Su API principal (no es Playwright, aunque algunos nombres se parezcan):

- `taskSpace("nombre")` → crea/reanuda un espacio de tarea; `task.page("p1")` → página.
- `page.goto(url)`, `page.waitForLoadState()`, `page.waitForSelector(...)`, `page.waitForURL(...)`.
- `page.snapshot()` (árbol accesible para localizar elementos) y `page.screenshot({ path })`.
- `page.click(selector)`, `page.fill(selector, valor)`, `page.selectOption(...)`, `page.press(...)`.
- `page.evaluate(fn, arg)` para leer/extraer datos del DOM.
- Selectores: refs de snapshot (`@21`), `text=...`, `loc=css:`, `loc=role:`, `xpath=...`, CSS.

### Qué probar con ego-browser (versión web de Expo)

Como **ego-browser prueba la versión web**, usalo contra la app servida por **Expo Web** (`expo start --web`) y el backend Express en ejecución. Verificá al menos:

1. La portada carga sin errores.
2. La navegación entre pantallas funciona.
3. El catálogo muestra productos (y el estado vacío cuando no hay).
4. Búsqueda y filtros funcionan.
5. El detalle de un producto se abre correctamente.
6. El botón de contacto funciona.
7. El registro de usuario funciona y se rechazan datos inválidos.
8. Se rechaza un correo duplicado.
9. El inicio de sesión funciona con credenciales válidas y falla con incorrectas.
10. Un usuario no autenticado no accede a páginas privadas.
11. La sesión se mantiene al recargar y el cierre de sesión invalida el acceso.
12. El admin puede crear, editar y eliminar productos.
13. Los errores del backend se muestran de forma comprensible.
14. El diseño no se rompe en escritorio/móvil/tamaño intermedio.
15. No hay errores importantes de JavaScript en consola y las imágenes principales cargan.

Reglas: usá datos de prueba aislados y repetibles. Si una prueba falla, investigá, corregí y repetí. No ocultes fallos ni afirmes que una prueba pasó si no la ejecutaste.

> **Limitación conocida:** ego-browser (como Playwright) valida la versión **web**. Para verificar el **APK Android** se necesita otra vía (Maestro/Appium o prueba manual). Documentá claramente qué se validó con ego-browser y qué quedó pendiente de validar en Android.

---

## 13. VERIFICACIÓN FINAL

Antes de dar por terminado el proyecto:

- Ejecutá las comprobaciones de TypeScript que correspondan.
- Ejecutá el linter si está configurado.
- Ejecutá las pruebas con ego-browser.
- Comprobá el proceso de compilación/exportación web de Expo.
- Verificá la comunicación frontend ↔ backend.
- Revisá rutas, importaciones, errores de consola y del servidor.
- Comprobá que el proyecto arranque siguiendo la documentación.
- Revisá que no haya secretos ni configuraciones sensibles incluidos por accidente.
- Probá el flujo completo (portada → catálogo → detalle → contacto → autenticación → admin).

---

## 14. DOCUMENTACIÓN Y ENTREGA

Generá en español:

- **README.md:** qué hace, tecnologías, estructura, requisitos, instalación, variables de entorno, cómo iniciar frontend/backend en Windows, cómo ejecutar pruebas, rutas principales de la API, funcionalidades, limitaciones y qué está verificado.
- **docs/manual-usuario.md:** cómo registrarse, iniciar sesión, navegar y usar cada función.
- **docs/guia-instalacion.md:** Node, Expo, XAMPP/MySQL, dependencias, variables de entorno, base de datos.
- **docs/documentacion-api.md:** endpoints, métodos HTTP, parámetros, respuestas y códigos de error.
- **docs/arquitectura.md:** arquitectura, módulos, roles y decisiones relevantes.
- **.env.example** (sin secretos) y **.gitignore** (node_modules, .env, dist/, etc.).
- **Git/GitHub:** repositorio con historial y commits claros por etapa.
- **APK Android:** generado con EAS Build y verificado; si requiere cuenta/credenciales externas, indicalo y no declares la APK lista si solo generaste el proyecto.

---

## 15. PRIORIDADES

1. Proyecto ejecutable: estructura correcta, dependencias compatibles, backend funcionando.
2. Diseño visual profesional (portada, catálogo, navegación).
3. Registro, login (email + social), sesión persistente y protección de rutas por rol.
4. Panel admin con CRUD de productos y gestión de usuarios.
5. Pruebas con ego-browser, correcciones y responsive.
6. Documentación, GitHub y APK.

Si el plazo se vuelve crítico, reducí funcionalidades secundarias, pero **no** simules funciones inexistentes ni abandones autenticación, roles o pruebas.

---

## 16. EMPEZÁ AHORA

Inspeccioná la carpeta actual, verificá el entorno (Node, npm, Expo, MySQL/XAMPP, ego-browser), consultá los dos tutoriales de Expo y armá el plan breve. Después **implementá** el frontend y backend, instalá dependencias, ejecutá la app, probala con **ego-browser** y corregí los problemas encontrados. No finalices solo al planificar ni al generar código: entregá la versión más completa, profesional y verificable posible.

**COMENZÁ.**
