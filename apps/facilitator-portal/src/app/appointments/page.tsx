'use client';

import React, { useState, useEffect } from 'react';
import {
  DoctorSearchFilter,
  DoctorCard,
  CalendarView,
  AppointmentBookingForm,
  AppointmentConfirmationModal,
  AppointmentList,
} from '@/components/appointments';
import { appointmentsApi } from '@/lib/api/appointments';
import { Doctor, Appointment, DoctorFilters } from '@/types/appointment';

type Step = 'search' | 'schedule' | 'confirm';

export default function AppointmentsPage() {
  const [currentStep, setCurrentStep] = useState<Step>('search');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; time: string } | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAppointmentsList, setShowAppointmentsList] = useState(false);

  // Load appointments on mount
  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setIsLoading(true);
      const data = await appointmentsApi.getAppointments();
      setAppointments(data);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = async (filters: DoctorFilters) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await appointmentsApi.searchDoctors(filters);
      setDoctors(data);
    } catch (err) {
      setError('Failed to search doctors. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setCurrentStep('schedule');
  };

  const handleSlotSelect = (date: string, time: string) => {
    setSelectedSlot({ date, time });
  };

  const handleBookingSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      setError(null);

      const appointment = await appointmentsApi.createAppointment({
        patientId: data.patientId,
        doctorId: data.doctorId,
        scheduledTime: data.scheduledTime,
        durationMinutes: data.durationMinutes,
      });

      setConfirmedAppointment(appointment);
      setCurrentStep('confirm');
      await loadAppointments(); // Refresh appointments list
    } catch (err: any) {
      setError(err.message || 'Failed to book appointment. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = () => {
    setSelectedSlot(null);
    setCurrentStep('schedule');
  };

  const handleBackToSearch = () => {
    setSelectedDoctor(null);
    setSelectedSlot(null);
    setCurrentStep('search');
  };

  const handleCloseConfirmation = () => {
    setConfirmedAppointment(null);
    setSelectedDoctor(null);
    setSelectedSlot(null);
    setCurrentStep('search');
  };

  const handleViewAppointments = () => {
    setShowAppointmentsList(true);
    handleCloseConfirmation();
  };

  const handleCancelAppointment = async (appointmentId: string, reason?: string) => {
    try {
      await appointmentsApi.cancelAppointment(appointmentId, reason);
      await loadAppointments();
    } catch (err) {
      console.error('Failed to cancel appointment:', err);
      setError('Failed to cancel appointment. Please try again.');
    }
  };

  const handleRescheduleAppointment = (appointment: Appointment) => {
    // Find the doctor for this appointment
    const doctor = doctors.find((d) => d.id === appointment.doctorId);
    if (doctor) {
      setSelectedDoctor(doctor);
      setCurrentStep('schedule');
    }
  };

  const handleNewBooking = () => {
    setShowAppointmentsList(false);
    setCurrentStep('search');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Appointment Scheduling</h1>
          <p className="mt-2 text-gray-600">
            {showAppointmentsList
              ? 'View and manage appointments'
              : 'Search for doctors and book appointments'}
          </p>
        </div>

        {/* Toggle View Buttons */}
        <div className="mb-6 flex gap-3">
          <button
            onClick={handleNewBooking}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              !showAppointmentsList
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            New Appointment
          </button>
          <button
            onClick={() => setShowAppointmentsList(true)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              showAppointmentsList
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            View Appointments ({appointments.length})
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Main Content */}
        {showAppointmentsList ? (
          /* Appointments List View */
          <AppointmentList
            appointments={appointments}
            onCancel={handleCancelAppointment}
            onReschedule={handleRescheduleAppointment}
            isLoading={isLoading}
          />
        ) : (
          /* Booking Flow */
          <>
            {currentStep === 'search' && (
              <>
                <DoctorSearchFilter onFilterChange={handleFilterChange} isLoading={isLoading} />

                {isLoading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading doctors...</p>
                  </div>
                ) : doctors.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                    <p className="text-gray-500">No doctors found. Try adjusting your filters.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {doctors.map((doctor) => (
                      <DoctorCard
                        key={doctor.id}
                        doctor={doctor}
                        onSelect={handleDoctorSelect}
                        isSelected={selectedDoctor?.id === doctor.id}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {currentStep === 'schedule' && selectedDoctor && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Calendar View */}
                <div>
                  <button
                    onClick={handleBackToSearch}
                    className="mb-4 text-primary-600 hover:text-primary-700 font-medium text-sm"
                  >
                    ← Back to Doctor Search
                  </button>
                  <CalendarView
                    doctorId={selectedDoctor.id}
                    onSlotSelect={handleSlotSelect}
                    selectedSlot={selectedSlot || undefined}
                    getAvailableSlots={appointmentsApi.getAvailableSlots}
                  />
                </div>

                {/* Booking Form */}
                {selectedSlot && (
                  <div>
                    <AppointmentBookingForm
                      doctor={selectedDoctor}
                      selectedSlot={selectedSlot}
                      onSubmit={handleBookingSubmit}
                      onCancel={handleCancelBooking}
                      isSubmitting={isSubmitting}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Confirmation Modal */}
        {confirmedAppointment && (
          <AppointmentConfirmationModal
            appointment={confirmedAppointment}
            onClose={handleCloseConfirmation}
            onViewAppointments={handleViewAppointments}
          />
        )}
      </div>
    </div>
  );
}
