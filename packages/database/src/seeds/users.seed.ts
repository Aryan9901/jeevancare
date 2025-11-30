import { PrismaClient, UserRole, Gender } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const seedUsers = async () => {
  console.log('Seeding users...');

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // Create Admin User
  // @ts-ignore - Variable used for seeding
  const admin = await prisma.user.upsert({
    where: { email: 'admin@aarogya.com' },
    update: {},
    create: {
      email: 'admin@aarogya.com',
      phone: '+919876543210',
      passwordHash: hashedPassword,
      role: UserRole.admin,
      isVerified: true,
      profile: {
        create: {
          firstName: 'Admin',
          lastName: 'User',
          languagePreference: 'en',
          gender: Gender.other,
        },
      },
    },
  });

  // Create Sample Doctors
  const doctors = [
    {
      email: 'dr.sharma@aarogya.com',
      phone: '+919876543211',
      firstName: 'Rajesh',
      lastName: 'Sharma',
      specialization: 'General Physician',
      licenseNumber: 'MED-2024-001',
      experienceYears: 15,
      languages: ['English', 'Hindi', 'Punjabi'],
      consultationFee: 500,
    },
    {
      email: 'dr.patel@aarogya.com',
      phone: '+919876543212',
      firstName: 'Priya',
      lastName: 'Patel',
      specialization: 'Cardiologist',
      licenseNumber: 'MED-2024-002',
      experienceYears: 12,
      languages: ['English', 'Hindi', 'Gujarati'],
      consultationFee: 800,
    },
    {
      email: 'dr.kumar@aarogya.com',
      phone: '+919876543213',
      firstName: 'Arun',
      lastName: 'Kumar',
      specialization: 'Dermatologist',
      licenseNumber: 'MED-2024-003',
      experienceYears: 10,
      languages: ['English', 'Tamil', 'Telugu'],
      consultationFee: 600,
    },
  ];

  for (const doctorData of doctors) {
    await prisma.user.upsert({
      where: { email: doctorData.email },
      update: {},
      create: {
        email: doctorData.email,
        phone: doctorData.phone,
        passwordHash: hashedPassword,
        role: UserRole.doctor,
        isVerified: true,
        mfaEnabled: true,
        profile: {
          create: {
            firstName: doctorData.firstName,
            lastName: doctorData.lastName,
            languagePreference: 'en',
            gender: Gender.male,
          },
        },
        doctorProfile: {
          create: {
            specialization: doctorData.specialization,
            licenseNumber: doctorData.licenseNumber,
            qualifications: {
              degrees: ['MBBS', 'MD'],
              certifications: ['Board Certified'],
            },
            experienceYears: doctorData.experienceYears,
            languages: doctorData.languages,
            consultationFee: doctorData.consultationFee,
          },
        },
      },
    });
  }

  // Create Nodal Center
  const nodalCenter = await prisma.nodalCenter.upsert({
    where: { id: 'nodal-center-1' },
    update: {},
    create: {
      id: 'nodal-center-1',
      name: 'Rural Health Center - Village A',
      address: {
        street: 'Main Road',
        village: 'Village A',
        district: 'District X',
        state: 'State Y',
        pincode: '123456',
      },
      phone: '+919876543220',
      email: 'center1@aarogya.com',
    },
  });

  // Create Sample Facilitator
  // @ts-ignore - Variable used for seeding
  const facilitator = await prisma.user.upsert({
    where: { email: 'facilitator@aarogya.com' },
    update: {},
    create: {
      email: 'facilitator@aarogya.com',
      phone: '+919876543214',
      passwordHash: hashedPassword,
      role: UserRole.facilitator,
      isVerified: true,
      mfaEnabled: true,
      profile: {
        create: {
          firstName: 'Sunita',
          lastName: 'Devi',
          languagePreference: 'hi',
          gender: Gender.female,
        },
      },
      facilitatorProfile: {
        create: {
          nodalCenterId: nodalCenter.id,
          trainingCompleted: true,
        },
      },
    },
  });

  // Create Sample Patients
  const patients = [
    {
      email: 'patient1@example.com',
      phone: '+919876543215',
      firstName: 'Ramesh',
      lastName: 'Singh',
      dateOfBirth: new Date('1985-05-15'),
      gender: Gender.male,
    },
    {
      email: 'patient2@example.com',
      phone: '+919876543216',
      firstName: 'Lakshmi',
      lastName: 'Reddy',
      dateOfBirth: new Date('1990-08-20'),
      gender: Gender.female,
    },
  ];

  for (const patientData of patients) {
    await prisma.user.upsert({
      where: { email: patientData.email },
      update: {},
      create: {
        email: patientData.email,
        phone: patientData.phone,
        passwordHash: hashedPassword,
        role: UserRole.patient,
        isVerified: true,
        profile: {
          create: {
            firstName: patientData.firstName,
            lastName: patientData.lastName,
            dateOfBirth: patientData.dateOfBirth,
            gender: patientData.gender,
            languagePreference: 'hi',
            address: {
              village: 'Village A',
              district: 'District X',
              state: 'State Y',
            },
          },
        },
      },
    });
  }

  console.log('✅ Users seeded successfully');
};
