import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuickActions } from '../QuickActions';
import { useRouter } from 'next/navigation';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

describe('QuickActions', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  it('should render Quick Actions title', () => {
    render(<QuickActions />);

    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
  });

  it('should render all default action buttons', () => {
    render(<QuickActions />);

    expect(screen.getByText('Register Patient')).toBeInTheDocument();
    expect(screen.getByText('Book Appointment')).toBeInTheDocument();
    expect(screen.getByText('Symptom Checker')).toBeInTheDocument();
    expect(screen.getByText('View Records')).toBeInTheDocument();
  });

  it('should display action descriptions', () => {
    render(<QuickActions />);

    expect(screen.getByText('Add a new patient to the system')).toBeInTheDocument();
    expect(screen.getByText('Schedule a consultation')).toBeInTheDocument();
    expect(screen.getByText('Start AI symptom assessment')).toBeInTheDocument();
    expect(screen.getByText('Access patient health records')).toBeInTheDocument();
  });

  it('should navigate to correct route when Register Patient is clicked', () => {
    render(<QuickActions />);

    const registerButton = screen.getByText('Register Patient').closest('button');
    if (registerButton) {
      fireEvent.click(registerButton);
      expect(mockPush).toHaveBeenCalledWith('/patient-registration');
    }
  });

  it('should navigate to correct route when Book Appointment is clicked', () => {
    render(<QuickActions />);

    const bookButton = screen.getByText('Book Appointment').closest('button');
    if (bookButton) {
      fireEvent.click(bookButton);
      expect(mockPush).toHaveBeenCalledWith('/appointments');
    }
  });

  it('should navigate to correct route when Symptom Checker is clicked', () => {
    render(<QuickActions />);

    const symptomButton = screen.getByText('Symptom Checker').closest('button');
    if (symptomButton) {
      fireEvent.click(symptomButton);
      expect(mockPush).toHaveBeenCalledWith('/symptom-checker');
    }
  });

  it('should navigate to correct route when View Records is clicked', () => {
    render(<QuickActions />);

    const recordsButton = screen.getByText('View Records').closest('button');
    if (recordsButton) {
      fireEvent.click(recordsButton);
      expect(mockPush).toHaveBeenCalledWith('/health-records');
    }
  });

  it('should render custom actions when provided', () => {
    const customActions = [
      {
        id: '1',
        label: 'Custom Action',
        description: 'Custom description',
        icon: 'user-plus' as const,
        href: '/custom',
        color: 'primary' as const,
      },
    ];

    render(<QuickActions actions={customActions} />);

    expect(screen.getByText('Custom Action')).toBeInTheDocument();
    expect(screen.getByText('Custom description')).toBeInTheDocument();
  });

  it('should navigate to custom route when custom action is clicked', () => {
    const customActions = [
      {
        id: '1',
        label: 'Custom Action',
        description: 'Custom description',
        icon: 'user-plus' as const,
        href: '/custom-route',
        color: 'primary' as const,
      },
    ];

    render(<QuickActions actions={customActions} />);

    const customButton = screen.getByText('Custom Action').closest('button');
    if (customButton) {
      fireEvent.click(customButton);
      expect(mockPush).toHaveBeenCalledWith('/custom-route');
    }
  });

  it('should render correct number of action buttons', () => {
    const { container } = render(<QuickActions />);
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(4); // Default 4 actions
  });
});
