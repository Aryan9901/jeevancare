'use client';

import { FileText, Video, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Activity {
  id: string;
  type:
    | 'consultation_completed'
    | 'appointment_scheduled'
    | 'prescription_issued'
    | 'appointment_cancelled';
  title: string;
  description: string;
  timestamp: string;
  metadata?: {
    patientName?: string;
    duration?: number;
  };
}

interface RecentActivityFeedProps {
  activities: Activity[];
}

export function RecentActivityFeed({ activities }: RecentActivityFeedProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'consultation_completed':
        return { icon: Video, color: 'text-success-600', bg: 'bg-success-100' };
      case 'appointment_scheduled':
        return { icon: Calendar, color: 'text-primary-600', bg: 'bg-primary-100' };
      case 'prescription_issued':
        return { icon: FileText, color: 'text-warning-600', bg: 'bg-warning-100' };
      case 'appointment_cancelled':
        return { icon: XCircle, color: 'text-error-600', bg: 'bg-error-100' };
      default:
        return { icon: CheckCircle, color: 'text-secondary-600', bg: 'bg-secondary-100' };
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-white rounded-xl shadow-soft border border-secondary-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-secondary-200 bg-secondary-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-secondary-100 rounded-lg">
              <Clock className="h-5 w-5 text-secondary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-secondary-900">Recent Activity</h2>
              <p className="text-sm text-secondary-600">Your latest actions</p>
            </div>
          </div>
        </div>
      </div>

      <div className="divide-y divide-secondary-100 max-h-96 overflow-y-auto">
        {activities.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Clock className="h-12 w-12 text-secondary-300 mx-auto mb-3" />
            <p className="text-secondary-600">No recent activity</p>
            <p className="text-sm text-secondary-500 mt-1">Your activities will appear here</p>
          </div>
        ) : (
          activities.map((activity) => {
            const { icon: Icon, color, bg } = getActivityIcon(activity.type);

            return (
              <div key={activity.id} className="px-6 py-4 hover:bg-secondary-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className={cn('flex-shrink-0 p-2 rounded-lg', bg)}>
                    <Icon className={cn('h-5 w-5', color)} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-secondary-900 mb-1">
                          {activity.title}
                        </h3>
                        <p className="text-sm text-secondary-600 line-clamp-2">
                          {activity.description}
                        </p>
                        {activity.metadata?.patientName && (
                          <p className="text-xs text-secondary-500 mt-1">
                            Patient: {activity.metadata.patientName}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-secondary-500 whitespace-nowrap">
                        {formatTimestamp(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {activities.length > 0 && (
        <div className="px-6 py-3 bg-secondary-50 border-t border-secondary-200">
          <button className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
            View all activity →
          </button>
        </div>
      )}
    </div>
  );
}
