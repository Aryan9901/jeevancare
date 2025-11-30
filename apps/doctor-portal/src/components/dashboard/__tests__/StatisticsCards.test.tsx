import { render, screen } from '@testing-library/react';
import { StatisticsCards } from '../StatisticsCards';

describe('StatisticsCards', () => {
  const mockStatistics = [
    {
      id: '1',
      label: 'Total Patients',
      value: 248,
      change: 12,
      changeLabel: 'vs last month',
      icon: 'users' as const,
      trend: 'up' as const,
    },
    {
      id: '2',
      label: 'Consultations Today',
      value: 8,
      change: 5,
      changeLabel: 'vs yesterday',
      icon: 'video' as const,
      trend: 'up' as const,
    },
    {
      id: '3',
      label: 'Avg. Consultation Time',
      value: '32 min',
      change: 8,
      changeLabel: 'vs last week',
      icon: 'clock' as const,
      trend: 'down' as const,
    },
    {
      id: '4',
      label: 'This Month',
      value: 156,
      icon: 'check' as const,
      trend: 'neutral' as const,
    },
  ];

  it('renders all statistics cards', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('Total Patients')).toBeInTheDocument();
    expect(screen.getByText('Consultations Today')).toBeInTheDocument();
    expect(screen.getByText('Avg. Consultation Time')).toBeInTheDocument();
    expect(screen.getByText('This Month')).toBeInTheDocument();
  });

  it('displays statistic values correctly', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('248')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('32 min')).toBeInTheDocument();
    expect(screen.getByText('156')).toBeInTheDocument();
  });

  it('displays change percentages', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('12%')).toBeInTheDocument();
    expect(screen.getByText('5%')).toBeInTheDocument();
    expect(screen.getByText('8%')).toBeInTheDocument();
  });

  it('displays change labels', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('vs last month')).toBeInTheDocument();
    expect(screen.getByText('vs yesterday')).toBeInTheDocument();
    expect(screen.getByText('vs last week')).toBeInTheDocument();
  });

  it('renders correct number of cards', () => {
    const { container } = render(<StatisticsCards statistics={mockStatistics} />);

    // Each card has the class with 'rounded-xl'
    const cards = container.querySelectorAll('.rounded-xl');
    expect(cards.length).toBe(4);
  });

  it('handles statistics without change data', () => {
    const statsWithoutChange = [
      {
        id: '1',
        label: 'Total Patients',
        value: 100,
        icon: 'users' as const,
      },
    ];

    render(<StatisticsCards statistics={statsWithoutChange} />);

    expect(screen.getByText('Total Patients')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('renders icons for each statistic', () => {
    const { container } = render(<StatisticsCards statistics={mockStatistics} />);

    // Check that icons are rendered
    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(0);
  });
});
