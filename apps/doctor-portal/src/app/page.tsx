export default function DoctorDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Doctor Dashboard</h1>
        <p className="mt-2 text-secondary-600">
          Welcome back! Here's an overview of your consultations today
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Quick Stats Cards */}
        <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Today's Appointments</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">8</p>
            </div>
            <div className="rounded-lg bg-primary-100 p-3">
              <svg
                className="h-6 w-6 text-primary-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Pending Consultations</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">3</p>
            </div>
            <div className="rounded-lg bg-warning-100 p-3">
              <svg
                className="h-6 w-6 text-warning-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Total Patients</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">142</p>
            </div>
            <div className="rounded-lg bg-success-100 p-3">
              <svg
                className="h-6 w-6 text-success-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Avg. Rating</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">4.8</p>
            </div>
            <div className="rounded-lg bg-error-100 p-3">
              <svg className="h-6 w-6 text-error-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
        <h2 className="text-xl font-semibold text-secondary-900 mb-4">Today's Schedule</h2>
        <div className="space-y-3">
          {[
            { time: '09:00 AM', patient: 'Rajesh Kumar', type: 'Follow-up', status: 'completed' },
            {
              time: '10:00 AM',
              patient: 'Priya Sharma',
              type: 'New Consultation',
              status: 'in-progress',
            },
            { time: '11:00 AM', patient: 'Amit Patel', type: 'Follow-up', status: 'scheduled' },
            {
              time: '02:00 PM',
              patient: 'Sunita Devi',
              type: 'New Consultation',
              status: 'scheduled',
            },
          ].map((appointment, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 rounded-lg border border-secondary-200 hover:bg-secondary-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-sm font-semibold text-secondary-900">{appointment.time}</p>
                </div>
                <div>
                  <p className="font-medium text-secondary-900">{appointment.patient}</p>
                  <p className="text-sm text-secondary-600">{appointment.type}</p>
                </div>
              </div>
              <div>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                    appointment.status === 'completed'
                      ? 'bg-success-100 text-success-700'
                      : appointment.status === 'in-progress'
                        ? 'bg-warning-100 text-warning-700'
                        : 'bg-secondary-100 text-secondary-700'
                  }`}
                >
                  {appointment.status === 'completed' && 'Completed'}
                  {appointment.status === 'in-progress' && 'In Progress'}
                  {appointment.status === 'scheduled' && 'Scheduled'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
        <h2 className="text-xl font-semibold text-secondary-900 mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-secondary-300 p-4 hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <div className="rounded-lg bg-primary-100 p-3">
              <svg
                className="h-6 w-6 text-primary-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">Start Consultation</span>
          </button>

          <button className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-secondary-300 p-4 hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <div className="rounded-lg bg-success-100 p-3">
              <svg
                className="h-6 w-6 text-success-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">View Records</span>
          </button>

          <button className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-secondary-300 p-4 hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <div className="rounded-lg bg-warning-100 p-3">
              <svg
                className="h-6 w-6 text-warning-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">Write Prescription</span>
          </button>

          <button className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-secondary-300 p-4 hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <div className="rounded-lg bg-error-100 p-3">
              <svg
                className="h-6 w-6 text-error-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">Manage Schedule</span>
          </button>
        </div>
      </div>
    </div>
  );
}
