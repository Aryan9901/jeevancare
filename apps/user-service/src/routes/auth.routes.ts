import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { authenticateToken } from '../middleware/auth.middleware';
import { registerSchema, loginSchema, refreshTokenSchema } from '../validators/auth.validator';
import { verifyMFALoginSchema } from '../validators/mfa.validator';

const router = Router();
const authController = new AuthController();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post(
  '/register',
  validateRequest(registerSchema),
  authController.register.bind(authController)
);

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', validateRequest(loginSchema), authController.login.bind(authController));

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post(
  '/refresh',
  validateRequest(refreshTokenSchema),
  authController.refreshToken.bind(authController)
);

/**
 * POST /api/auth/verify-mfa
 * Verify MFA token and complete login
 */
router.post(
  '/verify-mfa',
  validateRequest(verifyMFALoginSchema),
  authController.verifyMFALogin.bind(authController)
);

/**
 * POST /api/auth/logout
 * Logout user (requires authentication)
 */
router.post('/logout', authenticateToken, authController.logout.bind(authController));

export default router;
