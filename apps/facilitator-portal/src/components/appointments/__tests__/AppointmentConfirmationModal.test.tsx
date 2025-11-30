import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppointmentConfirmationModal } from '../AppointmentConfirmationModal';
import { Appointment } from '@/types/appointment';

const mockAppointment: Appointment = {
  id: 'apt-123',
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
};

describe('AppointmentConfirmationModal', () => {
  const mockOnClose = jest.fn();
  const mockOnViewAppointments = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render confirmation message', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    expect(screen.getByText('Appointment Confirmed!')).toBeInTheDocument();
  });

  it('should display appointment details', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    expect(screen.getByText('Dr. John Doe')).toBeInTheDocument();
    expect(screen.getByText('Cardiologist')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText(/Duration: 30 minutes/)).toBeInTheDocument();
  });

  it('should display booking ID', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    expect(screen.getByText(/Booking ID: apt-123/)).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    const closeButtons = screen.getAllByText('Close');
    fireEvent.click(closeButtons[0]);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should call onClose when X button is clicked', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    const xButton = screen.getByRole('button', { name: '' });
    fireEvent.click(xButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should show view appointments button when callback is provided', () => {
    render(
      <AppointmentConfirmationModal
        appointment={mockAppointment}
        onClose={mockOnClose}
        onViewAppointments={mockOnViewAppointments}
      />
    );

    expect(screen.getByText('View All Appointments')).toBeInTheDocument();
  });

  it('should call onViewAppointments when button is clicked', () => {
    render(
      <AppointmentConfirmationModal
        appointment={mockAppointment}
        onClose={mockOnClose}
        onViewAppointments={mockOnViewAppointments}
      />
    );

    const viewButton = screen.getByText('View All Appointments');
    fireEvent.click(viewButton);

    expect(mockOnViewAppointments).toHaveBeenCalled();
  });

  it('should not show view appointments button when callback is not provided', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    expect(screen.queryByText('View All Appointments')).not.toBeInTheDocument();
  });

  it('should display reminder notice', () => {
    render(<AppointmentConfirmationModal appointment={mockAppointment} onClose={mockOnClose} />);

    expect(
      screen.getByText(/A reminder will be sent to the patient and doctor 24 hours before/)
    ).toBeInTheDocument();
  });
});
