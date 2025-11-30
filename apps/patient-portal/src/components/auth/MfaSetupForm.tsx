'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { mfaSetupSchema, type MfaSetupFormData, authAPI } from '@aarogya/shared';
import { useAuthStore } from '@/store/useAuthStore';
import { FormInput } from '../forms/FormInput';

export const MfaSetupForm: React.FC = () => {
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mfaData, setMfaData] = useState<{ secret: string; qrCode: string } | null>(null);
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MfaSetupFormData>({
    resolver: zodResolver(mfaSetupSchema),
  });

  useEffect(() => {
    const setupMfa = async () => {
      if (!token) {
        router.push('/auth/login');
        return;
      }

      try {
        const response = await authAPI.setupMfa(token);
        if (response.success && response.data) {
          setMfaData(response.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to setup MFA');
      } finally {
        setIsLoadingSetup(false);
      }
    };

    setupMfa();
  }, [token, router]);

  const onSubmit = async (data: MfaSetupFormData) => {
    if (!token) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.verifyMfa(data, token);

      if (response.success) {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingSetup) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white shadow-md rounded-lg px-8 py-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Setting up MFA...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white shadow-md rounded-lg px-8 py-6">
        <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">
          Setup Two-Factor Authentication
        </h2>
        <p className="text-sm text-gray-600 text-center mb-6">
          Scan the QR code with your authenticator app and enter the verification code.
        </p>

        {error && (
          <div
            className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md"
            role="alert"
          >
            {error}
          </div>
        )}

        {mfaData && (
          <div className="mb-6">
            <div className="bg-gray-50 p-4 rounded-md text-center">
              <img src={mfaData.qrCode} alt="MFA QR Code" className="mx-auto mb-4" />
              <p className="text-xs text-gray-600 mb-2">Can't scan? Enter this code manually:</p>
              <code className="bg-white px-3 py-1 rounded text-sm font-mono border">
                {mfaData.secret}
              </code>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormInput
            label="Verification Code"
            name="code"
            type="text"
            placeholder="Enter 6-digit code"
            register={register}
            error={errors.code}
            required
            autoComplete="one-time-code"
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Verifying...' : 'Verify and Enable MFA'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};
