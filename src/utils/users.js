import crypto from 'crypto';
import { promisify } from 'util';
import { env } from '../config/env.js';
import { roleOptions } from '../constants/access.js';
import { store } from '../data/memoryStore.js';
import User from '../models/User.js';
import { mongoReady } from './crud.js';

const scrypt = promisify(crypto.scrypt);

export { roleOptions };

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password, passwordHash) {
  const [salt, stored] = String(passwordHash || '').split(':');
  if (!salt || !stored) return false;
  const key = await scrypt(password, salt, 64);
  const storedBuffer = Buffer.from(stored, 'hex');
  return storedBuffer.length === key.length && crypto.timingSafeEqual(storedBuffer, key);
}

export function sanitizeUser(user) {
  if (!user) return null;
  const plain = user.toObject ? user.toObject() : user;
  const { passwordHash, __v, ...safe } = plain;
  return safe;
}

export async function ensureDefaultUsers() {
  const defaults = [
    { name: 'Clinic Admin', username: env.adminUsername, password: env.adminPassword, role: 'admin' },
    { name: 'Reception Desk', username: 'reception', password: 'reception123', role: 'reception' },
    { name: 'Doctor Login', username: 'doctor', password: 'doctor123', role: 'doctor' },
    { name: 'Billing Desk', username: 'billing', password: 'billing123', role: 'billing' },
    { name: 'Inventory Desk', username: 'inventory', password: 'inventory123', role: 'inventory' },
  ];

  if (mongoReady()) {
    await Promise.all(
      defaults.map(async (item) => {
        const exists = await User.findOne({ username: item.username.toLowerCase() });
        if (!exists) {
          await User.create({
            name: item.name,
            username: item.username,
            passwordHash: await hashPassword(item.password),
            role: item.role,
            active: true,
            permissions: { modules: [] },
          });
        }
      }),
    );
    return;
  }

  for (const item of defaults) {
    if (!store.users.some((user) => user.username === item.username.toLowerCase())) {
      store.users.push({
        _id: `u${Date.now()}${Math.floor(Math.random() * 1000)}`,
        name: item.name,
        username: item.username.toLowerCase(),
        passwordHash: await hashPassword(item.password),
        role: item.role,
        active: true,
        permissions: { modules: [] },
      });
    }
  }
}

export async function findUserByUsername(username) {
  await ensureDefaultUsers();
  const normalized = String(username || '').toLowerCase().trim();
  if (mongoReady()) return User.findOne({ username: normalized });
  return store.users.find((user) => user.username === normalized) || null;
}

export async function listUsers() {
  await ensureDefaultUsers();
  if (mongoReady()) {
    const users = await User.find().sort({ role: 1, name: 1 });
    return users.map(sanitizeUser);
  }
  return store.users.map(sanitizeUser);
}

export async function createUser(payload) {
  const user = {
    name: payload.name,
    username: String(payload.username || '').toLowerCase().trim(),
    passwordHash: await hashPassword(payload.password || 'changeme123'),
    role: payload.role || 'reception',
    active: payload.active !== false,
    permissions: { modules: payload.permissions?.modules || [] },
  };
  if (!user.name || !user.username) throw new Error('Name and username are required');

  if (mongoReady()) return sanitizeUser(await User.create(user));
  if (store.users.some((item) => item.username === user.username)) throw new Error('Username already exists');
  const created = { _id: `u${Date.now()}`, ...user };
  store.users.unshift(created);
  return sanitizeUser(created);
}

export async function updateUser(id, payload) {
  const updates = {
    name: payload.name,
    role: payload.role,
    active: payload.active,
    permissions: payload.permissions,
  };
  Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);
  if (payload.password) updates.passwordHash = await hashPassword(payload.password);

  if (mongoReady()) return sanitizeUser(await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true }));
  const index = store.users.findIndex((user) => user._id === id);
  if (index === -1) throw new Error('User not found');
  store.users[index] = { ...store.users[index], ...updates };
  return sanitizeUser(store.users[index]);
}

export async function deleteUser(id) {
  const user = mongoReady() ? await User.findById(id) : store.users.find((item) => item._id === id);
  if (!user) throw new Error('User not found');
  if (user.role === 'admin') throw new Error('Admin user cannot be deleted');

  if (mongoReady()) {
    await User.findByIdAndDelete(id);
    return true;
  }

  const index = store.users.findIndex((item) => item._id === id);
  store.users.splice(index, 1);
  return true;
}
