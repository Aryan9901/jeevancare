import React from 'react';
import { render, screen } from '@testing-library/react';
import { StatisticsCards } from '../StatisticsCards';

const mockStatistics = [
  {
    id: '1',
    label: 'Patients Served Today',
    value: 12,
    change: 15,
    changeLabel: 'vs yesterday',
    icon: 'users' as const,
    trend: 'up' as const,
  },
  {
    id: '2',
    label: 'Appointments Today',
    value: 8,
    change: 3,
    changeLabel: 'scheduled',
    icon: 'calendar' as const,
    trend: 'up' as const,
  },
  {
    id: '3',
    label: 'Avg. Wait Time',
    value: '8 min',
    change: 12,
    changeLabel: 'improvement',
    icon: 'clock' as const,
    trend: 'down' as const,
  },
];

describe('StatisticsCards', () => {
  it('should render all statistics cards', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('Patients Served Today')).toBeInTheDocument();
    expect(screen.getByText('Appointments Today')).toBeInTheDocument();
    expect(screen.getByText('Avg. Wait Time')).toBeInTheDocument();
  });

  it('should display statistic values correctly', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('8 min')).toBeInTheDocument();
  });

  it('should display change percentages', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('15%')).toBeInTheDocument();
    expect(screen.getByText('3%')).toBeInTheDocument();
    expect(screen.getByText('12%')).toBeInTheDocument();
  });

  it('should display change labels', () => {
    render(<StatisticsCards statistics={mockStatistics} />);

    expect(screen.getByText('vs yesterday')).toBeInTheDocument();
    expect(screen.getByText('scheduled')).toBeInTheDocument();
    expect(screen.getByText('improvement')).toBeInTheDocument();
  });

  it('should render without change data', () => {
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

  it('should render empty state when no statistics provided', () => {
    const { container } = render(<StatisticsCards statistics={[]} />);
    const grid = container.querySelector('.grid');
    expect(grid?.children.length).toBe(0);
  });
});
