-- Insurance Claims Management System - Seed Data
-- Sample users and claims for testing

-- Insert sample users (these will be linked to OAuth accounts when users sign in)
INSERT INTO users (id, name, email, role, created_at) VALUES
  ('a1b2c3d4-e5f6-4789-abcd-111111111111', 'Sarah Mitchell', 'sarah.mitchell@insurance.com', 'admin', NOW() - INTERVAL '90 days'),
  ('a1b2c3d4-e5f6-4789-abcd-222222222222', 'James Rodriguez', 'james.rodriguez@insurance.com', 'manager', NOW() - INTERVAL '60 days'),
  ('a1b2c3d4-e5f6-4789-abcd-333333333333', 'Emily Chen', 'emily.chen@insurance.com', 'assistant', NOW() - INTERVAL '45 days'),
  ('a1b2c3d4-e5f6-4789-abcd-444444444444', 'Michael Thompson', 'michael.thompson@insurance.com', 'assistant', NOW() - INTERVAL '30 days')
ON CONFLICT (email) DO NOTHING;

-- Insert sample claims with various statuses and types
INSERT INTO claims (id, claim_number, policy_number, policyholder_name, policyholder_email, claim_type, description, incident_date, amount_claimed, amount_approved, status, priority, assigned_to, created_at) VALUES
  -- Pending Review claims
  ('c1000001-0000-4000-8000-000000000001', 'CLM-2026-000001', 'POL-AUTO-78234', 'Jennifer Adams', 'jennifer.adams@email.com', 'auto', 'Rear-end collision at intersection of Main St and 5th Ave. Other driver ran red light. Front bumper damaged, airbags deployed.', '2026-03-10', 8500.00, NULL, 'pending_review', 'high', NULL, NOW() - INTERVAL '2 hours'),
  
  ('c1000001-0000-4000-8000-000000000002', 'CLM-2026-000002', 'POL-PROP-45621', 'Robert Williams', 'robert.williams@email.com', 'property', 'Water damage to basement from burst pipe during cold snap. Flooring, drywall, and personal belongings affected.', '2026-03-08', 15000.00, NULL, 'pending_review', 'urgent', NULL, NOW() - INTERVAL '1 hour'),
  
  ('c1000001-0000-4000-8000-000000000003', 'CLM-2026-000003', 'POL-HEALTH-33890', 'Maria Garcia', 'maria.garcia@email.com', 'health', 'Emergency room visit for acute appendicitis. Surgery required. 3-day hospital stay.', '2026-03-05', 45000.00, NULL, 'pending_review', 'medium', NULL, NOW() - INTERVAL '30 minutes'),

  -- Under Review claims
  ('c1000001-0000-4000-8000-000000000004', 'CLM-2026-000004', 'POL-AUTO-91245', 'David Lee', 'david.lee@email.com', 'auto', 'Hit deer on highway 101 at night. Significant front-end damage. Vehicle towed to authorized repair shop.', '2026-03-01', 12000.00, NULL, 'under_review', 'medium', 'a1b2c3d4-e5f6-4789-abcd-333333333333', NOW() - INTERVAL '3 days'),
  
  ('c1000001-0000-4000-8000-000000000005', 'CLM-2026-000005', 'POL-LIABILITY-67432', 'Corporate Solutions Inc', 'claims@corpsolutions.com', 'liability', 'Customer slip and fall in lobby. Medical expenses and potential legal fees. Incident caught on security camera.', '2026-02-28', 75000.00, NULL, 'under_review', 'high', 'a1b2c3d4-e5f6-4789-abcd-222222222222', NOW() - INTERVAL '5 days'),

  -- Assigned claims
  ('c1000001-0000-4000-8000-000000000006', 'CLM-2026-000006', 'POL-PROP-88901', 'Susan Martinez', 'susan.martinez@email.com', 'property', 'Kitchen fire from faulty appliance. Extensive smoke and fire damage to kitchen and adjacent dining room.', '2026-02-25', 55000.00, NULL, 'assigned', 'urgent', 'a1b2c3d4-e5f6-4789-abcd-444444444444', NOW() - INTERVAL '8 days'),
  
  ('c1000001-0000-4000-8000-000000000007', 'CLM-2026-000007', 'POL-LIFE-22345', 'Estate of John Morrison', 'executor@morrisonestate.com', 'life', 'Life insurance claim following policyholder passing. All documentation submitted. Beneficiaries verified.', '2026-02-20', 500000.00, NULL, 'assigned', 'high', 'a1b2c3d4-e5f6-4789-abcd-333333333333', NOW() - INTERVAL '10 days'),

  -- Processing claims
  ('c1000001-0000-4000-8000-000000000008', 'CLM-2026-000008', 'POL-AUTO-34567', 'Thomas Anderson', 'thomas.anderson@email.com', 'auto', 'Parking lot collision. Minor damage to rear quarter panel. Other party at fault, their insurance notified.', '2026-02-15', 3500.00, NULL, 'processing', 'low', 'a1b2c3d4-e5f6-4789-abcd-333333333333', NOW() - INTERVAL '14 days'),
  
  ('c1000001-0000-4000-8000-000000000009', 'CLM-2026-000009', 'POL-HEALTH-55678', 'Lisa Brown', 'lisa.brown@email.com', 'health', 'Outpatient surgery for torn ACL. Physical therapy sessions included. Pre-authorization obtained.', '2026-02-10', 28000.00, NULL, 'processing', 'medium', 'a1b2c3d4-e5f6-4789-abcd-444444444444', NOW() - INTERVAL '18 days'),

  -- Info Requested claims
  ('c1000001-0000-4000-8000-000000000010', 'CLM-2026-000010', 'POL-PROP-77889', 'Kevin Johnson', 'kevin.johnson@email.com', 'property', 'Theft of electronics and jewelry during home break-in. Police report filed. Awaiting itemized list with receipts.', '2026-02-05', 22000.00, NULL, 'info_requested', 'medium', 'a1b2c3d4-e5f6-4789-abcd-333333333333', NOW() - INTERVAL '22 days'),
  
  ('c1000001-0000-4000-8000-000000000011', 'CLM-2026-000011', 'POL-AUTO-99012', 'Nancy Wilson', 'nancy.wilson@email.com', 'auto', 'Windshield cracked by debris on freeway. Requesting additional photos of damage for assessment.', '2026-02-01', 800.00, NULL, 'info_requested', 'low', 'a1b2c3d4-e5f6-4789-abcd-444444444444', NOW() - INTERVAL '25 days'),

  -- Approved claims
  ('c1000001-0000-4000-8000-000000000012', 'CLM-2026-000012', 'POL-AUTO-11223', 'Patricia Davis', 'patricia.davis@email.com', 'auto', 'Side-swipe accident in parking garage. Door and mirror replacement needed. Claim verified and approved.', '2026-01-25', 4200.00, 4200.00, 'approved', 'medium', 'a1b2c3d4-e5f6-4789-abcd-333333333333', NOW() - INTERVAL '30 days'),
  
  ('c1000001-0000-4000-8000-000000000013', 'CLM-2026-000013', 'POL-HEALTH-44556', 'Christopher Moore', 'chris.moore@email.com', 'health', 'Annual physical with lab work. Preventive care fully covered under policy terms.', '2026-01-20', 1200.00, 1200.00, 'approved', 'low', 'a1b2c3d4-e5f6-4789-abcd-444444444444', NOW() - INTERVAL '35 days'),
  
  ('c1000001-0000-4000-8000-000000000014', 'CLM-2026-000014', 'POL-PROP-66778', 'Amanda Taylor', 'amanda.taylor@email.com', 'property', 'Storm damage to roof. Shingles replaced. Contractor invoice verified. Full claim amount approved.', '2026-01-15', 8900.00, 8900.00, 'approved', 'high', 'a1b2c3d4-e5f6-4789-abcd-222222222222', NOW() - INTERVAL '40 days'),

  -- Rejected claims
  ('c1000001-0000-4000-8000-000000000015', 'CLM-2026-000015', 'POL-AUTO-88990', 'Richard Clark', 'richard.clark@email.com', 'auto', 'Claim for engine failure. Investigation revealed lack of required maintenance. Pre-existing condition not covered.', '2026-01-10', 6500.00, 0.00, 'rejected', 'medium', 'a1b2c3d4-e5f6-4789-abcd-333333333333', NOW() - INTERVAL '45 days'),
  
  ('c1000001-0000-4000-8000-000000000016', 'CLM-2026-000016', 'POL-PROP-00112', 'Elizabeth White', 'elizabeth.white@email.com', 'property', 'Claim for flood damage. Property located in flood zone without required flood insurance rider. Denied per policy terms.', '2026-01-05', 35000.00, 0.00, 'rejected', 'high', 'a1b2c3d4-e5f6-4789-abcd-222222222222', NOW() - INTERVAL '50 days');

