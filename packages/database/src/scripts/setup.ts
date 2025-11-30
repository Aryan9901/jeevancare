import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs';

const execAsync = promisify(exec);

const checkDockerRunning = async (): Promise<boolean> => {
  try {
    await execAsync('docker ps');
    return true;
  } catch {
    return false;
  }
};

const checkDatabasesRunning = async (): Promise<{
  postgres: boolean;
  mongodb: boolean;
  redis: boolean;
}> => {
  try {
    const { stdout } = await execAsync('docker ps --format "{{.Names}}"');
    const containers = stdout.split('\n');
    
    return {
      postgres: containers.some(c => c.includes('postgres')),
      mongodb: containers.some(c => c.includes('mongodb')),
      redis: containers.some(c => c.includes('redis')),
    };
  } catch {
    return { postgres: false, mongodb: false, redis: false };
  }
};

const waitForDatabase = async (name: string, checkCommand: string, maxAttempts = 30): Promise<void> => {
  console.log(`⏳ Waiting for ${name} to be ready...`);
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await execAsync(checkCommand);
      console.log(`✅ ${name} is ready`);
      return;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  throw new Error(`${name} failed to start within ${maxAttempts} seconds`);
};

const runPrismaMigrations = async (): Promise<void> => {
  console.log('🔄 Running Prisma migrations...');
  
  try {
    await execAsync('npx prisma migrate dev --name init', {
      cwd: path.join(__dirname, '../..'),
    });
    console.log('✅ Prisma migrations completed');
  } catch (error) {
    console.error('❌ Prisma migrations failed:', error);
    throw error;
  }
};

const generatePrismaClient = async (): Promise<void> => {
  console.log('🔄 Generating Prisma client...');
  
  try {
    await execAsync('npx prisma generate', {
      cwd: path.join(__dirname, '../..'),
    });
    console.log('✅ Prisma client generated');
  } catch (error) {
    console.error('❌ Prisma client generation failed:', error);
    throw error;
  }
};

const seedDatabase = async (): Promise<void> => {
  console.log('🌱 Seeding database...');
  
  try {
    await execAsync('npm run prisma:seed', {
      cwd: path.join(__dirname, '../..'),
    });
    console.log('✅ Database seeded successfully');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
};

const checkEnvFile = (): boolean => {
  const envPath = path.join(__dirname, '../../.env');
  return fs.existsSync(envPath);
};

const main = async (): Promise<void> => {
  console.log('🚀 Starting Aarogya Connect Database Setup...\n');
  
  // Check if .env file exists
  if (!checkEnvFile()) {
    console.log('⚠️  .env file not found. Creating from .env.example...');
    const examplePath = path.join(__dirname, '../../.env.example');
    const envPath = path.join(__dirname, '../../.env');
    fs.copyFileSync(examplePath, envPath);
    console.log('✅ .env file created\n');
  }
  
  // Check if Docker is running
  const dockerRunning = await checkDockerRunning();
  if (!dockerRunning) {
    console.error('❌ Docker is not running. Please start Docker and try again.');
    process.exit(1);
  }
  console.log('✅ Docker is running\n');
  
  // Check if databases are running
  const databases = await checkDatabasesRunning();
  
  if (!databases.postgres || !databases.mongodb || !databases.redis) {
    console.log('⚠️  Some databases are not running. Starting them...');
    console.log('Run: npm run docker:dev (from project root)\n');
    process.exit(1);
  }
  
  console.log('✅ All database containers are running\n');
  
  // Wait for databases to be ready
  await waitForDatabase(
    'PostgreSQL',
    'docker exec aarogya-postgres pg_isready -U aarogya'
  );
  
  await waitForDatabase(
    'MongoDB',
    'docker exec aarogya-mongodb mongosh --eval "db.adminCommand(\'ping\')" --quiet'
  );
  
  await waitForDatabase(
    'Redis',
    'docker exec aarogya-redis redis-cli ping'
  );
  
  console.log('');
  
  // Generate Prisma client
  await generatePrismaClient();
  
  // Run migrations
  await runPrismaMigrations();
  
  // Seed database
  const shouldSeed = process.argv.includes('--seed');
  if (shouldSeed) {
    await seedDatabase();
  } else {
    console.log('\n💡 Tip: Run with --seed flag to populate with sample data');
  }
  
  console.log('\n✅ Database setup completed successfully!');
  console.log('\n📚 Next steps:');
  console.log('  - View database: npm run prisma:studio');
  console.log('  - Seed data: npm run prisma:seed');
  console.log('  - Backup: npm run db:backup');
};

// Run if executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error('Setup failed:', error);
    process.exit(1);
  });
}

export { main as setup };
