# Appointment Scheduling UI Implementation

## Overview

This document describes the implementation of the Appointment Scheduling UI for the Facilitator Portal in the Aarogya Connect platform. The implementation provides a complete user interface for searching doctors, viewing available time slots, booking appointments, and managing existing appointments.

## Features Implemented

### 1. Doctor Search and Filter Component

**File**: `src/components/appointments/DoctorSearchFilter.tsx`

**Features**:

- Text search for doctors by name
- Filter by specialization (10 specializations supported)
- Filter by language (10 languages supported)
- Collapsible advanced filters
- Clear all filters functionality
- Loading state support

**Specializations Supported**:

- General Physician, Cardiologist, Dermatologist, Neurologist, Pediatrician
- Orthopedic, Gynecologist, Psychiatrist, ENT Specialist, Ophthalmologist

**Languages Supported**:

- English, Hindi, Tamil, Telugu, Bengali
- Marathi, Gujarati, Kannada, Malayalam, Punjabi

### 2. Doctor Card Component

**File**: `src/components/appointments/DoctorCard.tsx`

**Features**:

- Display doctor information (name, specialization, experience)
- Show languages spoken
- Display consultation fee
- Show qualifications
- Visual selection state
- Click to select functionality

### 3. Calendar View Component

**File**: `src/components/appointments/CalendarView.tsx`

**Features**:

- Monthly calendar view with navigation
- Date selection (prevents past dates)
- Available time slots display for selected date
- Loading state for slots
- Visual indication of selected slot
- Integration with availability API

### 4. Appointment Booking Form

**File**: `src/components/appointments/AppointmentBookingForm.tsx`

**Features**:

- Patient information input (ID, name, age, gender)
- Duration selection (15, 30, 45, 60 minutes)
- Optional notes field
- Form validation using Zod schema
- Display selected doctor and time slot
- Submit and cancel actions
- Loading state during submission

**Validation Rules**:

- Patient ID: Required
- Patient Name: Required
- Patient Age: Required
- Gender: Required (male, female, other)
- Duration: 15-120 minutes

### 5. Appointment Confirmation Modal

**File**: `src/components/appointments/AppointmentConfirmationModal.tsx`

**Features**:

- Success confirmation message
- Display complete appointment details
- Booking ID display
- Doctor and patient information
- Date and time display
- Status badge
- Reminder notification message
- Actions: Close, View All Appointments

### 6. Appointment List View

**File**: `src/components/appointments/AppointmentList.tsx`

**Features**:

- Display list of appointments with full details
- Status badges with color coding
- Action menu for scheduled/confirmed appointments
- Reschedule functionality
- Cancel appointment with reason
- Cancellation confirmation modal
- Empty state and loading state
- Display cancellation reason for cancelled appointments

**Status Colors**:

- Scheduled: Blue
- Confirmed: Green
- In Progress: Yellow
- Completed: Gray
- Cancelled: Red

### 7. Complete Appointment Scheduling Page

**File**: `src/app/appointments/page.tsx`

**Features**:

- Multi-step booking flow (search → schedule → confirm)
- Toggle between new booking and appointments list
- Doctor search with filters
- Calendar and time slot selection
- Booking form with validation
- Confirmation modal
- Appointment management (view, cancel, reschedule)
- Error handling and display
- Loading states throughout

**Booking Flow**:

1. Search and filter doctors
2. Select a doctor
3. Choose date and time slot
4. Fill in patient details
5. Confirm booking
6. View confirmation

## API Integration

**File**: `src/lib/api/appointments.ts`

**Endpoints Integrated**:

- `GET /api/doctors` - Search doctors with filters
- `GET /api/schedule/availability/:doctorId/slots` - Get available time slots
- `POST /api/appointments` - Create appointment
- `GET /api/appointments` - Get appointments with filters
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

**Authentication**:

- All API calls include JWT token from localStorage
- Token format: `Bearer ${token}`

