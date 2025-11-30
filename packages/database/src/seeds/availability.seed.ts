import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedDoctorAvailability = async () => {
  console.log('Seeding doctor availability...');

  // Get all doctors
  const doctors = await prisma.user.findMany({
    where: { role: 'doctor' },
    select: { id: true },
  });

  if (doctors.length === 0) {
    console.log('No doctors found. Skipping availability seeding.');
    return;
  }

  // Create availability for each doctor (Monday to Friday, 9 AM to 5 PM)
  for (const doctor of doctors) {
    for (let day = 1; day <= 5; day++) {
      // Monday to Friday
      await prisma.doctorAvailability.upsert({
        where: {
          id: `availability-${doctor.id}-${day}`,
        },
        update: {},
        create: {
          id: `availability-${doctor.id}-${day}`,
          doctorId: doctor.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '17:00',
          slotDurationMinutes: 30,
          isActive: true,
        },
      });
    }
  }

  console.log('✅ Doctor availability seeded successfully');
};
