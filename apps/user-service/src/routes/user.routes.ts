import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { authenticateToken } from '../middleware/auth.middleware';
import {
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  verifyResetCodeSchema,
  resetPasswordSchema,
  resendVerificationCodeSchema,
} from '../validators/user.validator';

const router = Router();
const userController = new UserController();

/**
 * GET /api/users/profile
 * Get user profile (requires authentication)
 */
router.get('/profile', authenticateToken, userController.getProfile.bind(userController));

/**
 * PUT /api/users/profile
 * Update user profile (requires authentication)
 */
router.put(
  '/profile',
  authenticateToken,
  validateRequest(updateProfileSchema),
  userController.updateProfile.bind(userController)
);

/**
 * POST /api/users/change-password
 * Change password (requires authentication)
 */
router.post(
  '/change-password',
  authenticateToken,
  validateRequest(changePasswordSchema),
  userController.changePassword.bind(userController)
);

/**
 * POST /api/users/forgot-password
 * Initiate password reset (public endpoint)
 */
router.post(
  '/forgot-password',
  validateRequest(forgotPasswordSchema),
  userController.forgotPassword.bind(userController)
);

/**
 * POST /api/users/verify-reset-code
 * Verify password reset code (public endpoint)
 */
router.post(
  '/verify-reset-code',
  validateRequest(verifyResetCodeSchema),
  userController.verifyResetCode.bind(userController)
);

/**
 * POST /api/users/reset-password
 * Complete password reset (public endpoint)
 */
router.post(
  '/reset-password',
  validateRequest(resetPasswordSchema),
  userController.resetPassword.bind(userController)
);

/**
 * POST /api/users/resend-verification-code
 * Resend verification code (public endpoint)
 */
router.post(
  '/resend-verification-code',
  validateRequest(resendVerificationCodeSchema),
  userController.resendVerificationCode.bind(userController)
);

export default router;
