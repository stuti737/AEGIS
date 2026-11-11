import type { Complaint, ProofMedia } from '@/lib/types';
import { getSupabaseClient } from '@/lib/supabase';
import { storeProofMedia } from '@/lib/mediaStore';

const BUCKET = 'aegis-evidence';
const SIGNED_URL_SECONDS = 60 * 60;

function casePayload(complaint: Complaint): Complaint {
  return {
    ...complaint,
    proof: {
      ...complaint.proof,
      mediaBase64: undefined,
      previewUrl: '',
      storagePath: complaint.proof.storagePath,
    },
  };
}

function databaseComplaint(complaint: Complaint, storagePath: string) {
  const payload = casePayload({
    ...complaint,
    proof: {
      ...complaint.proof,
      storagePath,
    },
  });

  return {
    id: complaint.id,
    reporter_id: complaint.reporterId,
    reporter_email: complaint.reporterEmail,
    reporter_department: complaint.reporterDepartment,
    is_anonymous_to_culprit: complaint.isAnonymousToCulprit,
    category: complaint.category,
    culprit_name: complaint.culpritName,
    culprit_role: complaint.culpritRole,
    culprit_department: complaint.culpritDepartment,
    culprit_email: complaint.culpritEmail || null,
    description: complaint.description,
    incident_location: complaint.location ?? null,
    incident_date: complaint.incidentDate ?? null,
    is_emergency: complaint.isEmergency,
    is_hod_culprit: complaint.isHodCulprit,
    status: complaint.status,
    escalation_reason: complaint.escalationReason,
    assigned_to_role: complaint.assignedToRole,
    assigned_department: complaint.assignedDepartment,
    warning_tier_issued: complaint.warningTierIssued,
    action_notes: complaint.actionNotes,
    created_at: complaint.createdAt,
    sla_expires_at: complaint.slaExpiresAt,
    sla_breached: complaint.slaBreached,
    case_payload: payload,
  };
}

async function getEvidenceBlob(proof: ProofMedia): Promise<Blob> {
  const source = proof.mediaBase64 || proof.previewUrl;
  if (!source) throw new Error('Evidence file is missing. Please select it again.');

  let response: Response;
  try {
    response = await fetch(source);
  } catch {
    throw new Error('Could not read the evidence file. Please select it again.');
  }
  if (!response.ok) throw new Error('Could not read the evidence file. Please select it again.');
  const blob = await response.blob();
  if (blob.size === 0 || blob.size > 10 * 1024 * 1024) {
    throw new Error('Evidence file must be between 1 byte and 10 MB.');
  }
  return blob;
}

async function sha256(blob: Blob): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function cleanFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'evidence';
}

