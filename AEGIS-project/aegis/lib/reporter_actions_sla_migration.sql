-- Additive hardening for reporter actions and real 48-hour SLA escalation.
-- Apply after schema.sql, auth_profile_trigger.sql, and complaint_storage_migration.sql.

ALTER TYPE public.escalation_reason ADD VALUE IF NOT EXISTS 'victim_recurrence_uplift';

CREATE OR REPLACE FUNCTION public.reporter_cancel_complaint(
  p_complaint_id text,
  p_reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  profile_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in before cancelling a complaint.';
  END IF;
  IF length(btrim(coalesce(p_reason, ''))) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'Cancellation reason must be between 1 and 1000 characters.';
  END IF;

  SELECT u.id INTO profile_id
  FROM public.users AS u
  WHERE u.auth_id = auth.uid() AND u.role = 'student';
  IF profile_id IS NULL THEN
    RAISE EXCEPTION 'Only the student who filed this complaint can cancel it.';
  END IF;

  UPDATE public.complaints AS c
  SET status = 'rejected',
      action_notes = jsonb_build_array(btrim(p_reason)) || coalesce(c.action_notes, '[]'::jsonb),
      case_payload = coalesce(c.case_payload, '{}'::jsonb) || jsonb_build_object(
        'status', 'rejected',
        'cancellationReason', btrim(p_reason),
        'actionNotes', jsonb_build_array(btrim(p_reason)) || coalesce(c.case_payload->'actionNotes', '[]'::jsonb),
        'timeline', coalesce(c.case_payload->'timeline', '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
          'id', 'tl_' || extract(epoch FROM clock_timestamp())::bigint::text,
          'stage', 'Complaint Cancelled',
          'timestamp', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI'),
          'actor', 'Reporter',
          'details', btrim(p_reason),
          'badge', 'Cancelled'
        ))
      ),
      updated_at = now()
  WHERE c.id = p_complaint_id
    AND c.reporter_id = profile_id
    AND c.status IN ('submitted', 'ai_authenticated', 'under_review')
    AND c.warning_tier_issued = 0
    AND c.sla_breached = false;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This complaint is not eligible for reporter cancellation.';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.reporter_uplift_complaint(
  p_complaint_id text,
  p_description text,
  p_incident_date date,
  p_is_severe boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  profile_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in before reporting a recurrence.';
  END IF;
  IF length(btrim(coalesce(p_description, ''))) NOT BETWEEN 1 AND 5000 THEN
    RAISE EXCEPTION 'Recurrence description must be between 1 and 5000 characters.';
  END IF;

  SELECT u.id INTO profile_id
  FROM public.users AS u
  WHERE u.auth_id = auth.uid() AND u.role = 'student';
  IF profile_id IS NULL THEN
    RAISE EXCEPTION 'Only the student who filed this complaint can report a recurrence.';
  END IF;

  UPDATE public.complaints AS c
  SET status = 'escalated',
      escalation_reason = 'victim_recurrence_uplift',
      assigned_to_role = 'director',
      action_notes = jsonb_build_array('Reporter submitted a recurrence and requested immediate escalation.') || coalesce(c.action_notes, '[]'::jsonb),
      case_payload = coalesce(c.case_payload, '{}'::jsonb) || jsonb_build_object(
        'isUplifted', true,
        'upliftCount', coalesce((c.case_payload->>'upliftCount')::integer, 0) + 1,
        'lastUpliftedAt', clock_timestamp(),
        'recurrenceNotes', jsonb_build_array(btrim(p_description) || ' (Incident date: ' || coalesce(p_incident_date::text, 'not provided') || ')') || coalesce(c.case_payload->'recurrenceNotes', '[]'::jsonb),
        'status', 'escalated',
        'escalationReason', 'victim_recurrence_uplift',
        'assignedToRole', 'director',
        'actionNotes', jsonb_build_array('Reporter submitted a recurrence and requested immediate escalation.') || coalesce(c.case_payload->'actionNotes', '[]'::jsonb),
        'timeline', coalesce(c.case_payload->'timeline', '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
          'id', 'tl_' || extract(epoch FROM clock_timestamp())::bigint::text,
          'stage', 'VICTIM RECURRENCE UPLIFT',
          'timestamp', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI'),
          'actor', 'Reporter',
          'details', btrim(p_description) || ' (Incident date: ' || coalesce(p_incident_date::text, 'not provided') || ')' || CASE WHEN coalesce(p_is_severe, false) THEN ' Marked severe by reporter.' ELSE '' END,
          'badge', 'Recurrence Uplift'
        ))
      ),
      updated_at = now()
  WHERE c.id = p_complaint_id
    AND c.reporter_id = profile_id
    AND c.status NOT IN ('resolved', 'rejected');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This complaint is not eligible for recurrence escalation.';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.reporter_cancel_complaint(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reporter_uplift_complaint(text, text, date, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reporter_cancel_complaint(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reporter_uplift_complaint(text, text, date, boolean) TO authenticated;

-- Replace the original function: retain the assigned role before escalation,
-- update the app payload, and make each eligible row transition only once.
CREATE OR REPLACE FUNCTION public.trigger_48h_sla_auto_escalation()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  escalated_count integer := 0;
BEGIN
  WITH candidates AS MATERIALIZED (
    SELECT c.id, c.assigned_to_role AS previous_role
    FROM public.complaints AS c
    WHERE c.sla_breached = false
      AND c.status IN ('submitted', 'ai_authenticated', 'under_review')
      AND now() >= c.sla_expires_at
    FOR UPDATE SKIP LOCKED
  ), breached AS (
    UPDATE public.complaints AS c
    SET sla_breached = true,
        sla_breached_at = now(),
        status = 'escalated',
        escalation_reason = 'sla_breach_48h',
        assigned_to_role = 'director',
        case_payload = coalesce(c.case_payload, '{}'::jsonb) || jsonb_build_object(
          'slaBreached', true,
          'status', 'escalated',
          'escalationReason', 'sla_breach_48h',
          'assignedToRole', 'director',
          'timeline', coalesce(c.case_payload->'timeline', '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
            'id', 'tl_' || extract(epoch FROM clock_timestamp())::bigint::text,
            'stage', 'SLA BREACH - AUTO-ESCALATED',
            'timestamp', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI'),
            'actor', 'System (48-hour SLA)',
            'details', 'The 48-hour review deadline passed. This case was escalated to the Director.',
            'badge', 'SLA BREACH'
          ))
        ),
        updated_at = now()
    FROM candidates AS x
    WHERE c.id = x.id
    RETURNING c.id, x.previous_role
  )
  INSERT INTO public.sla_escalation_events
    (complaint_id, escalation_type, previous_assigned_role, new_assigned_role, notes)
  SELECT id, '48h_timeout', previous_role, 'director',
    'The 48-hour review deadline passed; the case was automatically escalated to the Director.'
  FROM breached;

  GET DIAGNOSTICS escalated_count = ROW_COUNT;
  RETURN escalated_count;
END;
$$;

REVOKE ALL ON FUNCTION public.trigger_48h_sla_auto_escalation() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trigger_48h_sla_auto_escalation() FROM anon, authenticated;

-- Supabase Cron uses pg_cron. Every 15 minutes it checks only cases whose
-- stored SLA deadline has actually passed.
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule(
  'aegis-sla-escalation',
  '*/15 * * * *',
  'SELECT public.trigger_48h_sla_auto_escalation();'
);
