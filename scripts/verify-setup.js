#!/usr/bin/env node

/**
 * Setup Verification Script
 * Checks if the development environment is properly configured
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
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function checkCommand(command, name) {
  try {
    execSync(`${command} --version`, { stdio: 'ignore' });
    log(`✓ ${name} is installed`, colors.green);
    return true;
  } catch {
    log(`✗ ${name} is not installed`, colors.red);
    return false;
  }
}

function checkFile(filePath, name) {
  if (fs.existsSync(filePath)) {
    log(`✓ ${name} exists`, colors.green);
    return true;
  } else {
    log(`✗ ${name} is missing`, colors.red);
    return false;
  }
}

function checkNodeVersion() {
  const version = process.version;
  const major = parseInt(version.slice(1).split('.')[0]);
  
  if (major >= 20) {
    log(`✓ Node.js version ${version} (>= 20.0.0)`, colors.green);
    return true;
  } else {
    log(`✗ Node.js version ${version} (requires >= 20.0.0)`, colors.red);
    return false;
  }
}

function checkDockerServices() {
  try {
    const output = execSync('docker ps --format "{{.Names}}"', { encoding: 'utf-8' });
    const containers = output.split('\n').filter(Boolean);
    
    const requiredContainers = [
      'aarogya-postgres',
      'aarogya-mongodb',
      'aarogya-redis',
      'aarogya-elasticsearch',
    ];
    
    let allRunning = true;
    requiredContainers.forEach((container) => {
      if (containers.includes(container)) {
        log(`✓ ${container} is running`, colors.green);
      } else {
        log(`✗ ${container} is not running`, colors.yellow);
        allRunning = false;
      }
    });
    
    return allRunning;
  } catch {
    log('✗ Docker is not running or not accessible', colors.red);
    return false;
  }
}

async function main() {
  log('\n=== Aarogya Connect Setup Verification ===\n', colors.blue);
  
  let allChecks = true;
  
  // Check prerequisites
  log('Checking prerequisites...', colors.blue);
  allChecks = checkNodeVersion() && allChecks;
  allChecks = checkCommand('npm', 'npm') && allChecks;
  allChecks = checkCommand('docker', 'Docker') && allChecks;
  allChecks = checkCommand('docker-compose', 'Docker Compose') && allChecks;
  
  log('\nChecking project files...', colors.blue);
  allChecks = checkFile('package.json', 'package.json') && allChecks;
  allChecks = checkFile('turbo.json', 'turbo.json') && allChecks;
  allChecks = checkFile('tsconfig.json', 'tsconfig.json') && allChecks;
  allChecks = checkFile('.env.example', '.env.example') && allChecks;
  allChecks = checkFile('docker-compose.yml', 'docker-compose.yml') && allChecks;
  
  log('\nChecking environment files...', colors.blue);
  if (!checkFile('.env', '.env')) {
    log('  → Run: copy .env.example .env', colors.yellow);
    allChecks = false;
  }
  
  if (!checkFile('apps/user-service/.env', 'apps/user-service/.env')) {
    log('  → Run: copy apps\\user-service\\.env.example apps\\user-service\\.env', colors.yellow);
    allChecks = false;
  }
  
  log('\nChecking Docker services...', colors.blue);
  const dockerRunning = checkDockerServices();
  if (!dockerRunning) {
    log('  → Run: npm run docker:dev', colors.yellow);
    allChecks = false;
  }
  
  log('\nChecking node_modules...', colors.blue);
  if (checkFile('node_modules', 'node_modules')) {
    log('  Dependencies are installed', colors.green);
  } else {
    log('  → Run: npm install', colors.yellow);
    allChecks = false;
  }
  
  // Summary
  log('\n=== Summary ===\n', colors.blue);
  if (allChecks && dockerRunning) {
    log('✓ All checks passed! You are ready to start development.', colors.green);
    log('\nNext steps:', colors.blue);
    log('  1. Run: npm run dev', colors.reset);
    log('  2. Open: http://localhost:3001 (Patient Portal)', colors.reset);
    log('  3. Open: http://localhost:3000/health (User Service)', colors.reset);
  } else {
    log('✗ Some checks failed. Please fix the issues above.', colors.red);
    log('\nQuick fix commands:', colors.blue);
    log('  npm install', colors.reset);
    log('  copy .env.example .env', colors.reset);
    log('  npm run docker:dev', colors.reset);
  }
  
  log('');
}

main().catch((error) => {
  log(`Error: ${error.message}`, colors.red);
  process.exit(1);
});
