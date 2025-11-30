import { render, screen } from '@testing-library/react';
import { RecentActivityFeed } from '../RecentActivityFeed';

describe('RecentActivityFeed', () => {
  const mockActivities = [
    {
      id: '1',
      type: 'consultation_completed' as const,
      title: 'Consultation Completed',
      description: 'Successfully completed video consultation',
      timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
      metadata: {
        patientName: 'John Doe',
        duration: 30,
      },
    },
    {
      id: '2',
      type: 'prescription_issued' as const,
      title: 'Prescription Issued',
      description: 'Digital prescription sent',
      timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
      metadata: {
        patientName: 'Jane Smith',
      },
    },
    {
      id: '3',
      type: 'appointment_scheduled' as const,
      title: 'New Appointment Scheduled',
      description: 'Follow-up appointment scheduled',
      timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
    },
  ];

  it('renders the widget with title', () => {
    render(<RecentActivityFeed activities={mockActivities} />);

    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
    expect(screen.getByText('Your latest actions')).toBeInTheDocument();
  });

  it('displays all activities', () => {
    render(<RecentActivityFeed activities={mockActivities} />);

    expect(screen.getByText('Consultation Completed')).toBeInTheDocument();
    expect(screen.getByText('Prescription Issued')).toBeInTheDocument();
    expect(screen.getByText('New Appointment Scheduled')).toBeInTheDocument();
  });

  it('shows empty state when no activities', () => {
    render(<RecentActivityFeed activities={[]} />);

    expect(screen.getByText('No recent activity')).toBeInTheDocument();
    expect(screen.getByText('Your activities will appear here')).toBeInTheDocument();
  });

  it('displays patient names in metadata', () => {
    render(<RecentActivityFeed activities={mockActivities} />);

    expect(screen.getByText('Patient: John Doe')).toBeInTheDocument();
    expect(screen.getByText('Patient: Jane Smith')).toBeInTheDocument();
  });

  it('formats timestamps correctly for recent activities', () => {
    render(<RecentActivityFeed activities={mockActivities} />);

    expect(screen.getByText('25 min ago')).toBeInTheDocument();
    expect(screen.getByText('45 min ago')).toBeInTheDocument();
    expect(screen.getByText('2h ago')).toBeInTheDocument();
  });

  it('shows view all link when activities exist', () => {
    render(<RecentActivityFeed activities={mockActivities} />);

    expect(screen.getByText('View all activity →')).toBeInTheDocument();
  });

  it('renders correct icons for different activity types', () => {
    const { container } = render(<RecentActivityFeed activities={mockActivities} />);

    // Check that icons are rendered (they should be in the DOM)
    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(0);
  });
});
