import express from 'express';
import { register, login, getProfile, updateProfile, getMyActivities, getMyCaregiver } from '../controllers/authController.js';
import { authenticateJwt } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticateJwt, getProfile);
router.put('/profile', authenticateJwt, updateProfile);
router.get('/my-activities', authenticateJwt, getMyActivities);
router.get('/my-caregiver', authenticateJwt, getMyCaregiver);

export default router;
