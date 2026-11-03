'use client';

import React, { useState } from 'react';
import { Complaint, UserSession, WarningTier } from '@/lib/types';
import { getSlaInfo } from '@/lib/store';
import {
  Shield,
  ShieldAlert,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Scale,
  FileText,
  UserCheck,
  Building,
  Check,
  Eye,
  Filter,
  Mail,
} from 'lucide-react';

interface HODPortalProps {
  currentUser: UserSession;
  complaints: Complaint[];
  onInspectProof: (complaint: Complaint) => void;
  onOpenWarningModal: (complaint: Complaint) => void;
  onResolveComplaint: (complaintId: string, note: string) => void;
  onCancelComplaint: (complaintId: string, reason: string) => void;
  onSwitchDepartment?: (dept: 'Computer Science' | 'Mechanical Engineering') => void;
  onViewGeneratedNotice?: (complaint: Complaint) => void;
  onInspectCulpritEmail?: (complaint: Complaint) => void;
}

export const HODPortal: React.FC<HODPortalProps> = ({
  currentUser,
  complaints,
  onInspectProof,
  onOpenWarningModal,
  onResolveComplaint,
  onCancelComplaint,
  onSwitchDepartment,
  onViewGeneratedNotice,
  onInspectCulpritEmail,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'action_taken' | 'escalated'>('all');

  // STRICT ZERO-TRUST RBAC FILTERING:
  // 1. Department must match the HOD's department
  // 2. CRITICAL CONFLICT OF INTEREST BYPASS:
  //    If isHodCulprit is TRUE, the ticket is completely masked from the HOD!
  const visibleComplaints = complaints.filter((c) => {
    // 1. Must match HOD department
    if (c.assignedDepartment !== currentUser.department) return false;
    // 2. Strict Conflict of Interest Bypass rule:
    // If HOD is the culprit, this complaint is INVISIBLE to the HOD!
    if (c.isHodCulprit) return false;
    return true;
  });

  const filteredComplaints = visibleComplaints.filter((c) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return c.status === 'under_review' || c.status === 'submitted';
    if (statusFilter === 'action_taken') return c.status === 'action_taken' || c.warningTierIssued > 0;
    if (statusFilter === 'escalated') return c.status === 'escalated' || c.slaBreached || c.isUplifted;
    return true;
  });

  // Calculate statistics for the department
  const pendingCount = visibleComplaints.filter(
    (c) => (c.status === 'under_review' || c.status === 'submitted') && !c.slaBreached
  ).length;

  const urgentCount = visibleComplaints.filter((c) => {
    const sla = getSlaInfo(c.createdAt, c.slaExpiresAt, c.slaBreached);
    return !c.slaBreached && sla.hoursText.includes('remaining') && parseInt(sla.hoursText) <= 12;
  }).length;

  const breachedCount = visibleComplaints.filter((c) => c.slaBreached).length;

  return (
    <div className="space-y-6">
      {/* HOD Department Header */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold text-base shrink-0">
            <Building className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">{currentUser.name}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                HEAD OF DEPARTMENT
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Department Scope: <strong className="text-cyan-400">{currentUser.department}</strong> · Departmental Isolation
            </div>
          </div>
        </div>

        {/* Department Security Scope Badge */}
        <div className="flex items-center gap-2 self-start md:self-auto text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/60 border border-purple-500/40 text-purple-300 font-mono text-[11px]">
            <Lock className="w-3.5 h-3.5 text-purple-400" />
            <span>Scope: {currentUser.department}</span>
          </div>
        </div>
      </div>

      {/* Security & Conflict Bypass Notice */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-4 text-xs">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-white">
              Department Isolation & Conflict-of-Interest Protection
            </div>
            <p className="text-slate-400 leading-relaxed">
              You are strictly restricted to <strong>{currentUser.department}</strong> complaints. By institutional charter,
              any grievance explicitly naming a Head of Department as the culprit is automatically bypassed to the Director&apos;s
              portal and protected from local tampering.
            </p>
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-2 shrink-0 font-mono text-[11px] text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
          <span>Conflict Safeguard:</span>
          <span className="text-emerald-400">Active</span>
        </div>
      </div>

      {/* Department KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Pending Local Review</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-white tabular-nums">{pendingCount}</div>
          <div className="text-[11px] text-slate-400">Within mandatory 48-Hour SLA window</div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Approaching SLA Deadline</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-amber-400 tabular-nums">{urgentCount}</div>
          <div className="text-[11px] text-slate-400">Less than 12 hours before auto-escalation</div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>SLA Breaches (Auto-Escalated)</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-rose-400 tabular-nums">{breachedCount}</div>
          <div className="text-[11px] text-slate-400">Reassigned directly to Director / Board</div>
        </div>
      </div>

      {/* Department Queue List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100 shadow-sm space-y-4">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <h3 suppressHydrationWarning className="text-sm font-semibold text-white">
              Department Grievance Docket ({visibleComplaints.length})
            </h3>
            <p className="text-xs text-slate-400">
              Review verified evidence, issue progressive warnings, or assign disciplinary action.
            </p>
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              suppressHydrationWarning
              className={`px-2.5 py-1 font-medium rounded-md transition-colors ${
                statusFilter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({visibleComplaints.length})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              suppressHydrationWarning
              className={`px-2.5 py-1 font-medium rounded-md transition-colors ${
                statusFilter === 'pending'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setStatusFilter('action_taken')}
              className={`px-2.5 py-1 font-medium rounded-md transition-colors ${
                statusFilter === 'action_taken'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Warned / Action
            </button>
            <button
              onClick={() => setStatusFilter('escalated')}
              className={`px-2.5 py-1 font-medium rounded-md transition-colors ${
                statusFilter === 'escalated'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Escalated ({breachedCount})
            </button>
          </div>
        </div>

        {/* Complaints Table/Cards */}
        {filteredComplaints.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-slate-600" />
            <p>No grievances found matching the selected filter in {currentUser.department}.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredComplaints.map((complaint) => {
              const sla = getSlaInfo(complaint.createdAt, complaint.slaExpiresAt, complaint.slaBreached);

              return (
                <div
                  key={complaint.id}
                  className={`p-5 rounded-xl border transition-all space-y-4 ${
                    complaint.slaBreached
                      ? 'bg-rose-950/20 border-rose-500/30'
                      : complaint.warningTierIssued > 0
                      ? 'bg-slate-900 border-slate-700/80'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Top Line */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {complaint.id}
                      </span>
                      <span className="text-xs font-semibold text-white">{complaint.category}</span>
                      <span className="text-xs text-slate-400">
                        · Accused: <strong className="text-slate-200">{complaint.culpritName}</strong> (
                        {complaint.culpritRole})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* 48-Hour SLA Countdown Pill */}
                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded border text-[11px] font-mono ${sla.badgeColor}`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>SLA: {sla.hoursText}</span>
                      </div>

                      {/* Warning Tier Badge */}
                      {complaint.warningTierIssued > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          TIER {complaint.warningTierIssued} ACTIVE
                        </span>
                      )}

                      {complaint.slaBreached && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          SLA BREACH - AUTO-ESCALATED
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                    {complaint.description}
                  </p>

                  {complaint.isUplifted && (
                    <div className="p-3 rounded-lg bg-fuchsia-950/40 border border-fuchsia-500/40 text-fuchsia-100">
                      <div className="text-xs font-bold uppercase tracking-wide">
                        Victim recurrence reported · Uplift #{complaint.upliftCount || 1}
                      </div>
                      <p className="mt-1 text-xs">
                        Escalated to the Director{complaint.lastUpliftedAt ? ` on ${complaint.lastUpliftedAt}` : ''}.
                      </p>
                      {complaint.recurrenceNotes?.[0] && (
                        <p className="mt-1 text-xs">Victim report: {complaint.recurrenceNotes[0]}</p>
                      )}
                    </div>
                  )}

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

                  {/* SLA Countdown Progress Bar */}
                  {!complaint.slaBreached && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>48-Hour Inaction Auto-Escalation SLA Window</span>
                        <span className="font-mono">{sla.hoursText}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            sla.percentRemaining < 25
                              ? 'bg-rose-500'
                              : sla.percentRemaining < 50
                              ? 'bg-amber-400'
                              : 'bg-cyan-500'
                          }`}
                          style={{ width: `${sla.percentRemaining}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Image scan is advisory; C2PA provenance is not verified.</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onInspectProof(complaint)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 font-medium transition-colors flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Proof</span>
                      </button>

                      {complaint.warningTierIssued > 0 && (
                        <>
                          <button
                            onClick={() => onViewGeneratedNotice?.(complaint)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium transition-colors flex items-center gap-1.5"
                            title="View Official Disciplinary Sanction Notice Document"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>View Notice</span>
                          </button>

                          <button
                            onClick={() => onInspectCulpritEmail?.(complaint)}
                            className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium transition-colors flex items-center gap-1.5"
                            title="Inspect official warning email delivered to culprit mailbox"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Culprit Email</span>
                          </button>
                        </>
                      )}

                      {!complaint.slaBreached && complaint.status !== 'rejected' && complaint.status !== 'resolved' ? (
                        <>
                          <button
                            onClick={() => onOpenWarningModal(complaint)}
                            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-semibold transition-colors flex items-center gap-1.5"
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>Issue 3-Tier Warning</span>
                          </button>
                          <button
                            onClick={() => { const reason = window.prompt('Reason for cancelling this complaint as non-genuine or outside policy:'); if (reason?.trim()) onCancelComplaint(complaint.id, reason.trim()); }}
                            className="px-3 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900 text-rose-200 border border-rose-700/60 font-medium transition-colors"
                          >Cancel as Invalid</button>

                          <button
                            onClick={() =>
                              onResolveComplaint(
                                complaint.id,
                                'Grievance resolved through mandatory mediation and departmental disciplinary counseling.'
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium transition-colors"
                          >
                            Resolve Docket
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-rose-300 italic">
                          Docket escalated to Director due to 48h SLA breach. Department edits locked.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
