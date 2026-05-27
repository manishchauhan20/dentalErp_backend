import { answerAdminQuestion, buildClinicSnapshot, generateAiInsights } from '../services/adminAi.service.js';
import { getSettings, moduleLabels, updateSettings } from '../services/settings.service.js';
import { createUser, deleteUser, listUsers, roleOptions, updateUser } from '../services/users.service.js';

export async function getAdminSettings(req, res, next) {
  try {
    res.json({ ...(await getSettings()), moduleLabels });
  } catch (error) {
    next(error);
  }
}

export async function saveAdminSettings(req, res, next) {
  try {
    res.json({ ...(await updateSettings(req.body)), moduleLabels });
  } catch (error) {
    next(error);
  }
}

export async function getUsers(req, res, next) {
  try {
    res.json({ users: await listUsers(), roles: roleOptions });
  } catch (error) {
    next(error);
  }
}

export async function addUser(req, res, next) {
  try {
    res.status(201).json(await createUser(req.body));
  } catch (error) {
    next(error);
  }
}

export async function editUser(req, res, next) {
  try {
    res.json(await updateUser(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

export async function removeUser(req, res, next) {
  try {
    await deleteUser(req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

export async function getAiInsights(req, res, next) {
  try {
    const snapshot = await buildClinicSnapshot();
    res.json({ snapshot, insights: generateAiInsights(snapshot) });
  } catch (error) {
    next(error);
  }
}

export async function askAdminAi(req, res, next) {
  try {
    const snapshot = await buildClinicSnapshot();
    const insights = generateAiInsights(snapshot);
    res.json({ answer: answerAdminQuestion(req.body?.question, snapshot, insights), snapshot, insights });
  } catch (error) {
    next(error);
  }
}
