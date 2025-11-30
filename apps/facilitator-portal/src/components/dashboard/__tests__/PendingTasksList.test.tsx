import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PendingTasksList } from '../PendingTasksList';

const mockTasks = [
  {
    id: '1',
    type: 'patient_registration' as const,
    title: 'Complete Patient Registration',
    description: 'Finish registration for walk-in patient',
    priority: 'high' as const,
    dueTime: new Date(Date.now() + 15 * 60000).toISOString(),
    patientName: 'Ramesh Gupta',
  },
  {
    id: '2',
    type: 'consultation_prep' as const,
    title: 'Prepare for Consultation',
    description: 'Set up video equipment for upcoming consultation',
    priority: 'high' as const,
    dueTime: new Date(Date.now() + 25 * 60000).toISOString(),
    patientName: 'Rajesh Kumar',
  },
  {
    id: '3',
    type: 'follow_up' as const,
    title: 'Follow-up Call Required',
    description: 'Contact patient about prescription pickup',
    priority: 'medium' as const,
    patientName: 'Anjali Verma',
  },
  {
    id: '4',
    type: 'document_upload' as const,
    title: 'Upload Lab Reports',
    description: 'Scan and upload blood test results',
    priority: 'low' as const,
    patientName: 'Suresh Iyer',
  },
];

describe('PendingTasksList', () => {
  const mockOnTaskClick = jest.fn();
  const mockOnCompleteTask = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render widget title and task count', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    expect(screen.getByText('Pending Tasks')).toBeInTheDocument();
    expect(screen.getByText('4 tasks to complete')).toBeInTheDocument();
  });

  it('should render all tasks', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    expect(screen.getByText('Complete Patient Registration')).toBeInTheDocument();
    expect(screen.getByText('Prepare for Consultation')).toBeInTheDocument();
    expect(screen.getByText('Follow-up Call Required')).toBeInTheDocument();
    expect(screen.getByText('Upload Lab Reports')).toBeInTheDocument();
  });

  it('should display task descriptions', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    expect(screen.getByText('Finish registration for walk-in patient')).toBeInTheDocument();
    expect(
      screen.getByText('Set up video equipment for upcoming consultation')
    ).toBeInTheDocument();
  });

  it('should display priority badges', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    const highPriority = screen.getAllByText('high');
    expect(highPriority.length).toBe(2);
    expect(screen.getByText('medium')).toBeInTheDocument();
    expect(screen.getByText('low')).toBeInTheDocument();
  });

  it('should display patient names', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    expect(screen.getByText('Ramesh Gupta')).toBeInTheDocument();
    expect(screen.getByText('Rajesh Kumar')).toBeInTheDocument();
    expect(screen.getByText('Anjali Verma')).toBeInTheDocument();
    expect(screen.getByText('Suresh Iyer')).toBeInTheDocument();
  });

  it('should call onTaskClick when task is clicked', () => {
    render(<PendingTasksList tasks={mockTasks} onTaskClick={mockOnTaskClick} />);

    const taskElement = screen.getByText('Complete Patient Registration').closest('div');
    if (taskElement?.parentElement) {
      fireEvent.click(taskElement.parentElement);
      expect(mockOnTaskClick).toHaveBeenCalledWith('1');
    }
  });

  it('should call onCompleteTask when complete button is clicked', () => {
    render(<PendingTasksList tasks={mockTasks} onCompleteTask={mockOnCompleteTask} />);

    const completeButtons = screen.getAllByTitle('Mark as complete');
    fireEvent.click(completeButtons[0]);

    expect(mockOnCompleteTask).toHaveBeenCalledWith('1');
  });

  it('should stop propagation when complete button is clicked', () => {
    render(
      <PendingTasksList
        tasks={mockTasks}
        onTaskClick={mockOnTaskClick}
        onCompleteTask={mockOnCompleteTask}
      />
    );

    const completeButtons = screen.getAllByTitle('Mark as complete');
    fireEvent.click(completeButtons[0]);

    expect(mockOnCompleteTask).toHaveBeenCalledWith('1');
    expect(mockOnTaskClick).not.toHaveBeenCalled();
  });

  it('should show empty state when no tasks', () => {
    render(<PendingTasksList tasks={[]} />);

    expect(screen.getByText('All tasks completed!')).toBeInTheDocument();
    expect(screen.getByText('Great job staying on top of things')).toBeInTheDocument();
  });

  it('should show View all tasks link when tasks exist', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    expect(screen.getByText('View all tasks →')).toBeInTheDocument();
  });

  it('should not show View all link when no tasks', () => {
    render(<PendingTasksList tasks={[]} />);

    expect(screen.queryByText('View all tasks →')).not.toBeInTheDocument();
  });

  it('should display due time for tasks with dueTime', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    // Tasks with dueTime should show time information
    const timeElements = screen.getAllByText(/\d+ min/);
    expect(timeElements.length).toBeGreaterThan(0);
  });

  it('should not render complete button when onCompleteTask is not provided', () => {
    render(<PendingTasksList tasks={mockTasks} />);

    const completeButtons = screen.queryAllByTitle('Mark as complete');
    expect(completeButtons.length).toBe(0);
  });
});
