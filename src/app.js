import cors from 'cors';
import express from 'express';
import { pathToFileURL } from 'url';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';
import { ensureDefaultUsers } from './services/users.service.js';

const app = express();
const corsOptions = {
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'dental-erp-api',
    api: '/api',
    health: '/api/health',
  });
});
app.use('/api', apiRoutes);
app.use(errorHandler);

export async function start() {
  await connectDatabase();
  await ensureDefaultUsers();

  app.listen(env.port, () => {
    console.log(`Dental ERP API running on port ${env.port}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  start();
}

export default app;
