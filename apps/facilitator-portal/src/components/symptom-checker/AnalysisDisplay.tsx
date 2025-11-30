'use client';

import React from 'react';
import { SymptomAnalysis } from '../../types/symptom-checker';

interface AnalysisDisplayProps {
  analysis: SymptomAnalysis;
  onBookAppointment?: () => void;
  onStartNew?: () => void;
}

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({
  analysis,
  onBookAppointment,
  onStartNew,
}) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'mild':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'moderate':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'severe':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'mild':
        return '✓';
      case 'moderate':
        return '⚠';
      case 'severe':
        return '⚠️';
      default:
        return 'ℹ';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Preliminary Assessment Complete</h2>
        <p className="text-gray-600">
          Based on the symptoms described, here is our preliminary analysis
        </p>
      </div>

      {/* Severity Badge */}
      <div className="flex justify-center">
        <div
          className={`inline-flex items-center px-6 py-3 rounded-full border-2 ${getSeverityColor(
            analysis.severity
          )}`}
        >
          <span className="text-2xl mr-2">{getSeverityIcon(analysis.severity)}</span>
          <span className="font-semibold text-lg capitalize">{analysis.severity} Severity</span>
        </div>
      </div>

      {/* Recommended Specialist */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Recommended Specialist</h3>
        <p className="text-blue-800 text-lg">{analysis.recommendedSpecialist}</p>
      </div>

      {/* Symptoms Summary */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Reported Symptoms</h3>
        <div className="flex flex-wrap gap-2">
          {analysis.symptoms.map((symptom, index) => (
            <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
              {symptom}
            </span>
          ))}
        </div>
      </div>

      {/* Preliminary Assessment */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Preliminary Assessment</h3>
        <p className="text-gray-700 whitespace-pre-wrap">{analysis.preliminaryAssessment}</p>
      </div>

      {/* Symptom Summary for Doctor */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Summary for Doctor</h3>
        <p className="text-gray-700 whitespace-pre-wrap">{analysis.symptomSummary}</p>
      </div>

      {/* Confidence Score */}
      <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
        <span>Confidence:</span>
        <div className="w-32 bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full"
            style={{ width: `${analysis.confidence * 100}%` }}
          ></div>
        </div>
        <span>{Math.round(analysis.confidence * 100)}%</span>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>Important:</strong> This is a preliminary assessment based on AI analysis. It is
          not a medical diagnosis. Please consult with a qualified healthcare professional for
          proper diagnosis and treatment.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        {onBookAppointment && (
          <button
            onClick={onBookAppointment}
            className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Book Appointment with {analysis.recommendedSpecialist}
          </button>
        )}
        {onStartNew && (
          <button
            onClick={onStartNew}
            className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
          >
            Start New Assessment
          </button>
        )}
      </div>
    </div>
  );
};
