import express from 'express';
import { triggerEmergency, resolveEmergency } from '../controllers/emergencyController.js';
import { authenticateJwt } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/', authenticateJwt, triggerEmergency);
router.put('/:emergencyId/resolve', authenticateJwt, resolveEmergency);
export default router;
