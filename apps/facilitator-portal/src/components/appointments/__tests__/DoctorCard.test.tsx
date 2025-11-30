import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DoctorCard } from '../DoctorCard';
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

describe('DoctorCard', () => {
  const mockOnSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render doctor information', () => {
    render(<DoctorCard doctor={mockDoctor} onSelect={mockOnSelect} />);

    expect(screen.getByText('Dr. John Doe')).toBeInTheDocument();
    expect(screen.getByText('Cardiologist')).toBeInTheDocument();
    expect(screen.getByText('10 years experience')).toBeInTheDocument();
    expect(screen.getByText('English, Hindi')).toBeInTheDocument();
    expect(screen.getByText('₹500')).toBeInTheDocument();
  });

  it('should render qualifications', () => {
    render(<DoctorCard doctor={mockDoctor} onSelect={mockOnSelect} />);

    expect(screen.getByText('MBBS')).toBeInTheDocument();
    expect(screen.getByText('MD')).toBeInTheDocument();
  });

  it('should call onSelect when card is clicked', () => {
    render(<DoctorCard doctor={mockDoctor} onSelect={mockOnSelect} />);

    const card = screen.getByText('Dr. John Doe').closest('div')?.parentElement;
    if (card) {
      fireEvent.click(card);
    }

    expect(mockOnSelect).toHaveBeenCalledWith(mockDoctor);
  });

  it('should call onSelect when select button is clicked', () => {
    render(<DoctorCard doctor={mockDoctor} onSelect={mockOnSelect} />);

    const selectButton = screen.getByText('Select Doctor');
    fireEvent.click(selectButton);

    expect(mockOnSelect).toHaveBeenCalledWith(mockDoctor);
  });

  it('should show selected state when isSelected is true', () => {
    render(<DoctorCard doctor={mockDoctor} onSelect={mockOnSelect} isSelected={true} />);

    expect(screen.getByText('Selected')).toBeInTheDocument();
  });

  it('should show select button when isSelected is false', () => {
    render(<DoctorCard doctor={mockDoctor} onSelect={mockOnSelect} isSelected={false} />);

    expect(screen.getByText('Select Doctor')).toBeInTheDocument();
  });
});
