'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { mfaVerificationSchema, type MfaVerificationFormData, authAPI } from '@aarogya/shared';
import { useAuthStore } from '@/store/useAuthStore';
import { FormInput } from '../forms/FormInput';

export const MfaVerifyForm: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tempToken = searchParams.get('token');
  const { login } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MfaVerificationFormData>({
    resolver: zodResolver(mfaVerificationSchema),
  });

  const onSubmit = async (data: MfaVerificationFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.verifyMfa(data, tempToken || undefined);

      if (response.success && response.data?.user && response.data?.token) {
        login(response.data.user, response.data.token);
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white shadow-md rounded-lg px-8 py-6">
        <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">
          Two-Factor Authentication
        </h2>
        <p className="text-sm text-gray-600 text-center mb-6">
          Enter the verification code from your authenticator app.
        </p>

        {error && (
          <div
            className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md"
            role="alert"
          >
            {error}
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
            {isLoading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/auth/login" className="text-sm text-blue-600 hover:text-blue-800">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
