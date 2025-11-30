'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  passwordResetConfirmSchema,
  type PasswordResetConfirmFormData,
  authAPI,
} from '@aarogya/shared';
import { FormInput } from '../forms/FormInput';

export const ResetPasswordForm: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordResetConfirmFormData>({
    resolver: zodResolver(passwordResetConfirmSchema),
    defaultValues: {
      token,
    },
  });

  const onSubmit = async (data: PasswordResetConfirmFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.resetPassword(data);

      if (response.success) {
        setSuccess(true);

        // Redirect to login after a short delay
        setTimeout(() => {
          router.push('/auth/login');
        }, 2000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white shadow-md rounded-lg px-8 py-6">
          <div className="text-center">
            <div
              className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md"
              role="alert"
            >
              Invalid or missing reset token. Please request a new password reset link.
            </div>
            <Link
              href="/auth/forgot-password"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Request New Link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white shadow-md rounded-lg px-8 py-6">
        <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">Reset Password</h2>
        <p className="text-sm text-gray-600 text-center mb-6">Enter your new password below.</p>

        {error && (
          <div
            className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md"
            role="alert"
          >
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center">
            <div
              className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md"
              role="alert"
            >
              Password reset successful! Redirecting to sign in...
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <input type="hidden" {...register('token')} />

            <FormInput
              label="New Password"
              name="password"
              type="password"
              placeholder="Enter new password"
              register={register}
              error={errors.password}
              required
              autoComplete="new-password"
            />

            <FormInput
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              register={register}
              error={errors.confirmPassword}
              required
              autoComplete="new-password"
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
