import { PrismaClient } from '@prisma/client';
import { seedUsers } from './users.seed';
import { seedDrugs } from './drugs.seed';
import { seedDoctorAvailability } from './availability.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    await seedUsers();
    await seedDrugs();
    await seedDoctorAvailability();

    console.log('✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
