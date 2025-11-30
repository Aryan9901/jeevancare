'use client';

import React, { useState } from 'react';
import { SymptomChecker } from '../../components/symptom-checker';
import { PatientContext, SymptomAnalysis } from '../../types/symptom-checker';

export default function SymptomCheckerPage() {
  const [showChecker, setShowChecker] = useState(false);
  const [patientContext, setPatientContext] = useState<PatientContext>({
    age: 35,
    gender: 'male',
    medicalHistory: [],
    currentMedications: [],
  });

  const handleComplete = (analysis: SymptomAnalysis) => {
    console.log('Assessment complete:', analysis);
  };

  const handleBookAppointment = (analysis: SymptomAnalysis) => {
    console.log('Booking appointment for:', analysis.recommendedSpecialist);
    // Navigate to appointment booking page
    // router.push('/appointments?specialist=' + analysis.recommendedSpecialist);
  };

  const handleStartAssessment = () => {
    setShowChecker(true);
  };

  if (!showChecker) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">AI Symptom Checker</h1>
          <p className="text-gray-600 mb-6">
            Our AI-powered symptom checker will ask you a series of questions about your symptoms to
            provide a preliminary assessment and recommend the appropriate specialist.
          </p>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
              <input
                type="number"
                value={patientContext.age}
                onChange={(e) =>
                  setPatientContext({ ...patientContext, age: parseInt(e.target.value) })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
              <select
                value={patientContext.gender}
                onChange={(e) =>
                  setPatientContext({
                    ...patientContext,
                    gender: e.target.value as 'male' | 'female' | 'other',
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleStartAssessment}
            className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Symptom Assessment
          </button>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Disclaimer:</strong> This tool provides preliminary guidance only and is not a
              substitute for professional medical advice, diagnosis, or treatment.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto h-[calc(100vh-2rem)]">
        <SymptomChecker
          patientId="demo-patient-123"
          patientContext={patientContext}
          onComplete={handleComplete}
          onBookAppointment={handleBookAppointment}
        />
      </div>
    </div>
  );
}
