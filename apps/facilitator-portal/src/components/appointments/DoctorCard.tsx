'use client';

import React from 'react';
import { User, Award, Languages, DollarSign } from 'lucide-react';
import { Doctor } from '@/types/appointment';

interface DoctorCardProps {
  doctor: Doctor;
  onSelect: (doctor: Doctor) => void;
  isSelected?: boolean;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, onSelect, isSelected = false }) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm border-2 transition-all cursor-pointer hover:shadow-md ${
        isSelected ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-300'
      }`}
      onClick={() => onSelect(doctor)}
    >
      <div className="p-4">
        {/* Doctor Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-6 h-6 text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              Dr. {doctor.user.firstName} {doctor.user.lastName}
            </h3>
            <p className="text-sm text-primary-600 font-medium">{doctor.specialization}</p>
          </div>
        </div>

        {/* Doctor Details */}
        <div className="space-y-2">
          {/* Experience */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Award className="w-4 h-4 flex-shrink-0" />
            <span>{doctor.experienceYears} years experience</span>
          </div>

          {/* Languages */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Languages className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{doctor.languages.join(', ')}</span>
          </div>

          {/* Consultation Fee */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <DollarSign className="w-4 h-4 flex-shrink-0" />
            <span>₹{doctor.consultationFee}</span>
          </div>
        </div>

        {/* Qualifications */}
        {doctor.qualifications && doctor.qualifications.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Qualifications</p>
            <div className="flex flex-wrap gap-1">
              {doctor.qualifications.map((qual, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                >
                  {qual}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Select Button */}
        <button
          type="button"
          className={`w-full mt-4 px-4 py-2 rounded-md font-medium transition-colors ${
            isSelected
              ? 'bg-primary-600 text-white hover:bg-primary-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {isSelected ? 'Selected' : 'Select Doctor'}
        </button>
      </div>
    </div>
  );
};
