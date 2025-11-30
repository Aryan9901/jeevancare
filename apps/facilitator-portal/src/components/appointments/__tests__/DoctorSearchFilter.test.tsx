import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DoctorSearchFilter } from '../DoctorSearchFilter';

describe('DoctorSearchFilter', () => {
  const mockOnFilterChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render search input', () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    expect(screen.getByPlaceholderText('Search doctors by name...')).toBeInTheDocument();
  });

  it('should render filter toggle button', () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText('Filters')).toBeInTheDocument();
  });

  it('should call onFilterChange when search input changes', async () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    const searchInput = screen.getByPlaceholderText('Search doctors by name...');
    fireEvent.change(searchInput, { target: { value: 'Dr. Smith' } });

    await waitFor(() => {
      expect(mockOnFilterChange).toHaveBeenCalledWith({ search: 'Dr. Smith' });
    });
  });

  it('should show advanced filters when filter button is clicked', () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    const filterButton = screen.getByText('Filters');
    fireEvent.click(filterButton);

    expect(screen.getByLabelText('Specialization')).toBeInTheDocument();
    expect(screen.getByLabelText('Language')).toBeInTheDocument();
  });

  it('should call onFilterChange when specialization is selected', async () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    // Open filters
    fireEvent.click(screen.getByText('Filters'));

    const specializationSelect = screen.getByLabelText('Specialization');
    fireEvent.change(specializationSelect, { target: { value: 'Cardiologist' } });

    await waitFor(() => {
      expect(mockOnFilterChange).toHaveBeenCalledWith({ specialization: 'Cardiologist' });
    });
  });

  it('should call onFilterChange when language is selected', async () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    // Open filters
    fireEvent.click(screen.getByText('Filters'));

    const languageSelect = screen.getByLabelText('Language');
    fireEvent.change(languageSelect, { target: { value: 'Hindi' } });

    await waitFor(() => {
      expect(mockOnFilterChange).toHaveBeenCalledWith({ language: 'Hindi' });
    });
  });

  it('should clear all filters when clear button is clicked', async () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} />);

    // Open filters
    fireEvent.click(screen.getByText('Filters'));

    // Set a filter
    const specializationSelect = screen.getByLabelText('Specialization');
    fireEvent.change(specializationSelect, { target: { value: 'Cardiologist' } });

    // Clear filters
    const clearButton = screen.getByText('Clear all filters');
    fireEvent.click(clearButton);

    await waitFor(() => {
      expect(mockOnFilterChange).toHaveBeenCalledWith({});
    });
  });

  it('should disable inputs when isLoading is true', () => {
    render(<DoctorSearchFilter onFilterChange={mockOnFilterChange} isLoading={true} />);

    const searchInput = screen.getByPlaceholderText('Search doctors by name...');
    expect(searchInput).toBeDisabled();
  });
});
