import mongoose from 'mongoose';

let isConnected = false;

export const connectMongoDB = async (): Promise<typeof mongoose> => {
  if (isConnected) {
    console.log('Using existing MongoDB connection');
    return mongoose;
  }

  const mongoUri = process.env.MONGODB_URI || 'mongodb://aarogya:aarogya_dev_password@localhost:27017/aarogya_connect?authSource=admin';

  try {
    const connection = await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    isConnected = true;
    console.log('✅ MongoDB connected successfully');

    // Handle connection events
    mongoose.connection.on('error', (error) => {
      console.error('MongoDB connection error:', error);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
      isConnected = false;
    });

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      process.exit(0);
    });

    return connection;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    isConnected = false;
    throw error;
  }
};

export const disconnectMongoDB = async (): Promise<void> => {
  if (isConnected) {
    await mongoose.connection.close();
    isConnected = false;
    console.log('MongoDB disconnected');
  }
};

export { mongoose };
