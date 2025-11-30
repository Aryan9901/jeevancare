'use client';

import { ProtectedRoute } from '@/components/auth';
import { useAuthStore } from '@/store/useAuthStore';
import {
  StatisticsCards,
  TodayAppointmentsWidget,
  PendingTasksList,
  QuickActions,
} from '@/components/dashboard';

export default function DashboardPage() {
  const { user } = useAuthStore();

  // Mock data - will be replaced with API calls
  const todayAppointments = [
    {
      id: '1',
      patientName: 'Rajesh Kumar',
      patientAge: 45,
      doctorName: 'Dr. Priya Sharma',
      scheduledTime: new Date(Date.now() + 30 * 60000).toISOString(),
      duration: 30,
      status: 'confirmed' as const,
    },
    {
      id: '2',
      patientName: 'Sunita Devi',
      patientAge: 52,
      doctorName: 'Dr. Amit Patel',
      scheduledTime: new Date(Date.now() + 90 * 60000).toISOString(),
      duration: 30,
      status: 'scheduled' as const,
    },
    {
      id: '3',
      patientName: 'Vikram Singh',
      patientAge: 38,
      doctorName: 'Dr. Meera Reddy',
      scheduledTime: new Date(Date.now() + 150 * 60000).toISOString(),
      duration: 45,
      status: 'confirmed' as const,
    },
  ];

  const pendingTasks = [
    {
      id: '1',
      type: 'patient_registration' as const,
      title: 'Complete Patient Registration',
      description: 'Finish registration for walk-in patient',
      priority: 'high' as const,
      dueTime: new Date(Date.now() + 15 * 60000).toISOString(),
      patientName: 'Ramesh Gupta',
    },
    {
      id: '2',
      type: 'consultation_prep' as const,
      title: 'Prepare for Consultation',
      description: 'Set up video equipment for upcoming consultation',
      priority: 'high' as const,
      dueTime: new Date(Date.now() + 25 * 60000).toISOString(),
      patientName: 'Rajesh Kumar',
    },
    {
      id: '3',
      type: 'follow_up' as const,
      title: 'Follow-up Call Required',
      description: 'Contact patient about prescription pickup',
      priority: 'medium' as const,
      patientName: 'Anjali Verma',
    },
    {
      id: '4',
      type: 'document_upload' as const,
      title: 'Upload Lab Reports',
      description: 'Scan and upload blood test results',
      priority: 'low' as const,
      patientName: 'Suresh Iyer',
    },
  ];

  const statistics = [
    {
      id: '1',
      label: 'Patients Served Today',
      value: 12,
      change: 15,
      changeLabel: 'vs yesterday',
      icon: 'users' as const,
      trend: 'up' as const,
    },
    {
      id: '2',
      label: 'Appointments Today',
      value: 8,
      change: 3,
      changeLabel: 'scheduled',
      icon: 'calendar' as const,
      trend: 'up' as const,
    },
    {
      id: '3',
      label: 'Consultations Completed',
      value: 5,
      change: 25,
      changeLabel: 'vs yesterday',
      icon: 'check' as const,
      trend: 'up' as const,
    },
    {
      id: '4',
      label: 'Avg. Wait Time',
      value: '8 min',
      change: 12,
      changeLabel: 'improvement',
      icon: 'clock' as const,
      trend: 'down' as const,
    },
  ];

  const handleStartConsultation = (appointmentId: string) => {
    console.log('Starting consultation:', appointmentId);
    // Navigate to consultation page
  };

  const handleTaskClick = (taskId: string) => {
    console.log('Task clicked:', taskId);
    // Navigate to task details or perform action
  };

  const handleCompleteTask = (taskId: string) => {
    console.log('Completing task:', taskId);
    // Mark task as complete
  };

  return (
    <ProtectedRoute requiredRole="facilitator">
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-soft p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {user?.firstName || user?.email}!
          </h1>
          <p className="text-primary-100">
            You have {todayAppointments.length} appointments scheduled for today and{' '}
            {pendingTasks.length} pending tasks.
          </p>
        </div>

        {/* Quick Actions */}
        <QuickActions />

        {/* Statistics Cards */}
        <StatisticsCards statistics={statistics} />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <TodayAppointmentsWidget
            appointments={todayAppointments}
            onStartConsultation={handleStartConsultation}
          />

          {/* Pending Tasks */}
          <PendingTasksList
            tasks={pendingTasks}
            onTaskClick={handleTaskClick}
            onCompleteTask={handleCompleteTask}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
