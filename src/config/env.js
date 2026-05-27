import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dental_erp',
  authSecret: process.env.AUTH_SECRET || 'change-this-dev-secret',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  corsOrigins: (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
