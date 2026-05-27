import crypto from 'crypto';
import { env } from '../config/env.js';

const tokenTtlMs = 1000 * 60 * 60 * 12;

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function sign(payload) {
  return crypto.createHmac('sha256', env.authSecret).update(payload).digest('base64url');
}

export function createToken(user) {
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ ...user, exp: Date.now() + tokenTtlMs });
  const signature = sign(`${header}.${payload}`);
  return `${header}.${payload}.${signature}`;
}

export function verifyToken(token) {
  const [header, payload, signature] = token.split('.');
  if (!header || !payload || !signature) throw new Error('Invalid token');
  const expected = sign(`${header}.${payload}`);
  if (signature.length !== expected.length) throw new Error('Invalid token');
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw new Error('Invalid token');
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (!data.exp || Date.now() > data.exp) throw new Error('Session expired');
  return data;
}

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) return res.status(401).json({ message: 'Login required' });
    req.user = verifyToken(token);
    return next();
  } catch (error) {
    return res.status(401).json({ message: error.message || 'Login required' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  return next();
}
