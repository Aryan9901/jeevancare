'use client';

import { Calendar, Clock, User, Video } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Appointment {
  id: string;
  patientName: string;
  patientAge: number;
  doctorName: string;
  scheduledTime: string;
  duration: number;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed';
}

interface TodayAppointmentsWidgetProps {
  appointments: Appointment[];
  onStartConsultation?: (appointmentId: string) => void;
}

export function TodayAppointmentsWidget({
  appointments,
  onStartConsultation,
}: TodayAppointmentsWidgetProps) {
  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-success-100 text-success-700';
      case 'in_progress':
        return 'bg-primary-100 text-primary-700';
      case 'completed':
        return 'bg-secondary-100 text-secondary-700';
      default:
        return 'bg-warning-100 text-warning-700';
    }
  };

  const isUpcoming = (timeString: string) => {
    const appointmentTime = new Date(timeString);
    const now = new Date();
    const diffMinutes = (appointmentTime.getTime() - now.getTime()) / (1000 * 60);
    return diffMinutes > 0 && diffMinutes <= 30;
  };

  return (
    <div className="bg-white rounded-xl shadow-soft border border-secondary-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-secondary-200 bg-secondary-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Calendar className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-secondary-900">Today's Appointments</h2>
              <p className="text-sm text-secondary-600">{appointments.length} scheduled</p>
            </div>
          </div>
        </div>
      </div>

      <div className="divide-y divide-secondary-100 max-h-96 overflow-y-auto">
        {appointments.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Calendar className="h-12 w-12 text-secondary-300 mx-auto mb-3" />
            <p className="text-secondary-600">No appointments scheduled for today</p>
            <p className="text-sm text-secondary-500 mt-1">Check back later for updates</p>
          </div>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className={cn(
                'px-6 py-4 hover:bg-secondary-50 transition-colors',
                isUpcoming(appointment.scheduledTime) && 'bg-primary-50/30'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex-shrink-0 h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-medium text-secondary-900 truncate">
                        {appointment.patientName}
                      </h3>
                      <span className="text-sm text-secondary-500">
                        ({appointment.patientAge}y)
                      </span>
                    </div>

                    <p className="text-sm text-secondary-600 mb-2">{appointment.doctorName}</p>

                    <div className="flex items-center gap-4 text-sm text-secondary-600">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        <span>{formatTime(appointment.scheduledTime)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Video className="h-4 w-4" />
                        <span>{appointment.duration} min</span>
                      </div>
                    </div>

                    <div className="mt-2">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          getStatusColor(appointment.status)
                        )}
                      >
                        {appointment.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 ml-4">
                  {appointment.status === 'confirmed' &&
                    isUpcoming(appointment.scheduledTime) &&
                    onStartConsultation && (
                      <button
                        onClick={() => onStartConsultation(appointment.id)}
                        className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        Start
                      </button>
                    )}
                  {appointment.status === 'in_progress' && (
                    <button className="px-4 py-2 bg-success-600 text-white text-sm font-medium rounded-lg hover:bg-success-700 transition-colors">
                      Join
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {appointments.length > 0 && (
        <div className="px-6 py-3 bg-secondary-50 border-t border-secondary-200">
          <button className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
            View all appointments →
          </button>
        </div>
      )}
    </div>
  );
}
