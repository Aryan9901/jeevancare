# Appointment Booking Feature

## Overview

The appointment booking feature provides comprehensive functionality for scheduling, managing, and tracking medical appointments between patients, doctors, and facilitators in the Aarogya Connect platform.

## Features Implemented

### 1. Appointment Creation

- **Endpoint**: `POST /api/appointments`
- **Authorization**: Facilitators and Patients
- **Validation**:
  - Validates patient and doctor IDs
  - Checks if scheduled time is in the future
  - Verifies slot availability using the availability service
  - Prevents double-booking
- **Returns**: Created appointment with patient and doctor details

### 2. Appointment Retrieval

#### Get Appointment by ID

- **Endpoint**: `GET /api/appointments/:id`
- **Authorization**: All authenticated users
- **Returns**: Complete appointment details including patient, doctor, facilitator, and nodal center information

#### Get Appointments with Filters

- **Endpoint**: `GET /api/appointments`
- **Authorization**: All authenticated users
- **Query Parameters**:
  - `patientId`: Filter by patient
  - `doctorId`: Filter by doctor
  - `facilitatorId`: Filter by facilitator
  - `nodalCenterId`: Filter by nodal center
  - `status`: Filter by appointment status
  - `startDate`: Filter appointments from this date
  - `endDate`: Filter appointments until this date

#### Get Appointments by Doctor

- **Endpoint**: `GET /api/appointments/doctor/:doctorId`
- **Authorization**: All authenticated users
- **Query Parameters**: `status`, `startDate`, `endDate`

#### Get Appointments by Patient

- **Endpoint**: `GET /api/appointments/patient/:patientId`
- **Authorization**: All authenticated users
- **Query Parameters**: `status`, `startDate`, `endDate`

### 3. Appointment Updates

- **Endpoint**: `PUT /api/appointments/:id`
- **Authorization**: Doctors, Facilitators, and Patients
- **Updatable Fields**:
  - `scheduledTime`: Reschedule appointment (validates new slot availability)
  - `durationMinutes`: Change appointment duration
  - `status`: Update appointment status
  - `cancellationReason`: Add cancellation reason
- **Validation**: Ensures new time slot is available when rescheduling

### 4. Appointment Cancellation

- **Endpoint**: `DELETE /api/appointments/:id`
- **Authorization**: Doctors, Facilitators, and Patients
- **Business Rules**:
  - Cannot cancel already cancelled appointments
  - Cannot cancel completed appointments
  - Optional cancellation reason can be provided

### 5. Appointment Reminder System

#### Get Upcoming Appointments for Reminders

- **Endpoint**: `GET /api/appointments/reminders/upcoming`
- **Authorization**: Admin only
- **Query Parameters**: `hoursAhead` (default: 24)
- **Returns**: Appointments scheduled within the specified time window that haven't received reminders
- **Use Case**: Background job to send appointment reminders via SMS/email

#### Mark Reminder as Sent

- **Endpoint**: `POST /api/appointments/:id/reminder-sent`
- **Authorization**: Admin only
- **Purpose**: Track which appointments have received reminders

### 6. Doctor Statistics

- **Endpoint**: `GET /api/appointments/doctor/:doctorId/stats`
- **Authorization**: Doctors and Admins
- **Query Parameters**: `startDate`, `endDate`
- **Returns**:
  - Total appointments
  - Breakdown by status (scheduled, confirmed, in_progress, completed, cancelled)

## Database Schema

The appointment table includes:

- `id`: Unique identifier
- `patientId`: Reference to patient user
- `doctorId`: Reference to doctor user
- `facilitatorId`: Optional reference to facilitator
- `nodalCenterId`: Optional reference to nodal center
- `scheduledTime`: Date and time of appointment
- `durationMinutes`: Appointment duration (default: 30)
- `status`: Appointment status (scheduled, confirmed, in_progress, completed, cancelled)
- `cancellationReason`: Optional reason for cancellation
- `reminderSent`: Boolean flag for reminder tracking
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## Appointment Status Flow

