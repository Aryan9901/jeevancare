import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PendingConsultationsList } from '../PendingConsultationsList';

describe('PendingConsultationsList', () => {
  const mockConsultations = [
    {
      id: '1',
      patientName: 'Alice Johnson',
      patientAge: 52,
      chiefComplaint: 'Persistent headache for 3 days',
      waitingTime: 15,
      priority: 'urgent' as const,
    },
    {
      id: '2',
      patientName: 'Bob Williams',
      patientAge: 38,
      chiefComplaint: 'Fever and body ache',
      waitingTime: 8,
      priority: 'normal' as const,
    },
  ];

  it('renders the widget with title', () => {
    render(<PendingConsultationsList consultations={mockConsultations} />);

    expect(screen.getByText('Pending Consultations')).toBeInTheDocument();
    expect(screen.getByText('2 patients waiting')).toBeInTheDocument();
  });

  it('displays all pending consultations', () => {
    render(<PendingConsultationsList consultations={mockConsultations} />);

    expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    expect(screen.getByText('Bob Williams')).toBeInTheDocument();
    expect(screen.getByText('Persistent headache for 3 days')).toBeInTheDocument();
    expect(screen.getByText('Fever and body ache')).toBeInTheDocument();
  });

  it('shows empty state when no consultations', () => {
    render(<PendingConsultationsList consultations={[]} />);

    expect(screen.getByText('No pending consultations')).toBeInTheDocument();
    expect(screen.getByText('All caught up!')).toBeInTheDocument();
  });

  it('displays urgent badge for urgent consultations', () => {
    render(<PendingConsultationsList consultations={mockConsultations} />);

    expect(screen.getByText('Urgent')).toBeInTheDocument();
  });

  it('formats waiting time correctly', () => {
    render(<PendingConsultationsList consultations={mockConsultations} />);

    expect(screen.getByText('Waiting: 15 min')).toBeInTheDocument();
    expect(screen.getByText('Waiting: 8 min')).toBeInTheDocument();
  });

  it('formats waiting time in hours when over 60 minutes', () => {
    const longWaitConsultation = [
      {
        id: '3',
        patientName: 'Charlie Brown',
        patientAge: 45,
        chiefComplaint: 'Chest pain',
        waitingTime: 125,
        priority: 'urgent' as const,
      },
    ];

    render(<PendingConsultationsList consultations={longWaitConsultation} />);

    expect(screen.getByText('Waiting: 2h 5m')).toBeInTheDocument();
  });

  it('calls onViewDetails when view button is clicked', async () => {
    const user = userEvent.setup();
    const mockOnView = jest.fn();

    render(
      <PendingConsultationsList consultations={mockConsultations} onViewDetails={mockOnView} />
    );

    const viewButtons = screen.getAllByText('View');
    await user.click(viewButtons[0]);

    expect(mockOnView).toHaveBeenCalledWith('1');
  });

  it('shows view all link when consultations exist', () => {
    render(<PendingConsultationsList consultations={mockConsultations} />);

    expect(screen.getByText('View all pending →')).toBeInTheDocument();
  });
});
