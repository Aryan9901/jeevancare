import { Router, type Router as RouterType } from 'express';
import symptomCheckerRoutes from './symptom-checker.routes';

const router: RouterType = Router();

// Mount symptom checker routes
router.use('/symptom-checker', symptomCheckerRoutes);

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Service is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
