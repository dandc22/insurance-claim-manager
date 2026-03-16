-- Seed test data for user: user_3B2hmtF2sjibzXvl3PhD76SdCvT

-- First, ensure the user exists in the users table
INSERT INTO users (id, name, email, role, created_at, updated_at)
VALUES (
  'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
  'Test User',
  'testuser@example.com',
  'manager',
  NOW() - INTERVAL '30 days',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'manager',
  updated_at = NOW();

-- Insert test claims assigned to this user
INSERT INTO claims (id, claim_number, policy_number, policyholder_name, policyholder_email, claim_type, description, incident_date, amount_claimed, amount_approved, status, priority, assigned_to, created_at, updated_at)
VALUES
  -- Claim 1: Auto claim - Under Review
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567001',
    'CLM-2025-0001',
    'POL-AUTO-78901',
    'John Smith',
    'john.smith@email.com',
    'auto',
    'Rear-end collision at intersection of Main St and Oak Ave. Other driver ran red light. Damage to rear bumper, trunk, and tail lights. Police report filed.',
    '2025-03-01',
    8500.00,
    NULL,
    'under_review',
    'high',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '2 days'
  ),
  -- Claim 2: Property claim - Approved
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567002',
    'CLM-2025-0002',
    'POL-PROP-45678',
    'Sarah Johnson',
    'sarah.johnson@email.com',
    'property',
    'Water damage from burst pipe in basement. Affected flooring, drywall, and stored belongings. Emergency plumber called immediately.',
    '2025-02-15',
    12000.00,
    10500.00,
    'approved',
    'medium',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '25 days',
    NOW() - INTERVAL '5 days'
  ),
  -- Claim 3: Health claim - Processing
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567003',
    'CLM-2025-0003',
    'POL-HLTH-23456',
    'Michael Brown',
    'michael.brown@email.com',
    'health',
    'Emergency room visit for chest pain. CT scan, blood work, and overnight observation. Diagnosed with acid reflux, discharged with medication.',
    '2025-03-05',
    4200.00,
    NULL,
    'processing',
    'urgent',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '8 days',
    NOW() - INTERVAL '1 day'
  ),
  -- Claim 4: Auto claim - Info Requested
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567004',
    'CLM-2025-0004',
    'POL-AUTO-34567',
    'Emily Davis',
    'emily.davis@email.com',
    'auto',
    'Windshield cracked from rock debris on highway I-95. Full windshield replacement needed. No other damage to vehicle.',
    '2025-03-10',
    950.00,
    NULL,
    'info_requested',
    'low',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '5 days',
    NOW()
  ),
  -- Claim 5: Property claim - Pending Review
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567005',
    'CLM-2025-0005',
    'POL-PROP-67890',
    'Robert Wilson',
    'robert.wilson@email.com',
    'property',
    'Storm damage to roof from recent hailstorm. Multiple shingles damaged, possible leak in attic. Inspection requested.',
    '2025-03-12',
    6500.00,
    NULL,
    'pending_review',
    'high',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days'
  ),
  -- Claim 6: Liability claim - Rejected
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567006',
    'CLM-2025-0006',
    'POL-LIAB-12345',
    'Jennifer Martinez',
    'jennifer.martinez@email.com',
    'liability',
    'Slip and fall claim from visitor on property. Claimant alleges wet floor caused injury. Security footage reviewed.',
    '2025-02-20',
    25000.00,
    0.00,
    'rejected',
    'medium',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '20 days',
    NOW() - INTERVAL '7 days'
  ),
  -- Claim 7: Life claim - Assigned
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567007',
    'CLM-2025-0007',
    'POL-LIFE-89012',
    'David Anderson',
    'david.anderson@email.com',
    'life',
    'Life insurance claim for policyholder. Death certificate and beneficiary documentation submitted for review.',
    '2025-03-08',
    150000.00,
    NULL,
    'assigned',
    'urgent',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '6 days',
    NOW() - INTERVAL '4 days'
  ),
  -- Claim 8: Health claim - Approved
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567008',
    'CLM-2025-0008',
    'POL-HLTH-56789',
    'Lisa Thompson',
    'lisa.thompson@email.com',
    'health',
    'Outpatient surgery for knee arthroscopy. Pre-authorized procedure with in-network provider. Physical therapy recommended.',
    '2025-02-28',
    7800.00,
    7200.00,
    'approved',
    'medium',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NOW() - INTERVAL '15 days',
    NOW() - INTERVAL '3 days'
  )
