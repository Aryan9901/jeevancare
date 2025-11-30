import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ProgressIndicator } from '../ProgressIndicator';

describe('ProgressIndicator', () => {
  it('should render with default label', () => {
    render(<ProgressIndicator currentStep={5} totalSteps={10} />);
    expect(screen.getByText('Progress')).toBeInTheDocument();
  });

  it('should render with custom label', () => {
    render(<ProgressIndicator currentStep={5} totalSteps={10} label="Custom Progress" />);
    expect(screen.getByText('Custom Progress')).toBeInTheDocument();
  });

  it('should display current step and total steps', () => {
    render(<ProgressIndicator currentStep={3} totalSteps={8} />);
    expect(screen.getByText('3 / 8')).toBeInTheDocument();
  });

  it('should calculate correct percentage for progress bar', () => {
    const { container } = render(<ProgressIndicator currentStep={5} totalSteps={10} />);
    const progressBar = container.querySelector('.bg-blue-600');
    expect(progressBar).toHaveStyle({ width: '50%' });
  });

  it('should handle 0% progress', () => {
    const { container } = render(<ProgressIndicator currentStep={0} totalSteps={10} />);
    const progressBar = container.querySelector('.bg-blue-600');
    expect(progressBar).toHaveStyle({ width: '0%' });
  });

  it('should handle 100% progress', () => {
    const { container } = render(<ProgressIndicator currentStep={10} totalSteps={10} />);
    const progressBar = container.querySelector('.bg-blue-600');
    expect(progressBar).toHaveStyle({ width: '100%' });
  });

  it('should cap progress at 100% when currentStep exceeds totalSteps', () => {
    const { container } = render(<ProgressIndicator currentStep={15} totalSteps={10} />);
    const progressBar = container.querySelector('.bg-blue-600');
    expect(progressBar).toHaveStyle({ width: '100%' });
  });

  it('should have smooth transition animation', () => {
    const { container } = render(<ProgressIndicator currentStep={5} totalSteps={10} />);
    const progressBar = container.querySelector('.bg-blue-600');
    expect(progressBar).toHaveClass('transition-all');
  });
});
