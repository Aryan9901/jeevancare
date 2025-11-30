import { Appointment, Doctor, DoctorFilters, TimeSlot } from '@/types/appointment';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';
const USER_SERVICE_URL = process.env.NEXT_PUBLIC_USER_SERVICE_URL || 'http://localhost:3001';

export const appointmentsApi = {
  // Doctor search and filtering
  async searchDoctors(filters: DoctorFilters): Promise<Doctor[]> {
    const params = new URLSearchParams();
    if (filters.specialization) params.append('specialization', filters.specialization);
    if (filters.language) params.append('language', filters.language);
    if (filters.search) params.append('search', filters.search);

    const response = await fetch(`${USER_SERVICE_URL}/api/doctors?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch doctors');
    }

    const data = await response.json();
    return data.data;
  },

  // Get available time slots for a doctor
  async getAvailableSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/schedule/availability/${doctorId}/slots?date=${date}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch available slots');
    }

    const data = await response.json();
    return data.data;
  },

  // Create appointment
  async createAppointment(appointmentData: {
    patientId: string;
    doctorId: string;
    facilitatorId?: string;
    nodalCenterId?: string;
    scheduledTime: string;
    durationMinutes?: number;
  }): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(appointmentData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to create appointment');
    }

    const data = await response.json();
    return data.data;
  },

  // Get appointments
  async getAppointments(filters?: {
    patientId?: string;
    doctorId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Appointment[]> {
    const params = new URLSearchParams();
    if (filters?.patientId) params.append('patientId', filters.patientId);
    if (filters?.doctorId) params.append('doctorId', filters.doctorId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await fetch(`${API_BASE_URL}/api/appointments?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch appointments');
    }

    const data = await response.json();
    return data.data;
  },

  // Update appointment
  async updateAppointment(
    appointmentId: string,
    updates: {
      scheduledTime?: string;
      durationMinutes?: number;
      status?: string;
    }
  ): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to update appointment');
    }

    const data = await response.json();
    return data.data;
  },

  // Cancel appointment
  async cancelAppointment(appointmentId: string, cancellationReason?: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ cancellationReason }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to cancel appointment');
    }
  },
};
