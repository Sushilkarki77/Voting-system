import express from 'express';
import { getFeatures, getFeature, createFeature, voteFeature } from '../controllers/featureController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

export const featureRoutes = express.Router();

featureRoutes.get('/', getFeatures);
featureRoutes.get('/:id', getFeature);
featureRoutes.post('/', authenticateToken, createFeature);
featureRoutes.post('/:id/vote', authenticateToken, voteFeature);