ON CONFLICT (id) DO NOTHING;

-- Insert audit log entries for the claims
INSERT INTO claim_audit_log (id, claim_id, user_id, action, old_value, new_value, notes, created_at)
VALUES
  -- Audit logs for Claim 1
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567101',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567001',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'created',
    NULL,
    '{"status": "pending_review"}',
    'Claim submitted by policyholder',
    NOW() - INTERVAL '10 days'
  ),
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567102',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567001',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'assigned',
    NULL,
    '{"assigned_to": "user_3B2hmtF2sjibzXvl3PhD76SdCvT"}',
    'Claim assigned for review',
    NOW() - INTERVAL '9 days'
  ),
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567103',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567001',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'status_changed',
    '{"status": "pending_review"}',
    '{"status": "under_review"}',
    'Started detailed review of claim documentation',
    NOW() - INTERVAL '8 days'
  ),
  -- Audit logs for Claim 2
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567104',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567002',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'created',
    NULL,
    '{"status": "pending_review"}',
    'Water damage claim received',
    NOW() - INTERVAL '25 days'
  ),
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567105',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567002',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'status_changed',
    '{"status": "processing"}',
    '{"status": "approved"}',
    'Claim approved after adjuster inspection',
    NOW() - INTERVAL '5 days'
  ),
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567106',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567002',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'amount_updated',
    '{"amount_approved": null}',
    '{"amount_approved": 10500.00}',
    'Approved amount set after deductible applied',
    NOW() - INTERVAL '5 days'
  ),
  -- Audit logs for Claim 3
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567107',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567003',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'created',
    NULL,
    '{"status": "pending_review", "priority": "urgent"}',
    'Emergency health claim submitted',
    NOW() - INTERVAL '8 days'
  ),
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567108',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567003',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'note_added',
    NULL,
    NULL,
    'Contacted hospital for itemized billing statement',
    NOW() - INTERVAL '6 days'
  ),
  -- Audit logs for Claim 6 (rejected)
  (
    'b1c2d3e4-f5g6-7890-abcd-ef1234567109',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567006',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'status_changed',
    '{"status": "under_review"}',
    '{"status": "rejected"}',
    'Claim rejected - security footage shows no hazardous conditions present',
    NOW() - INTERVAL '7 days'
  )
ON CONFLICT (id) DO NOTHING;

-- Insert notifications for the user
INSERT INTO notifications (id, user_id, claim_id, type, title, message, read, created_at)
VALUES
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567201',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567001',
    'assignment',
    'New Claim Assigned',
    'Auto claim CLM-2025-0001 has been assigned to you for review.',
    true,
    NOW() - INTERVAL '9 days'
  ),
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567202',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567003',
    'urgent',
    'Urgent Health Claim',
    'High priority health claim CLM-2025-0003 requires immediate attention.',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567203',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567005',
    'new_claim',
    'New Property Claim',
    'Storm damage claim CLM-2025-0005 submitted and pending your review.',
    false,
    NOW() - INTERVAL '3 days'
  ),
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567204',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567007',
    'urgent',
    'Life Insurance Claim Assigned',
    'Life insurance claim CLM-2025-0007 for $150,000 has been assigned to you.',
    false,
    NOW() - INTERVAL '4 days'
  ),
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567205',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567004',
    'info_requested',
    'Information Requested',
    'Additional documentation needed for windshield claim CLM-2025-0004.',
    false,
    NOW() - INTERVAL '1 day'
  ),
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567206',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567002',
    'status_change',
    'Claim Approved',
    'Property claim CLM-2025-0002 has been approved for $10,500.',
    true,
    NOW() - INTERVAL '5 days'
  ),
  (
    'c1d2e3f4-g5h6-7890-abcd-ef1234567207',
    'user_3B2hmtF2sjibzXvl3PhD76SdCvT',
    NULL,
    'new_claim',
    'Weekly Summary',
    'You have 8 claims assigned with 3 requiring immediate attention.',
    false,
    NOW() - INTERVAL '12 hours'
  )
ON CONFLICT (id) DO NOTHING;
