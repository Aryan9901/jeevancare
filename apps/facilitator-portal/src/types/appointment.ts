export interface Doctor {
  id: string;
  userId: string;
  specialization: string;
  licenseNumber: string;
  qualifications: string[];
  experienceYears: number;
  languages: string[];
  consultationFee: number;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  facilitatorId?: string;
  nodalCenterId?: string;
  scheduledTime: string;
  durationMinutes: number;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  cancellationReason?: string;
  reminderSent: boolean;
  createdAt: string;
  updatedAt: string;
  patient?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  doctor?: {
    firstName: string;
    lastName: string;
    specialization: string;
  };
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface DoctorFilters {
  specialization?: string;
  language?: string;
  search?: string;
}

export interface AppointmentFilters {
  status?: string;
  startDate?: string;
  endDate?: string;
}