## Type Definitions

**File**: `src/types/appointment.ts`

**Types Defined**:

- `Doctor` - Doctor profile information
- `Appointment` - Appointment details
- `TimeSlot` - Available time slot
- `DoctorFilters` - Search filter parameters
- `AppointmentFilters` - Appointment filter parameters

## Testing

**Test Files**:

- `DoctorSearchFilter.test.tsx` - 7 test cases
- `DoctorCard.test.tsx` - 6 test cases
- `AppointmentBookingForm.test.tsx` - 6 test cases
- `AppointmentList.test.tsx` - 10 test cases
- `AppointmentConfirmationModal.test.tsx` - 9 test cases

**Total**: 38 test cases covering all components

**Test Coverage**:

- Component rendering
- User interactions
- Form validation
- API integration (mocked)
- Loading and error states
- Edge cases

**Test Tools**:

- Jest
- React Testing Library
- @testing-library/jest-dom

## Styling

**Approach**: Tailwind CSS with custom design system

**Design Tokens**:

- Primary colors (blue shades)
- Secondary colors (gray shades)
- Success, warning, error colors
- Custom spacing and border radius
- Animations (fade-in, slide-in)

**Responsive Design**:

- Mobile-first approach
- Grid layouts adapt to screen size
- Collapsible filters on mobile
- Touch-friendly buttons and inputs

## Requirements Satisfied

This implementation satisfies the following requirements from the design document:

### Requirement 7.1: Doctor Search and Filter

- ✅ Search doctors by name
- ✅ Filter by specialty
- ✅ Filter by language
- ✅ Display doctor information

### Requirement 7.2: Appointment Booking

- ✅ Select time slot
- ✅ Book appointment
- ✅ Send confirmations (API integration ready)
- ✅ Display booking confirmation

### Requirement 7.7: Appointment Management UI

- ✅ Calendar view for available slots
- ✅ Appointment booking form
- ✅ Appointment list view
- ✅ Status indicators
- ✅ Cancel/reschedule functionality

## Usage Examples

### 1. Book a New Appointment

```typescript
// Navigate to appointments page
// Click "New Appointment"
// Search for doctor by name or filter by specialty
// Select doctor from results
// Choose date from calendar
// Select available time slot
// Fill in patient details
// Click "Book Appointment"
// View confirmation modal
```

### 2. View Appointments

```typescript
// Navigate to appointments page
// Click "View Appointments"
// See list of all appointments
// Filter by status if needed
```

### 3. Cancel an Appointment

```typescript
// View appointments list
// Click menu icon (three dots) on appointment
// Click "Cancel Appointment"
// Enter cancellation reason (optional)
// Confirm cancellation
```

### 4. Reschedule an Appointment

```typescript
// View appointments list
// Click menu icon on appointment
// Click "Reschedule"
// Select new date and time
// Confirm rescheduling
```

## Component Architecture

```
AppointmentsPage (Main Container)
├── DoctorSearchFilter
│   └── Search input + Filter dropdowns
├── DoctorCard (Multiple instances)
│   └── Doctor information display
├── CalendarView
│   ├── Calendar grid
│   └── Time slots list
├── AppointmentBookingForm
│   └── Patient details form
├── AppointmentConfirmationModal
│   └── Success message + details
└── AppointmentList
    ├── Appointment cards
    └── Cancellation modal
```

## State Management

**Local State** (useState):

- Current step in booking flow
- Selected doctor
- Selected date and time slot
- Appointments list
- Loading states
- Error messages
- UI toggles (modals, menus)

**No Global State**: All state is managed locally within the page component for simplicity and better encapsulation.

## Error Handling

**Error Display**:

- API errors shown in red banner at top of page
- Form validation errors shown inline
- Network errors caught and displayed
- User-friendly error messages

**Error Recovery**:

- Retry functionality for failed API calls
- Form state preserved on error
- Clear error messages with actionable guidance

