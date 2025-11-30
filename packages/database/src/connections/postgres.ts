import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

export const getPrismaClient = (): PrismaClient => {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
      errorFormat: 'pretty',
    });

    // Handle graceful shutdown
    process.on('beforeExit', async () => {
      await prisma.$disconnect();
    });
  }

  return prisma;
};

export const connectPostgres = async (): Promise<PrismaClient> => {
  const client = getPrismaClient();
  
  try {
    await client.$connect();
    console.log('✅ PostgreSQL connected successfully');
    return client;
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error);
    throw error;
  }
};

export const disconnectPostgres = async (): Promise<void> => {
  if (prisma) {
    await prisma.$disconnect();
    console.log('PostgreSQL disconnected');
  }
};

export { prisma };