export async function createComplaintRecord(complaint: Complaint): Promise<Complaint> {
  const supabase = getSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  const userId = authData.user?.id;
  if (!userId || userId !== complaint.reporterId) {
    throw new Error('Sign in again before submitting a complaint.');
  }

  const blob = await getEvidenceBlob(complaint.proof);
  const path = `${userId}/${complaint.id}/${cleanFileName(complaint.proof.fileName)}`;
  const payload = databaseComplaint(complaint, path);

  const { error: insertError } = await supabase.from('complaints').insert(payload);
  if (insertError) throw insertError;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: complaint.proof.fileType || blob.type || 'application/octet-stream',
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const hash = /^[a-f0-9]{64}$/i.test(complaint.proof.verification.sha256Hash)
    ? complaint.proof.verification.sha256Hash.toLowerCase()
    : await sha256(blob);
  const aiProbability = complaint.proof.verification.aiGeneratedProbability;

  const { error: proofError } = await supabase.from('proof_vault').insert({
    complaint_id: complaint.id,
    file_name: complaint.proof.fileName,
    file_type: complaint.proof.fileType,
    file_size_kb: complaint.proof.fileSizeKb,
    storage_path: path,
    is_ai_verified: false,
    ai_generated_probability: typeof aiProbability === 'number' ? aiProbability : 0,
    c2pa_status: 'unverified',
    exif_stripped: false,
    campus_ip_matched: false,
    sha256_hash: hash,
    verification_engine: complaint.proof.verification.detectionEngine || 'Not verified',
    audit_summary: complaint.proof.verification.auditSummary,
  });
  if (proofError) throw proofError;

  const { data: signed, error: signedError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  if (signedError) throw signedError;

  const saved: Complaint = {
    ...complaint,
    proof: {
      ...complaint.proof,
      mediaBase64: undefined,
      previewUrl: signed.signedUrl,
      storagePath: path,
    },
  };
  storeProofMedia(saved.proof.id, signed.signedUrl);
  return saved;
}

export async function updateAuthorityComplaintRecord(complaint: Complaint): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  const userId = authData.user?.id;
  if (!userId) throw new Error('Sign in again before updating this complaint.');

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('role')
    .eq('auth_id', userId)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile || (profile.role !== 'hod' && profile.role !== 'director')) {
    throw new Error('Only an assigned HOD or Director can update this complaint.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({
      culprit_name: complaint.culpritName,
      culprit_role: complaint.culpritRole,
      culprit_department: complaint.culpritDepartment,
      culprit_email: complaint.culpritEmail || null,
      is_hod_culprit: complaint.isHodCulprit,
      status: complaint.status,
      escalation_reason: complaint.escalationReason,
      assigned_to_role: complaint.assignedToRole,
      assigned_department: complaint.assignedDepartment,
      warning_tier_issued: complaint.warningTierIssued,
      warning_notice_sent_at: complaint.warningNoticeSentAt ?? null,
      probation_active: complaint.probationActive ?? false,
      suspension_active: complaint.suspensionActive ?? false,
      action_notes: complaint.actionNotes,
      sla_breached: complaint.slaBreached,
      case_payload: casePayload(complaint),
    })
    .eq('id', complaint.id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('You do not have permission to update this complaint.');
}

export async function cancelOwnComplaintRecord(complaintId: string, reason: string): Promise<void> {
  const { error } = await getSupabaseClient().rpc('reporter_cancel_complaint', {
    p_complaint_id: complaintId,
    p_reason: reason,
  });
  if (error) throw error;
}

export async function upliftOwnComplaintRecord(
  complaintId: string,
  description: string,
  incidentDate: string,
  isSevere: boolean
): Promise<void> {
  const { error } = await getSupabaseClient().rpc('reporter_uplift_complaint', {
    p_complaint_id: complaintId,
    p_description: description,
    p_incident_date: incidentDate,
    p_is_severe: isSevere,
  });
  if (error) throw error;
}

export async function loadComplaintRecords(): Promise<Complaint[]> {
  const supabase = getSupabaseClient();
  const { data: rows, error } = await supabase
    .from('complaints')
    .select('id, created_at, case_payload')
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!rows?.length) return [];

  const ids = rows.map((row) => row.id);
  const { data: proofs, error: proofError } = await supabase
    .from('proof_vault')
    .select('complaint_id, storage_path')
    .in('complaint_id', ids);
  if (proofError) throw proofError;

  const storagePathByComplaint = new Map((proofs ?? []).map((proof) => [proof.complaint_id, proof.storage_path]));

  return Promise.all(rows.map(async (row) => {
    const complaint = row.case_payload as Complaint | null;
    if (!complaint || typeof complaint !== 'object') {
      throw new Error(`Complaint ${row.id} has no saved application payload.`);
    }
    const path = storagePathByComplaint.get(row.id) || complaint.proof?.storagePath;
    if (!path || !complaint.proof) return complaint;

    const { data: signed, error: signedError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, SIGNED_URL_SECONDS);
    if (signedError) throw signedError;

    const proof = { ...complaint.proof, storagePath: path, previewUrl: signed.signedUrl };
    storeProofMedia(proof.id, signed.signedUrl);
    return { ...complaint, proof };
  }));
}
