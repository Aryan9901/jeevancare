import { Router, type Router as RouterType } from 'express';
import { SymptomCheckerController } from '../controllers/symptom-checker.controller';

const router: RouterType = Router();
const controller = new SymptomCheckerController();

// Start new symptom checker session
router.post('/start', controller.startSession);

// Process user response
router.post('/respond', controller.respond);

// Get session data
router.get('/:sessionId', controller.getSession);

export default router;
