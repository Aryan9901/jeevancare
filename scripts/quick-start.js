#!/usr/bin/env node

/**
 * Quick Start Script for Aarogya Connect
 * This script helps verify and guide through the setup process
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  const exists = fs.existsSync(filePath);
  if (exists) {
    log(`✓ ${description}`, 'green');
  } else {
    log(`✗ ${description} - Missing!`, 'red');
  }
  return exists;
}

function runCommand(command, description) {
  try {
    log(`\n${description}...`, 'cyan');
    execSync(command, { stdio: 'inherit' });
    log(`✓ ${description} completed`, 'green');
    return true;
  } catch (error) {
    log(`✗ ${description} failed`, 'red');
    return false;
  }
}

function checkDockerService(containerName) {
  try {
    const output = execSync(`docker ps --filter "name=${containerName}" --format "{{.Status}}"`, {
      encoding: 'utf-8',
    });
    return output.includes('Up');
  } catch {
    return false;
  }
}

async function main() {
  log('\n╔════════════════════════════════════════════════════════╗', 'blue');
  log('║     Aarogya Connect - Quick Start Setup Script       ║', 'blue');
  log('╚════════════════════════════════════════════════════════╝\n', 'blue');

  // Step 1: Check environment files
  log('\n📋 Step 1: Checking Environment Files', 'yellow');
  log('─────────────────────────────────────────', 'yellow');

  const envFiles = [
    { path: '.env', desc: 'Root .env file' },
    { path: 'apps/user-service/.env', desc: 'User Service .env file' },
  ];

  let allEnvFilesExist = true;
  for (const { path: filePath, desc } of envFiles) {
    if (!checkFile(filePath, desc)) {
      allEnvFilesExist = false;
      const examplePath = `${filePath}.example`;
      if (fs.existsSync(examplePath)) {
        log(`  → Run: copy ${examplePath} ${filePath}`, 'cyan');
      }
    }
  }

  if (!allEnvFilesExist) {
    log('\n⚠️  Please create missing environment files before continuing.', 'yellow');
    log('   You can copy from .env.example files.\n', 'yellow');
    process.exit(1);
  }

  // Step 2: Check Docker
  log('\n🐳 Step 2: Checking Docker Services', 'yellow');
  log('─────────────────────────────────────────', 'yellow');

  const dockerServices = [
    'aarogya-postgres',
    'aarogya-mongodb',
    'aarogya-redis',
    'aarogya-elasticsearch',
  ];

  let allServicesRunning = true;
  for (const service of dockerServices) {
    const isRunning = checkDockerService(service);
    if (isRunning) {
      log(`✓ ${service} is running`, 'green');
    } else {
      log(`✗ ${service} is not running`, 'red');
      allServicesRunning = false;
    }
  }

  if (!allServicesRunning) {
    log('\n⚠️  Docker services are not running.', 'yellow');
    log('   Starting Docker services...', 'cyan');

    if (!runCommand('docker-compose up -d', 'Starting Docker services')) {
      log('\n❌ Failed to start Docker services. Please check Docker installation.', 'red');
      process.exit(1);
    }

    log('\n⏳ Waiting 30 seconds for services to be ready...', 'cyan');
    await new Promise((resolve) => setTimeout(resolve, 30000));
  }

  // Step 3: Check node_modules
  log('\n📦 Step 3: Checking Dependencies', 'yellow');
  log('─────────────────────────────────────────', 'yellow');

  if (!fs.existsSync('node_modules')) {
    log('✗ Dependencies not installed', 'red');
    if (!runCommand('npm install', 'Installing dependencies')) {
      log('\n❌ Failed to install dependencies.', 'red');
      process.exit(1);
    }
  } else {
    log('✓ Dependencies installed', 'green');
  }

  // Step 4: Check Prisma
  log('\n🗄️  Step 4: Checking Database Setup', 'yellow');
  log('─────────────────────────────────────────', 'yellow');

  const prismaClientExists = fs.existsSync('node_modules/.prisma/client');
  if (!prismaClientExists) {
    log('✗ Prisma client not generated', 'red');
    log('   Generating Prisma client...', 'cyan');

    process.chdir('packages/database');
    if (!runCommand('npx prisma generate', 'Generating Prisma client')) {
      log('\n❌ Failed to generate Prisma client.', 'red');
      process.exit(1);
    }
    process.chdir('../..');
  } else {
    log('✓ Prisma client generated', 'green');
  }

  // Check if migrations are applied
  log('\n   Checking database migrations...', 'cyan');
  try {
    process.chdir('packages/database');
    execSync('npx prisma migrate status', { stdio: 'pipe' });
    log('✓ Database migrations applied', 'green');
    process.chdir('../..');
  } catch {
    log('⚠️  Database migrations may need to be applied', 'yellow');
    log('   Run: cd packages/database && npx prisma migrate dev', 'cyan');
    process.chdir('../..');
  }

  // Step 5: Summary
  log('\n✅ Setup Complete!', 'green');
  log('═══════════════════════════════════════════════════════', 'green');

  log('\n🚀 To start the application:', 'cyan');
  log('   npm run dev', 'yellow');

  log('\n🌐 Access the applications at:', 'cyan');
  log('   • User Service:    http://localhost:3000', 'yellow');
  log('   • Patient Portal:  http://localhost:3001', 'yellow');
  log('   • Doctor Portal:   http://localhost:3002', 'yellow');

  log('\n📚 For detailed instructions, see:', 'cyan');
  log('   • STARTUP_GUIDE.md - Complete startup guide', 'yellow');
  log('   • QUICKSTART.md    - Quick reference', 'yellow');

  log('\n💡 Useful commands:', 'cyan');
  log('   • npm run docker:logs  - View Docker logs', 'yellow');
  log('   • npm run test         - Run tests', 'yellow');
  log('   • npm run lint         - Lint code', 'yellow');

  log('\n');
}

main().catch((error) => {
  log(`\n❌ Error: ${error.message}`, 'red');
  process.exit(1);
});
