'use client';

import { ProtectedRoute } from '@/components/auth';
import { useAuthStore } from '@/store/useAuthStore';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();

  return (
    <ProtectedRoute requiredRole="patient">
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-white shadow rounded-lg p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome, {user?.firstName || user?.email}!
              </h1>
              <p className="text-gray-600 mb-4">This is your patient dashboard.</p>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