-- Insert sample audit log entries
INSERT INTO claim_audit_log (claim_id, user_id, action, old_value, new_value, notes, created_at) VALUES
  -- Audit for claim 4
  ('c1000001-0000-4000-8000-000000000004', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'created', NULL, '{"status": "pending_review"}', 'Claim submitted via online portal', NOW() - INTERVAL '3 days'),
  ('c1000001-0000-4000-8000-000000000004', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'status_changed', '{"status": "pending_review"}', '{"status": "under_review"}', 'Beginning initial review', NOW() - INTERVAL '2 days'),
  
  -- Audit for claim 6
  ('c1000001-0000-4000-8000-000000000006', 'a1b2c3d4-e5f6-4789-abcd-222222222222', 'created', NULL, '{"status": "pending_review"}', 'Urgent claim - fire damage reported', NOW() - INTERVAL '8 days'),
  ('c1000001-0000-4000-8000-000000000006', 'a1b2c3d4-e5f6-4789-abcd-222222222222', 'status_changed', '{"status": "pending_review"}', '{"status": "under_review"}', NULL, NOW() - INTERVAL '7 days'),
  ('c1000001-0000-4000-8000-000000000006', 'a1b2c3d4-e5f6-4789-abcd-222222222222', 'assigned', NULL, '{"assigned_to": "Michael Thompson"}', 'Assigned to Michael for detailed assessment', NOW() - INTERVAL '6 days'),
  ('c1000001-0000-4000-8000-000000000006', 'a1b2c3d4-e5f6-4789-abcd-444444444444', 'status_changed', '{"status": "under_review"}', '{"status": "assigned"}', 'Acknowledged assignment', NOW() - INTERVAL '6 days'),
  
  -- Audit for claim 12 (approved)
  ('c1000001-0000-4000-8000-000000000012', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'created', NULL, '{"status": "pending_review"}', NULL, NOW() - INTERVAL '30 days'),
  ('c1000001-0000-4000-8000-000000000012', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'status_changed', '{"status": "pending_review"}', '{"status": "processing"}', 'Fast-tracked - straightforward claim', NOW() - INTERVAL '28 days'),
  ('c1000001-0000-4000-8000-000000000012', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'amount_updated', NULL, '{"amount_approved": 4200.00}', 'Full amount approved', NOW() - INTERVAL '26 days'),
  ('c1000001-0000-4000-8000-000000000012', 'a1b2c3d4-e5f6-4789-abcd-222222222222', 'status_changed', '{"status": "processing"}', '{"status": "approved"}', 'Claim approved and closed', NOW() - INTERVAL '25 days'),
  
  -- Audit for claim 15 (rejected)
  ('c1000001-0000-4000-8000-000000000015', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'created', NULL, '{"status": "pending_review"}', NULL, NOW() - INTERVAL '45 days'),
  ('c1000001-0000-4000-8000-000000000015', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'status_changed', '{"status": "pending_review"}', '{"status": "under_review"}', NULL, NOW() - INTERVAL '43 days'),
  ('c1000001-0000-4000-8000-000000000015', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'note_added', NULL, NULL, 'Requesting maintenance records from policyholder', NOW() - INTERVAL '42 days'),
  ('c1000001-0000-4000-8000-000000000015', 'a1b2c3d4-e5f6-4789-abcd-333333333333', 'status_changed', '{"status": "under_review"}', '{"status": "info_requested"}', 'Awaiting documentation', NOW() - INTERVAL '41 days'),
  ('c1000001-0000-4000-8000-000000000015', 'a1b2c3d4-e5f6-4789-abcd-222222222222', 'note_added', NULL, NULL, 'Maintenance records show missed oil changes for 2+ years', NOW() - INTERVAL '38 days'),
  ('c1000001-0000-4000-8000-000000000015', 'a1b2c3d4-e5f6-4789-abcd-222222222222', 'status_changed', '{"status": "info_requested"}', '{"status": "rejected"}', 'Claim denied - failure due to lack of maintenance not covered', NOW() - INTERVAL '37 days');

