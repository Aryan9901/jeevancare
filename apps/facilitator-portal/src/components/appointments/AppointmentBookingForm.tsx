'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '../forms/FormInput';
import { Doctor } from '@/types/appointment';

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  patientName: z.string().min(1, 'Patient name is required'),
  patientAge: z.string().min(1, 'Patient age is required'),
  patientGender: z.enum(['male', 'female', 'other'], {
    required_error: 'Gender is required',
  }),
  durationMinutes: z.coerce.number().min(15).max(120).default(30),
  notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface AppointmentBookingFormProps {
  doctor: Doctor;
  selectedSlot: { date: string; time: string };
  onSubmit: (
    data: AppointmentFormData & { doctorId: string; scheduledTime: string }
  ) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export const AppointmentBookingForm: React.FC<AppointmentBookingFormProps> = ({
  doctor,
  selectedSlot,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      durationMinutes: 30,
    },
  });

  const handleFormSubmit = async (data: any) => {
    const scheduledTime = new Date(`${selectedSlot.date}T${selectedSlot.time}`).toISOString();

    await onSubmit({
      ...data,
      doctorId: doctor.id,
      scheduledTime,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment Details</h3>

      {/* Selected Doctor & Time Summary */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Doctor</p>
            <p className="font-medium text-gray-900">
              Dr. {doctor.user.firstName} {doctor.user.lastName}
            </p>
            <p className="text-sm text-primary-600">{doctor.specialization}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Scheduled Time</p>
            <p className="font-medium text-gray-900">
              {new Date(selectedSlot.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <p className="text-sm text-primary-600">{selectedSlot.time}</p>
          </div>
        </div>
      </div>

      {/* Patient Information Form */}
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <FormInput
          label="Patient ID"
          name="patientId"
          placeholder="Enter patient ID"
          register={register}
          error={errors.patientId}
          required
        />

        <FormInput
          label="Patient Name"
          name="patientName"
          placeholder="Enter patient name"
          register={register}
          error={errors.patientName}
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Age"
            name="patientAge"
            type="number"
            placeholder="Enter age"
            register={register}
            error={errors.patientAge}
            required
          />

          <div className="mb-4">
            <label htmlFor="patientGender" className="block text-sm font-medium text-gray-700 mb-1">
              Gender <span className="text-red-500 ml-1">*</span>
            </label>
            <select
              id="patientGender"
              {...register('patientGender')}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.patientGender ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {errors.patientGender && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.patientGender.message}
              </p>
            )}
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="durationMinutes" className="block text-sm font-medium text-gray-700 mb-1">
            Duration (minutes)
          </label>
          <select
            id="durationMinutes"
            {...register('durationMinutes', { valueAsNumber: true })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>60 minutes</option>
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Additional Notes (Optional)
          </label>
          <textarea
            id="notes"
            {...register('notes')}
            rows={3}
            placeholder="Any special requirements or notes..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Booking...' : 'Book Appointment'}
          </button>
        </div>
      </form>
    </div>
  );
};
