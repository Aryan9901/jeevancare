-- Initialize Aarogya Connect Database
-- This script runs automatically when PostgreSQL container starts

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create initial schema placeholder
-- Actual tables will be created by migration scripts

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE aarogya_connect TO aarogya;

-- Log initialization
DO $$
BEGIN
  RAISE NOTICE 'Aarogya Connect database initialized successfully';
END $$;
