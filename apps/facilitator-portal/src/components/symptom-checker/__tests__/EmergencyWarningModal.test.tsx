import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EmergencyWarningModal } from '../EmergencyWarningModal';

describe('EmergencyWarningModal', () => {
  const mockOnClose = jest.fn();
  const mockOnConfirm = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should not render when isOpen is false', () => {
    render(
      <EmergencyWarningModal isOpen={false} onClose={mockOnClose} onConfirm={mockOnConfirm} />
    );

    expect(screen.queryByText('MEDICAL EMERGENCY')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    expect(screen.getByText(/MEDICAL EMERGENCY/)).toBeInTheDocument();
  });

  it('should display default emergency message', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    expect(
      screen.getByText(/The symptoms described may indicate a medical emergency/)
    ).toBeInTheDocument();
  });

  it('should display custom message when provided', () => {
    const customMessage = 'Custom emergency message';
    render(
      <EmergencyWarningModal
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        message={customMessage}
      />
    );

    expect(screen.getByText(customMessage)).toBeInTheDocument();
  });

  it('should call onConfirm when confirm button is clicked', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    const confirmButton = screen.getByText('Seek Immediate Medical Attention');
    fireEvent.click(confirmButton);

    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when continue button is clicked', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    const continueButton = screen.getByText('Continue Assessment');
    fireEvent.click(continueButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when backdrop is clicked', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    const backdrop = screen.getByText(/MEDICAL EMERGENCY/).closest('div')?.parentElement
      ?.previousSibling as HTMLElement;
    if (backdrop) {
      fireEvent.click(backdrop);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    }
  });

  it('should display emergency hotline information', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    expect(screen.getByText(/Emergency Hotline/)).toBeInTheDocument();
    expect(screen.getByText(/108 \/ 112/)).toBeInTheDocument();
  });

  it('should have proper styling for emergency state', () => {
    render(<EmergencyWarningModal isOpen={true} onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    const title = screen.getByText(/MEDICAL EMERGENCY/);
    expect(title).toHaveClass('text-red-600');
  });
});
