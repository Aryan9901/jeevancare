import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TextInput, MultipleChoice, SeverityScale } from '../SymptomInputComponents';

describe('TextInput', () => {
  it('should render with placeholder', () => {
    render(<TextInput value="" onChange={() => {}} placeholder="Enter text" />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('should call onChange when text is entered', () => {
    const mockOnChange = jest.fn();
    render(<TextInput value="" onChange={mockOnChange} />);

    const input = screen.getByPlaceholderText('Type your answer...');
    fireEvent.change(input, { target: { value: 'Test input' } });

    expect(mockOnChange).toHaveBeenCalledWith('Test input');
  });

  it('should display current value', () => {
    render(<TextInput value="Current value" onChange={() => {}} />);
    expect(screen.getByDisplayValue('Current value')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<TextInput value="" onChange={() => {}} disabled={true} />);
    expect(screen.getByPlaceholderText('Type your answer...')).toBeDisabled();
  });
});

describe('MultipleChoice', () => {
  const options = ['Option 1', 'Option 2', 'Option 3'];
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all options', () => {
    render(<MultipleChoice options={options} selectedValue="" onChange={mockOnChange} />);

    options.forEach((option) => {
      expect(screen.getByText(option)).toBeInTheDocument();
    });
  });

  it('should call onChange when option is clicked', () => {
    render(<MultipleChoice options={options} selectedValue="" onChange={mockOnChange} />);

    const option = screen.getByText('Option 2');
    fireEvent.click(option);

    expect(mockOnChange).toHaveBeenCalledWith('Option 2');
  });

  it('should highlight selected option', () => {
    render(<MultipleChoice options={options} selectedValue="Option 2" onChange={mockOnChange} />);

    const selectedButton = screen.getByText('Option 2').closest('button');
    expect(selectedButton).toHaveClass('border-blue-600');
  });

  it('should disable all options when disabled', () => {
    render(
      <MultipleChoice options={options} selectedValue="" onChange={mockOnChange} disabled={true} />
    );

    const buttons = screen.getAllByRole('button');
    buttons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });
});

describe('SeverityScale', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with default labels', () => {
    render(<SeverityScale value={5} onChange={mockOnChange} />);

    expect(screen.getByText('Mild')).toBeInTheDocument();
    expect(screen.getByText('Moderate')).toBeInTheDocument();
    expect(screen.getByText('Severe')).toBeInTheDocument();
  });

  it('should display current value', () => {
    render(<SeverityScale value={7} onChange={mockOnChange} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('should call onChange when slider is moved', () => {
    render(<SeverityScale value={5} onChange={mockOnChange} />);

    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '8' } });

    expect(mockOnChange).toHaveBeenCalledWith(8);
  });

  it('should respect min and max values', () => {
    render(<SeverityScale value={5} onChange={mockOnChange} min={1} max={10} />);

    const slider = screen.getByRole('slider') as HTMLInputElement;
    expect(slider.min).toBe('1');
    expect(slider.max).toBe('10');
  });

  it('should be disabled when disabled prop is true', () => {
    render(<SeverityScale value={5} onChange={mockOnChange} disabled={true} />);

    const slider = screen.getByRole('slider');
    expect(slider).toBeDisabled();
  });

  it('should render custom labels', () => {
    const customLabels = { 1: 'Low', 5: 'Medium', 10: 'High' };
    render(<SeverityScale value={5} onChange={mockOnChange} labels={customLabels} />);

    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });
});