-- Insert sample notifications
INSERT INTO notifications (user_id, claim_id, type, title, message, read, created_at) VALUES
  ('a1b2c3d4-e5f6-4789-abcd-333333333333', 'c1000001-0000-4000-8000-000000000001', 'new_claim', 'New High Priority Claim', 'A new auto claim (CLM-2026-000001) has been submitted with high priority.', FALSE, NOW() - INTERVAL '2 hours'),
  ('a1b2c3d4-e5f6-4789-abcd-333333333333', 'c1000001-0000-4000-8000-000000000002', 'urgent', 'Urgent Claim Requires Attention', 'Property claim CLM-2026-000002 marked as urgent - water damage from burst pipe.', FALSE, NOW() - INTERVAL '1 hour'),
  ('a1b2c3d4-e5f6-4789-abcd-444444444444', 'c1000001-0000-4000-8000-000000000006', 'assignment', 'New Claim Assigned', 'You have been assigned to claim CLM-2026-000006 - Kitchen fire damage.', FALSE, NOW() - INTERVAL '6 days'),
  ('a1b2c3d4-e5f6-4789-abcd-333333333333', 'c1000001-0000-4000-8000-000000000010', 'info_requested', 'Information Requested', 'Additional documentation needed for claim CLM-2026-000010.', TRUE, NOW() - INTERVAL '22 days'),
  ('a1b2c3d4-e5f6-4789-abcd-222222222222', 'c1000001-0000-4000-8000-000000000012', 'status_change', 'Claim Approved', 'Claim CLM-2026-000012 has been approved for $4,200.00.', TRUE, NOW() - INTERVAL '25 days');
