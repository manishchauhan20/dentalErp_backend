import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import appointmentRoutes from './appointment.routes.js';
import authRoutes from './auth.routes.js';
import billRoutes from './bill.routes.js';
import inventoryRoutes from './inventory.routes.js';
import patientRoutes from './patient.routes.js';
import treatmentRoutes from './treatment.routes.js';
import { healthCheck } from '../controllers/health.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware.js';
import { routeModule } from '../middleware/moduleAccess.middleware.js';

const router = Router();

router.get('/health', healthCheck);
router.use('/auth', authRoutes);
router.use('/admin', requireAuth, requireAdmin, adminRoutes);
router.use('/patients', requireAuth, routeModule('patient-records'), patientRoutes);
router.use('/appointments', requireAuth, routeModule('appointment-calendar'), appointmentRoutes);
router.use('/treatments', requireAuth, routeModule('clinical-treatment'), treatmentRoutes);
router.use('/bills', requireAuth, routeModule('billing-invoicing'), billRoutes);
router.use('/inventory', requireAuth, routeModule('inventory'), inventoryRoutes);

export default router;
