'use client';

import { AlertCircle, CheckCircle, Clock, FileText, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Task {
  id: string;
  type: 'patient_registration' | 'consultation_prep' | 'follow_up' | 'document_upload';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  dueTime?: string;
  patientName?: string;
}

interface PendingTasksListProps {
  tasks: Task[];
  onTaskClick?: (taskId: string) => void;
  onCompleteTask?: (taskId: string) => void;
}

export function PendingTasksList({ tasks, onTaskClick, onCompleteTask }: PendingTasksListProps) {
  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'patient_registration':
        return UserPlus;
      case 'consultation_prep':
        return Clock;
      case 'follow_up':
        return AlertCircle;
      case 'document_upload':
        return FileText;
      default:
        return Clock;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-error-100 text-error-700 border-error-200';
      case 'medium':
        return 'bg-warning-100 text-warning-700 border-warning-200';
      case 'low':
        return 'bg-secondary-100 text-secondary-700 border-secondary-200';
      default:
        return 'bg-secondary-100 text-secondary-700 border-secondary-200';
    }
  };

  const formatDueTime = (timeString?: string) => {
    if (!timeString) return null;
    const date = new Date(timeString);
    const now = new Date();
    const diffMinutes = Math.floor((date.getTime() - now.getTime()) / (1000 * 60));

    if (diffMinutes < 0) {
      return 'Overdue';
    } else if (diffMinutes < 60) {
      return `${diffMinutes} min`;
    } else {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-soft border border-secondary-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-secondary-200 bg-secondary-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning-100 rounded-lg">
              <AlertCircle className="h-5 w-5 text-warning-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-secondary-900">Pending Tasks</h2>
              <p className="text-sm text-secondary-600">{tasks.length} tasks to complete</p>
            </div>
          </div>
        </div>
      </div>

      <div className="divide-y divide-secondary-100 max-h-96 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <CheckCircle className="h-12 w-12 text-success-300 mx-auto mb-3" />
            <p className="text-secondary-600">All tasks completed!</p>
            <p className="text-sm text-secondary-500 mt-1">Great job staying on top of things</p>
          </div>
        ) : (
          tasks.map((task) => {
            const Icon = getTaskIcon(task.type);
            const dueTime = formatDueTime(task.dueTime);

            return (
              <div
                key={task.id}
                className="px-6 py-4 hover:bg-secondary-50 transition-colors cursor-pointer"
                onClick={() => onTaskClick?.(task.id)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary-50 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-base font-medium text-secondary-900">{task.title}</h3>
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
                          getPriorityColor(task.priority)
                        )}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <p className="text-sm text-secondary-600 mb-2">{task.description}</p>

                    <div className="flex items-center gap-4 text-xs text-secondary-500">
                      {task.patientName && (
                        <span className="flex items-center gap-1">
                          <UserPlus className="h-3 w-3" />
                          {task.patientName}
                        </span>
                      )}
                      {dueTime && (
                        <span
                          className={cn(
                            'flex items-center gap-1',
                            dueTime === 'Overdue' && 'text-error-600 font-medium'
                          )}
                        >
                          <Clock className="h-3 w-3" />
                          {dueTime}
                        </span>
                      )}
                    </div>
                  </div>

                  {onCompleteTask && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCompleteTask(task.id);
                      }}
                      className="flex-shrink-0 p-2 text-success-600 hover:bg-success-50 rounded-lg transition-colors"
                      title="Mark as complete"
                    >
                      <CheckCircle className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {tasks.length > 0 && (
        <div className="px-6 py-3 bg-secondary-50 border-t border-secondary-200">
          <button className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
            View all tasks →
          </button>
        </div>
      )}
    </div>
  );
}
