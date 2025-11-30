import { Router } from 'express';
import { FacilitatorProfileController } from '../controllers/facilitator-profile.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { authenticateToken } from '../middleware/auth.middleware';
import {
  createFacilitatorProfileSchema,
  updateFacilitatorProfileSchema,
  facilitatorFilterSchema,
} from '../validators/facilitator-profile.validator';

const router = Router();
const facilitatorProfileController = new FacilitatorProfileController();

/**
 * POST /api/facilitators/profile
 * Create facilitator profile (requires authentication and facilitator role)
 */
router.post(
  '/profile',
  authenticateToken,
  validateRequest(createFacilitatorProfileSchema),
  facilitatorProfileController.createProfile.bind(facilitatorProfileController)
);

/**
 * PUT /api/facilitators/profile
 * Update facilitator profile (requires authentication and facilitator role)
 */
router.put(
  '/profile',
  authenticateToken,
  validateRequest(updateFacilitatorProfileSchema),
  facilitatorProfileController.updateProfile.bind(facilitatorProfileController)
);

/**
 * GET /api/facilitators/profile
 * Get own facilitator profile (requires authentication)
 */
router.get(
  '/profile',
  authenticateToken,
  facilitatorProfileController.getProfile.bind(facilitatorProfileController)
);

/**
 * GET /api/facilitators/:facilitatorId
 * Get facilitator profile by ID (public endpoint)
 */
router.get(
  '/:facilitatorId',
  facilitatorProfileController.getProfile.bind(facilitatorProfileController)
);

/**
 * GET /api/facilitators
 * Get list of facilitators with filters (public endpoint)
 */
router.get(
  '/',
  validateRequest(facilitatorFilterSchema),
  facilitatorProfileController.getFacilitatorList.bind(facilitatorProfileController)
);

/**
 * GET /api/facilitators/nodal-center/:nodalCenterId
 * Get facilitators by nodal center (public endpoint)
 */
router.get(
  '/nodal-center/:nodalCenterId',
  facilitatorProfileController.getFacilitatorsByNodalCenter.bind(facilitatorProfileController)
);

export default router;
