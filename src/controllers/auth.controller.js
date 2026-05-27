import { createToken } from '../middleware/auth.middleware.js';
import { getEffectiveSettingsForUser, getSettings } from '../services/settings.service.js';
import { findUserByUsername, sanitizeUser, verifyPassword } from '../services/users.service.js';

export async function login(req, res, next) {
  try {
    const userRecord = await findUserByUsername(req.body?.username);
    if (!userRecord || !userRecord.active || !(await verifyPassword(req.body?.password, userRecord.passwordHash))) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const user = sanitizeUser(userRecord);
    const settings = getEffectiveSettingsForUser(user, await getSettings());
    return res.json({ token: createToken(user), user, settings });
  } catch (error) {
    return next(error);
  }
}

export async function currentUser(req, res, next) {
  try {
    const settings = getEffectiveSettingsForUser(req.user, await getSettings());
    res.json({ user: req.user, settings });
  } catch (error) {
    next(error);
  }
}
