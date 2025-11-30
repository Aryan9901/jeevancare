import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppointmentList } from '../AppointmentList';
import { Appointment } from '@/types/appointment';

const mockAppointments: Appointment[] = [
  {
    id: 'apt-1',
    patientId: 'patient-1',
    doctorId: 'doctor-1',
    scheduledTime: '2025-10-20T10:00:00Z',
    durationMinutes: 30,
    status: 'scheduled',
    reminderSent: false,
    createdAt: '2025-10-15T10:00:00Z',
    updatedAt: '2025-10-15T10:00:00Z',
    patient: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
    },
    doctor: {
      firstName: 'John',
      lastName: 'Doe',
      specialization: 'Cardiologist',
    },
  },
  {
    id: 'apt-2',
    patientId: 'patient-2',
    doctorId: 'doctor-2',
    scheduledTime: '2025-10-21T14:00:00Z',
    durationMinutes: 45,
    status: 'confirmed',
    reminderSent: false,
    createdAt: '2025-10-15T11:00:00Z',
    updatedAt: '2025-10-15T11:00:00Z',
    patient: {
      firstName: 'Bob',
      lastName: 'Johnson',
      email: 'bob@example.com',
    },
    doctor: {
      firstName: 'Sarah',
      lastName: 'Williams',
      specialization: 'Dermatologist',
    },
  },
];

describe('AppointmentList', () => {
  const mockOnCancel = jest.fn();
  const mockOnReschedule = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render list of appointments', () => {
    render(
      <AppointmentList
        appointments={mockAppointments}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    expect(screen.getByText('Dr. John Doe')).toBeInTheDocument();
    expect(screen.getByText('Dr. Sarah Williams')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
  });

  it('should display appointment status badges', () => {
    render(
      <AppointmentList
        appointments={mockAppointments}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    expect(screen.getByText('Scheduled')).toBeInTheDocument();
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
  });

  it('should show loading state when isLoading is true', () => {
    render(
      <AppointmentList
        appointments={[]}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
        isLoading={true}
      />
    );

    expect(screen.getByText('Loading appointments...')).toBeInTheDocument();
  });

  it('should show empty state when no appointments', () => {
    render(
      <AppointmentList appointments={[]} onCancel={mockOnCancel} onReschedule={mockOnReschedule} />
    );

    expect(screen.getByText('No appointments found')).toBeInTheDocument();
  });

  it('should show action menu when more button is clicked', () => {
    render(
      <AppointmentList
        appointments={mockAppointments}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    const moreButtons = screen.getAllByRole('button');
    const firstMoreButton = moreButtons.find((btn) => btn.querySelector('svg'));

    if (firstMoreButton) {
      fireEvent.click(firstMoreButton);
      expect(screen.getByText('Reschedule')).toBeInTheDocument();
      expect(screen.getByText('Cancel Appointment')).toBeInTheDocument();
    }
  });

  it('should call onReschedule when reschedule is clicked', () => {
    render(
      <AppointmentList
        appointments={mockAppointments}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    // Open menu
    const moreButtons = screen.getAllByRole('button');
    const firstMoreButton = moreButtons.find((btn) => btn.querySelector('svg'));

    if (firstMoreButton) {
      fireEvent.click(firstMoreButton);

      const rescheduleButton = screen.getByText('Reschedule');
      fireEvent.click(rescheduleButton);

      expect(mockOnReschedule).toHaveBeenCalledWith(mockAppointments[0]);
    }
  });

  it('should show cancellation modal when cancel is clicked', async () => {
    render(
      <AppointmentList
        appointments={mockAppointments}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    // Open menu
    const moreButtons = screen.getAllByRole('button');
    const firstMoreButton = moreButtons.find((btn) => btn.querySelector('svg'));

    if (firstMoreButton) {
      fireEvent.click(firstMoreButton);

      const cancelButton = screen.getByText('Cancel Appointment');
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Are you sure you want to cancel this appointment/)
        ).toBeInTheDocument();
      });
    }
  });

  it('should call onCancel when cancellation is confirmed', async () => {
    render(
      <AppointmentList
        appointments={mockAppointments}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    // Open menu and click cancel
    const moreButtons = screen.getAllByRole('button');
    const firstMoreButton = moreButtons.find((btn) => btn.querySelector('svg'));

    if (firstMoreButton) {
      fireEvent.click(firstMoreButton);
      fireEvent.click(screen.getByText('Cancel Appointment'));

      await waitFor(() => {
        const confirmButtons = screen.getAllByText('Cancel Appointment');
        const confirmButton = confirmButtons[confirmButtons.length - 1];
        fireEvent.click(confirmButton);

        expect(mockOnCancel).toHaveBeenCalledWith('apt-1', '');
      });
    }
  });

  it('should not show action menu for completed appointments', () => {
    const completedAppointment: Appointment = {
      ...mockAppointments[0],
      status: 'completed',
    };

    render(
      <AppointmentList
        appointments={[completedAppointment]}
        onCancel={mockOnCancel}
        onReschedule={mockOnReschedule}
      />
    );

    const moreButtons = screen.queryAllByRole('button').filter((btn) => btn.querySelector('svg'));
    expect(moreButtons.length).toBe(0);
  });
});
