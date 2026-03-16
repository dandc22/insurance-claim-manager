-- Migration: Add agent role and email whitelist for role assignment
-- This migration adds:
-- 1. 'agent' value to user_role enum
-- 2. submitted_by column to claims table to track which agent submitted
-- 3. email_role_whitelist table for role assignment based on email

-- Add 'agent' to the user_role enum
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'agent';

-- Add submitted_by column to claims table (references the agent who submitted the claim)
ALTER TABLE claims 
ADD COLUMN IF NOT EXISTS submitted_by VARCHAR(255) REFERENCES users(id) ON DELETE SET NULL;

-- Create index for submitted_by for faster agent queries
CREATE INDEX IF NOT EXISTS idx_claims_submitted_by ON claims(submitted_by);

-- Create index for policyholder_email for agent visibility queries
CREATE INDEX IF NOT EXISTS idx_claims_policyholder_email ON claims(policyholder_email);

-- Create email_role_whitelist table
CREATE TABLE IF NOT EXISTS email_role_whitelist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  role user_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on email for fast lookups
CREATE INDEX IF NOT EXISTS idx_email_role_whitelist_email ON email_role_whitelist(email);

-- Insert some default whitelist entries (optional - can be managed via admin UI later)
-- Uncomment and modify as needed:
-- INSERT INTO email_role_whitelist (email, role) VALUES 
--   ('admin@example.com', 'admin'),
--   ('manager@example.com', 'manager'),
--   ('agent@example.com', 'agent')
-- ON CONFLICT (email) DO NOTHING;
