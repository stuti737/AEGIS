-- ====================================================================
-- AEGIS: Institutional Anti-Bullying & Confidential Grievance Platform
-- Enterprise PostgreSQL 16+ / Supabase Database Migration & RLS Policies
-- ====================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Apply once to a new project. This migration intentionally does not drop
-- existing tables or types, so running it cannot silently erase stored data.

-- --------------------------------------------------------------------
-- ENUMS
-- --------------------------------------------------------------------
CREATE TYPE role_type AS ENUM ('student', 'hod', 'director');

CREATE TYPE complaint_category AS ENUM (
  'Harassment',
  'Ragging',
  'Cyberbullying',
  'Academic Bias',
  'Physical Threats',
  'Institutional Grievance'
);

CREATE TYPE culprit_role AS ENUM ('Student', 'Faculty', 'HOD', 'Staff');

CREATE TYPE complaint_status AS ENUM (
  'submitted',
  'ai_authenticated',
  'under_review',
  'action_taken',
  'escalated',
  'resolved',
  'rejected'
);

CREATE TYPE escalation_reason AS ENUM (
  'none',
  'sla_breach_48h',
  'hod_conflict_bypass',
  'emergency_express'
);

-- --------------------------------------------------------------------
-- USERS TABLE (Linked with Supabase Auth auth.users)
-- --------------------------------------------------------------------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id UUID UNIQUE, -- Foreign key referencing auth.users.id
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role role_type NOT NULL DEFAULT 'student',
  department VARCHAR(120) NOT NULL,
  designation VARCHAR(120),
  institution VARCHAR(255) DEFAULT 'Crestview Institute of Higher Education',
  sso_provider VARCHAR(60) DEFAULT 'Azure AD / Google Workspace',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- COMPLAINTS TABLE (Zero-Trust Grievance Vault)
-- --------------------------------------------------------------------
CREATE TABLE complaints (
  id VARCHAR(32) PRIMARY KEY, -- e.g., 'AEG-2026-X89B'
  reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reporter_email VARCHAR(255) NOT NULL,
  reporter_department VARCHAR(120) NOT NULL,
  is_anonymous_to_culprit BOOLEAN NOT NULL DEFAULT TRUE,

  category complaint_category NOT NULL,
  culprit_name VARCHAR(255) NOT NULL,
  culprit_role culprit_role NOT NULL,
  culprit_department VARCHAR(120) NOT NULL,
  culprit_email VARCHAR(255),
  
  description TEXT NOT NULL,
  incident_location VARCHAR(255),
  incident_date DATE,
  
  -- Express Lane / Emergency Priority
  is_emergency BOOLEAN NOT NULL DEFAULT FALSE,
  
  -- CRITICAL CONFLICT OF INTEREST BYPASS FLAG
  -- Automatically TRUE if culprit_role = 'HOD'
  is_hod_culprit BOOLEAN NOT NULL DEFAULT FALSE,
  
  status complaint_status NOT NULL DEFAULT 'submitted',
  escalation_reason escalation_reason NOT NULL DEFAULT 'none',
  
  assigned_to_role role_type NOT NULL DEFAULT 'hod',
  assigned_department VARCHAR(120) NOT NULL,
  
  -- Progressive 3-Tier Warning System
  warning_tier_issued SMALLINT NOT NULL DEFAULT 0 CHECK (warning_tier_issued BETWEEN 0 AND 3),
  warning_notice_sent_at TIMESTAMPTZ,
  probation_active BOOLEAN NOT NULL DEFAULT FALSE,
  suspension_active BOOLEAN NOT NULL DEFAULT FALSE,
  
  action_notes JSONB DEFAULT '[]'::jsonb,
  
  -- 48-Hour SLA Tracking
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sla_expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '48 hours'),
  sla_breached BOOLEAN NOT NULL DEFAULT FALSE,
  sla_breached_at TIMESTAMPTZ,
  
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- PROOF VAULT TABLE (Encrypted Media & AI Authenticity Audits)
-- --------------------------------------------------------------------
CREATE TABLE proof_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id VARCHAR(32) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size_kb INTEGER NOT NULL,
  s3_encrypted_uri TEXT NOT NULL,
  aes256_iv VARCHAR(64) NOT NULL,
  
  -- AI Authenticity & C2PA Metadata
  is_ai_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ai_generated_probability NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  c2pa_status VARCHAR(40) NOT NULL DEFAULT 'verified',
  camera_make_model VARCHAR(120),
  exif_stripped BOOLEAN NOT NULL DEFAULT TRUE,
  campus_ip_matched BOOLEAN NOT NULL DEFAULT TRUE,
  campus_ip_subnet VARCHAR(80),
  sha256_hash CHAR(64) NOT NULL,
  verification_engine VARCHAR(120) DEFAULT 'Gemini Vision AI v3.8 + C2PA Hardware Keystore',
  audit_summary TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 3-TIER WARNING AUDIT LOGS
