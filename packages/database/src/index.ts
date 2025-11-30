// Export Prisma client and types
export * from '@prisma/client';
export { getPrismaClient, connectPostgres, disconnectPostgres, prisma } from './connections/postgres';

// Export MongoDB schemas and connection
export * from './mongodb/schemas';
export { connectMongoDB, disconnectMongoDB, mongoose } from './connections/mongodb';

// Export Redis connection and utilities
export { 
  getRedisClient, 
  connectRedis, 
  disconnectRedis, 
  RedisCache,
  redisClient 
} from './connections/redis';

// Export connection utilities
export { connectAllDatabases, disconnectAllDatabases } from './connections';
