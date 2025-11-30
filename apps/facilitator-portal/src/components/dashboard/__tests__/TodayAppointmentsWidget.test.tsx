import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TodayAppointmentsWidget } from '../TodayAppointmentsWidget';

const mockAppointments = [
  {
    id: '1',
    patientName: 'Rajesh Kumar',
    patientAge: 45,
    doctorName: 'Dr. Priya Sharma',
    scheduledTime: new Date(Date.now() + 30 * 60000).toISOString(),
    duration: 30,
    status: 'confirmed' as const,
  },
  {
    id: '2',
    patientName: 'Sunita Devi',
    patientAge: 52,
    doctorName: 'Dr. Amit Patel',
    scheduledTime: new Date(Date.now() + 90 * 60000).toISOString(),
    duration: 30,
    status: 'scheduled' as const,
  },
  {
    id: '3',
    patientName: 'Vikram Singh',
    patientAge: 38,
    doctorName: 'Dr. Meera Reddy',
    scheduledTime: new Date(Date.now() - 30 * 60000).toISOString(),
    duration: 45,
    status: 'completed' as const,
  },
];

describe('TodayAppointmentsWidget', () => {
  const mockOnStartConsultation = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render widget title and appointment count', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText("Today's Appointments")).toBeInTheDocument();
    expect(screen.getByText('3 scheduled')).toBeInTheDocument();
  });

  it('should render all appointments', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('Rajesh Kumar')).toBeInTheDocument();
    expect(screen.getByText('Sunita Devi')).toBeInTheDocument();
    expect(screen.getByText('Vikram Singh')).toBeInTheDocument();
  });

  it('should display patient ages', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('(45y)')).toBeInTheDocument();
    expect(screen.getByText('(52y)')).toBeInTheDocument();
    expect(screen.getByText('(38y)')).toBeInTheDocument();
  });

  it('should display doctor names', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('Dr. Priya Sharma')).toBeInTheDocument();
    expect(screen.getByText('Dr. Amit Patel')).toBeInTheDocument();
    expect(screen.getByText('Dr. Meera Reddy')).toBeInTheDocument();
  });

  it('should display appointment durations', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    const durations = screen.getAllByText(/\d+ min/);
    expect(durations.length).toBeGreaterThan(0);
  });

  it('should display status badges', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('confirmed')).toBeInTheDocument();
    expect(screen.getByText('scheduled')).toBeInTheDocument();
    expect(screen.getByText('completed')).toBeInTheDocument();
  });

  it('should show Start button for upcoming confirmed appointments', () => {
    render(
      <TodayAppointmentsWidget
        appointments={mockAppointments}
        onStartConsultation={mockOnStartConsultation}
      />
    );

    const startButtons = screen.getAllByText('Start');
    expect(startButtons.length).toBeGreaterThan(0);
  });

  it('should call onStartConsultation when Start button is clicked', () => {
    render(
      <TodayAppointmentsWidget
        appointments={mockAppointments}
        onStartConsultation={mockOnStartConsultation}
      />
    );

    const startButtons = screen.getAllByText('Start');
    if (startButtons.length > 0) {
      fireEvent.click(startButtons[0]);
      expect(mockOnStartConsultation).toHaveBeenCalledWith('1');
    }
  });

  it('should show empty state when no appointments', () => {
    render(<TodayAppointmentsWidget appointments={[]} />);

    expect(screen.getByText('No appointments scheduled for today')).toBeInTheDocument();
    expect(screen.getByText('Check back later for updates')).toBeInTheDocument();
  });

  it('should show View all appointments link when appointments exist', () => {
    render(<TodayAppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('View all appointments →')).toBeInTheDocument();
  });

  it('should not show View all link when no appointments', () => {
    render(<TodayAppointmentsWidget appointments={[]} />);

    expect(screen.queryByText('View all appointments →')).not.toBeInTheDocument();
  });
});