-- --------------------------------------------------------------------
CREATE TABLE warning_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id VARCHAR(32) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  offender_name VARCHAR(255) NOT NULL,
  offender_department VARCHAR(120) NOT NULL,
  tier_level SMALLINT NOT NULL CHECK (tier_level BETWEEN 1 AND 3),
  issued_by_id UUID NOT NULL REFERENCES users(id),
  issued_by_name VARCHAR(255) NOT NULL,
  sanction_summary TEXT NOT NULL,
  official_notice_ref VARCHAR(64) NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- SLA ESCALATION EVENTS AUDIT LOG
-- --------------------------------------------------------------------
CREATE TABLE sla_escalation_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id VARCHAR(32) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  escalation_type VARCHAR(60) NOT NULL, -- '48h_timeout', 'hod_conflict_bypass', 'emergency_express'
  previous_assigned_role role_type,
  new_assigned_role role_type NOT NULL DEFAULT 'director',
  escalated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT
);

-- --------------------------------------------------------------------
-- AUTOMATIC TRIGGER: CONFLICT OF INTEREST BYPASS & EMERGENCY ROUTING
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION handle_complaint_pre_insert()
RETURNS TRIGGER AS $$
BEGIN
  -- 1. If Culprit is HOD: Bypass HOD and assign strictly to Director
  IF NEW.culprit_role = 'HOD' THEN
    NEW.is_hod_culprit := TRUE;
    NEW.assigned_to_role := 'director';
    NEW.escalation_reason := 'hod_conflict_bypass';
  END IF;

  -- 2. If Emergency Express Lane: Fast-track directly to Director
  IF NEW.is_emergency = TRUE THEN
    NEW.assigned_to_role := 'director';
    IF NEW.escalation_reason = 'none' THEN
      NEW.escalation_reason := 'emergency_express';
    END IF;
  END IF;

  -- 3. Set SLA expiration to exactly 48 hours from creation
  NEW.sla_expires_at := NEW.created_at + INTERVAL '48 hours';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_complaint_pre_insert
BEFORE INSERT ON complaints
FOR EACH ROW
EXECUTE FUNCTION handle_complaint_pre_insert();

-- --------------------------------------------------------------------
-- 48-HOUR SLA AUTO-ESCALATION FUNCTION (Run via pg_cron or Redis/BullMQ)
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trigger_48h_sla_auto_escalation()
RETURNS INTEGER AS $$
DECLARE
  escalated_count INTEGER := 0;
