import { useTranslations } from 'next-intl';

export default function Home() {
  const t = useTranslations('dashboard');
  const common = useTranslations('common');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">
          {common('welcome')} to Aarogya Connect
        </h1>
        <p className="mt-2 text-secondary-600">
          Your gateway to quality healthcare, accessible from anywhere
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Quick Stats Cards */}
        <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">{t('upcomingAppointments')}</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">3</p>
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
              <p className="text-sm font-medium text-secondary-600">{common('healthRecords')}</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">12</p>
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">{common('prescriptions')}</p>
              <p className="mt-2 text-3xl font-bold text-secondary-900">5</p>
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl bg-white p-6 shadow-soft border border-secondary-200">
        <h2 className="text-xl font-semibold text-secondary-900 mb-4">{t('quickActions')}</h2>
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">
              {common('bookAppointment')}
            </span>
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
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">
              {common('upload')} Records
            </span>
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
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">Chat Support</span>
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </div>
            <span className="text-sm font-medium text-secondary-900">Symptom Checker</span>
          </button>
        </div>
      </div>
    </div>
  );
}
