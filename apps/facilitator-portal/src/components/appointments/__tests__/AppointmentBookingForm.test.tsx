import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppointmentBookingForm } from '../AppointmentBookingForm';
import { Doctor } from '@/types/appointment';

const mockDoctor: Doctor = {
  id: 'doctor-1',
  userId: 'user-1',
  specialization: 'Cardiologist',
  licenseNumber: 'LIC123',
  qualifications: ['MBBS', 'MD'],
  experienceYears: 10,
  languages: ['English', 'Hindi'],
  consultationFee: 500,
  user: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
  },
};

const mockSelectedSlot = {
  date: '2025-10-20',
  time: '10:00',
};

describe('AppointmentBookingForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form with doctor and slot information', () => {
    render(
      <AppointmentBookingForm
        doctor={mockDoctor}
        selectedSlot={mockSelectedSlot}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Dr. John Doe')).toBeInTheDocument();
    expect(screen.getByText('Cardiologist')).toBeInTheDocument();
    expect(screen.getByText('10:00')).toBeInTheDocument();
  });

  it('should render all required form fields', () => {
    render(
      <AppointmentBookingForm
        doctor={mockDoctor}
        selectedSlot={mockSelectedSlot}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByLabelText(/Patient ID/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Patient Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Age/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Gender/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Duration/i)).toBeInTheDocument();
  });

  it('should call onCancel when cancel button is clicked', () => {
    render(
      <AppointmentBookingForm
        doctor={mockDoctor}
        selectedSlot={mockSelectedSlot}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('should show validation errors for required fields', async () => {
    render(
      <AppointmentBookingForm
        doctor={mockDoctor}
        selectedSlot={mockSelectedSlot}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const submitButton = screen.getByText('Book Appointment');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Patient ID is required')).toBeInTheDocument();
      expect(screen.getByText('Patient name is required')).toBeInTheDocument();
      expect(screen.getByText('Patient age is required')).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should submit form with valid data', async () => {
    render(
      <AppointmentBookingForm
        doctor={mockDoctor}
        selectedSlot={mockSelectedSlot}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    // Fill in form
    fireEvent.change(screen.getByLabelText(/Patient ID/i), {
      target: { value: 'patient-123' },
    });
    fireEvent.change(screen.getByLabelText(/Patient Name/i), {
      target: { value: 'Jane Smith' },
    });
    fireEvent.change(screen.getByLabelText(/Age/i), {
      target: { value: '35' },
    });
    fireEvent.change(screen.getByLabelText(/Gender/i), {
      target: { value: 'female' },
    });

    // Submit form
    const submitButton = screen.getByText('Book Appointment');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          patientId: 'patient-123',
          patientName: 'Jane Smith',
          patientAge: '35',
          patientGender: 'female',
          doctorId: 'doctor-1',
          durationMinutes: 30,
        })
      );
    });
  });

  it('should disable buttons when isSubmitting is true', () => {
    render(
      <AppointmentBookingForm
        doctor={mockDoctor}
        selectedSlot={mockSelectedSlot}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        isSubmitting={true}
      />
    );

    expect(screen.getByText('Booking...')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeDisabled();
  });
});
