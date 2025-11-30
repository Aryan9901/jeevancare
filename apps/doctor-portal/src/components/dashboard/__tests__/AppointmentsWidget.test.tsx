import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppointmentsWidget } from '../AppointmentsWidget';

describe('AppointmentsWidget', () => {
  const mockAppointments = [
    {
      id: '1',
      patientName: 'John Doe',
      patientAge: 45,
      scheduledTime: new Date('2025-10-18T10:00:00').toISOString(),
      duration: 30,
      type: 'video' as const,
      status: 'confirmed' as const,
    },
    {
      id: '2',
      patientName: 'Jane Smith',
      patientAge: 32,
      scheduledTime: new Date('2025-10-18T11:00:00').toISOString(),
      duration: 45,
      type: 'follow-up' as const,
      status: 'scheduled' as const,
    },
  ];

  it('renders the widget with title', () => {
    render(<AppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText("Today's Appointments")).toBeInTheDocument();
    expect(screen.getByText('2 scheduled')).toBeInTheDocument();
  });

  it('displays all appointments', () => {
    render(<AppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('(45y)')).toBeInTheDocument();
    expect(screen.getByText('(32y)')).toBeInTheDocument();
  });

  it('shows empty state when no appointments', () => {
    render(<AppointmentsWidget appointments={[]} />);

    expect(screen.getByText('No appointments scheduled for today')).toBeInTheDocument();
    expect(screen.getByText('Enjoy your day off!')).toBeInTheDocument();
  });

  it('displays start button for confirmed appointments', () => {
    const mockOnStart = jest.fn();
    render(
      <AppointmentsWidget appointments={mockAppointments} onStartConsultation={mockOnStart} />
    );

    const startButtons = screen.getAllByText('Start');
    expect(startButtons).toHaveLength(1);
  });

  it('calls onStartConsultation when start button is clicked', async () => {
    const user = userEvent.setup();
    const mockOnStart = jest.fn();

    render(
      <AppointmentsWidget appointments={mockAppointments} onStartConsultation={mockOnStart} />
    );

    const startButton = screen.getByText('Start');
    await user.click(startButton);

    expect(mockOnStart).toHaveBeenCalledWith('1');
  });

  it('displays correct status badges', () => {
    render(<AppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('confirmed')).toBeInTheDocument();
    expect(screen.getByText('scheduled')).toBeInTheDocument();
  });

  it('shows view all link when appointments exist', () => {
    render(<AppointmentsWidget appointments={mockAppointments} />);

    expect(screen.getByText('View all appointments →')).toBeInTheDocument();
  });
});
