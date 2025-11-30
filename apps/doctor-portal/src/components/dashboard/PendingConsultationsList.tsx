'use client';

import { Clock, AlertCircle, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PendingConsultation {
  id: string;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  waitingTime: number; // in minutes
  priority: 'normal' | 'urgent';
}

interface PendingConsultationsListProps {
  consultations: PendingConsultation[];
  onViewDetails?: (consultationId: string) => void;
}

export function PendingConsultationsList({
  consultations,
  onViewDetails,
}: PendingConsultationsListProps) {
  const formatWaitingTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getPriorityStyles = (priority: string) => {
    return priority === 'urgent'
      ? 'border-l-4 border-l-error-500 bg-error-50'
      : 'border-l-4 border-l-primary-500';
  };

  return (
    <div className="bg-white rounded-xl shadow-soft border border-secondary-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-secondary-200 bg-secondary-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning-100 rounded-lg">
              <Clock className="h-5 w-5 text-warning-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-secondary-900">Pending Consultations</h2>
              <p className="text-sm text-secondary-600">
                {consultations.length} patient{consultations.length !== 1 ? 's' : ''} waiting
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="divide-y divide-secondary-100 max-h-96 overflow-y-auto">
        {consultations.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Clock className="h-12 w-12 text-secondary-300 mx-auto mb-3" />
            <p className="text-secondary-600">No pending consultations</p>
            <p className="text-sm text-secondary-500 mt-1">All caught up!</p>
          </div>
        ) : (
          consultations.map((consultation) => (
            <div
              key={consultation.id}
              className={cn(
                'px-6 py-4 hover:bg-secondary-50 transition-colors',
                getPriorityStyles(consultation.priority)
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-base font-medium text-secondary-900">
                      {consultation.patientName}
                    </h3>
                    <span className="text-sm text-secondary-500">({consultation.patientAge}y)</span>
                    {consultation.priority === 'urgent' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-error-100 text-error-700">
                        <AlertCircle className="h-3 w-3" />
                        Urgent
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-2 mb-2">
                    <FileText className="h-4 w-4 text-secondary-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-secondary-700 line-clamp-2">
                      {consultation.chiefComplaint}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm text-secondary-600">
                    <Clock className="h-4 w-4" />
                    <span>Waiting: {formatWaitingTime(consultation.waitingTime)}</span>
                  </div>
                </div>

                <div className="flex-shrink-0">
                  {onViewDetails && (
                    <button
                      onClick={() => onViewDetails(consultation.id)}
                      className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      View
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {consultations.length > 0 && (
        <div className="px-6 py-3 bg-secondary-50 border-t border-secondary-200">
          <button className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
            View all pending →
          </button>
        </div>
      )}
    </div>
  );
}
