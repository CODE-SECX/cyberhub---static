#!/usr/bin/env node

/**
 * CyberHub CTF Management - Quick Setup Script
 * This script helps set up the Next.js application quickly
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 CyberHub CTF Management - Quick Setup');
console.log('=====================================\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ Node.js 18 or higher is required. Current version:', nodeVersion);
  process.exit(1);
}

console.log('✅ Node.js version:', nodeVersion);

// Check if package.json exists
if (!fs.existsSync('package.json')) {
  console.error('❌ package.json not found. Please run this script from the project root.');
  process.exit(1);
}

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
  process.exit(1);
}

// Create .env.local if it doesn't exist
const envPath = '.env.local';
if (!fs.existsSync(envPath)) {
  console.log('\n🔧 Creating environment configuration...');

  const envTemplate = `# CyberHub CTF Management - Environment Configuration
# Copy your Supabase credentials here

# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Optional: Only needed for admin operations
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Application Configuration
NEXTAUTH_SECRET=your-nextauth-secret-here
NEXTAUTH_URL=http://localhost:3000

# File Upload Configuration
NEXT_PUBLIC_MAX_FILE_SIZE=16777216

# Development
NODE_ENV=development
`;

  fs.writeFileSync(envPath, envTemplate);
  console.log('✅ Created .env.local file');
  console.log('⚠️  Please update the Supabase credentials in .env.local');
} else {
  console.log('✅ .env.local already exists');
}

// Create additional required directories
const directories = [
  'src/components/ui',
  'src/components/layout',
  'src/components/forms',
  'src/utils',
  'public/images',
  'public/uploads'
];

console.log('\n📁 Creating directory structure...');
directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created ${dir}`);
  }
});

// Create a basic .gitignore if it doesn't exist
const gitignorePath = '.gitignore';
if (!fs.existsSync(gitignorePath)) {
  const gitignoreContent = `# Dependencies
node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Next.js
.next/
out/

# Production
build/
dist/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Uploads
public/uploads/*
!public/uploads/.gitkeep

# Temporary files
*.tmp
*.temp

# Database
*.db
*.sqlite

# Vercel
.vercel
`;

  fs.writeFileSync(gitignorePath, gitignoreContent);
  console.log('✅ Created .gitignore file');
}

// Create a placeholder for uploads
const uploadsKeep = 'public/uploads/.gitkeep';
if (!fs.existsSync(uploadsKeep)) {
  fs.writeFileSync(uploadsKeep, '');
  console.log('✅ Created uploads directory placeholder');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Update your Supabase credentials in .env.local');
console.log('2. Run your database schema: supabase_schema.sql');
console.log('3. Start development server: npm run dev');
console.log('4. Open http://localhost:3000');

console.log('\n📚 Useful commands:');
console.log('  npm run dev          - Start development server');
console.log('  npm run build        - Build for production');
console.log('  npm run start        - Start production server');
console.log('  npm run type-check   - Check TypeScript types');
console.log('  npm run lint         - Run ESLint');

console.log('\n🚀 Ready to deploy to Vercel!');
console.log('   Visit: https://vercel.com/new');