import { Router } from 'express';
import { availabilityController } from '../controllers/availability.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  setAvailabilitySchema,
  updateAvailabilitySchema,
  getAvailabilitySchema,
  getAvailableSlotsSchema,
  deleteAvailabilitySchema,
} from '../validators/availability.validator';

const router = Router();

// Set doctor availability (doctors only)
router.post(
  '/',
  authenticateToken,
  requireRole('doctor'),
  validate(setAvailabilitySchema),
  availabilityController.setAvailability.bind(availabilityController)
);

// Get doctor availability (public)
router.get(
  '/:doctorId',
  validate(getAvailabilitySchema),
  availabilityController.getDoctorAvailability.bind(availabilityController)
);

// Get available time slots for a specific date (public)
router.get(
  '/:doctorId/slots',
  validate(getAvailableSlotsSchema),
  availabilityController.getAvailableSlots.bind(availabilityController)
);

// Update availability (doctors only)
router.put(
  '/:id',
  authenticateToken,
  requireRole('doctor'),
  validate(updateAvailabilitySchema),
  availabilityController.updateAvailability.bind(availabilityController)
);

// Delete availability (doctors only)
router.delete(
  '/:id',
  authenticateToken,
  requireRole('doctor'),
  validate(deleteAvailabilitySchema),
  availabilityController.deleteAvailability.bind(availabilityController)
);

export default router;