BEGIN
  -- Target complaints older than 48 hours that haven't been resolved or already escalated
  WITH breached_tickets AS (
    UPDATE complaints
    SET 
      sla_breached = TRUE,
      sla_breached_at = NOW(),
      status = 'escalated',
      escalation_reason = 'sla_breach_48h',
      assigned_to_role = 'director',
      updated_at = NOW()
    WHERE 
      sla_breached = FALSE
      AND status IN ('submitted', 'ai_authenticated', 'under_review')
      AND NOW() >= sla_expires_at
    RETURNING id, assigned_to_role
  )
  INSERT INTO sla_escalation_events (complaint_id, escalation_type, previous_assigned_role, new_assigned_role, notes)
  SELECT 
    id, 
    '48h_timeout', 
    'hod', 
    'director', 
    'Automated SLA Breach Trigger: Inaction threshold of 48 hours exceeded by local authority. Automatically reassigned to Director.'
  FROM breached_tickets;

  GET DIAGNOSTICS escalated_count = ROW_COUNT;
  RETURN escalated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Zero-Trust Department Isolation & Anti-Conflict Rules
-- --------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE proof_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE warning_audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to fetch current authenticated user record
CREATE OR REPLACE FUNCTION get_current_user_profile()
RETURNS users AS $$
  SELECT * FROM users WHERE auth_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 1. USERS POLICIES
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  USING (auth_id = auth.uid());

-- SECURITY DEFINER prevents the Director policy from querying users through
-- the same RLS policy recursively.
CREATE OR REPLACE FUNCTION public.is_current_user_director()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users AS u
    WHERE u.auth_id = auth.uid()
      AND u.role = 'director'::public.role_type
  );
$$;

REVOKE ALL ON FUNCTION public.is_current_user_director() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_current_user_director() TO authenticated;

CREATE POLICY "Directors can view all user profiles"
  ON users FOR SELECT
  USING (public.is_current_user_director());

-- 2. COMPLAINTS POLICIES (CORE RBAC & CONFLICT RESOLUTION)

-- Policy: Student can ONLY view complaints they personally authored
CREATE POLICY "Student can view own submitted complaints"
  ON complaints FOR SELECT
  USING (
    reporter_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
  );

-- Policy: Student can file new complaints
CREATE POLICY "Student can insert complaints"
  ON complaints FOR INSERT
  WITH CHECK (
    reporter_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
  );

-- Policy: HOD can view department complaints EXCEPT when HOD is the Culprit
-- (Strict Conflict of Interest Isolation Rule)
CREATE POLICY "HOD can view department complaints except conflict bypass"
  ON complaints FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid()
        AND u.role = 'hod'
        AND u.department = complaints.assigned_department
        -- CRITICAL: Prevent HOD from ever seeing complaints naming HOD
        AND complaints.is_hod_culprit = FALSE
    )
  );

-- Policy: HOD can update status / issue warnings in their own department
CREATE POLICY "HOD can update department complaints except conflict bypass"
  ON complaints FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid()
        AND u.role = 'hod'
        AND u.department = complaints.assigned_department
        AND complaints.is_hod_culprit = FALSE
    )
  );

-- Policy: Director / Board can view ALL complaints across the institution
-- (Including all 48-hour SLA breaches and HOD conflict bypasses)
CREATE POLICY "Director can view all institution complaints"
  ON complaints FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid() AND u.role = 'director'
    )
  );

-- Policy: Director can update any complaint (sanction, override, suspension)
CREATE POLICY "Director can update any complaint"
  ON complaints FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid() AND u.role = 'director'
    )
  );

-- 3. PROOF VAULT POLICIES
CREATE POLICY "Proof access linked to complaint visibility"
  ON proof_vault FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM complaints c
      WHERE c.id = proof_vault.complaint_id
      -- Inherits complaint RLS visibility
    )
  );

-- ====================================================================
-- INDEXES FOR HIGH-THROUGHPUT QUERIES
-- ====================================================================
CREATE INDEX idx_complaints_reporter ON complaints(reporter_id);
CREATE INDEX idx_complaints_dept ON complaints(assigned_department);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_sla ON complaints(sla_expires_at) WHERE sla_breached = FALSE;
CREATE INDEX idx_complaints_conflict ON complaints(is_hod_culprit);
CREATE INDEX idx_proof_complaint_id ON proof_vault(complaint_id);
