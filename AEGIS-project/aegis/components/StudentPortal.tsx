'use client';

import React, { useState } from 'react';
import {
  Complaint,
  ComplaintCategory,
  CulpritRole,
  ProofMedia,
  ReporterRole,
  UserSession,
} from '@/lib/types';
import { storeProofMedia } from '@/lib/mediaStore';
import {
  Shield,
  ShieldAlert,
  UploadCloud,
  CheckCircle2,
  AlertOctagon,
  Lock,
  Zap,
  Info,
  Clock,
  Send,
  Eye,
  FileText,
  RefreshCw,
  ExternalLink,
  ArrowUpRight,
  UserCheck,
  User,
  GraduationCap,
  Briefcase,
  Mail,
  UserPlus,
  LogIn,
  LogOut,
  ScanSearch,
  Fingerprint,
  Hash,
} from 'lucide-react';

interface StudentPortalProps {
  currentUser: UserSession;
  complaints: Complaint[];
  onCreateComplaint: (newComplaint: Partial<Complaint>, proof: ProofMedia) => Promise<Complaint>;
  onInspectProof: (complaint: Complaint) => void;
  onSelectTrackId: (id: string) => void;
  onOpenUpliftModal?: (complaint: Complaint) => void;
  onViewWarningNotice?: (complaint: Complaint) => void;
  onInspectCulpritEmail?: (complaint: Complaint) => void;
  onOpenCreateAccount?: (mode?: 'register' | 'login') => void;
  onLogOut?: () => void;
}


const StepBadge: React.FC<{ n: number }> = ({ n }) => <span className="step-badge">{n}</span>;

