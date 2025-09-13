import express from 'express';
import { register, login, verify } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

export const authRoutes = express.Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.get('/verify', authenticateToken, verify);