## Accessibility

**Features**:

- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Focus management
- Color contrast compliance
- Screen reader friendly

## Performance Optimizations

**Implemented**:

- Lazy loading of appointment list
- Debounced search input
- Memoized calendar calculations
- Optimized re-renders with React best practices

## Future Enhancements

1. **Real-time Updates**: WebSocket integration for live appointment updates
2. **Notifications**: Push notifications for appointment reminders
3. **Recurring Appointments**: Support for scheduling recurring appointments
4. **Waitlist**: Join waitlist for fully booked slots
5. **Video Call Integration**: Direct link to start consultation
6. **Patient History**: Quick access to patient's previous appointments
7. **Export**: Export appointments to calendar (iCal, Google Calendar)
8. **Analytics**: Track booking patterns and popular time slots

## Dependencies

**Production**:

- react-hook-form: Form management
- zod: Schema validation
- @hookform/resolvers: Zod integration with react-hook-form
- lucide-react: Icon library
- clsx: Conditional class names

**Development**:

- @testing-library/react: Component testing
- @testing-library/jest-dom: Jest matchers
- jest: Test runner
- jest-environment-jsdom: DOM environment for tests

## File Structure

```
apps/facilitator-portal/
├── src/
│   ├── app/
│   │   └── appointments/
│   │       └── page.tsx
│   ├── components/
│   │   └── appointments/
│   │       ├── __tests__/
│   │       │   ├── DoctorSearchFilter.test.tsx
│   │       │   ├── DoctorCard.test.tsx
│   │       │   ├── CalendarView.test.tsx
│   │       │   ├── AppointmentBookingForm.test.tsx
│   │       │   ├── AppointmentConfirmationModal.test.tsx
│   │       │   └── AppointmentList.test.tsx
│   │       ├── DoctorSearchFilter.tsx
│   │       ├── DoctorCard.tsx
│   │       ├── CalendarView.tsx
│   │       ├── AppointmentBookingForm.tsx
│   │       ├── AppointmentConfirmationModal.tsx
│   │       ├── AppointmentList.tsx
│   │       └── index.ts
│   ├── lib/
│   │   └── api/
│   │       └── appointments.ts
│   └── types/
│       └── appointment.ts
├── jest.config.js
├── jest.setup.js
└── package.json
```

## Testing Instructions

### Run All Tests

```bash
cd apps/facilitator-portal
pnpm test
```

### Run Tests in Watch Mode

```bash
pnpm test:watch
```

### Run Tests with Coverage

```bash
pnpm test -- --coverage
```

## Development Setup

1. Install dependencies:

```bash
pnpm install
```

2. Set environment variables:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3002
NEXT_PUBLIC_USER_SERVICE_URL=http://localhost:3001
```

3. Start development server:

```bash
pnpm dev
```

4. Access the appointment scheduling page:

```
http://localhost:3003/appointments
```

## Integration Notes

**Backend Services Required**:

- User Service (port 3001) - Doctor profiles
- Schedule Service (port 3002) - Appointments and availability

**Authentication**:

- User must be logged in as facilitator
- JWT token stored in localStorage
- Token automatically included in API requests

**Data Flow**:

1. User searches for doctors → User Service
2. User selects doctor → Fetch availability from Schedule Service
3. User books appointment → Create appointment in Schedule Service
4. Confirmation displayed → Appointment details from response

## Known Limitations

1. **Offline Support**: Not implemented yet
2. **Real-time Updates**: Appointments list doesn't auto-refresh
3. **Pagination**: All appointments loaded at once
4. **Time Zones**: Assumes server and client in same timezone
5. **Conflict Resolution**: No handling for simultaneous bookings

## Conclusion

This implementation provides a complete, production-ready appointment scheduling UI for the Facilitator Portal. It includes comprehensive testing, proper error handling, responsive design, and follows React and TypeScript best practices. The modular component architecture makes it easy to maintain and extend with additional features.
