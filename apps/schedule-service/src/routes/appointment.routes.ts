import { Router } from 'express';
import { appointmentController } from '../controllers/appointment.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createAppointmentSchema,
  getAppointmentByIdSchema,
  getAppointmentsSchema,
  getAppointmentsByDoctorSchema,
  getAppointmentsByPatientSchema,
  updateAppointmentSchema,
  cancelAppointmentSchema,
  getUpcomingRemindersSchema,
  markReminderSentSchema,
  getDoctorStatsSchema,
} from '../validators/appointment.validator';

const router = Router();

// Create appointment (facilitators and patients can book)
router.post(
  '/',
  authenticateToken,
  requireRole('facilitator', 'patient'),
  validate(createAppointmentSchema),
  appointmentController.createAppointment.bind(appointmentController)
);

// Get appointments with filters (authenticated users)
router.get(
  '/',
  authenticateToken,
  validate(getAppointmentsSchema),
  appointmentController.getAppointments.bind(appointmentController)
);

// Get upcoming appointments for reminders (internal/admin use) - must come before /:id
router.get(
  '/reminders/upcoming',
  authenticateToken,
  requireRole('admin'),
  validate(getUpcomingRemindersSchema),
  appointmentController.getUpcomingReminders.bind(appointmentController)
);

// Get appointments by doctor ID - must come before /:id
router.get(
  '/doctor/:doctorId/stats',
  authenticateToken,
  requireRole('doctor', 'admin'),
  validate(getDoctorStatsSchema),
  appointmentController.getDoctorStats.bind(appointmentController)
);

// Get appointments by doctor ID - must come before /:id
router.get(
  '/doctor/:doctorId',
  authenticateToken,
  validate(getAppointmentsByDoctorSchema),
  appointmentController.getAppointmentsByDoctor.bind(appointmentController)
);

// Get appointments by patient ID - must come before /:id
router.get(
  '/patient/:patientId',
  authenticateToken,
  validate(getAppointmentsByPatientSchema),
  appointmentController.getAppointmentsByPatient.bind(appointmentController)
);

// Get appointment by ID (authenticated users)
router.get(
  '/:id',
  authenticateToken,
  validate(getAppointmentByIdSchema),
  appointmentController.getAppointmentById.bind(appointmentController)
);

// Update appointment (doctors, facilitators, and patients can update)
router.put(
  '/:id',
  authenticateToken,
  requireRole('doctor', 'facilitator', 'patient'),
  validate(updateAppointmentSchema),
  appointmentController.updateAppointment.bind(appointmentController)
);

// Mark reminder as sent (internal/admin use) - must come before /:id
router.post(
  '/:id/reminder-sent',
  authenticateToken,
  requireRole('admin'),
  validate(markReminderSentSchema),
  appointmentController.markReminderSent.bind(appointmentController)
);

// Cancel appointment (doctors, facilitators, and patients can cancel)
router.delete(
  '/:id',
  authenticateToken,
  requireRole('doctor', 'facilitator', 'patient'),
  validate(cancelAppointmentSchema),
  appointmentController.cancelAppointment.bind(appointmentController)
);

export default router;
