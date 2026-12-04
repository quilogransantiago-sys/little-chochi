# Little Chochi 🧶

**Tienda de productos artesanales para bebés** — el emprendimiento de tejidos y
confección hecha a mano. Aplicación full-stack (**React Native + Expo** y
**Node.js + Express + MySQL**) con catálogo, carrito, pedidos, control de stock,
consultas y panel de administración.

> La compra es **simulada** (no hay pasarela de pago real): al confirmar un pedido
> se descuenta el stock y queda registrado para que el administrador lo vea.

---

## ¿Qué hace?

### Para el cliente
- **Portada** con logo, categorías y productos destacados.
- **Catálogo** con búsqueda (por nombre **y categoría**), filtro por categoría y orden por precio/nombre.
- **Detalle de producto** con imagen, precio, stock, selector de cantidad (+/−) y notificación al agregar.
- **Carrito** persistente: sumar/restar, eliminar item, **vaciar carrito** (con confirmación) y **seguir comprando**.
- **Compra simulada**: confirmar pedido → se descuenta stock → se genera el pedido.
- **Registro e inicio de sesión** con email/contraseña e **inicio con Google** (web y nativo).
- **Recuperar contraseña** con **email real** (SMTP Gmail + nodemailer).
- **Multi-cuenta**: lista de cuentas guardadas en el dispositivo, cambiar de cuenta y eliminar cuentas (con confirmación).
- **Consultas**: enviar consulta asociada a la cuenta, ver **mis consultas** con las respuestas del admin y poder **responder** (seguimiento).
- **Modo claro/oscuro** con paleta pastel.

### Para el administrador
- **Panel de administración** con resumen, productos, pedidos, consultas y usuarios.
- **CRUD de productos** con stock, imagen y botón **"Reponer +10"**.
- **Pedidos**: listado con resumen (cantidad + recaudado), buscador y filtro por estado.
- **Consultas**: listado con filtro, **responder** y ver los seguimientos del usuario.
- **Actualización automática** (polling cada 8s): las consultas y pedidos nuevos aparecen sin recargar la página.

---

## Tecnologías

| Capa      | Tecnología                                                        |
| --------- | ----------------------------------------------------------------- |
| Frontend  | React Native + **Expo SDK 58**, TypeScript, **Expo Router**, React Native Web |
| Estado    | Context API (`AuthContext`, `CartContext`, `ThemeContext`)        |
| Backend   | Node.js + **Express** (módulos ES), `mysql2`, `jsonwebtoken`, `bcryptjs`, `zod`, `nodemailer` |
| Base datos| **MySQL / MariaDB**, normalizada a **3FN**                         |
| Actualización móvil | **EAS Update** (OTA, sin reinstalar)                     |

---

## Estructura

```
little-chochi/
├── frontend/                 # Expo + React Native + TypeScript
│   ├── src/app/              # Rutas y pantallas de Expo Router
│   ├── src/components/       # Componentes reutilizables
│   ├── src/context/          # AuthContext, CartContext, ThemeContext
│   ├── src/modules/          # API, storage, tipos, formato
│   ├── src/styles/           # Tema y paleta
│   └── assets/images/        # Logotipo e imágenes
├── backend/
│   ├── src/                  # server, app, database, routes, controllers, middleware, utilidades
│   └── database/
│       ├── schema.sql        # Esquema (tablas)
│       └── little_chochi.sql # DUMP completo (esquema + datos) para importar
├── docs/                     # Documentación en español
├── README.md
└── .gitignore
```

---

## Requisitos

- **Node.js** 22/24 (Expo SDK 58 requiere `^22.13 || ^24.3 || ^26`).
- **npm**.
- **XAMPP** (o cualquier MySQL/MariaDB).
- **ego-browser** (opcional, para las pruebas de navegador).

---

## Instalación (desde cero)

### 1. Base de datos

Hay dos formas:

**Opción A — importar el dump completo** (recomendado, ya trae admin + productos de ejemplo):

```powershell
C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 -e "source C:/ruta/al/proyecto/backend/database/little_chochi.sql"
```

**Opción B — solo el esquema + semilla**:

```powershell
C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 -e "source C:/ruta/al/proyecto/backend/database/schema.sql"
cd backend
npm install
npm run seed
```

### 2. Backend

```powershell
cd backend
copy .env.example .env   # editá las credenciales si hace falta
npm install
npm run dev              # http://localhost:4000
```

### 3. Frontend

```powershell
cd frontend
npm install
npm run web              # http://localhost:8081
```

Para Expo Go en el celular: `npm start` y escaneá el QR. Para el APK: `eas build -p android --profile preview`.

---

## Credenciales de demostración

