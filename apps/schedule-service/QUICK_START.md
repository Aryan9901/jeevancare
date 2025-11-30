# Schedule Service - Quick Start Guide

## Installation

```bash
# From project root
pnpm install
```

## Running the Service

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm run build
npm start
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

## Example Usage

### Availability Management

#### 1. Set Doctor Availability (Monday 9 AM - 5 PM)

```bash
curl -X POST http://localhost:3002/api/schedule/availability \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dayOfWeek": 1,
    "startTime": "09:00",
    "endTime": "17:00",
    "slotDurationMinutes": 30
  }'
```

#### 2. Get Available Slots for a Specific Date

```bash
curl http://localhost:3002/api/schedule/availability/doctor-123/slots?date=2025-10-20
```

#### 3. Get All Availability for a Doctor

```bash
curl http://localhost:3002/api/schedule/availability/doctor-123
```

#### 4. Update Availability

```bash
curl -X PUT http://localhost:3002/api/schedule/availability/avail-123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": "10:00",
    "endTime": "18:00"
  }'
```

#### 5. Delete Availability

```bash
curl -X DELETE http://localhost:3002/api/schedule/availability/avail-123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Appointment Booking

#### 6. Create an Appointment

```bash
curl -X POST http://localhost:3002/api/appointments \
  -H "Authorization: Bearer FACILITATOR_OR_PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "doctorId": "doctor-uuid",
    "scheduledTime": "2025-10-20T10:00:00Z",
    "durationMinutes": 30
  }'
```

#### 7. Get Appointment by ID

```bash
curl http://localhost:3002/api/appointments/appointment-123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 8. Get Doctor's Appointments

```bash
curl http://localhost:3002/api/appointments/doctor/doctor-123?status=scheduled \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 9. Get Patient's Appointments

```bash
curl http://localhost:3002/api/appointments/patient/patient-123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 10. Update/Reschedule Appointment

```bash
curl -X PUT http://localhost:3002/api/appointments/appointment-123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "scheduledTime": "2025-10-21T14:00:00Z",
    "status": "confirmed"
  }'
```

#### 11. Cancel Appointment

```bash
curl -X DELETE http://localhost:3002/api/appointments/appointment-123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "cancellationReason": "Patient unable to attend"
  }'
```

#### 12. Get Doctor Statistics

```bash
curl http://localhost:3002/api/appointments/doctor/doctor-123/stats \
  -H "Authorization: Bearer DOCTOR_OR_ADMIN_TOKEN"
```

## Environment Setup

Create a `.env` file:

```env
PORT=3002
DATABASE_URL=postgresql://user:password@localhost:5432/aarogya_connect
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

## Integration with Other Services

### User Service

- Requires JWT token from user service for authentication
- Validates doctor role for protected endpoints

### Database Package

- Uses Prisma client from `@aarogya/database` package
- Accesses `DoctorAvailability` and `Appointment` tables

### Appointment Service

- Integrates with availability service to check slot availability
- Prevents double-booking through validation
- Supports appointment reminders and statistics

## Common Issues

### Port Already in Use

Change the PORT in `.env` file or kill the process using port 3002

### Database Connection Error

Ensure PostgreSQL is running and DATABASE_URL is correct

### JWT Token Invalid

Ensure you're using a valid token from the user service with doctor role

## API Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "timestamp": "2025-10-18T10:00:00.000Z"
  }
}
```

## Day of Week Reference

- 0 = Sunday
- 1 = Monday
- 2 = Tuesday
- 3 = Wednesday
- 4 = Thursday
- 5 = Friday
- 6 = Saturday

## Appointment Status Values

- `scheduled`: Appointment is booked
- `confirmed`: Appointment is confirmed by doctor/patient
- `in_progress`: Consultation is currently happening
- `completed`: Consultation finished successfully
- `cancelled`: Appointment was cancelled

## Additional Documentation

For detailed information about the appointment booking feature, see [APPOINTMENT_BOOKING.md](./APPOINTMENT_BOOKING.md)
