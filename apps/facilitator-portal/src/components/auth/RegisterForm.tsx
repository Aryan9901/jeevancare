'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registrationSchema, type RegistrationFormData, authAPI } from '@aarogya/shared';
import { useAuthStore } from '@/store/useAuthStore';
import { FormInput } from '../forms/FormInput';
import { FormSelect } from '../forms/FormSelect';

export const RegisterForm: React.FC = () => {
  const router = useRouter();
  const { login } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
  });

  const onSubmit = async (data: RegistrationFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.register(data);

      if (response.success && response.data) {
        setSuccess(true);

        // Auto-login after successful registration
        if (response.data.user && response.data.token) {
          login(response.data.user, response.data.token);

          // Redirect after a short delay to show success message
          setTimeout(() => {
            router.push('/dashboard');
          }, 1500);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white shadow-md rounded-lg px-8 py-6">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Create Account</h2>

        {error && (
          <div
            className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md"
            role="alert"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md"
            role="alert"
          >
            Registration successful! Redirecting to dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="First Name"
              name="firstName"
              placeholder="First name"
              register={register}
              error={errors.firstName}
              required
              autoComplete="given-name"
            />

            <FormInput
              label="Last Name"
              name="lastName"
              placeholder="Last name"
              register={register}
              error={errors.lastName}
              required
              autoComplete="family-name"
            />
          </div>

          <FormInput
            label="Email"
            name="email"
            type="email"
            placeholder="Enter your email"
            register={register}
            error={errors.email}
            required
            autoComplete="email"
          />

          <FormInput
            label="Phone Number"
            name="phone"
            type="tel"
            placeholder="10-digit mobile number"
            register={register}
            error={errors.phone}
            autoComplete="tel"
          />

          <FormInput
            label="Date of Birth"
            name="dateOfBirth"
            type="date"
            register={register}
            error={errors.dateOfBirth}
            autoComplete="bday"
          />

          <FormSelect
            label="Gender"
            name="gender"
            options={genderOptions}
            register={register}
            error={errors.gender}
          />

          <FormInput
            label="Password"
            name="password"
            type="password"
            placeholder="Create a password"
            register={register}
            error={errors.password}
            required
            autoComplete="new-password"
          />

          <FormInput
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            register={register}
            error={errors.confirmPassword}
            required
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={isLoading || success}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-blue-600 hover:text-blue-800 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
