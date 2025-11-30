import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

interface BackupConfig {
  postgresHost: string;
  postgresPort: string;
  postgresUser: string;
  postgresPassword: string;
  postgresDatabase: string;
  mongodbUri: string;
  backupDir: string;
}

const getConfig = (): BackupConfig => ({
  postgresHost: process.env.POSTGRES_HOST || 'localhost',
  postgresPort: process.env.POSTGRES_PORT || '5432',
  postgresUser: process.env.POSTGRES_USER || 'aarogya',
  postgresPassword: process.env.POSTGRES_PASSWORD || 'aarogya_dev_password',
  postgresDatabase: process.env.POSTGRES_DB || 'aarogya_connect',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://aarogya:aarogya_dev_password@localhost:27017/aarogya_connect?authSource=admin',
  backupDir: process.env.BACKUP_DIR || path.join(process.cwd(), 'backups'),
});

const ensureBackupDir = (dir: string): void => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const getTimestamp = (): string => {
  const now = new Date();
  return now.toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
         now.toTimeString().split(' ')[0].replace(/:/g, '-');
};

const backupPostgres = async (config: BackupConfig, timestamp: string): Promise<void> => {
  console.log('📦 Backing up PostgreSQL database...');
  
  const backupFile = path.join(config.backupDir, `postgres_${timestamp}.sql`);
  
  const command = `pg_dump -h ${config.postgresHost} -p ${config.postgresPort} -U ${config.postgresUser} -d ${config.postgresDatabase} -F p -f ${backupFile}`;
  
  try {
    await execAsync(command, {
      env: { ...process.env, PGPASSWORD: config.postgresPassword },
    });
    console.log(`✅ PostgreSQL backup saved to: ${backupFile}`);
  } catch (error) {
    console.error('❌ PostgreSQL backup failed:', error);
    throw error;
  }
};

const backupMongoDB = async (config: BackupConfig, timestamp: string): Promise<void> => {
  console.log('📦 Backing up MongoDB database...');
  
  const backupDir = path.join(config.backupDir, `mongodb_${timestamp}`);
  
  const command = `mongodump --uri="${config.mongodbUri}" --out="${backupDir}"`;
  
  try {
    await execAsync(command);
    console.log(`✅ MongoDB backup saved to: ${backupDir}`);
  } catch (error) {
    console.error('❌ MongoDB backup failed:', error);
    throw error;
  }
};

const cleanOldBackups = (backupDir: string, retentionDays: number = 30): void => {
  console.log(`🧹 Cleaning backups older than ${retentionDays} days...`);
  
  const files = fs.readdirSync(backupDir);
  const now = Date.now();
  const maxAge = retentionDays * 24 * 60 * 60 * 1000;
  
  let deletedCount = 0;
  
  files.forEach((file) => {
    const filePath = path.join(backupDir, file);
    const stats = fs.statSync(filePath);
    
    if (now - stats.mtimeMs > maxAge) {
      if (stats.isDirectory()) {
        fs.rmSync(filePath, { recursive: true, force: true });
      } else {
        fs.unlinkSync(filePath);
      }
      deletedCount++;
    }
  });
  
  console.log(`✅ Deleted ${deletedCount} old backup(s)`);
};

const main = async (): Promise<void> => {
  console.log('🚀 Starting database backup...');
  
  const config = getConfig();
  const timestamp = getTimestamp();
  
  ensureBackupDir(config.backupDir);
  
  try {
    await Promise.all([
      backupPostgres(config, timestamp),
      backupMongoDB(config, timestamp),
    ]);
    
    cleanOldBackups(config.backupDir);
    
    console.log('✅ Database backup completed successfully!');
  } catch (error) {
    console.error('❌ Backup failed:', error);
    process.exit(1);
  }
};

// Run if executed directly
if (require.main === module) {
  main();
}

export { main as backup };
