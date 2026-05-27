import { store } from '../data/memoryStore.js';
import AppSetting from '../models/AppSetting.js';
import { defaultModuleSettings, defaultRolePermissions, moduleLabels } from '../constants/access.js';
import { mongoReady } from './crud.js';

export { moduleLabels };

const defaultSettings = {
  clinicName: 'DentalERP',
  modules: defaultModuleSettings,
  rolePermissions: defaultRolePermissions,
};

function normalize(settings = {}) {
  const rawModules = settings.modules instanceof Map ? Object.fromEntries(settings.modules) : settings.modules || {};
  const rawRolePermissions = settings.rolePermissions instanceof Map ? Object.fromEntries(settings.rolePermissions) : settings.rolePermissions || {};
  const modules = Object.fromEntries(
    Object.entries(defaultSettings.modules).map(([id, defaults]) => [
      id,
      { ...defaults, ...(rawModules[id] || {}) },
    ]),
  );
  return {
    clinicName: settings.clinicName || defaultSettings.clinicName,
    modules,
    rolePermissions: { ...defaultSettings.rolePermissions, ...rawRolePermissions },
  };
}

export async function getSettings() {
  if (mongoReady()) {
    const document = await AppSetting.findOneAndUpdate(
      { key: 'main' },
      { $setOnInsert: { key: 'main', ...defaultSettings } },
      { new: true, upsert: true },
    );
    return normalize(document.toObject());
  }
  store.settings = normalize(store.settings);
  return store.settings;
}

export async function updateSettings(payload) {
  const current = await getSettings();
  const next = normalize({
    clinicName: payload.clinicName ?? current.clinicName,
    modules: { ...current.modules, ...(payload.modules || {}) },
    rolePermissions: { ...current.rolePermissions, ...(payload.rolePermissions || {}) },
  });
  next.rolePermissions.admin = defaultSettings.rolePermissions.admin;
  next.modules['admin-panel'] = { ...next.modules['admin-panel'], enabled: true, locked: true };

  if (mongoReady()) {
    const document = await AppSetting.findOneAndUpdate(
      { key: 'main' },
      { key: 'main', clinicName: next.clinicName, modules: next.modules, rolePermissions: next.rolePermissions },
      { new: true, upsert: true, runValidators: true },
    );
    return normalize(document.toObject());
  }

  store.settings = next;
  return store.settings;
}

export function getAllowedModulesForUser(user, settings) {
  if (user?.role === 'admin') return Object.keys(settings.modules || {});
  const roleModules = settings.rolePermissions?.[user?.role] || [];
  const extra = user?.permissions?.modules || [];
  return [...new Set([...roleModules, ...extra])];
}

export function getEffectiveSettingsForUser(user, settings) {
  if (user?.role === 'admin') return settings;
  const allowed = new Set(getAllowedModulesForUser(user, settings));
  const modules = Object.fromEntries(
    Object.entries(settings.modules || {}).map(([id, config]) => [
      id,
      { ...config, enabled: Boolean(config.enabled && allowed.has(id) && id !== 'admin-panel') },
    ]),
  );
  return { ...settings, modules };
}
