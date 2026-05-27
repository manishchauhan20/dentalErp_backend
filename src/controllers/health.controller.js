import { databaseStatus } from '../config/database.js';

export function healthCheck(req, res) {
  res.json({
    status: 'ok',
    service: 'dental-erp-api',
    database: databaseStatus(),
  });
}