const scrollToSection = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const ProgressRail: React.FC<{
  steps: { id: string; label: string; done: boolean }[];
}> = ({ steps }) => {
  const doneCount = steps.filter((x) => x.done).length;
  const pct = Math.round((doneCount / steps.length) * 100);
  return (
    <div className="relative mb-6 z-10 glass-card !bg-[#0e170f]/95 !rounded-2xl px-4 py-3 hover:!transform-none">
      <div className="flex items-center justify-between gap-4">
        <div className="hidden sm:flex items-center gap-2.5 shrink-0">
          <div className="relative w-10 h-10">
            <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(172,197,166,.18)" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="url(#railGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${(pct / 100) * 94.2} 94.2`}
                style={{ transition: 'stroke-dasharray .6s ease' }}
              />
              <defs>
                <linearGradient id="railGrad" x1="0" x2="1">
                  <stop offset="0%" stopColor="#89a482" />
                  <stop offset="100%" stopColor="#86b3a0" />
                </linearGradient>
              </defs>
            </svg>
            <span suppressHydrationWarning className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white">
              {pct}%
            </span>
          </div>
          <div className="leading-tight">
            <div className="text-xs font-semibold text-white">Filing progress</div>
            <div className="text-[10px] text-slate-400">Secure docket builder</div>
          </div>
        </div>
        <div className="flex-1 grid grid-cols-4 gap-2">
          {steps.map((st, i) => (
            <button
              key={st.id}
              type="button"
              onClick={() => scrollToSection(st.id)}
              className={`group flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all ${
                st.done
                  ? 'bg-emerald-400/10 border-emerald-400/40'
                  : 'bg-white/[0.03] border-white/10 hover:border-cyan-300/40'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold ${
                  st.done ? 'bg-emerald-400 text-slate-950' : 'bg-slate-700 text-slate-200'
                }`}
              >
                {st.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
              </span>
              <span className={`text-[11px] font-medium truncate ${st.done ? 'text-emerald-200' : 'text-slate-300'}`}>
                {st.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const StudentPortal: React.FC<StudentPortalProps> = ({
  currentUser,
  complaints,
  onCreateComplaint,
  onInspectProof,
  onSelectTrackId,
  onOpenUpliftModal,
  onViewWarningNotice,
  onInspectCulpritEmail,
  onOpenCreateAccount,
  onLogOut,
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'my_tickets'>('form');

  // Form State
  const [category, setCategory] = useState<ComplaintCategory>('Cyberbullying');
  const [reporterAffiliation, setReporterAffiliation] = useState<ReporterRole>('Student');
  const [culpritName, setCulpritName] = useState('');
  const [culpritRole, setCulpritRole] = useState<CulpritRole>('Student');
  const [culpritDepartment, setCulpritDepartment] = useState('Computer Science');
  const [culpritEmail, setCulpritEmail] = useState('');
  const [accusedUnknown, setAccusedUnknown] = useState(false);
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);

  // File & AI Scan State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [verifiedProof, setVerifiedProof] = useState<ProofMedia | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanFlaggedReasons, setScanFlaggedReasons] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<Complaint | null>(null);

  // Complainant's own complaints (isolated strictly to reporter)
  const myComplaints = complaints.filter(
    (c) => c.reporterId === currentUser.id || c.reporterEmail === currentUser.email
  );

  // Reactive detection: Is accused culprit an HOD?
  const isHodCulprit = !accusedUnknown && culpritRole === 'HOD';

  // Run an advisory review on the original uploaded evidence file.
  const runForensicScan = async (customFile?: File) => {
    setIsScanning(true);
    setScanError(null);
    setScanFlaggedReasons([]);
    setVerifiedProof(null);

    const fileToUse = customFile || uploadedFile;
    if (!fileToUse) {
      setScanError('Choose an evidence file before starting the scan.');
      setIsScanning(false);
      return;
    }

    const fileName = fileToUse.name;
    const fileType = fileToUse.type;
    const fileSizeKb = Math.round(fileToUse.size / 1024);

    let base64Data: string | undefined = undefined;
    try {
      base64Data = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(fileToUse);
      });
    } catch (err) {
      console.warn('Could not read file for evidence storage', err);
    }

    try {
      const formData = new FormData();
      formData.append('file', fileToUse, fileName);
      const response = await fetch('/api/verify-proof', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      let data: Record<string, any> = {};
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch {
          data = {
            status: 'inconclusive',
            rejectionMessage: 'The scan returned an unreadable response. Please try again.',
          };
        }
      }

      if (!response.ok || data.acceptedForSubmission !== true) {
        const statusMessage = data.status === 'flagged'
          ? 'Hive found strong indicators of AI-generated content. This is a model result, not proof of authorship; request a human review if you believe this is a mistake.'
          : response.status >= 500
          ? 'The AI scan is unavailable. This file was not cleared; retry after the server is configured.'
          : 'This file could not be validated. Check its format and try again.';
        setScanError(data.rejectionMessage || statusMessage);
        setScanFlaggedReasons(Array.isArray(data.flaggedReasons) ? data.flaggedReasons : []);
        setVerifiedProof(null);
      } else {
        const mediaCategory: 'image' | 'video' | 'audio' | 'document' = fileType.startsWith('audio/')
          ? 'audio'
          : fileType.startsWith('video/')
          ? 'video'
          : fileType === 'application/pdf'
          ? 'document'
          : 'image';
        if (!base64Data) throw new Error('Could not read the uploaded evidence for secure storage.');

        const proofObj: ProofMedia = {
          id: `prf_${Date.now()}`,
          fileName,
          fileType,
          fileSizeKb,
          uploadTimestamp: new Date().toISOString(),
          // Store the actual media base64/data URL so senior authorities can inspect the actual evidence
          previewUrl: base64Data,
          mediaBase64: base64Data,
          mediaCategory,
          scanStatus: data.status,
          verification: {
            status: data.status,
            aiGeneratedProbability: data.aiGeneratedProbability,
            c2paStatus: data.c2paStatus || 'unverified',
            sha256Hash: data.sha256Hash,
            auditSummary: data.auditSummary || 'The scan result is advisory and does not prove authorship.',
            detectionEngine: data.detectionEngine || 'Multimodal review (heuristic)',
            scanTimestamp: data.scanTimestamp || new Date().toISOString(),
            flaggedReasons: Array.isArray(data.flaggedReasons) ? data.flaggedReasons : [],
          },
        };

        if (proofObj.mediaBase64 || proofObj.previewUrl) {
          storeProofMedia(proofObj.id, (proofObj.mediaBase64 || proofObj.previewUrl) as string);
        }

        setVerifiedProof(proofObj);
      }
    } catch (err) {
      console.error('Scan failed', err);
      setScanError(err instanceof Error ? err.message : 'The image scan failed. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  // The server analyzes uploaded bytes; client-side metadata does not decide the result.
  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFile(file);
      // Scan the uploaded evidence file on the server.
      runForensicScan(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verifiedProof) {
      alert('Please upload an image with no strong synthetic indicators before submitting. This scan is not proof of authorship.');
      return;
    }

    if ((!accusedUnknown && !culpritName.trim()) || !description.trim()) {
      alert('Please fill out all mandatory grievance fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetEmail = accusedUnknown ? '' :
        culpritEmail.trim() ||
        `${culpritName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`;

      const created = await onCreateComplaint(
        {
          category,
          reporterRole: reporterAffiliation,
          culpritName: accusedUnknown ? 'Accused Unknown' : culpritName,
          culpritRole,
          culpritDepartment,
          culpritEmail: targetEmail,
          accusedUnknown,
          location,
          incidentDate,
          description,
          isEmergency,
        },
        verifiedProof
      );

      setSubmissionSuccess(created);
      // Reset form
      setCulpritName('');
      setCulpritEmail('');
      setDescription('');
      setLocation('');
      setVerifiedProof(null);
      setUploadedFile(null);
      setIsEmergency(false);
    } catch (err) {
      console.error('Submission failed', err);
      const errorMessage = err instanceof Error
        ? err.message
        : err && typeof err === 'object' && 'message' in err
        ? String(err.message)
        : String(err || 'Unknown error');
      if (/auth session missing/i.test(errorMessage)) {
        alert('Your sign-in session is missing or expired. Please sign in again, then resubmit the complaint.');
        onOpenCreateAccount?.('login');
      } else {
        alert(`Could not save the complaint: ${errorMessage}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isGuest = currentUser.id === 'usr_guest_unregistered';

  return (
    <div className="space-y-6">
      {/* Universal Institutional SSO Identity Header / Account Prompt */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-base shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold text-white">{currentUser.name}</h2>
              {isGuest ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  GUEST COMPLAINANT
                </span>
              ) : currentUser.isAnonymous ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  ANONYMOUS FILING SESSION
                </span>
              ) : (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  INSTITUTIONAL ACCOUNT
                </span>
              )}
            </div>
            <div className="text-xs text-slate-400">
              {currentUser.email} · {currentUser.department}
            </div>
          </div>
        </div>

        {/* Right side controls: Account Actions & Tabs */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {isGuest ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenCreateAccount?.('register')}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCreateAccount?.('login')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenCreateAccount?.('register')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs transition-colors flex items-center gap-1"
                title="Create another account"
              >
                <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">New Account</span>
              </button>
              {onLogOut && (
                <button
                  type="button"
                  onClick={onLogOut}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-300 border border-slate-700 text-xs transition-colors flex items-center gap-1"
                  title="Sign out of complainant profile"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              )}
            </div>
          )}

          {/* Tab Controls (Segmented clean control) */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
                activeTab === 'form'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              File New Grievance
            </button>
            <button
              onClick={() => setActiveTab('my_tickets')}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'my_tickets'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
            <span>My Submitted Grievances</span>
            <span
              suppressHydrationWarning
              className="px-1.5 py-0.2 text-[10px] bg-slate-700 rounded-full font-mono"
            >
              {myComplaints.length}
            </span>
          </button>
        </div>
      </div>
    </div>

      {/* Success Notification after submission */}
      {submissionSuccess && (
        <div className="p-5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-slate-100 space-y-3 animate-fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-emerald-300">
                  Grievance Docket Successfully Created & AES-256 Encrypted
                </h3>
                <p className="text-xs text-emerald-200/80">
                  Your official tracking reference is:{' '}
                  <span className="font-mono font-bold text-white bg-emerald-900/60 px-2 py-0.5 rounded border border-emerald-700/60">
                    {submissionSuccess.id}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={() => setSubmissionSuccess(null)}
              className="text-xs text-emerald-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>

          <div className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-emerald-900/50 space-y-1">
            <div>
              • <strong>Routing:</strong>{' '}
              {submissionSuccess.isHodCulprit
                ? 'CONFLICT OF INTEREST PROTOCOL ENGAGED: Routed directly to Director of Student Affairs & Disciplinary Board. Department HOD has been strictly locked out.'
                : submissionSuccess.isEmergency
                ? 'EMERGENCY EXPRESS LANE: Dispatched with top priority alert to Executive Disciplinary Committee.'
                : `Assigned to Head of Department (${submissionSuccess.assignedDepartment}) with mandatory 48-Hour SLA timer.`}
            </div>
            <div>
              • <strong>Reporter Anonymity:</strong> Evidence metadata was not stripped; remove identifying metadata before upload. The reporter identity is concealed from the accused party.
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onSelectTrackId(submissionSuccess.id)}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Track Live Status by ID</span>
            </button>
            <button
              onClick={() => onInspectProof(submissionSuccess)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-medium transition-colors"
            >
              Inspect Proof & Cryptographic Certificate
            </button>
          </div>
        </div>
      )}

      {/* Main Content View */}
      {activeTab === 'form' ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <ProgressRail
            steps={[
              { id: 'sec-category', label: 'Category', done: true },
              { id: 'sec-accused', label: 'Accused', done: culpritName.trim().length > 0 },
              { id: 'sec-narrative', label: 'Narrative', done: description.trim().length > 10 },
              { id: 'sec-proof', label: 'Proof Vault', done: !!verifiedProof },
            ]}
          />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-slate-100 shadow-sm space-y-7 gradient-border">
            {/* Header info */}
            <div id="sec-category" className="space-y-1 pb-4 border-b border-slate-800 scroll-mt-40">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-3">
                <StepBadge n={1} />
                Complainant Affiliation & Category
              </h3>
              <p className="text-xs text-slate-400">
                Institutional anti-bullying & misconduct protections apply to all campus members: Students,
                Faculty, Professors, Researchers, and Administrative Staff.
              </p>
            </div>

            {/* Reporter Standing / Role Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 block">
                Your Institutional Standing / Affiliation:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'Student', label: 'Student / Scholar', icon: GraduationCap },
                  { id: 'Faculty', label: 'Faculty / Professor', icon: UserCheck },
                  { id: 'Staff', label: 'Administrative / Staff', icon: Briefcase },
                  { id: 'Researcher', label: 'Researcher / Fellow', icon: User },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setReporterAffiliation(item.id as ReporterRole)}
                      className={`p-2.5 rounded-lg border text-left flex items-center gap-2 transition-all ${
                        reporterAffiliation === item.id
                          ? 'bg-cyan-950/50 border-cyan-500/60 text-white ring-1 ring-cyan-500/30'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="text-xs font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Grid */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 block">
                Select Grievance Category:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'Cyberbullying', label: 'Cyberbullying', desc: 'Online defamation, chat harassment, trolling' },
                  { id: 'Harassment', label: 'Harassment & Stalking', desc: 'Hostile environment, predatory behavior' },
                  { id: 'Ragging', label: 'Ragging & Hazing', desc: 'Hostel intimidation, forced servitude' },
                  { id: 'Academic Bias', label: 'Academic / Workplace Bias', desc: 'Grade retaliation, thesis extortion, tenure bias' },
                  { id: 'Physical Threats', label: 'Physical Threats', desc: 'Lab violence, assault, intimidation' },
                  { id: 'Institutional Grievance', label: 'Institutional Grievance', desc: 'Administrative neglect, discrimination' },
                ].map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => setCategory(cat.id as ComplaintCategory)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      category === cat.id
                        ? 'bg-cyan-950/40 border-cyan-500/60 ring-1 ring-cyan-500/30'
                        : 'bg-slate-950/40 border-slate-800 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white mb-0.5">{cat.label}</div>
                    <div className="text-[11px] text-slate-400">{cat.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 2: Accused Party Information */}
            <div id="sec-accused" className="space-y-4 pt-4 border-t border-slate-800 scroll-mt-40">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-3">
                  <StepBadge n={2} />
                  Accused Individual & Conflict Detection
                </h3>
                <p className="text-xs text-slate-400">
                  Select the perpetrator&apos;s role. If an HOD is selected, the platform triggers an automatic Conflict Resolution Bypass.
                </p>
              </div>

              <label className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-100">
                <input type="checkbox" checked={accusedUnknown} onChange={(e) => setAccusedUnknown(e.target.checked)} className="accent-amber-500" />
                Accused Unknown — I don&apos;t know this person&apos;s identity. Send this complaint directly to the Director for identification.
              </label>

              {!accusedUnknown && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Culprit Name */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">
                    Accused Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={culpritName}
                    onChange={(e) => setCulpritName(e.target.value)}
                    placeholder="e.g., Vikram Sethi or Dr. Gregory Sterling"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Culprit Role */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">
                    Accused Role / Standing <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={culpritRole}
                    onChange={(e) => setCulpritRole(e.target.value as CulpritRole)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Student">Student / Scholar</option>
                    <option value="Faculty">Faculty Member / Professor</option>
                    <option value="HOD">Head of Department (HOD)</option>
                    <option value="Staff">Administrative / Laboratory Staff</option>
                  </select>
                </div>

                {/* Culprit Department */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Department</label>
                  <select
                    value={culpritDepartment}
                    onChange={(e) => setCulpritDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="School of Law">School of Law</option>
                    <option value="School of Medicine">School of Medicine</option>
                    <option value="Business & Finance">Business & Finance</option>
                  </select>
                </div>
              </div>}

              {/* Accused Institutional Email for Warning Dispatch */}
              {!accusedUnknown && <div className="space-y-1.5 p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>Accused Institutional Email (for Disciplinary Warning Delivery)</span>
                  </label>
                  <span className="text-[10px] text-amber-400 font-mono">AUTOMATED MAIL NOTICE</span>
                </div>
                <input
                  type="email"
                  value={culpritEmail}
                  onChange={(e) => setCulpritEmail(e.target.value)}
                  placeholder={
                    culpritName
                      ? `${culpritName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`
                      : 'e.g. accused.name@crestview.edu'
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
                <p className="text-[11px] text-slate-400">
                  When disciplinary authorities issue a 3-Tier warning sanction, the formal legal reprimand will be emailed directly to this address.
                </p>
              </div>}

              {/* CRITICAL CONFLICT OF INTEREST WARNING BANNER */}
              {accusedUnknown && <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-100">The Director will review the report, update its status, and record the accused person&apos;s identity when established. Warning notices can be issued after identification.</div>}
              {isHodCulprit && (
                <div className="p-4 rounded-xl bg-purple-950/50 border border-purple-500/50 flex items-start gap-3 animate-fade-in">
                  <ShieldAlert className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-purple-300 uppercase tracking-wide">
                      Automated Conflict of Interest Bypass Engaged
                    </div>
                    <p className="text-xs text-purple-200/90 leading-relaxed">
                      Because you have identified the <strong>Head of Department (HOD)</strong> as the accused culprit,
                      this complaint will <strong>strictly bypass the HOD portal</strong>. The complaint will be routed
                      directly and exclusively to the <strong>Director of Student Affairs & Disciplinary Board</strong> to
                      prevent departmental interference, tampering, or retaliation.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Emergency / Express Lane Toggle */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between p-4 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Emergency / Severe Threat (Express Lane)
                    </span>
                    <span className="px-1.5 py-0.2 text-[10px] bg-rose-500/20 text-rose-300 rounded border border-rose-500/30">
                      High Priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Bypasses routine queues. Triggers immediate crisis notification to the Director and Campus Security perimeter.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={isEmergency}
                    onChange={(e) => setIsEmergency(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                </label>
              </div>
            </div>

            {/* Step 4: Narrative Description */}
            <div id="sec-narrative" className="space-y-2 pt-4 border-t border-slate-800 scroll-mt-40">
              <label className="font-display text-lg font-bold text-white flex items-center gap-3 mb-1">
                <StepBadge n={3} />
                Detailed Problem Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the incident in detail: date, location, witnesses, exact words or intimidation tactics used..."
                rows={4}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            {/* Step 5: Proof Vault Upload and Advisory Image Review */}
            <div id="sec-proof" className="space-y-4 pt-4 border-t border-slate-800 scroll-mt-40">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-white flex items-center gap-3">
                    <StepBadge n={4} />
                    <span>Proof Vault & Image Review</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">Advisory image scan required</span>
                </div>
                <p className="text-xs text-slate-400">
                  Upload an image, video, audio recording, or PDF (up to 10 MB). Images, video, and audio are sent to Hive AI for scanning; PDFs are accepted for human review. Strong AI-generation indicators are blocked. This scan does not verify C2PA provenance or prove authorship. Remove identifying metadata before uploading if needed.
                </p>
              </div>

              {/* Upload Dropzone */}
              <div className="relative overflow-hidden border-2 border-dashed border-cyan-400/30 hover:border-cyan-300/70 rounded-2xl p-8 text-center bg-gradient-to-b from-cyan-400/[0.04] to-transparent space-y-3 transition-all hover:shadow-[0_0_50px_-15px_rgba(137,164,130,0.5)]">
                <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-300/10 to-transparent scan-sweep pointer-events-none" />
                <input
                  type="file"
                  id="proof-file-input"
                  onChange={handleCustomFileUpload}
                  className="hidden"
                  accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,video/mp4,video/quicktime,video/mov,video/webm,video/x-msvideo,video/x-matroska,video/x-ms-wmv,audio/wav,audio/mp3,audio/mpeg,audio/aac,audio/ogg,audio/flac,audio/mp4,audio/m4a,audio/webm"
                />
                <label
                  htmlFor="proof-file-input"
                  className="cursor-pointer inline-flex flex-col items-center gap-2"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 border border-cyan-300/30 flex items-center justify-center text-cyan-300 hover:scale-110 transition-transform shadow-[0_0_30px_-6px_rgba(137,164,130,0.6)]">
                    {isScanning ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <UploadCloud className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white">Click to Upload Evidence</span>
                    <span className="text-xs text-slate-400"> or drag and drop</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    JPEG/PNG/GIF/WebP, PDF, common audio and video formats up to 10 MB
                  </span>
                </label>
              </div>

              {/* Scanning in progress indicator */}
              {isScanning && (
                <div className="relative overflow-hidden p-5 rounded-2xl bg-slate-950/70 border border-cyan-400/40 flex items-center gap-5 shadow-[0_0_50px_-12px_rgba(137,164,130,0.55)]">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <defs>
                        <radialGradient id="radarBg" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#89a482" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#89a482" stopOpacity="0.02" />
                        </radialGradient>
                        <linearGradient id="radarSweep" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#89a482" stopOpacity="0" />
                          <stop offset="100%" stopColor="#d1edd3" stopOpacity="0.9" />
                        </linearGradient>
                      </defs>
                      <circle cx="50" cy="50" r="48" fill="url(#radarBg)" stroke="#89a482" strokeOpacity="0.5" />
                      <circle cx="50" cy="50" r="32" fill="none" stroke="#89a482" strokeOpacity="0.3" />
                      <circle cx="50" cy="50" r="16" fill="none" stroke="#89a482" strokeOpacity="0.3" />
                      <line x1="2" y1="50" x2="98" y2="50" stroke="#89a482" strokeOpacity="0.25" />
                      <line x1="50" y1="2" x2="50" y2="98" stroke="#89a482" strokeOpacity="0.25" />
                      <g className="radar-sweep">
                        <path d="M50 50 L98 50 A48 48 0 0 0 80 16 Z" fill="url(#radarSweep)" />
                      </g>
                      <circle cx="68" cy="34" r="2.5" fill="#fda4af" className="animate-pulse" />
                      <circle cx="35" cy="62" r="2" fill="#86efac" className="animate-pulse" />
                    </svg>
                  </div>
                  <div className="space-y-1.5 text-xs flex-1 min-w-0">
                    <div className="font-display font-semibold text-sm text-white flex items-center gap-2">
                      <ScanSearch className="w-4 h-4 text-cyan-300" />
                      Reviewing evidence for possible synthetic or edited content...
                    </div>
                    <div className="text-slate-400">
                      This review can produce false positives or miss generated content. C2PA provenance is not checked by this scan.
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 animate-[indet_1.4s_ease-in-out_infinite]" />
                    </div>
                    <style>{`@keyframes indet{0%{margin-left:-35%}100%{margin-left:105%}}`}</style>
                  </div>
                </div>
              )}

              {/* Advisory scan result */}
              {scanError && (
                <div className="p-4 rounded-xl bg-rose-950/60 border-2 border-rose-500 text-rose-100 space-y-2 animate-fade-in shadow-lg shadow-rose-950/50">
                  <div className="flex items-start gap-3">
                    <AlertOctagon className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-rose-200 uppercase tracking-wide">
                        {scanError}
                      </div>
                      <p className="text-xs text-rose-300 leading-relaxed">
                        This scan is an indicator for review, not proof of who created or edited the image.
                      </p>
                    </div>
                  </div>

                  {scanFlaggedReasons.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-rose-900/60 text-xs space-y-1">
                      <span className="font-semibold text-rose-200">Forensic Anomaly Log:</span>
                      {scanFlaggedReasons.map((reason, idx) => (
                        <div key={idx} className="text-rose-300 text-[11px] flex items-center gap-1.5">
                          • {reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Image scan result */}
              {verifiedProof && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-100 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-emerald-300 uppercase tracking-wide">
                          {verifiedProof.scanStatus === 'inconclusive'
                            ? 'Accepted for submission; manual review recommended'
                            : 'No strong AI-generated indicators found'}
                        </div>
                        <div className="text-[11px] text-emerald-200/80">
                          {verifiedProof.fileName} · {verifiedProof.fileSizeKb} KB · Model estimate of synthetic indicators:{' '}
                          <span className="font-mono font-bold text-white">
                            {verifiedProof.verification.aiGeneratedProbability == null
                              ? 'Unavailable'
                              : `${verifiedProof.verification.aiGeneratedProbability}%`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900/60 text-amber-200 border border-amber-700/60">
                      C2PA UNVERIFIED
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 font-mono">
                    <div>
                      <span className="text-slate-500">Device Provenance:</span> Not checked
                    </div>
                    <div>
                      <span className="text-slate-500">Campus Network:</span> Not checked
                    </div>
                    <div className="col-span-2 truncate">
                      <span className="text-slate-500">SHA-256:</span> {verifiedProof.verification.sha256Hash}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action Strip */}
            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Protected by AES-256 Vault Encryption & Department Isolation</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isScanning || !verifiedProof}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Encrypting & Dispatching...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit & Encrypt Grievance</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      ) : (
        /* Complainant's Submitted Grievances View with UPLIFT Option */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 suppressHydrationWarning className="text-sm font-semibold text-white">
              My Submitted Grievance Dockets ({myComplaints.length})
            </h3>
            <span className="text-xs text-slate-400">Confidentiality Protected via AES-256</span>
          </div>

          {myComplaints.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
              No grievances filed under this account yet.
            </div>
          ) : (
            <div className="space-y-3">
              {myComplaints.map((complaint) => (
                <div
                  key={complaint.id}
                  className={`p-5 rounded-xl bg-slate-900 border transition-all text-slate-100 space-y-3 ${
                    complaint.isUplifted
                      ? 'border-rose-500/60 bg-rose-950/10'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                        {complaint.id}
                      </span>
                      <span className="text-xs font-semibold text-white">{complaint.category}</span>
                      <span className="text-xs text-slate-400">· Accused: {complaint.culpritName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {complaint.isUplifted && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                          <ArrowUpRight className="w-3 h-3 text-rose-400" />
                          <span>RECURRENCE UPLIFTED</span>
                        </span>
                      )}
                      {complaint.isHodCulprit && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          HOD BYPASS
                        </span>
                      )}
                      {complaint.slaBreached && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          SLA BREACH - AUTO-ESCALATED
                        </span>
                      )}
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                        {complaint.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {complaint.description}
                  </p>

                  {complaint.status === 'rejected' && <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-100"><div className="text-xs font-bold">Complaint cancelled by authority</div><p className="mt-1 text-xs">Reason: {complaint.cancellationReason || complaint.actionNotes[0] || 'No reason provided.'}</p></div>}
                  {complaint.accusedUnknown && <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-500/30 text-indigo-100 text-xs">Accused identity is under Director investigation. Updates and next steps appear in this docket timeline.</div>}

                  {complaint.suspensionActive && (
                    <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-100">
                      <div className="text-xs font-bold uppercase tracking-wide">Director suspension enacted</div>
                      <p className="mt-1 text-xs">
                        {complaint.suspensionDays ?? 30}-day suspension issued
                        {complaint.suspensionIssuedAt ? ` on ${complaint.suspensionIssuedAt}` : ''}.
                        {complaint.suspensionReason ? ` Reason: ${complaint.suspensionReason}` : ''}
                      </p>
                    </div>
                  )}

                  {/* Recurrence notes if uplifted */}
                  {complaint.isUplifted && complaint.recurrenceNotes && (
                    <div className="p-2.5 rounded bg-rose-950/30 border border-rose-900/50 text-[11px] text-rose-200">
                      <strong>Recent Recurrence Reported by Victim:</strong>{' '}
                      {complaint.recurrenceNotes[complaint.recurrenceNotes.length - 1]}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                    <div className="flex items-center gap-3">
                      <span>Filed: {complaint.createdAt.slice(0, 10)}</span>
                      <span>·</span>
                      <span>
                        Assigned To:{' '}
                        <strong className="text-slate-200 uppercase font-mono">
                          {complaint.assignedToRole}
                        </strong>
                      </span>
                      {complaint.warningTierIssued > 0 && (
                        <span className="text-amber-400 font-semibold">
                          · Tier {complaint.warningTierIssued} Notice Issued
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* VICTIM UPLIFT OPTION: If victim faces issue again before resolution */}
                      {complaint.status !== 'resolved' && onOpenUpliftModal && (
                        <button
                          onClick={() => onOpenUpliftModal(complaint)}
                          className="text-xs text-rose-300 hover:text-white px-2.5 py-1 rounded bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/60 transition-colors flex items-center gap-1 font-semibold"
                          title="If the accused continues to intimidate or approach you, click to escalate"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                          <span>Uplift Complaint</span>
                        </button>
                      )}

                      {complaint.warningTierIssued > 0 && (
                        <>
                          {onViewWarningNotice && (
                            <button
                              onClick={() => onViewWarningNotice(complaint)}
                              className="text-xs text-amber-300 hover:text-white px-2.5 py-1 rounded bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/60 transition-colors flex items-center gap-1 font-semibold"
                              title="View Official Sanction Notice Document"
                            >
                              <FileText className="w-3.5 h-3.5 text-amber-400" />
                              <span>Sanction Notice</span>
                            </button>
                          )}

                          {onInspectCulpritEmail && (
                            <button
                              onClick={() => onInspectCulpritEmail(complaint)}
                              className="text-xs text-cyan-300 hover:text-white px-2.5 py-1 rounded bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/60 transition-colors flex items-center gap-1 font-semibold"
                              title="Inspect warning email served to accused party"
                            >
                              <Mail className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Culprit Mail</span>
                            </button>
                          )}
                        </>
                      )}

                      <button
                        onClick={() => onInspectProof(complaint)}
                        className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
                      >
                        Inspect Proof
                      </button>
                      <button
                        onClick={() => onSelectTrackId(complaint.id)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 px-2.5 py-1 rounded bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/60 transition-colors"
                      >
                        Track Status
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

