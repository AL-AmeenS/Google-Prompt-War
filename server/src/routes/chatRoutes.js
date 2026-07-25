import express from 'express';
import { handleChat } from '../controllers/chatController.js';
import { authenticateJwt } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/', authenticateJwt, handleChat);
export default router;
