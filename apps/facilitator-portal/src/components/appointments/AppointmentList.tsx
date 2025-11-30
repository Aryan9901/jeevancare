'use client';

import React, { useState } from 'react';
import { Calendar, Clock, User, MoreVertical, X, Edit } from 'lucide-react';
import { Appointment } from '@/types/appointment';

interface AppointmentListProps {
  appointments: Appointment[];
  onCancel: (appointmentId: string, reason?: string) => void;
  onReschedule: (appointment: Appointment) => void;
  isLoading?: boolean;
}

const STATUS_COLORS = {
  scheduled: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-green-100 text-green-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_LABELS = {
  scheduled: 'Scheduled',
  confirmed: 'Confirmed',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const AppointmentList: React.FC<AppointmentListProps> = ({
  appointments,
  onCancel,
  onReschedule,
  isLoading = false,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');

  const handleCancelClick = (appointmentId: string) => {
    setCancellingId(appointmentId);
    setActiveMenu(null);
  };

  const handleCancelConfirm = () => {
    if (cancellingId) {
      onCancel(cancellingId, cancellationReason);
      setCancellingId(null);
      setCancellationReason('');
    }
  };

  const handleCancelCancel = () => {
    setCancellingId(null);
    setCancellationReason('');
  };

  const toggleMenu = (appointmentId: string) => {
    setActiveMenu(activeMenu === appointmentId ? null : appointmentId);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">Loading appointments...</p>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">No appointments found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => {
        const appointmentDate = new Date(appointment.scheduledTime);
        const canModify = appointment.status === 'scheduled' || appointment.status === 'confirmed';

        return (
          <div
            key={appointment.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              {/* Appointment Details */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  {/* Status Badge */}
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      STATUS_COLORS[appointment.status]
                    }`}
                  >
                    {STATUS_LABELS[appointment.status]}
                  </span>

                  {/* Appointment ID */}
                  <span className="text-xs text-gray-500">ID: {appointment.id.slice(0, 8)}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Doctor Info */}
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Doctor</p>
                      <p className="font-medium text-gray-900">
                        Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                      </p>
                      <p className="text-xs text-primary-600">
                        {appointment.doctor?.specialization}
                      </p>
                    </div>
                  </div>

                  {/* Patient Info */}
                  {appointment.patient && (
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600">Patient</p>
                        <p className="font-medium text-gray-900">
                          {appointment.patient.firstName} {appointment.patient.lastName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Date & Time */}
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-medium text-gray-900">
                        {appointmentDate.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Time</p>
                      <p className="font-medium text-gray-900">
                        {appointmentDate.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <p className="text-xs text-gray-500">{appointment.durationMinutes} min</p>
                    </div>
                  </div>
                </div>

                {/* Cancellation Reason */}
                {appointment.status === 'cancelled' && appointment.cancellationReason && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-900">
                      <strong>Cancellation Reason:</strong> {appointment.cancellationReason}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions Menu */}
              {canModify && (
                <div className="relative">
                  <button
                    onClick={() => toggleMenu(appointment.id)}
                    className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <MoreVertical className="w-5 h-5 text-gray-500" />
                  </button>

                  {activeMenu === appointment.id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                      <button
                        onClick={() => {
                          onReschedule(appointment);
                          setActiveMenu(null);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        Reschedule
                      </button>
                      <button
                        onClick={() => handleCancelClick(appointment.id)}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Cancel Appointment
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Cancellation Modal */}
      {cancellingId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancel Appointment</h3>
              <p className="text-sm text-gray-600 mb-4">
                Are you sure you want to cancel this appointment? This action cannot be undone.
              </p>
              <div className="mb-4">
                <label
                  htmlFor="cancellationReason"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Reason for Cancellation (Optional)
                </label>
                <textarea
                  id="cancellationReason"
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  rows={3}
                  placeholder="Enter reason..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCancelCancel}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-50"
                >
                  Keep Appointment
                </button>
                <button
                  onClick={handleCancelConfirm}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700"
                >
                  Cancel Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
