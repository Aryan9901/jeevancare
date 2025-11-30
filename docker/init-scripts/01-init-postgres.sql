-- PostgreSQL Initialization Script for Aarogya Connect
-- This script runs automatically when the PostgreSQL container starts for the first time

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE aarogya_connect TO aarogya;

-- Create schema if not exists
CREATE SCHEMA IF NOT EXISTS public;

-- Set search path
ALTER DATABASE aarogya_connect SET search_path TO public;

-- Log initialization
DO $$
BEGIN
    RAISE NOTICE 'PostgreSQL database initialized successfully for Aarogya Connect';
END $$;
