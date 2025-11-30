'use client';

import { UserPlus, Calendar, Stethoscope, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: 'user-plus' | 'calendar' | 'stethoscope' | 'file-text';
  href: string;
  color: 'primary' | 'success' | 'warning' | 'secondary';
}

interface QuickActionsProps {
  actions?: QuickAction[];
}

const defaultActions: QuickAction[] = [
  {
    id: '1',
    label: 'Register Patient',
    description: 'Add a new patient to the system',
    icon: 'user-plus',
    href: '/patient-registration',
    color: 'primary',
  },
  {
    id: '2',
    label: 'Book Appointment',
    description: 'Schedule a consultation',
    icon: 'calendar',
    href: '/appointments',
    color: 'success',
  },
  {
    id: '3',
    label: 'Symptom Checker',
    description: 'Start AI symptom assessment',
    icon: 'stethoscope',
    href: '/symptom-checker',
    color: 'warning',
  },
  {
    id: '4',
    label: 'View Records',
    description: 'Access patient health records',
    icon: 'file-text',
    href: '/health-records',
    color: 'secondary',
  },
];

export function QuickActions({ actions = defaultActions }: QuickActionsProps) {
  const router = useRouter();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'user-plus':
        return UserPlus;
      case 'calendar':
        return Calendar;
      case 'stethoscope':
        return Stethoscope;
      case 'file-text':
        return FileText;
      default:
        return UserPlus;
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'primary':
        return 'bg-primary-50 text-primary-600 hover:bg-primary-100 border-primary-200';
      case 'success':
        return 'bg-success-50 text-success-600 hover:bg-success-100 border-success-200';
      case 'warning':
        return 'bg-warning-50 text-warning-600 hover:bg-warning-100 border-warning-200';
      case 'secondary':
        return 'bg-secondary-50 text-secondary-600 hover:bg-secondary-100 border-secondary-200';
      default:
        return 'bg-primary-50 text-primary-600 hover:bg-primary-100 border-primary-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-soft border border-secondary-200 p-6">
      <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => {
          const Icon = getIcon(action.icon);
          const colorClasses = getColorClasses(action.color);

          return (
            <button
              key={action.id}
              onClick={() => router.push(action.href)}
              className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${colorClasses}`}
            >
              <div className="mb-3">
                <Icon className="h-8 w-8" />
              </div>
              <h3 className="text-sm font-semibold text-center mb-1">{action.label}</h3>
              <p className="text-xs text-center opacity-75">{action.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
