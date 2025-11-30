import { Router } from 'express';
import { DoctorProfileController } from '../controllers/doctor-profile.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { authenticateToken } from '../middleware/auth.middleware';
import {
  createDoctorProfileSchema,
  updateDoctorProfileSchema,
  doctorFilterSchema,
  setAvailabilitySchema,
  updateAvailabilityStatusSchema,
} from '../validators/doctor-profile.validator';

const router = Router();
const doctorProfileController = new DoctorProfileController();

/**
 * POST /api/doctors/profile
 * Create doctor profile (requires authentication and doctor role)
 */
router.post(
  '/profile',
  authenticateToken,
  validateRequest(createDoctorProfileSchema),
  doctorProfileController.createProfile.bind(doctorProfileController)
);

/**
 * PUT /api/doctors/profile
 * Update doctor profile (requires authentication and doctor role)
 */
router.put(
  '/profile',
  authenticateToken,
  validateRequest(updateDoctorProfileSchema),
  doctorProfileController.updateProfile.bind(doctorProfileController)
);

/**
 * GET /api/doctors/profile
 * Get own doctor profile (requires authentication)
 */
router.get(
  '/profile',
  authenticateToken,
  doctorProfileController.getProfile.bind(doctorProfileController)
);

/**
 * GET /api/doctors/:doctorId
 * Get doctor profile by ID (public endpoint)
 */
router.get('/:doctorId', doctorProfileController.getProfile.bind(doctorProfileController));

/**
 * GET /api/doctors
 * Get list of doctors with filters (public endpoint)
 */
router.get(
  '/',
  validateRequest(doctorFilterSchema),
  doctorProfileController.getDoctorList.bind(doctorProfileController)
);

/**
 * POST /api/doctors/availability
 * Set doctor availability (requires authentication and doctor role)
 */
router.post(
  '/availability',
  authenticateToken,
  validateRequest(setAvailabilitySchema),
  doctorProfileController.setAvailability.bind(doctorProfileController)
);

/**
 * GET /api/doctors/availability
 * Get own availability (requires authentication)
 */
router.get(
  '/availability',
  authenticateToken,
  doctorProfileController.getAvailability.bind(doctorProfileController)
);

/**
 * GET /api/doctors/:doctorId/availability
 * Get doctor availability by ID (public endpoint)
 */
router.get(
  '/:doctorId/availability',
  doctorProfileController.getAvailability.bind(doctorProfileController)
);

/**
 * PATCH /api/doctors/availability/:availabilityId
 * Update availability status (requires authentication and doctor role)
 */
router.patch(
  '/availability/:availabilityId',
  authenticateToken,
  validateRequest(updateAvailabilityStatusSchema),
  doctorProfileController.updateAvailabilityStatus.bind(doctorProfileController)
);

export default router;
