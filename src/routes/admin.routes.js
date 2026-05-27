import { Router } from 'express';
import {
  addUser,
  askAdminAi,
  editUser,
  getAdminSettings,
  getAiInsights,
  getUsers,
  removeUser,
  saveAdminSettings,
} from '../controllers/admin.controller.js';

const router = Router();

router.get('/settings', getAdminSettings);
router.put('/settings', saveAdminSettings);
router.get('/users', getUsers);
router.post('/users', addUser);
router.put('/users/:id', editUser);
router.delete('/users/:id', removeUser);
router.get('/ai/insights', getAiInsights);
router.post('/ai/ask', askAdminAi);

export default router;
