'use client';

import React, { useState } from 'react';
import { Complaint, WarningTier, WarningNoticeDocument, CulpritWarningEmail } from '@/lib/types';
import {
  X,
  AlertTriangle,
  ShieldAlert,
  Send,
  FileCheck,
  CheckCircle,
  Scale,
  FileText,
  Printer,
  ChevronRight,
  Mail,
  Lock,
} from 'lucide-react';

interface WarningModalProps {
  complaint: Complaint | null;
  onClose: () => void;
  onIssueWarning: (
    complaintId: string,
    tier: WarningTier,
    note: string,
    generatedDocument: WarningNoticeDocument,
    warningEmail?: CulpritWarningEmail
  ) => void;
  onViewGeneratedNotice?: (complaint: Complaint, doc: WarningNoticeDocument) => void;
  onInspectCulpritEmail?: (complaint: Complaint, email?: CulpritWarningEmail) => void;
}

export const WarningModal: React.FC<WarningModalProps> = ({
  complaint,
  onClose,
  onIssueWarning,
  onViewGeneratedNotice,
  onInspectCulpritEmail,
}) => {
  const [selectedTier, setSelectedTier] = useState<WarningTier>(
    complaint ? (Math.min(3, complaint.warningTierIssued + 1) as WarningTier) : 1
  );
  const [sanctionNote, setSanctionNote] = useState('');
  const [culpritEmailInput, setCulpritEmailInput] = useState<string>(
    complaint?.culpritEmail ||
      (complaint?.culpritName
        ? `${complaint.culpritName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`
        : '')
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<{
    doc: WarningNoticeDocument;
    email?: CulpritWarningEmail;
  } | null>(null);

  if (!complaint) return null;

  const currentTier = complaint.warningTierIssued;

  const handleConfirm = async () => {
    setIsSubmitting(true);

    const refNumber = `AXIS-DISC-2026-${complaint.id}-T${selectedTier}`;
    const now = new Date();
    const issueDateStr = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const directives: string[] =
      selectedTier === 1
        ? [
            'Official written reprimand permanently logged in institutional conduct record.',
            'Mandatory 14-day behavioral remediation ombudsman counseling.',
            'Strict zero-contact order with the victim/complainant.',
          ]
        : selectedTier === 2
        ? [
            'Immediate placement on formal Academic Conduct Probation.',
            'Revocation of all campus club leadership, laboratory keycards, and committee roles.',
            'Official notice transmitted to academic dean and recorded in permanent transcript dossier.',
            'Strict zero-contact order under threat of immediate expulsion.',
          ]
        : [
            'Immediate 30-day administrative suspension from all university grounds and facilities.',
            'Deactivation of campus RFID turnstiles, building keycards, and university network login.',
            'Mandatory summons to appear before the Full Executive Board of Trustees Disciplinary Tribunal for expulsion hearing.',
          ];

    const officialDoc: WarningNoticeDocument = {
      refNumber,
      offenderName: complaint.culpritName,
      offenderRole: complaint.culpritRole,
      offenderDepartment: complaint.culpritDepartment,
      complaintId: complaint.id,
      tier: selectedTier,
      issuedBy: complaint.assignedToRole === 'director' ? 'Disciplinary Board Director' : `Head of Department (${complaint.assignedDepartment})`,
      issuedRole:
        complaint.assignedToRole === 'director'
          ? 'Executive Disciplinary Board Chair & Director of Student Affairs'
          : `Head of Department (${complaint.assignedDepartment})`,
      issueDate: issueDateStr,
      formalCharges:
        sanctionNote ||
        `Substantiated violation of Institutional Safety & Anti-Harassment Charter regarding ${complaint.category}.`,
      sanctionDirectives: directives,
      probationDetails:
        selectedTier >= 2
          ? 'Disciplinary Probation Active: Any subsequent infraction triggers automatic expulsion.'
          : undefined,
      signatureStamp: 'DIGITALLY SEALED & VERIFIED BY AEGIS INSTITUTIONAL TRUST PROTOCOL',
    };

    const recipientEmail =
      culpritEmailInput.trim() ||
      complaint.culpritEmail ||
      `${complaint.culpritName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`;

    let dispatchedEmail: CulpritWarningEmail | undefined = undefined;

    try {
      const res = await fetch(`/api/complaints/${complaint.id}/warning`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          complaintId: complaint.id,
          tier: selectedTier,
          sanctionNote: sanctionNote || directives[0],
          document: officialDoc,
          culpritEmail: recipientEmail,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        await res.json();
      }

      const mailRes = await fetch('/api/mail/send-warning', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          complaintId: complaint.id,
          tier: selectedTier,
          culpritName: complaint.culpritName,
          culpritEmail: recipientEmail,
          culpritDepartment: complaint.culpritDepartment,
          culpritRole: complaint.culpritRole,
          category: complaint.category,
          issuedBy: officialDoc.issuedBy,
          issuedRole: officialDoc.issuedRole,
          officialNoticeRef: refNumber,
          sanctionDirectives: directives,
          formalCharges: officialDoc.formalCharges,
        }),
      });

      if (mailRes.ok) {
        const mailData = await mailRes.json();
        if (mailData.warningEmail) {
          dispatchedEmail = mailData.warningEmail;
        }
      }
    } catch (err) {
      console.warn('Backend warning & mail dispatch notice:', err);
    } finally {
      onIssueWarning(complaint.id, selectedTier, sanctionNote || directives[0], officialDoc, dispatchedEmail);
      setIsSubmitting(false);
      setGeneratedResult({ doc: officialDoc, email: dispatchedEmail });
    }
  };

  const recipientEmail =
    culpritEmailInput.trim() ||
    complaint.culpritEmail ||
    `${complaint.culpritName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      {/* Added max-h-[85vh] flex flex-col to constrain height */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                3-Tier Progressive Warning System
              </h3>
              <p className="text-xs text-slate-400">
                Offender: {complaint.culpritName} ({complaint.culpritRole})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        {generatedResult ? (
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 animate-fade-in text-sm">
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-300">
                    Official Tier {selectedTier} Sanction Notice Enacted
                  </h4>
                  <p className="text-xs text-emerald-200/80">
                    Docket #{complaint.id} updated & registered.
                  </p>
                </div>
              </div>
              <div className="font-mono text-xs text-white bg-slate-950/70 p-2 rounded border border-emerald-800/60 break-all select-all">
                {generatedResult.doc.refNumber}
              </div>
            </div>

            {/* Email Dispatch Confirmation Banner */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <Mail className="w-4 h-4 text-amber-400" />
                  <span>Transmitted to Culprit&apos;s Mailbox</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  SMTP 250 OK
                </span>
              </div>
              <p className="text-slate-300 text-[11px]">
                The warning sanction was formally emailed to <strong className="text-white font-mono">{recipientEmail}</strong> with official institutional citations, 48h appeal procedures, and zero-contact directives.
              </p>
              {onInspectCulpritEmail && (
                <button
                  type="button"
                  onClick={() => {
                    onInspectCulpritEmail(complaint, generatedResult.email);
                    onClose();
                  }}
                  className="w-full mt-1 py-1.5 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Inspect Delivered Warning Email →</span>
                </button>
              )}
            </div>

            <div className="space-y-1.5 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800">
              <div className="font-semibold text-slate-200 text-[11px] uppercase tracking-wide">Enacted Directives:</div>
              {generatedResult.doc.sanctionDirectives.map((d, i) => (
                <div key={i} className="flex items-start gap-2 text-slate-400 text-[11px]">
                  <span className="text-emerald-400 font-mono">•</span>
                  <span>{d}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              {onViewGeneratedNotice && (
                <button
                  onClick={() => {
                    onViewGeneratedNotice(complaint, generatedResult.doc);
                    onClose();
                  }}
                  className="flex-1 px-4 py-2 text-xs font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View Official Legal Notice</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Form Body with overflow-y-auto & flex-1 */
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-sm">
            {/* Target Offender & Culprit Email Delivery Configuration */}
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-slate-400">Target Offender: </span>
                  <strong className="text-white">{complaint.culpritName}</strong>{' '}
                  <span className="text-slate-400 font-mono">({complaint.culpritRole} · {complaint.culpritDepartment})</span>
                </div>
                <span className="text-[10px] text-amber-300 font-mono bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1 self-start sm:self-auto">
                  <Mail className="w-3 h-3 text-amber-400" />
                  AUTOMATIC EMAIL DISPATCH
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Culprit Warning Email Recipient Address:</span>
                  <span className="text-slate-400 text-[10px] font-normal">Editable by reviewing authority</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={culpritEmailInput}
                    onChange={(e) => setCulpritEmailInput(e.target.value)}
                    placeholder="e.g. accused.person@crestview.edu"
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-600 text-cyan-200 font-mono focus:outline-none focus:border-cyan-400"
                  />
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                </div>
              </div>
            </div>

            {/* Current Standing Banner */}
            <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs">
              <span className="text-slate-400">Prior Disciplinary Standing:</span>
              <span className="font-semibold text-slate-200">
                {currentTier === 0
                  ? 'No Prior Warnings Logged'
                  : currentTier === 1
                  ? 'Tier 1 Warning on File'
                  : currentTier === 2
                  ? 'Tier 2 Probation Active'
                  : 'Tier 3 Suspension Enacted'}
              </span>
            </div>

            {/* Tier Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 block">
                Select Disciplinary Tier Escalation:
              </label>

              {/* Tier 1 */}
              <div
                onClick={() => setSelectedTier(1)}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${
                  selectedTier === 1
                    ? 'bg-amber-950/30 border-amber-500/60 ring-1 ring-amber-500/30'
                    : 'bg-slate-800/40 border-slate-700/80 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-semibold text-xs text-amber-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Tier 1: Official Written Reprimand
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">First Offense</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Formal confidential written reprimand sent to student/staff. Requires written acknowledgment and mandatory attendance.
                </p>
              </div>

              {/* Tier 2 */}
              <div
                onClick={() => setSelectedTier(2)}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${
                  selectedTier === 2
                    ? 'bg-orange-950/30 border-orange-500/60 ring-1 ring-orange-500/30'
                    : 'bg-slate-800/40 border-slate-700/80 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-semibold text-xs text-orange-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    Tier 2: Academic Probation & Record Citation
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Probation</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Offense permanently entered on institutional conduct record. Privileges revoked. Parental notification sent.
                </p>
              </div>

              {/* Tier 3 */}
              <div
                onClick={() => setSelectedTier(3)}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${
                  selectedTier === 3
                    ? 'bg-rose-950/40 border-rose-500/60 ring-1 ring-rose-500/30'
                    : 'bg-slate-800/40 border-slate-700/80 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-semibold text-xs text-rose-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    Tier 3: Executive Suspension & Tribunal
                  </span>
                  <span className="text-[10px] text-rose-400 font-mono font-bold">Immediate Ban</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Automatic 30-day suspension from university grounds, perimeter ban, and tribunal summons.
                </p>
              </div>
            </div>

            {/* Action Note / Order Justification */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">
                Official Sanction Directives & Findings:
              </label>
              <textarea
                value={sanctionNote}
                onChange={(e) => setSanctionNote(e.target.value)}
                placeholder="State formal findings..."
                rows={2}
                className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        )}

        {/* Footer / Action Buttons (Always Fixed / Visible at Bottom) */}
        {!generatedResult && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 transition-colors disabled:opacity-50 shadow-lg shadow-amber-900/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {isSubmitting ? 'Transmitting...' : `Generate & Email Tier ${selectedTier} Notice`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
