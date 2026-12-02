import 'dotenv/config';

/**
 * Configuración central de la aplicación.
 * Lee las variables de entorno y expone valores con defaults seguros.
 */
const toList = (value, fallback = []) => {
  if (!value) return fallback;
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export const config = {
  port: Number(process.env.PORT) || 4000,
  env: process.env.NODE_ENV || 'development',

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'little_chochi',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-no-usar-en-produccion',
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
    refreshExpiresSeconds: 7 * 24 * 60 * 60,
  },

  corsOrigin: toList(process.env.CORS_ORIGIN, [
    'http://localhost:8081',
    'http://localhost:19006',
  ]),

  whatsapp: process.env.WHATSAPP_NUMBER || '',

  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 465,
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'Little Chochi',
  },

  // URL pública del frontend (para armar el link de recuperación de contraseña).
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:8081',

  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  },
};
