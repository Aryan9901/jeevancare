'use client';

import { ProtectedRoute } from '@/components/auth';
import { useAuthStore } from '@/store/useAuthStore';
import {
  AppointmentsWidget,
  PendingConsultationsList,
  RecentActivityFeed,
  StatisticsCards,
} from '@/components/dashboard';

export default function DashboardPage() {
  const { user } = useAuthStore();

  // Mock data - will be replaced with API calls
  const todayAppointments = [
    {
      id: '1',
      patientName: 'Rajesh Kumar',
      patientAge: 45,
      scheduledTime: new Date(Date.now() + 30 * 60000).toISOString(),
      duration: 30,
      type: 'video' as const,
      status: 'confirmed' as const,
    },
    {
      id: '2',
      patientName: 'Priya Sharma',
      patientAge: 32,
      scheduledTime: new Date(Date.now() + 90 * 60000).toISOString(),
      duration: 30,
      type: 'video' as const,
      status: 'scheduled' as const,
    },
    {
      id: '3',
      patientName: 'Amit Patel',
      patientAge: 58,
      scheduledTime: new Date(Date.now() + 150 * 60000).toISOString(),
      duration: 45,
      type: 'follow-up' as const,
      status: 'confirmed' as const,
    },
  ];

  const pendingConsultations = [
    {
      id: '1',
      patientName: 'Sunita Devi',
      patientAge: 52,
      chiefComplaint:
        'Persistent headache for 3 days, accompanied by nausea and sensitivity to light',
      waitingTime: 15,
      priority: 'urgent' as const,
    },
    {
      id: '2',
      patientName: 'Vikram Singh',
      patientAge: 38,
      chiefComplaint: 'Fever and body ache since yesterday, temperature 101°F',
      waitingTime: 8,
      priority: 'normal' as const,
    },
  ];

  const recentActivities = [
    {
      id: '1',
      type: 'consultation_completed' as const,
      title: 'Consultation Completed',
      description: 'Successfully completed video consultation and issued prescription',
      timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
      metadata: {
        patientName: 'Meera Reddy',
        duration: 30,
      },
    },
    {
      id: '2',
      type: 'prescription_issued' as const,
      title: 'Prescription Issued',
      description: 'Digital prescription sent for hypertension medication',
      timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
      metadata: {
        patientName: 'Ramesh Gupta',
      },
    },
    {
      id: '3',
      type: 'appointment_scheduled' as const,
      title: 'New Appointment Scheduled',
      description: 'Follow-up appointment scheduled for next week',
      timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
      metadata: {
        patientName: 'Anjali Verma',
      },
    },
    {
      id: '4',
      type: 'consultation_completed' as const,
      title: 'Consultation Completed',
      description: 'Completed consultation for diabetes management',
      timestamp: new Date(Date.now() - 180 * 60000).toISOString(),
      metadata: {
        patientName: 'Suresh Iyer',
        duration: 45,
      },
    },
  ];

  const statistics = [
    {
      id: '1',
      label: 'Total Patients',
      value: 248,
      change: 12,
      changeLabel: 'vs last month',
      icon: 'users' as const,
      trend: 'up' as const,
    },
    {
      id: '2',
      label: 'Consultations Today',
      value: 8,
      change: 5,
      changeLabel: 'vs yesterday',
      icon: 'video' as const,
      trend: 'up' as const,
    },
    {
      id: '3',
      label: 'Avg. Consultation Time',
      value: '32 min',
      change: 8,
      changeLabel: 'vs last week',
      icon: 'clock' as const,
      trend: 'down' as const,
    },
    {
      id: '4',
      label: 'This Month',
      value: 156,
      change: 18,
      changeLabel: 'consultations completed',
      icon: 'check' as const,
      trend: 'up' as const,
    },
  ];

  const handleStartConsultation = (appointmentId: string) => {
    console.log('Starting consultation:', appointmentId);
    // Navigate to consultation page
  };

  const handleViewConsultation = (consultationId: string) => {
    console.log('Viewing consultation:', consultationId);
    // Navigate to consultation details
  };

  return (
    <ProtectedRoute requiredRole="doctor">
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-soft p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, Dr. {user?.firstName || user?.email}!
          </h1>
          <p className="text-primary-100">
            You have {todayAppointments.length} appointments scheduled for today and{' '}
            {pendingConsultations.length} patients waiting.
          </p>
        </div>

        {/* Statistics Cards */}
        <StatisticsCards statistics={statistics} />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <AppointmentsWidget
            appointments={todayAppointments}
            onStartConsultation={handleStartConsultation}
          />

          {/* Pending Consultations */}
          <PendingConsultationsList
            consultations={pendingConsultations}
            onViewDetails={handleViewConsultation}
          />
        </div>

        {/* Recent Activity */}
        <RecentActivityFeed activities={recentActivities} />
      </div>
    </ProtectedRoute>
  );
}
