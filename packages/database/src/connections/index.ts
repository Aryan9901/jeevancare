export * from './postgres';
export * from './mongodb';
export * from './redis';

import { connectPostgres, disconnectPostgres } from './postgres';
import { connectMongoDB, disconnectMongoDB } from './mongodb';
import { connectRedis, disconnectRedis } from './redis';

export const connectAllDatabases = async (): Promise<void> => {
  console.log('🔌 Connecting to all databases...');
  
  try {
    await Promise.all([
      connectPostgres(),
      connectMongoDB(),
      connectRedis(),
    ]);
    
    console.log('✅ All databases connected successfully');
  } catch (error) {
    console.error('❌ Failed to connect to databases:', error);
    throw error;
  }
};

export const disconnectAllDatabases = async (): Promise<void> => {
  console.log('Disconnecting from all databases...');
  
  await Promise.all([
    disconnectPostgres(),
    disconnectMongoDB(),
    disconnectRedis(),
  ]);
  
  console.log('All databases disconnected');
};
