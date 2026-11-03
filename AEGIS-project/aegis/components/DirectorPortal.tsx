'use client';

import React, { useState } from 'react';
import { Complaint, UserSession, WarningTier } from '@/lib/types';
import {
  Shield,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Building,
  Scale,
  Users,
  Flame,
  Award,
  Zap,
  CheckCircle2,
  Lock,
  Eye,
  FileCheck,
  Ban,
  Activity,
  History,
  Mail,
} from 'lucide-react';

interface DirectorPortalProps {
  currentUser: UserSession;
  complaints: Complaint[];
  onInspectProof: (complaint: Complaint) => void;
  onOpenWarningModal: (complaint: Complaint) => void;
  onExecutiveSuspension: (complaintId: string, days: number, reason: string) => void;
  onCancelComplaint: (complaintId: string, reason: string) => void;
  onIdentifyAccused: (complaintId: string, name: string, role: Complaint['culpritRole'], department: string, email: string) => void;
  onUpdateStatus: (complaintId: string, status: Complaint['status'], note: string) => void;
  onSimulate48HourAdvance: () => void;
  onViewGeneratedNotice?: (complaint: Complaint) => void;
  onInspectCulpritEmail?: (complaint: Complaint) => void;
}

export const DirectorPortal: React.FC<DirectorPortalProps> = ({
  currentUser,
  complaints,
  onInspectProof,
  onOpenWarningModal,
  onExecutiveSuspension,
  onCancelComplaint,
  onIdentifyAccused,
  onUpdateStatus,
  onSimulate48HourAdvance,
  onViewGeneratedNotice,
  onInspectCulpritEmail,
}) => {
  const [activeTab, setActiveTab] = useState<'escalations' | 'all' | 'analytics'>('escalations');
  const [selectedExecutiveActionComplaint, setSelectedExecutiveActionComplaint] = useState<Complaint | null>(null);
  const [suspensionNote, setSuspensionNote] = useState('');
  const [suspensionDays, setSuspensionDays] = useState(30);

  // Filter prioritized complaints (Escalated, SLA Breaches, Conflict Bypasses, Emergency Express)
  const escalatedComplaints = complaints.filter(
    (c) => c.accusedUnknown || c.isUplifted || c.slaBreached || c.isHodCulprit || c.isEmergency || c.status === 'escalated'
  );

  // Metrics
  const totalComplaints = complaints.length;
  const slaBreachedCount = complaints.filter((c) => c.slaBreached).length;
  const conflictBypassCount = complaints.filter((c) => c.isHodCulprit).length;
  const emergencyCount = complaints.filter((c) => c.isEmergency).length;
  const activeSuspensionsCount = complaints.filter((c) => c.suspensionActive).length;

  const complianceRate =
    totalComplaints > 0
      ? Math.round(((totalComplaints - slaBreachedCount) / totalComplaints) * 100)
      : 100;

  const handleExecuteSuspension = () => {
    if (!selectedExecutiveActionComplaint) return;
    onExecutiveSuspension(selectedExecutiveActionComplaint.id, suspensionDays, suspensionNote);
    setSelectedExecutiveActionComplaint(null);
    setSuspensionNote('');
  };

  return (
    <div className="space-y-6">
      {/* Director Executive Header */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 font-bold text-base shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">{currentUser.name}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                EXECUTIVE DISCIPLINARY BOARD CHAIR
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Authority: Institution-Wide Oversight · 48h SLA Escalation Terminal · Conflict Bypass Authority
            </div>
          </div>
        </div>

        {/* Action: Simulate +48h SLA Time Advance */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onSimulate48HourAdvance}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700/90 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-all hover:scale-[1.02] shadow-sm"
            title="Simulate 48 hours passing to trigger background SLA daemon auto-escalation"
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Simulate +48h SLA Time Advance</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 text-xs">
        {/* KPI 1 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span>SLA Compliance</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-white tabular-nums">{complianceRate}%</div>
          <div className="text-[11px] text-slate-400">48h Inaction Target</div>
        </div>

        {/* KPI 2 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-900/40 space-y-1 bg-rose-950/10">
          <div className="text-slate-400 flex items-center justify-between">
            <span>SLA Breaches</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-rose-400 tabular-nums">
            {slaBreachedCount}
          </div>
          <div className="text-[11px] text-rose-300/80">Auto-Escalated to Board</div>
        </div>

        {/* KPI 3 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-purple-900/40 space-y-1 bg-purple-950/10">
          <div className="text-slate-400 flex items-center justify-between">
            <span>HOD Conflict Bypasses</span>
            <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-purple-400 tabular-nums">
            {conflictBypassCount}
          </div>
          <div className="text-[11px] text-purple-300/80">Bypassed Local Authority</div>
        </div>

        {/* KPI 4 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-900/40 space-y-1 bg-amber-950/10">
          <div className="text-slate-400 flex items-center justify-between">
            <span>Express Lane Cases</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-amber-400 tabular-nums">
            {emergencyCount}
          </div>
          <div className="text-[11px] text-amber-300/80">Severe Physical Threats</div>
        </div>

        {/* KPI 5 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span>Active Suspensions</span>
            <Ban className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div suppressHydrationWarning className="text-2xl font-bold font-mono text-white tabular-nums">
            {activeSuspensionsCount}
          </div>
          <div className="text-[11px] text-slate-400">Campus Bans Enforced</div>
        </div>
      </div>

      {/* Segmented Tab Bar */}
      <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs self-start w-fit">
        <button
          onClick={() => setActiveTab('escalations')}
          className={`px-3 py-1.5 font-medium rounded-md transition-colors flex items-center gap-2 ${
            activeTab === 'escalations'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>Priority Escalation Feed</span>
          <span suppressHydrationWarning className="px-1.5 py-0.2 text-[10px] font-mono bg-rose-500/20 text-rose-300 rounded">
            {escalatedComplaints.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('all')}
          suppressHydrationWarning
          className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
            activeTab === 'all'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All Institutional Dockets ({totalComplaints})
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
            activeTab === 'analytics'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Campus Analytics & Recidivism
        </button>
      </div>

      {/* View 1: Priority Escalation Feed */}
      {activeTab === 'escalations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Cases requiring direct Executive Disciplinary Board intervention (SLA Inaction, HOD Conflicts, Severe Emergencies)
            </span>
          </div>

          <div className="space-y-4">
            {escalatedComplaints.length === 0 ? (
              <div className="p-10 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400/80" />
                <h4 className="text-sm font-semibold text-slate-200">No Escalated Dockets</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  All active dockets are currently being processed within the 48-Hour SLA window or by local department authorities.
                </p>
              </div>
            ) : (
              escalatedComplaints.map((complaint) => (
              <div
                key={complaint.id}
                className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all text-slate-100 space-y-4"
              >
                {/* Header Strip with Badges */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {complaint.id}
                    </span>
                    <span className="text-xs font-semibold text-white">{complaint.category}</span>
                    <span className="text-xs text-slate-400">
                      · Accused:{' '}
                      <strong className="text-slate-200 font-semibold">{complaint.culpritName}</strong> (
                      {complaint.culpritRole}) · {complaint.assignedDepartment}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {complaint.slaBreached && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>SLA BREACH - AUTO-ESCALATED</span>
                      </span>
                    )}

                    {complaint.isHodCulprit && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" />
                        <span>HOD CONFLICT BYPASS</span>
                      </span>
                    )}

                    {complaint.isEmergency && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        <span>EMERGENCY EXPRESS</span>
                      </span>
                    )}
                    {complaint.isUplifted && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-500/40 flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        <span>VICTIM UPLIFT #{complaint.upliftCount || 1}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Narrative & Justification */}
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                  {complaint.description}
                </p>

                {/* Disciplinary Status */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div>
                    <span className="text-slate-500">Escalation Trigger:</span>{' '}
                    <span className="text-slate-200 font-medium">
                      {complaint.isUplifted
                        ? `Victim reported recurrence${complaint.lastUpliftedAt ? ` on ${complaint.lastUpliftedAt}` : ''}`
                        : complaint.slaBreached
                        ? '48-Hour Local Inaction SLA Breached'
                        : complaint.isHodCulprit
                        ? 'Department HOD explicitly accused (Conflict Isolation)'
                        : complaint.accusedUnknown ? 'Accused identity unknown — Director investigation' : 'Severe Physical Threat Emergency'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Current Standing:</span>{' '}
                    <span className="text-amber-400 font-semibold">
                      {complaint.suspensionActive
                        ? 'Executive Campus Suspension Active'
                        : complaint.warningTierIssued > 0
                        ? `Tier ${complaint.warningTierIssued} Notice Issued`
                        : 'Awaiting Board Sanction'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Evidence Status:</span>{' '}
                    <span className="text-amber-300 font-mono">C2PA {complaint.proof.verification.c2paStatus}</span>
                  </div>
                </div>

                {/* Director Actions */}
                <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <button
                    onClick={() => onInspectProof(complaint)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 font-medium transition-colors flex items-center gap-1.5 self-start"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect Proof & Forensic Log</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {complaint.accusedUnknown && <button onClick={() => {
                      const name = window.prompt('Identified accused person full name:')?.trim(); if (!name) return;
                      const role = (window.prompt('Role: Student, Faculty, HOD, or Staff', 'Student') || 'Student') as Complaint['culpritRole'];
                      const department = window.prompt('Department', complaint.assignedDepartment) || complaint.assignedDepartment;
                      const email = window.prompt('Institutional email for notices:') || '';
                      onIdentifyAccused(complaint.id, name, role, department, email);
                    }} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">Record Accused Identity</button>}
                    {complaint.accusedUnknown && <button onClick={() => {
                      const status = (window.prompt('Status: submitted, under_review, escalated, action_taken, or resolved', complaint.status) || '').trim() as Complaint['status'];
                      if (!['submitted', 'under_review', 'escalated', 'action_taken', 'resolved'].includes(status)) return;
                      const note = window.prompt('Update note for the reporter:')?.trim(); if (note) onUpdateStatus(complaint.id, status, note);
                    }} className="px-3 py-1.5 rounded-lg bg-cyan-900/60 hover:bg-cyan-800 text-cyan-100 border border-cyan-700/60">Update Status</button>}
                    {complaint.status !== 'rejected' && complaint.status !== 'resolved' && <button onClick={() => { const reason = window.prompt('Reason for cancelling this complaint as non-genuine or outside policy:'); if (reason?.trim()) onCancelComplaint(complaint.id, reason.trim()); }} className="px-3 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900 text-rose-200 border border-rose-700/60">Cancel as Invalid</button>}
                    {complaint.warningTierIssued > 0 && (
                      <>
                        <button
                          onClick={() => onViewGeneratedNotice?.(complaint)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium transition-colors flex items-center gap-1.5"
                          title="View Official Disciplinary Notice Document"
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>View Notice</span>
                        </button>

                        <button
                          onClick={() => onInspectCulpritEmail?.(complaint)}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-medium transition-colors flex items-center gap-1.5"
                          title="Inspect formal warning email dispatched to culprit"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Culprit Email</span>
                        </button>
                      </>
                    )}

                    {!complaint.accusedUnknown && <button
                      onClick={() => onOpenWarningModal(complaint)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium transition-colors"
                    >
                      Issue Progressive Warning
                    </button>}

                    <button
                      onClick={() => setSelectedExecutiveActionComplaint(complaint)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors flex items-center gap-1.5"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Executive Suspension</span>
                    </button>
                  </div>
                </div>
              </div>
            )))}
          </div>
        </div>
      )}

      {/* View 2: All Institutional Dockets */}
      {activeTab === 'all' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-semibold text-white">
              Institutional Grievance Registry ({complaints.length})
            </h3>
            <span className="text-xs text-slate-400">Encrypted Central Database</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Docket ID</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Accused Party</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">SLA Status</th>
                  <th className="p-3">Disciplinary Standing</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 font-sans">
                {complaints.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                      No grievances registered in the institution yet. Real-time entries will appear here.
                    </td>
                  </tr>
                ) : (
                  complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono font-bold text-cyan-400">{c.id}</td>
                      <td className="p-3 font-medium text-white">{c.category}</td>
                      <td className="p-3">
                        <div>{c.culpritName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{c.culpritRole}</div>
                      </td>
                      <td className="p-3">{c.assignedDepartment}</td>
                      <td className="p-3">
                        {c.slaBreached ? (
                          <span className="text-rose-400 font-semibold font-mono text-[11px]">
                            BREACHED (Auto-Escalated)
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-mono text-[11px]">Nominal (Active)</span>
                        )}
                      </td>
                      <td className="p-3">
                        {c.suspensionActive ? (
                          <span className="text-rose-400 font-bold">Suspension Enacted</span>
                        ) : c.warningTierIssued > 0 ? (
                          <span className="text-amber-400">Tier {c.warningTierIssued} Active</span>
                        ) : (
                          <span className="text-slate-500">Under Review</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onInspectProof(c)}
                          className="text-cyan-400 hover:text-cyan-300 text-xs font-medium"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View 3: Campus Analytics & Recidivism (Calculated dynamically from real-time complaints) */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-100">
          {/* Case pipeline donut (visual analytics) */}
          <div className="md:col-span-2 p-5 rounded-xl bg-slate-900 border border-slate-800 gradient-border">
            {(() => {
              const segs = [
                { key: 'Under review', color: '#acc5a6', n: complaints.filter((c) => c.status === 'under_review' || c.status === 'submitted' || c.status === 'ai_authenticated').length },
                { key: 'Escalated', color: '#fb7185', n: complaints.filter((c) => c.status === 'escalated').length },
                { key: 'Action taken', color: '#fbbf24', n: complaints.filter((c) => c.status === 'action_taken').length },
                { key: 'Resolved', color: '#8fd9a0', n: complaints.filter((c) => c.status === 'resolved').length },
              ];
              const sum = segs.reduce((a, b) => a + b.n, 0);
              const R = 54;
              const C = 2 * Math.PI * R;
              let offset = 0;
              return (
                <div className="flex flex-col sm:flex-row items-center gap-8">
                  <div className="relative w-44 h-44 shrink-0">
                    <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                      <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(172,197,166,.15)" strokeWidth="14" />
                      {sum > 0 &&
                        segs.filter((sg) => sg.n > 0).map((sg) => {
                          const len = (sg.n / sum) * C;
                          const el = (
                            <circle
                              key={sg.key}
                              cx="70"
                              cy="70"
                              r={R}
                              fill="none"
                              stroke={sg.color}
                              strokeWidth="14"
                              strokeDasharray={`${Math.max(0, len - 3)} ${C}`}
                              strokeDashoffset={-offset}
                              strokeLinecap="round"
                              style={{ filter: `drop-shadow(0 0 6px ${sg.color}88)` }}
                            />
                          );
                          offset += len;
                          return el;
                        })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span suppressHydrationWarning className="font-display text-3xl font-bold text-white tabular-nums">{sum}</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest">Dockets</span>
                    </div>
                  </div>
                  <div className="flex-1 w-full space-y-3">
                    <div>
                      <div className="text-[11px] font-mono tracking-[0.25em] text-cyan-300">CASE PIPELINE</div>
                      <h3 className="font-display text-lg font-bold text-white">Live status distribution</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {segs.map((sg) => (
                        <div key={sg.key} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] border border-white/10">
                          <span className="flex items-center gap-2 text-slate-300">
                            <i className="w-2.5 h-2.5 rounded-full" style={{ background: sg.color, boxShadow: `0 0 10px ${sg.color}` }} />
                            {sg.key}
                          </span>
                          <span suppressHydrationWarning className="font-mono font-bold text-white">{sg.n}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Department Breakdown */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Department Grievance Distribution</h3>
            <div className="space-y-3">
              {[
                { name: 'Computer Science', color: 'bg-cyan-500' },
                { name: 'Mechanical Engineering', color: 'bg-blue-500' },
                { name: 'School of Law', color: 'bg-purple-500' },
                { name: 'Medical Sciences', color: 'bg-emerald-500' },
                { name: 'Business & Finance', color: 'bg-amber-500' },
              ].map((dept) => {
                const count = complaints.filter((c) => c.assignedDepartment === dept.name).length;
                const pct = totalComplaints > 0 ? (count / totalComplaints) * 100 : 0;
                return (
                  <div key={dept.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">{dept.name}</span>
                      <span className="font-mono text-slate-400">{count} cases</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${dept.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recidivism Tracker - dynamically computed from complaints */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">High Recidivism & Offender Tracker</h3>
              <span className="text-[10px] text-rose-400 font-mono">Multiple Infractions</span>
            </div>
            <div className="space-y-2.5">
              {(() => {
                const map = new Map<string, { name: string; role: string; count: number; activeTier: number; isSuspended: boolean; categories: string[] }>();
                complaints.forEach((c) => {
                  const key = (c.culpritName || '').trim().toLowerCase();
                  if (!key || key === 'unknown') return;
                  const item = map.get(key);
                  if (item) {
                    item.count += 1;
                    if (c.warningTierIssued > item.activeTier) item.activeTier = c.warningTierIssued;
                    if (c.suspensionActive) item.isSuspended = true;
                    if (!item.categories.includes(c.category)) item.categories.push(c.category);
                  } else {
                    map.set(key, {
                      name: c.culpritName,
                      role: c.culpritRole,
                      count: 1,
                      activeTier: c.warningTierIssued || 0,
                      isSuspended: !!c.suspensionActive,
                      categories: [c.category],
                    });
                  }
                });

                const list = Array.from(map.values());
                if (list.length === 0) {
                  return (
                    <div className="py-8 text-center text-slate-500 text-xs">
                      No repeat offenders identified in active grievance records.
                    </div>
                  );
                }

                return list.map((offender) => (
                  <div
                    key={offender.name}
                    className={`p-3 rounded-lg border space-y-1 ${
                      offender.isSuspended
                        ? 'bg-rose-950/30 border-rose-500/40'
                        : offender.activeTier > 0
                        ? 'bg-amber-950/30 border-amber-500/40'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {offender.name} ({offender.role})
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                          offender.isSuspended
                            ? 'bg-rose-500/20 text-rose-300'
                            : offender.activeTier > 0
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {offender.isSuspended
                          ? 'Suspension Enacted'
                          : offender.activeTier > 0
                          ? `Tier ${offender.activeTier} Notice`
                          : `${offender.count} Docket(s)`}
                      </span>
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      {offender.count} complaint(s) logged · Categories: {offender.categories.join(', ')}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Executive Suspension Modal */}
      {selectedExecutiveActionComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-rose-500/50 rounded-xl max-w-lg w-full text-slate-100 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 bg-rose-950/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Ban className="w-5 h-5 text-rose-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Execute Executive Campus Suspension
                  </h3>
                  <p className="text-xs text-rose-300">
                    Docket: {selectedExecutiveActionComplaint.id} · Offender:{' '}
                    {selectedExecutiveActionComplaint.culpritName}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-300 leading-relaxed">
                As Executive Disciplinary Board Chair, you are authorized to enact immediate administrative suspension,
                revoking physical RFID turnstile access and university network credentials pending the formal tribunal hearing.
              </p>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium block">Suspension Duration:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[14, 30, 90].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setSuspensionDays(days)}
                      className={`py-2 rounded-lg border font-semibold ${
                        suspensionDays === days
                          ? 'bg-rose-600 text-white border-rose-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium block">Executive Order Findings & Directives:</label>
                <textarea
                  value={suspensionNote}
                  onChange={(e) => setSuspensionNote(e.target.value)}
                  placeholder="State the formal cause for suspension (e.g., SLA breach escalation, violent conduct in fabrication lab, or repeated predatory behavior)..."
                  rows={3}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 flex justify-between bg-slate-950">
              <button
                onClick={() => setSelectedExecutiveActionComplaint(null)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteSuspension}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Confirm {suspensionDays}-Day Campus Suspension</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
