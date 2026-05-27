import { getAllowedModulesForUser, getSettings, moduleLabels } from '../services/settings.service.js';

export function routeModule(moduleId) {
  return async (req, res, next) => {
    try {
      const settings = await getSettings();
      const allowed = getAllowedModulesForUser(req.user, settings);
      if (!settings.modules[moduleId]?.enabled || (req.user?.role !== 'admin' && !allowed.includes(moduleId))) {
        return res.status(403).json({ message: `${moduleLabels[moduleId] || 'Module'} is disabled by admin` });
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
