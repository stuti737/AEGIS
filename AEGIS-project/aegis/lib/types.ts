export type Role = 'reporter' | 'student' | 'hod' | 'director';

export type ReporterRole = 'Student' | 'Faculty' | 'Staff' | 'Researcher';

export type ComplaintCategory =
  | 'Harassment'
  | 'Ragging'
  | 'Cyberbullying'
  | 'Academic Bias'
  | 'Physical Threats'
  | 'Institutional Grievance';

export type CulpritRole = 'Student' | 'Faculty' | 'HOD' | 'Staff';

export type WarningTier = 0 | 1 | 2 | 3;

export type ComplaintStatus =
  | 'submitted'
  | 'ai_authenticated'
  | 'under_review'
  | 'action_taken'
  | 'escalated'
  | 'resolved'
  | 'rejected';

export type EscalationReason =
  | 'none'
  | 'sla_breach_48h'
  | 'hod_conflict_bypass'
  | 'emergency_express'
  | 'victim_recurrence_uplift';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  isAnonymous?: boolean;
  reporterRole?: ReporterRole;
  department: string;
  avatarUrl?: string;
  designation: string;
  institution: string;
  ssoProvider: string;
}

export interface AIVerificationResult {
  /** Advisory scan classification; it does not establish authorship. */
  status?: 'clear' | 'flagged' | 'inconclusive';
  /** Model estimate from 0-100, not a calibrated probability. */
  aiGeneratedProbability: number | null;
  c2paStatus: 'verified' | 'unverified' | 'tampered' | 'stripped';
  cameraMakeModel?: string;
  lensSpecs?: string;
  exifStripped?: boolean;
  campusIpMatched?: boolean;
  campusIpDetails?: string;
  sha256Hash: string;
  aes256Encrypted?: boolean;
  auditSummary: string;
  detectionEngine: string;
  scanTimestamp: string;
  flaggedReasons?: string[];
}

export interface ProofMedia {
  id: string;
  fileName: string;
  fileType: string;
  fileSizeKb: number;
  uploadTimestamp: string;
  previewUrl: string;
  mediaBase64?: string;
  storagePath?: string;
  mediaCategory?: 'image' | 'video' | 'audio' | 'document';
  /** Legacy field retained for older records; use scanStatus for new scans. */
  isAiVerified?: boolean;
  scanStatus?: 'clear' | 'flagged' | 'inconclusive';
  verification: AIVerificationResult;
}

export interface TimelineEvent {
  id: string;
  stage: string;
  timestamp: string;
  actor: string;
  details: string;
  badge?: string;
}

export interface WarningNoticeDocument {
  refNumber: string;
  offenderName: string;
  offenderRole: string;
  offenderDepartment: string;
  complaintId: string;
  tier: WarningTier;
  issuedBy: string;
  issuedRole: string;
  issueDate: string;
  formalCharges: string;
  sanctionDirectives: string[];
  probationDetails?: string;
  hearingDate?: string;
  signatureStamp: string;
}

export interface CulpritWarningEmail {
  sent: boolean;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  sentAt: string;
  messageId: string;
  tier: WarningTier;
  officialNoticeRef: string;
  deliveredHeaders: {
    from: string;
    to: string;
    cc: string;
    date: string;
    security: string;
    smtpStatus: string;
  };
  htmlBody: string;
  appealDeadline: string;
}

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  department: string;
  studentId: string;
  reporterRole: ReporterRole;
  password: string;
  anonymousAlias?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Complaint {
  id: string; // e.g. AEG-2026-X89B
  reporterId: string;
  reporterEmail: string;
  reporterRole?: ReporterRole;
  reporterDepartment: string;
  isAnonymousToCulprit: boolean;
  
  category: ComplaintCategory;
  culpritName: string;
  culpritRole: CulpritRole;
  culpritDepartment: string;
  culpritEmail: string; // Required institutional email for warning dispatch
  accusedUnknown?: boolean;
  cancellationReason?: string;
  
  description: string;
  location?: string;
  incidentDate?: string;
  
  isEmergency: boolean; // Express Lane
  isHodCulprit: boolean; // Conflict Resolution Bypass
  
  // Victim Re-escalation / Uplift tracking
  isUplifted?: boolean;
  upliftCount?: number;
  lastUpliftedAt?: string;
  recurrenceNotes?: string[];
  
  status: ComplaintStatus;
  escalationReason: EscalationReason;
  assignedToRole: 'hod' | 'director';
  assignedDepartment: string;
  
  // 3-Tier Warning System & Official Document Generation
  warningTierIssued: WarningTier;
  warningNoticeSentAt?: string;
  warningNoticeRef?: string;
  warningDocument?: WarningNoticeDocument;
  culpritWarningEmail?: CulpritWarningEmail;
  probationActive?: boolean;
  suspensionActive?: boolean;
  suspensionDays?: number;
  suspensionReason?: string;
  suspensionIssuedAt?: string;
  
  actionNotes: string[];
  createdAt: string; // ISO
  slaExpiresAt: string; // ISO (48 hours after creation)
  slaBreached: boolean;
  
  proof: ProofMedia;
  timeline: TimelineEvent[];
}
