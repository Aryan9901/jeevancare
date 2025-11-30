import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

const execAsync = promisify(exec);

interface RestoreConfig {
  postgresHost: string;
  postgresPort: string;
  postgresUser: string;
  postgresPassword: string;
  postgresDatabase: string;
  mongodbUri: string;
  backupDir: string;
}

const getConfig = (): RestoreConfig => ({
  postgresHost: process.env.POSTGRES_HOST || 'localhost',
  postgresPort: process.env.POSTGRES_PORT || '5432',
  postgresUser: process.env.POSTGRES_USER || 'aarogya',
  postgresPassword: process.env.POSTGRES_PASSWORD || 'aarogya_dev_password',
  postgresDatabase: process.env.POSTGRES_DB || 'aarogya_connect',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://aarogya:aarogya_dev_password@localhost:27017/aarogya_connect?authSource=admin',
  backupDir: process.env.BACKUP_DIR || path.join(process.cwd(), 'backups'),
});

const listBackups = (backupDir: string): { postgres: string[]; mongodb: string[] } => {
  if (!fs.existsSync(backupDir)) {
    console.log('No backups directory found');
    return { postgres: [], mongodb: [] };
  }

  const files = fs.readdirSync(backupDir);
  
  const postgres = files
    .filter((f) => f.startsWith('postgres_') && f.endsWith('.sql'))
    .sort()
    .reverse();
  
  const mongodb = files
    .filter((f) => f.startsWith('mongodb_') && fs.statSync(path.join(backupDir, f)).isDirectory())
    .sort()
    .reverse();
  
  return { postgres, mongodb };
};

const promptUser = (question: string): Promise<string> => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
};

const restorePostgres = async (config: RestoreConfig, backupFile: string): Promise<void> => {
  console.log('📥 Restoring PostgreSQL database...');
  
  const backupPath = path.join(config.backupDir, backupFile);
  
  if (!fs.existsSync(backupPath)) {
    throw new Error(`Backup file not found: ${backupPath}`);
  }
  
  // Drop and recreate database
  console.log('⚠️  Dropping existing database...');
  const dropCommand = `psql -h ${config.postgresHost} -p ${config.postgresPort} -U ${config.postgresUser} -c "DROP DATABASE IF EXISTS ${config.postgresDatabase};"`;
  const createCommand = `psql -h ${config.postgresHost} -p ${config.postgresPort} -U ${config.postgresUser} -c "CREATE DATABASE ${config.postgresDatabase};"`;
  
  try {
    await execAsync(dropCommand, {
      env: { ...process.env, PGPASSWORD: config.postgresPassword },
    });
    await execAsync(createCommand, {
      env: { ...process.env, PGPASSWORD: config.postgresPassword },
    });
  } catch (error) {
    console.error('❌ Failed to recreate database:', error);
    throw error;
  }
  
  // Restore from backup
  const restoreCommand = `psql -h ${config.postgresHost} -p ${config.postgresPort} -U ${config.postgresUser} -d ${config.postgresDatabase} -f ${backupPath}`;
  
  try {
    await execAsync(restoreCommand, {
      env: { ...process.env, PGPASSWORD: config.postgresPassword },
    });
    console.log('✅ PostgreSQL database restored successfully');
  } catch (error) {
    console.error('❌ PostgreSQL restore failed:', error);
    throw error;
  }
};

const restoreMongoDB = async (config: RestoreConfig, backupDir: string): Promise<void> => {
  console.log('📥 Restoring MongoDB database...');
  
  const backupPath = path.join(config.backupDir, backupDir);
  
  if (!fs.existsSync(backupPath)) {
    throw new Error(`Backup directory not found: ${backupPath}`);
  }
  
  const command = `mongorestore --uri="${config.mongodbUri}" --drop "${backupPath}"`;
  
  try {
    await execAsync(command);
    console.log('✅ MongoDB database restored successfully');
  } catch (error) {
    console.error('❌ MongoDB restore failed:', error);
    throw error;
  }
};

const main = async (): Promise<void> => {
  console.log('🚀 Starting database restore...');
  
  const config = getConfig();
  const backups = listBackups(config.backupDir);
  
  if (backups.postgres.length === 0 && backups.mongodb.length === 0) {
    console.log('❌ No backups found');
    return;
  }
  
  console.log('\n📋 Available backups:');
  console.log('\nPostgreSQL:');
  backups.postgres.forEach((file, index) => {
    console.log(`  ${index + 1}. ${file}`);
  });
  
  console.log('\nMongoDB:');
  backups.mongodb.forEach((dir, index) => {
    console.log(`  ${index + 1}. ${dir}`);
  });
  
  console.log('\n⚠️  WARNING: This will DELETE all existing data!');
  const confirm = await promptUser('Are you sure you want to continue? (yes/no): ');
  
  if (confirm.toLowerCase() !== 'yes') {
    console.log('Restore cancelled');
    return;
  }
  
  try {
    // Restore PostgreSQL
    if (backups.postgres.length > 0) {
      const pgBackup = backups.postgres[0]; // Use latest backup
      await restorePostgres(config, pgBackup);
    }
    
    // Restore MongoDB
    if (backups.mongodb.length > 0) {
      const mongoBackup = backups.mongodb[0]; // Use latest backup
      await restoreMongoDB(config, mongoBackup);
    }
    
    console.log('✅ Database restore completed successfully!');
  } catch (error) {
    console.error('❌ Restore failed:', error);
    process.exit(1);
  }
};

// Run if executed directly
if (require.main === module) {
  main();
}

export { main as restore };
