import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AnalysisDisplay } from '../AnalysisDisplay';
import { SymptomAnalysis } from '../../../types/symptom-checker';

describe('AnalysisDisplay', () => {
  const mockAnalysis: SymptomAnalysis = {
    symptoms: ['fever', 'cough', 'fatigue'],
    severity: 'moderate',
    isEmergency: false,
    recommendedSpecialist: 'General Physician',
    preliminaryAssessment: 'Based on your symptoms, you may have a respiratory infection.',
    symptomSummary: 'Patient presents with fever, cough, and fatigue for 3 days.',
    confidence: 0.85,
  };

  const mockOnBookAppointment = jest.fn();
  const mockOnStartNew = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render analysis title', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(screen.getByText('Preliminary Assessment Complete')).toBeInTheDocument();
  });

  it('should display severity badge with correct styling', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    const severityBadge = screen.getByText(/Moderate Severity/i);
    expect(severityBadge).toBeInTheDocument();
  });

  it('should display recommended specialist', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(screen.getByText('General Physician')).toBeInTheDocument();
  });

  it('should display all reported symptoms', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    mockAnalysis.symptoms.forEach((symptom) => {
      expect(screen.getByText(symptom)).toBeInTheDocument();
    });
  });

  it('should display preliminary assessment', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(
      screen.getByText('Based on your symptoms, you may have a respiratory infection.')
    ).toBeInTheDocument();
  });

  it('should display symptom summary', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(
      screen.getByText('Patient presents with fever, cough, and fatigue for 3 days.')
    ).toBeInTheDocument();
  });

  it('should display confidence score', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  it('should display disclaimer', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(
      screen.getByText(/This is a preliminary assessment based on AI analysis/)
    ).toBeInTheDocument();
  });

  it('should call onBookAppointment when book button is clicked', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} onBookAppointment={mockOnBookAppointment} />);

    const bookButton = screen.getByText(/Book Appointment/);
    fireEvent.click(bookButton);

    expect(mockOnBookAppointment).toHaveBeenCalledTimes(1);
  });

  it('should call onStartNew when start new button is clicked', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} onStartNew={mockOnStartNew} />);

    const startNewButton = screen.getByText('Start New Assessment');
    fireEvent.click(startNewButton);

    expect(mockOnStartNew).toHaveBeenCalledTimes(1);
  });

  it('should not render book appointment button when callback not provided', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(screen.queryByText(/Book Appointment/)).not.toBeInTheDocument();
  });

  it('should not render start new button when callback not provided', () => {
    render(<AnalysisDisplay analysis={mockAnalysis} />);
    expect(screen.queryByText('Start New Assessment')).not.toBeInTheDocument();
  });

  it('should apply correct color for mild severity', () => {
    const mildAnalysis = { ...mockAnalysis, severity: 'mild' as const };
    render(<AnalysisDisplay analysis={mildAnalysis} />);
    const severityBadge = screen.getByText(/Mild Severity/i).closest('div');
    expect(severityBadge).toHaveClass('text-green-600');
  });

  it('should apply correct color for severe severity', () => {
    const severeAnalysis = { ...mockAnalysis, severity: 'severe' as const };
    render(<AnalysisDisplay analysis={severeAnalysis} />);
    const severityBadge = screen.getByText(/Severe Severity/i).closest('div');
    expect(severityBadge).toHaveClass('text-red-600');
  });

  it('should render confidence progress bar with correct width', () => {
    const { container } = render(<AnalysisDisplay analysis={mockAnalysis} />);
    const confidenceBar = container.querySelector('.bg-blue-600[style*="width"]');
    expect(confidenceBar).toHaveStyle({ width: '85%' });
  });
});