| Rol     | Email                   | Contraseña  |
| ------- | ----------------------- | ----------- |
| Admin   | `admin@littlechochi.com`| `Admin123!` |
| Cliente | Creá tu cuenta desde *Registrarse* | — |

---

## Variables de entorno

**Backend** (`backend/.env`, ver `.env.example`):

```
PORT, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME,
JWT_SECRET, JWT_ACCESS_EXPIRES, JWT_REFRESH_EXPIRES,
CORS_ORIGIN, WHATSAPP_NUMBER,
EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM, FRONTEND_URL
```

**Frontend** (`frontend/.env` y `.env.production`):

```
EXPO_PUBLIC_API_URL=https://little-chochi.alwaysdata.net/api
EXPO_PUBLIC_GOOGLE_CLIENT_ID=...
EXPO_PUBLIC_WHATSAPP_NUMBER=...
```

---

## Login con Google

El inicio de sesión con Google usa un **OAuth Client de Google Cloud**. Para que
funcione necesitás:

1. Un **client ID** (en `EXPO_PUBLIC_GOOGLE_CLIENT_ID`).
2. En Google Cloud Console → el cliente → **Orígenes autorizados de JavaScript** y **URIs de redireccionamiento autorizados** deben incluir la URL de tu frontend (ej: `https://little-chochi.onrender.com`).
3. Para el **APK (nativo)**: registrar el **SHA-1** del keystore de EAS como cliente Android.

---

## Despliegue en la nube

| Parte   | Dónde                              | URL                                          |
| ------- | ---------------------------------- | -------------------------------------------- |
| Backend | AlwaysData (Node.js + MySQL)       | `https://little-chochi.alwaysdata.net/api`   |
| Web     | Render (estático)                  | `https://little-chochi.onrender.com`         |
| APK     | EAS Build + EAS Update (OTA)       | —                                            |

- El **backend en la nube** sirve a la web y al APK al mismo tiempo.
- Los **cambios de datos** (productos, stock, pedidos) se reflejan automáticamente en todos los clientes.
- Los **cambios de código**: backend → AlwaysData (SFTP + restart); web → Render (redeploy); APK → `eas update` (OTA).

---

## Rutas principales de la API

Base: `http://localhost:4000/api`

| Método | Ruta                        | Descripción                          | Acceso        |
| ------ | --------------------------- | ------------------------------------ | ------------- |
| POST   | `/auth/register`            | Registro de usuario                  | Público       |
| POST   | `/auth/login`               | Inicio de sesión                     | Público       |
| POST   | `/auth/refresh`             | Renovación de tokens                 | Público       |
| POST   | `/auth/logout`              | Cierre de sesión                     | Público       |
| POST   | `/auth/social`              | Login social (Google)                | Público       |
| POST   | `/auth/forgot-password`     | Enviar enlace de recuperación (email) | Público      |
| POST   | `/auth/reset-password`      | Restablecer contraseña               | Público       |
| GET    | `/auth/me`                  | Usuario actual                       | Autenticado   |
| GET    | `/products`                 | Listar productos (buscar/categoría/orden) | Público  |
| GET    | `/products/:id`             | Detalle de producto                  | Público       |
| POST/PUT/DELETE | `/products`…        | CRUD de productos                    | admin, editor |
| PATCH  | `/products/stock/:id`       | Reponer stock                        | admin, editor |
| GET    | `/categories`               | Listar categorías                    | Público       |
| GET    | `/users`                    | Listar usuarios                      | admin         |
| PATCH  | `/users/:id/role`           | Cambiar rol                          | admin         |
| POST   | `/orders`                   | Crear pedido (compra)                | Autenticado   |
| GET    | `/orders`                   | Listar pedidos                       | admin, editor |
| GET    | `/orders/:id`               | Detalle de pedido                    | admin, editor |
| POST   | `/contact`                  | Enviar consulta                      | Autenticado   |
| GET    | `/contact/mine`             | Mis consultas                        | Autenticado   |
| GET    | `/contact`                  | Listar consultas                     | admin, editor |
| PATCH  | `/contact/:id/respuesta`    | Responder consulta                   | admin, editor |
| POST   | `/contact/:id/reply`        | Responder (seguimiento del usuario)  | Autenticado   |
| POST   | `/uploads`                  | Subir imagen de producto             | admin, editor |

Ver la referencia completa en [`docs/documentacion-api.md`](docs/documentacion-api.md).

---

## Documentación

- [`docs/manual-usuario.md`](docs/manual-usuario.md)
- [`docs/guia-instalacion.md`](docs/guia-instalacion.md)
- [`docs/documentacion-api.md`](docs/documentacion-api.md)
- [`docs/arquitectura.md`](docs/arquitectura.md)