```
scheduled → confirmed → in_progress → completed
    ↓
cancelled (can happen from scheduled, confirmed, or in_progress)
```

## Integration with Availability Service

The appointment service integrates with the availability service to:

1. Check if a time slot is available before booking
2. Prevent double-booking by checking existing appointments
3. Validate doctor's working hours and availability

## Error Handling

### Error Codes

- `APPOINTMENT_SLOT_UNAVAILABLE` (422): Selected time slot is not available
- `APPOINTMENT_NOT_FOUND` (404): Appointment ID doesn't exist
- `INVALID_INPUT` (400): Invalid data provided
- `INVALID_OPERATION` (422): Operation not allowed (e.g., cancelling completed appointment)
- `UNAUTHORIZED` (401): User not authenticated
- `INSUFFICIENT_PERMISSIONS` (403): User doesn't have required role
- `INTERNAL_SERVER_ERROR` (500): Unexpected server error

## Testing

### Unit Tests

- Located in: `src/services/__tests__/appointment.service.test.ts`
- Coverage: 17 test cases covering all service methods
- Tests include:
  - Successful appointment creation
  - Validation errors (past time, unavailable slot, invalid IDs)
  - Appointment retrieval and filtering
  - Update and reschedule scenarios
  - Cancellation business rules
  - Reminder system functionality
  - Statistics calculation

### Integration Tests

- Located in: `src/__tests__/appointment.integration.test.ts`
- Tests API endpoints with authentication and authorization
- Validates request/response formats
- Tests error scenarios

## Usage Examples

### 1. Create an Appointment

```bash
curl -X POST http://localhost:3002/api/appointments \
  -H "Authorization: Bearer FACILITATOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "doctorId": "doctor-uuid",
    "facilitatorId": "facilitator-uuid",
    "nodalCenterId": "center-uuid",
    "scheduledTime": "2025-10-20T10:00:00Z",
    "durationMinutes": 30
  }'
```

### 2. Get Doctor's Appointments

```bash
curl http://localhost:3002/api/appointments/doctor/doctor-uuid?status=scheduled \
  -H "Authorization: Bearer DOCTOR_TOKEN"
```

### 3. Reschedule an Appointment

```bash
curl -X PUT http://localhost:3002/api/appointments/appointment-uuid \
  -H "Authorization: Bearer FACILITATOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "scheduledTime": "2025-10-21T14:00:00Z"
  }'
```

### 4. Cancel an Appointment

```bash
curl -X DELETE http://localhost:3002/api/appointments/appointment-uuid \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "cancellationReason": "Patient unable to attend"
  }'
```

### 5. Get Upcoming Reminders (Admin)

```bash
curl http://localhost:3002/api/appointments/reminders/upcoming?hoursAhead=24 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## Future Enhancements

1. **Recurring Appointments**: Support for scheduling recurring appointments
2. **Waitlist Management**: Allow patients to join waitlist for fully booked slots
3. **Appointment Notifications**: Real-time notifications for appointment updates
4. **Video Call Integration**: Direct link to start video consultation from appointment
5. **Patient Preferences**: Remember patient's preferred doctors and time slots
6. **Appointment Ratings**: Allow patients to rate their consultation experience
7. **Smart Scheduling**: AI-powered suggestions for optimal appointment times

## Requirements Satisfied

This implementation satisfies the following requirements from the design document:

- **Requirement 7.2**: Appointment booking with validation
- **Requirement 7.3**: Appointment retrieval by various filters
- **Requirement 7.5**: Slot blocking to prevent double-booking
- **Requirement 7.6**: Appointment reminder scheduling logic

## Related Services

- **User Service**: Validates patient and doctor IDs
- **Availability Service**: Checks slot availability
- **Notification Service**: Sends appointment reminders (to be integrated)
- **Consultation Service**: Creates consultation records from appointments
