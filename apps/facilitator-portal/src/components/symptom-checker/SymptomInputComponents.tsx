'use client';

import React from 'react';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  placeholder = 'Type your answer...',
  disabled = false,
}) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      rows={3}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 resize-none"
    />
  );
};

interface MultipleChoiceProps {
  options: string[];
  selectedValue: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const MultipleChoice: React.FC<MultipleChoiceProps> = ({
  options,
  selectedValue,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      {options.map((option, index) => (
        <button
          key={index}
          onClick={() => onChange(option)}
          disabled={disabled}
          className={`w-full text-left px-4 py-3 border rounded-lg transition-colors ${
            selectedValue === option
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <div className="flex items-center">
            <div
              className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                selectedValue === option ? 'border-blue-600' : 'border-gray-400'
              }`}
            >
              {selectedValue === option && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
            </div>
            <span>{option}</span>
          </div>
        </button>
      ))}
    </div>
  );
};

interface SeverityScaleProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  min?: number;
  max?: number;
  labels?: { [key: number]: string };
}

export const SeverityScale: React.FC<SeverityScaleProps> = ({
  value,
  onChange,
  disabled = false,
  min = 1,
  max = 10,
  labels = { 1: 'Mild', 5: 'Moderate', 10: 'Severe' },
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        {Object.entries(labels).map(([key, label]) => (
          <span key={key} className="text-sm text-gray-600">
            {label}
          </span>
        ))}
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${
            ((value - min) / (max - min)) * 100
          }%, #e5e7eb ${((value - min) / (max - min)) * 100}%, #e5e7eb 100%)`,
        }}
      />
      <div className="text-center">
        <span className="text-2xl font-bold text-blue-600">{value}</span>
        <span className="text-sm text-gray-600 ml-2">/ {max}</span>
      </div>
    </div>
  );
};
