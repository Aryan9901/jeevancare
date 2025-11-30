'use client';

import React from 'react';

interface EmergencyWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
}

export const EmergencyWarningModal: React.FC<EmergencyWarningModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  message = 'The symptoms described may indicate a medical emergency. Immediate medical attention is required.',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        {/* Icon */}
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full">
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-center text-red-600 mb-2">⚠️ MEDICAL EMERGENCY</h3>

        {/* Message */}
        <p className="text-gray-700 text-center mb-6">{message}</p>

        {/* Actions */}
        <div className="flex flex-col space-y-3">
          <button
            onClick={onConfirm}
            className="w-full px-4 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
          >
            Seek Immediate Medical Attention
          </button>
          <button
            onClick={onClose}
            className="w-full px-4 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
          >
            Continue Assessment
          </button>
        </div>

        {/* Emergency Contact Info */}
        <div className="mt-4 p-3 bg-red-50 rounded-lg">
          <p className="text-sm text-red-800 text-center">
            <strong>Emergency Hotline:</strong> 108 / 112
          </p>
        </div>
      </div>
    </div>
  );
};
