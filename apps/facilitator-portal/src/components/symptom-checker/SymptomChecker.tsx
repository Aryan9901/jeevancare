'use client';

import React, { useState, useEffect } from 'react';
import { SymptomCheckerAPI } from '../../lib/api/symptom-checker';
import { Message, PatientContext, SymptomAnalysis } from '../../types/symptom-checker';
import { SymptomCheckerChat } from './SymptomCheckerChat';
import { ProgressIndicator } from './ProgressIndicator';
import { EmergencyWarningModal } from './EmergencyWarningModal';
import { AnalysisDisplay } from './AnalysisDisplay';

interface SymptomCheckerProps {
  patientId: string;
  patientContext: PatientContext;
  onComplete?: (analysis: SymptomAnalysis) => void;
  onBookAppointment?: (analysis: SymptomAnalysis) => void;
}

export const SymptomChecker: React.FC<SymptomCheckerProps> = ({
  patientId,
  patientContext,
  onComplete,
  onBookAppointment,
}) => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [analysis, setAnalysis] = useState<SymptomAnalysis | null>(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationTurns, setConversationTurns] = useState(0);

  const MAX_TURNS = 20;

  // Initialize session
  useEffect(() => {
    const initSession = async () => {
      try {
        setIsLoading(true);
        const response = await SymptomCheckerAPI.startSession({
          patientId,
          patientContext,
        });

        setSessionId(response.sessionId);

        if (response.question) {
          setMessages([
            {
              role: 'assistant',
              content: response.question,
              timestamp: new Date(),
            },
          ]);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to start symptom checker');
      } finally {
        setIsLoading(false);
      }
    };

    initSession();
  }, [patientId, patientContext]);

  const handleSendMessage = async (message: string) => {
    if (!sessionId || isLoading || isComplete) return;

    try {
      setIsLoading(true);
      setError(null);

      // Add user message to UI
      const userMessage: Message = {
        role: 'user',
        content: message,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setConversationTurns((prev) => prev + 1);

      // Send to API
      const response = await SymptomCheckerAPI.respond({
        sessionId,
        response: message,
      });

      // Handle emergency
      if (response.isEmergency) {
        setShowEmergencyModal(true);
        if (response.analysis) {
          setAnalysis(response.analysis);
          setIsComplete(true);
          if (onComplete) {
            onComplete(response.analysis);
          }
        }
        return;
      }

      // Handle completion
      if (response.isComplete && response.analysis) {
        setAnalysis(response.analysis);
        setIsComplete(true);
        if (onComplete) {
          onComplete(response.analysis);
        }
        return;
      }

      // Add assistant response
      if (response.question) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: response.question,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process response');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmergencyConfirm = () => {
    setShowEmergencyModal(false);
    // In a real app, this would trigger emergency protocols
  };

  const handleStartNew = () => {
    // Reset state
    setSessionId(null);
    setMessages([]);
    setIsComplete(false);
    setAnalysis(null);
    setConversationTurns(0);
    setError(null);

    // Reinitialize
    window.location.reload();
  };

  const handleBookAppointment = () => {
    if (analysis && onBookAppointment) {
      onBookAppointment(analysis);
    }
  };

  if (error && !sessionId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">⚠️ Error</div>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="border-b p-4">
        <h2 className="text-xl font-bold text-gray-900">AI Symptom Checker</h2>
        <p className="text-sm text-gray-600 mt-1">
          Answer questions about your symptoms to get a preliminary assessment
        </p>
      </div>

      {/* Progress Indicator */}
      {!isComplete && (
        <div className="border-b p-4">
          <ProgressIndicator
            currentStep={conversationTurns}
            totalSteps={MAX_TURNS}
            label="Assessment Progress"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {isComplete && analysis ? (
          <div className="h-full overflow-y-auto">
            <AnalysisDisplay
              analysis={analysis}
              onBookAppointment={onBookAppointment ? handleBookAppointment : undefined}
              onStartNew={handleStartNew}
            />
          </div>
        ) : (
          <SymptomCheckerChat
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            isComplete={isComplete}
          />
        )}
      </div>

      {/* Error Display */}
      {error && sessionId && (
        <div className="border-t p-4 bg-red-50">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Emergency Modal */}
      <EmergencyWarningModal
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
        onConfirm={handleEmergencyConfirm}
      />
    </div>
  );
};
