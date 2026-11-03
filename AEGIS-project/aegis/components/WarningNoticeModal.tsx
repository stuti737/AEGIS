'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Complaint, WarningNoticeDocument } from '@/lib/types';
import {
  X,
  Printer,
  Copy,
  Check,
  Download,
  Scale,
  ShieldAlert,
  AlertTriangle,
  Building,
} from 'lucide-react';

interface WarningNoticeModalProps {
  complaint: Complaint;
  document?: WarningNoticeDocument;
  onClose: () => void;
}

export const WarningNoticeModal: React.FC<WarningNoticeModalProps> = ({
  complaint,
  document,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  // Generate document fallback if not already stored
  const storedDoc: WarningNoticeDocument = document || complaint.warningDocument || {
    refNumber: `AXIS-DISC-2026-${complaint.id}-T${complaint.warningTierIssued || 1}`,
    offenderName: complaint.culpritName,
    offenderRole: complaint.culpritRole,
    offenderDepartment: complaint.culpritDepartment,
    complaintId: complaint.id,
    tier: complaint.warningTierIssued || 1,
    issuedBy: complaint.assignedToRole === 'director' ? 'Disciplinary Board Director' : `Head of Department (${complaint.assignedDepartment})`,
    issuedRole:
      complaint.assignedToRole === 'director'
        ? 'Executive Disciplinary Board Chair & Director of Student Affairs'
        : `Head of Department (${complaint.assignedDepartment})`,
    issueDate: complaint.warningNoticeSentAt
      ? new Date(complaint.warningNoticeSentAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
    formalCharges: `Violation of Axis College Code of Conduct: Section 4.2 (${complaint.category}) regarding intimidation, harassment, and unauthorized interference with academic welfare.`,
    sanctionDirectives:
      complaint.warningTierIssued === 1
        ? [
            'Official written reprimand permanently entered into institutional ombudsman log.',
            'Mandatory attendance at 14-day behavioral remediation counseling.',
            'Strict order of no-contact with the complainant, directly or via third parties.',
          ]
        : complaint.warningTierIssued === 2
        ? [
            'Immediate placement on formal Academic Conduct Probation for the remainder of the academic year.',
            'Revocation of campus leadership, club officer positions, and specialized lab privileges.',
            'Notice dispatched to academic dean, department advisors, and parents/guardians.',
            'Strict no-contact order with zero tolerance for repeat violations.',
          ]
        : [
            'Immediate 30-day administrative suspension from all university grounds and facilities.',
            'Revocation of university network credentials, Wi-Fi access, and RFID physical turnstile clearance.',
            'Mandatory summons to appear before the Full Executive Board of Trustees Disciplinary Tribunal for expulsion hearing.',
          ],
    probationDetails:
      complaint.warningTierIssued >= 2
        ? 'Status: Disciplinary Probation Active. Any subsequent infraction triggers automatic expulsion.'
        : undefined,
    signatureStamp: 'DIGITALLY SEALED & VERIFIED BY AEGIS INSTITUTIONAL TRUST PROTOCOL',
  };
  // Refresh institution branding in previously saved notices as well as new ones.
  const doc: WarningNoticeDocument = {
    ...storedDoc,
    refNumber: storedDoc.refNumber.replace(/CRESTVIEW/gi, 'AXIS'),
    formalCharges: storedDoc.formalCharges.replace(/Crestview/gi, 'Axis College'),
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const text = `OFFICIAL DISCIPLINARY SANCTION NOTICE
Reference: ${doc.refNumber}
Date: ${doc.issueDate}
Offender: ${doc.offenderName} (${doc.offenderRole}, ${doc.offenderDepartment})
Standing: Tier ${doc.tier} Sanction Enacted
Charges: ${doc.formalCharges}

Sanction Directives:
${doc.sanctionDirectives.map((d, i) => `${i + 1}. ${d}`).join('\n')}

Issued By: ${doc.issuedBy} (${doc.issuedRole})
${doc.signatureStamp}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                doc.tier === 1
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : doc.tier === 2
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
              }`}
            >
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Official Tier {doc.tier} Disciplinary Sanction Order
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {doc.refNumber} · Docket: {doc.complaintId}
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

        {/* Notice Document Body (Clean Ivory Paper Aesthetic for Official Feel) */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-950">
          <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8 space-y-6 shadow-inner text-xs leading-relaxed">
            {/* Collegiate Letterhead */}
            <div className="text-center pb-5 border-b border-slate-800 space-y-2">
              <div className="w-14 h-14 mx-auto rounded-full overflow-hidden border border-slate-700 relative">
                <Image
                  src="/images/institutional_crest.jpg"
                  alt="Axis College Crest"
                  width={56}
                  height={56}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="text-sm font-serif font-bold text-slate-100 tracking-wide">
                  AXIS COLLEGE
                </h4>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider font-mono">
                  Office of Disciplinary Affairs & Title IX Compliance
                </p>
              </div>
              <div className="inline-block px-3 py-1 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-cyan-400">
                Official Sanction Docket: {doc.refNumber}
              </div>
            </div>

            {/* Document Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px]">
              <div>
                <span className="text-slate-500 block">Named Offender:</span>
                <strong className="text-slate-100">{doc.offenderName}</strong> (
                <span className="text-slate-400">{doc.offenderRole}</span>)
              </div>
              <div>
                <span className="text-slate-500 block">Department:</span>
                <span className="text-slate-200">{doc.offenderDepartment}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Date of Order:</span>
                <span className="text-slate-200 font-mono">{doc.issueDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Sanction Severity:</span>
                <span
                  className={`font-bold font-mono ${
                    doc.tier === 1
                      ? 'text-amber-400'
                      : doc.tier === 2
                      ? 'text-orange-400'
                      : 'text-rose-400'
                  }`}
                >
                  TIER {doc.tier} PROGRESSIVE SANCTION
                </span>
              </div>
            </div>

            {/* Formal Findings & Charges */}
            <div className="space-y-1.5">
              <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                I. Findings of Fact & Disciplinary Charges
              </span>
              <p className="text-slate-300 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                {doc.formalCharges}
              </p>
            </div>

            {/* Directives */}
            <div className="space-y-2">
              <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                II. Mandatory Sanction Directives
              </span>
              <div className="space-y-1.5">
                {doc.sanctionDirectives.map((directive, index) => (
                  <div
                    key={index}
                    className="p-2.5 rounded bg-slate-950/40 border border-slate-800/60 flex items-start gap-2.5 text-slate-300"
                  >
                    <span className="text-cyan-400 font-bold font-mono">{index + 1}.</span>
                    <span>{directive}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning clause */}
            {doc.probationDetails && (
              <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/40 text-rose-300 text-[11px] font-medium">
                {doc.probationDetails}
              </div>
            )}

            {/* Signatures & Seal */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <div>
                <span className="text-slate-500 block">Authorized Signature:</span>
                <div className="font-serif italic text-slate-200 text-xs mt-0.5">{doc.issuedBy}</div>
                <div className="text-[10px] text-slate-400">{doc.issuedRole}</div>
              </div>
              <div className="text-right">
                <div className="w-10 h-10 ml-auto rounded border border-slate-700 overflow-hidden relative">
                  <Image
                    src="/images/c2pa_authenticity_seal.jpg"
                    alt="Official Seal"
                    width={40}
                    height={40}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-[9px] text-slate-500 font-mono mt-1">C2PA Sealed</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="text-[11px] text-slate-400">
            Official legal record stored on encrypted university server.
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Order' : 'Copy Notice Text'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
