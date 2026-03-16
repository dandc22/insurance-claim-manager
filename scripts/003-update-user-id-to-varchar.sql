-- Migration: Update users table to use VARCHAR IDs for Clerk compatibility
-- This requires dropping and recreating foreign key constraints

-- Drop dependent foreign key constraints
ALTER TABLE accounts DROP CONSTRAINT IF EXISTS accounts_user_id_fkey;
ALTER TABLE sessions DROP CONSTRAINT IF EXISTS sessions_user_id_fkey;
ALTER TABLE claims DROP CONSTRAINT IF EXISTS claims_assigned_to_fkey;
ALTER TABLE claim_attachments DROP CONSTRAINT IF EXISTS claim_attachments_uploaded_by_fkey;
ALTER TABLE claim_audit_log DROP CONSTRAINT IF EXISTS claim_audit_log_user_id_fkey;
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;

-- Clear existing user data (we'll re-sync from Clerk)
DELETE FROM notifications;
DELETE FROM claim_audit_log;
DELETE FROM claim_attachments;
DELETE FROM sessions;
DELETE FROM accounts;

-- Update claims to remove user assignments temporarily
UPDATE claims SET assigned_to = NULL;

-- Clear users table
DELETE FROM users;

-- Alter the users table id column from UUID to VARCHAR
ALTER TABLE users ALTER COLUMN id TYPE VARCHAR(255);

-- Alter foreign key columns to VARCHAR
ALTER TABLE accounts ALTER COLUMN user_id TYPE VARCHAR(255);
ALTER TABLE sessions ALTER COLUMN user_id TYPE VARCHAR(255);
ALTER TABLE claims ALTER COLUMN assigned_to TYPE VARCHAR(255);
ALTER TABLE claim_attachments ALTER COLUMN uploaded_by TYPE VARCHAR(255);
ALTER TABLE claim_audit_log ALTER COLUMN user_id TYPE VARCHAR(255);
ALTER TABLE notifications ALTER COLUMN user_id TYPE VARCHAR(255);

-- Re-add foreign key constraints
ALTER TABLE accounts ADD CONSTRAINT accounts_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE sessions ADD CONSTRAINT sessions_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE claims ADD CONSTRAINT claims_assigned_to_fkey 
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE claim_attachments ADD CONSTRAINT claim_attachments_uploaded_by_fkey 
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE claim_audit_log ADD CONSTRAINT claim_audit_log_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE notifications ADD CONSTRAINT notifications_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
