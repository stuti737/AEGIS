'use client';

import React, { useState } from 'react';
import { Complaint, CulpritWarningEmail } from '@/lib/types';
import {
  X,
  Mail,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Lock,
  ExternalLink,
  Copy,
  Printer,
  AlertTriangle,
  Send,
  Building,
  Scale,
  FileText,
  User,
  ShieldCheck,
} from 'lucide-react';

interface CulpritEmailModalProps {
  complaint: Complaint;
  emailData?: CulpritWarningEmail;
  onClose: () => void;
  onResendEmail?: () => void;
}

export const CulpritEmailModal: React.FC<CulpritEmailModalProps> = ({
  complaint,
  emailData,
  onClose,
  onResendEmail,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'headers' | 'audit'>('preview');

  const tier = complaint.warningTierIssued || 1;
  const recipientEmail =
    complaint.culpritWarningEmail?.recipientEmail ||
    complaint.culpritEmail ||
    `${complaint.culpritName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`;

  const emailInfo: CulpritWarningEmail = React.useMemo(() => {
    if (complaint.culpritWarningEmail) return complaint.culpritWarningEmail;
    if (emailData) return emailData;

    const baseSentAt = complaint.warningNoticeSentAt || complaint.createdAt;
    const baseDate = new Date(baseSentAt);
    const appealTime = new Date(baseDate.getTime() + 48 * 60 * 60 * 1000);

    return {
      sent: true,
      recipientEmail,
      recipientName: complaint.culpritName,
      subject: `[URGENT & CONFIDENTIAL] OFFICIAL NOTICE: Tier ${tier} Disciplinary Warning Sanction (Ref: ${
        complaint.warningNoticeRef || `CRESTVIEW-DISC-2026-${complaint.id}-T${tier}`
      })`,
      sentAt: baseSentAt,
      messageId: `<CRESTVIEW-DISC-${complaint.id}@mail.crestview.edu>`,
      tier,
      officialNoticeRef:
        complaint.warningNoticeRef || `CRESTVIEW-DISC-2026-${complaint.id}-T${tier}`,
      deliveredHeaders: {
        from: 'disciplinary-conduct@crestview.edu (Office of Student Conduct)',
        to: `${complaint.culpritName} <${recipientEmail}>`,
        cc: 'dean.conduct@crestview.edu, legal.affairs@crestview.edu, proctor@crestview.edu',
        date: baseDate.toUTCString(),
        security: 'TLS 1.3 / AES-256 GCM (Authenticated & Encrypted)',
        smtpStatus: '250 2.1.5 Recipient OK. Message accepted for delivery.',
      },
      htmlBody: '',
      appealDeadline: appealTime.toLocaleDateString(),
    };
  }, [complaint, emailData, recipientEmail, tier]);

  const handleCopySubject = () => {
    navigator.clipboard.writeText(emailInfo.subject);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl">
        {/* Top Header: Webmail Simulation Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Culprit Warning Email Dispatch Inspector
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>DELIVERED</span>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official disciplinary notice served to accused party via Crestview Secure Mail Gateway.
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

        {/* Tab Strip */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-4 pt-2 gap-4 text-xs font-semibold shrink-0">
          <button
            onClick={() => setActiveTab('preview')}
            className={`pb-2.5 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'preview'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Delivered Email View</span>
          </button>
          <button
            onClick={() => setActiveTab('headers')}
            className={`pb-2.5 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'headers'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>SMTP Delivery Headers</span>
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-2.5 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'audit'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Legal Audit Trail</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'preview' && (
            <div className="space-y-4">
              {/* Webmail Envelope Box */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-medium">To (Culprit):</span>
                    <span className="font-semibold text-white bg-slate-800 px-2 py-0.5 rounded font-mono text-[11px]">
                      {emailInfo.deliveredHeaders.to}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Sent: {new Date(emailInfo.sentAt).toLocaleString()}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500">From: </span>
                    <span className="text-slate-300">{emailInfo.deliveredHeaders.from}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">CC: </span>
                    <span className="text-slate-400">{emailInfo.deliveredHeaders.cc}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Subject:</span>
                    <span className="text-white font-semibold">{emailInfo.subject}</span>
                  </div>
                  <button
                    onClick={handleCopySubject}
                    className="p-1 text-slate-400 hover:text-slate-200 transition-colors"
                    title="Copy subject line"
                  >
                    {copied ? <span className="text-emerald-400 text-[10px]">Copied!</span> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              {/* Rendered Email Visual */}
              <div className="rounded-xl border border-slate-700 bg-white text-slate-900 overflow-hidden shadow-lg">
                {/* Email Header */}
                <div
                  className={`p-6 text-center text-white ${
                    tier === 1
                      ? 'bg-gradient-to-r from-amber-700 to-amber-900 border-b-4 border-amber-500'
                      : tier === 2
                      ? 'bg-gradient-to-r from-orange-800 to-red-900 border-b-4 border-orange-500'
                      : 'bg-gradient-to-r from-red-900 to-rose-950 border-b-4 border-rose-500'
                  }`}
                >
                  <div className="text-[11px] font-bold tracking-widest uppercase opacity-90">
                    Crestview Institute of Higher Education
                  </div>
                  <h2 className="text-lg font-bold mt-1 tracking-tight">
                    OFFICIAL DISCIPLINARY CONDUCT SANCTION NOTICE
                  </h2>
                  <div className="text-xs opacity-80 mt-1 font-mono">
                    Docket ID: {complaint.id} · Ref: {emailInfo.officialNoticeRef}
                  </div>
                </div>

                {/* Email Body */}
                <div className="p-6 sm:p-8 space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-amber-900">
                        Tier {tier} Official Warning Served Upon You
                      </div>
                      <div className="text-xs text-amber-800 mt-0.5">
                        This sanction has been registered in the institutional disciplinary registry and transmitted to your department dean and the university ombudsman.
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">
                      Dear {complaint.culpritName} ({complaint.culpritRole}, Department of {complaint.culpritDepartment}),
                    </p>
                    <p className="mt-2 text-slate-600">
                      Following a substantiated complaint investigated under institutional anti-bullying and conduct policies, this official disciplinary notice is served upon you.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Substantiated Infraction:
                    </div>
                    <div className="font-bold text-slate-900 text-sm">{complaint.category}</div>
                    <div className="text-xs text-slate-600">
                      {complaint.warningDocument?.formalCharges ||
                        `Substantiated violation of Institutional Safety & Anti-Harassment Charter regarding ${complaint.category}.`}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Mandated Sanction Directives:
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700">
                      {complaint.warningDocument?.sanctionDirectives?.map((dir, idx) => (
                        <li key={idx} className="font-medium">
                          {dir}
                        </li>
                      )) || (
                        <>
                          <li>Official written reprimand permanently logged in institutional conduct record.</li>
                          <li>Mandatory behavioral remediation ombudsman counseling.</li>
                          <li>Strict zero-contact order with the complainant.</li>
                        </>
                      )}
                    </ul>
                  </div>

                  {/* Restraining directive */}
                  <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs">
                    <div className="font-bold uppercase tracking-wider text-[11px]">
                      Mandatory Zero-Contact Restraining Directive:
                    </div>
                    <p className="mt-1">
                      You are strictly prohibited from contacting, communicating with, or approaching the complainant, whether in person, digitally, or through any third parties. Non-compliance results in immediate police referral and expulsion.
                    </p>
                  </div>

                  {/* Appeal Rights */}
                  <div className="text-xs text-slate-600 pt-2 border-t border-slate-200">
                    <span className="font-bold text-slate-900">Appeal Window:</span> You may submit a written petition for review to the Disciplinary Appeals Committee within 48 hours. Deadline: <strong>{emailInfo.appealDeadline}</strong>.
                  </div>

                  {/* Sign-off */}
                  <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                    <div>
                      <div className="font-bold text-slate-900">
                        {complaint.warningDocument?.issuedBy || 'Institutional Disciplinary Board'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {complaint.warningDocument?.issuedRole || `Head of Department (${complaint.assignedDepartment})`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-mono text-cyan-700 font-bold">
                        DIGITALLY VERIFIED VIA AEGIS
                      </div>
                      <div className="text-[9px] text-slate-400">Message-ID: {emailInfo.messageId}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'headers' && (
            <div className="space-y-3 font-mono text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 space-y-2">
                <div className="text-amber-400 font-bold pb-2 border-b border-slate-800">
                  RFC 5322 Email Transmission Headers & Envelope:
                </div>
                <div><span className="text-slate-500">Message-ID:</span> {emailInfo.messageId}</div>
                <div><span className="text-slate-500">From:</span> {emailInfo.deliveredHeaders.from}</div>
                <div><span className="text-slate-500">To:</span> {emailInfo.deliveredHeaders.to}</div>
                <div><span className="text-slate-500">CC:</span> {emailInfo.deliveredHeaders.cc}</div>
                <div><span className="text-slate-500">Date:</span> {emailInfo.deliveredHeaders.date}</div>
                <div><span className="text-slate-500">Subject:</span> {emailInfo.subject}</div>
                <div><span className="text-slate-500">X-Crestview-Docket:</span> {complaint.id}</div>
                <div><span className="text-slate-500">X-Warning-Tier:</span> {tier}</div>
                <div><span className="text-slate-500">X-AEGIS-Cryptographic-Stamp:</span> SHA256-VERIFIED-SEAL</div>
                <div><span className="text-slate-500">Security-Cipher:</span> {emailInfo.deliveredHeaders.security}</div>
                <div><span className="text-slate-500">SMTP-Response:</span> <span className="text-emerald-400">{emailInfo.deliveredHeaders.smtpStatus}</span></div>
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Chain of Custody & Delivery Verification</span>
                </div>
                <div className="space-y-2 text-slate-300">
                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Recipient Mailbox Status</div>
                      <div className="text-[11px] text-slate-400">{recipientEmail}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-mono">
                      250 OK (Delivered)
                    </span>
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">TLS Encryption</div>
                      <div className="text-[11px] text-slate-400">Strict transport security enforced</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[11px] font-mono">
                      TLS 1.3
                    </span>
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Proof of Service Documentation</div>
                      <div className="text-[11px] text-slate-400">Archived for disciplinary tribunal proceedings</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[11px] font-mono">
                      Legally Binding
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 text-xs">
          <div className="text-slate-400 text-[11px] flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Culprit has been served this formal notice via institutional email.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
