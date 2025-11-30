# Schedule Service - Availability Management

This service handles doctor availability management and time slot calculations for the Aarogya Connect platform.

## Features

- **Set Doctor Availability**: Doctors can define their working hours for each day of the week
- **Fetch Available Slots**: Get all available time slots for a doctor on a specific date
- **Slot Blocking**: Prevents double-booking by checking existing appointments
- **Flexible Slot Duration**: Supports custom slot durations (15-120 minutes)
- **Overlap Detection**: Accurately detects and prevents overlapping appointments

## API Endpoints

### Set Availability

```
POST /api/schedule/availability
Authorization: Bearer <token> (Doctor role required)

Body:
{
  "dayOfWeek": 1,           // 0-6 (Sunday-Saturday)
  "startTime": "09:00",     // HH:MM format
  "endTime": "17:00",       // HH:MM format
  "slotDurationMinutes": 30, // Optional, default: 30
  "isActive": true          // Optional, default: true
}
```

### Get Doctor Availability

```
GET /api/schedule/availability/:doctorId
```

### Get Available Slots

```
GET /api/schedule/availability/:doctorId/slots?date=YYYY-MM-DD

Response:
{
  "success": true,
  "data": {
    "date": "2025-10-20",
    "doctorId": "doctor-123",
    "slots": [
      {
        "startTime": "09:00",
        "endTime": "09:30",
        "isAvailable": true
      },
      {
        "startTime": "09:30",
        "endTime": "10:00",
        "isAvailable": false
      }
    ]
  }
}
```

### Update Availability

```
PUT /api/schedule/availability/:id
Authorization: Bearer <token> (Doctor role required)

Body: (all fields optional)
{
  "dayOfWeek": 2,
  "startTime": "10:00",
  "endTime": "18:00",
  "slotDurationMinutes": 45,
  "isActive": true
}
```

### Delete Availability

```
DELETE /api/schedule/availability/:id
Authorization: Bearer <token> (Doctor role required)
```

## Slot Calculation Logic

The service generates time slots based on:

1. Doctor's availability for the requested day of the week
2. Start and end times defined in availability
3. Slot duration (default 30 minutes)
4. Existing appointments that block slots

### Overlap Detection

The service checks for overlapping appointments using interval overlap logic:

- Slot overlaps if: `slotStart < appointmentEnd AND slotEnd > appointmentStart`
- Only considers appointments with status: scheduled, confirmed, or in_progress

## Running Tests

```bash
npm test
```

The test suite includes:

- Availability creation and updates
- Time slot generation
- Overlap detection
- Edge cases (partial slots, different durations)

## Environment Variables

```
PORT=3002
DATABASE_URL=postgresql://user:password@localhost:5432/aarogya_connect
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

## Development

```bash
# Install dependencies
pnpm install

# Run in development mode
npm run dev

# Build
npm run build

# Run production
npm start
```

## Requirements Addressed

This implementation addresses the following requirements from the design document:

- **Requirement 7.1**: Doctor availability management with time slots
- **Requirement 7.4**: Dynamic availability updates
- **Requirement 7.5**: Slot blocking logic to prevent double-booking
