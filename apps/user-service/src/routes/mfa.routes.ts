import { Router } from 'express';
import { MFAController } from '../controllers/mfa.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { verifyMFATokenSchema, disableMFASchema } from '../validators/mfa.validator';

const router = Router();
const mfaController = new MFAController();

/**
 * @route   POST /api/users/mfa/setup
 * @desc    Setup MFA for authenticated user
 * @access  Private
 */
router.post('/setup', authenticateToken, (req, res) => mfaController.setupMFA(req, res));

/**
 * @route   POST /api/users/mfa/verify
 * @desc    Verify MFA token and enable MFA
 * @access  Private
 */
router.post('/verify', authenticateToken, validateRequest(verifyMFATokenSchema), (req, res) =>
  mfaController.verifyAndEnableMFA(req, res)
);

/**
 * @route   POST /api/users/mfa/disable
 * @desc    Disable MFA for authenticated user
 * @access  Private
 */
router.post('/disable', authenticateToken, validateRequest(disableMFASchema), (req, res) =>
  mfaController.disableMFA(req, res)
);

/**
 * @route   GET /api/users/mfa/status
 * @desc    Get MFA status for authenticated user
 * @access  Private
 */
router.get('/status', authenticateToken, (req, res) => mfaController.getMFAStatus(req, res));

export default router;
