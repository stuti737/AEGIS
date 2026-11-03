'use client';

import React, { useState } from 'react';
import { Complaint, ComplaintStatus } from '@/lib/types';
import { getSlaInfo } from '@/lib/store';
import {
  Search,
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Lock,
  FileText,
  Scale,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  Mail,
} from 'lucide-react';

interface TicketTrackerProps {
  complaints: Complaint[];
  initialSelectedId?: string;
  onInspectProof: (complaint: Complaint) => void;
  onViewWarningNotice?: (complaint: Complaint) => void;
  onInspectCulpritEmail?: (complaint: Complaint) => void;
}

export const TicketTracker: React.FC<TicketTrackerProps> = ({
  complaints,
  initialSelectedId,
  onInspectProof,
  onViewWarningNotice,
  onInspectCulpritEmail,
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchId, setSearchId] = useState(initialSelectedId || '');

  // Active ticket is determined by user selection, or prop initialSelectedId, or the first complaint
  const effectiveId = activeId ?? (initialSelectedId || (complaints[0]?.id ?? ''));
  const selectedTicket =
    complaints.find((c) => c.id.toUpperCase() === effectiveId.toUpperCase()) ??
    (complaints.length > 0 ? complaints[0] : null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchId.trim().toUpperCase();
    const found = complaints.find((c) => c.id.toUpperCase() === query);
    if (found) {
      setActiveId(found.id);
    } else {
      alert(`No record found for ID: ${query}. Please verify your grievance reference format (e.g., AEG-2026-XXXX).`);
    }
  };

  const getStageIndex = (status: ComplaintStatus, slaBreached: boolean): number => {
    if (status === 'resolved') return 5;
    if (status === 'action_taken') return 4;
    if (status === 'escalated' || slaBreached) return 4;
    if (status === 'under_review') return 3;
    if (status === 'ai_authenticated') return 2;
    return 1;
  };

  const currentStage = selectedTicket
    ? getStageIndex(selectedTicket.status, selectedTicket.slaBreached)
    : 1;

  const sla = selectedTicket
    ? getSlaInfo(selectedTicket.createdAt, selectedTicket.slaExpiresAt, selectedTicket.slaBreached)
    : null;

  return (
    <div className="space-y-6">
      {/* Top Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100 shadow-sm">
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-white tracking-tight">
              Real-Time Confidential Grievance Tracker
            </h2>
            <p className="text-xs text-slate-400">
              Enter your cryptographically hashed Complaint ID to view live progress, forensic audit state, and official sanctions.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Enter Complaint ID (e.g., AEG-2026-X89B)"
                className="w-full pl-10 pr-4 py-2 text-xs font-mono rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-colors whitespace-nowrap"
            >
              Track Docket
            </button>
          </form>

          {/* Quick preset chips */}
          {complaints.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] text-slate-400">
              <span>Recent active dockets:</span>
              {complaints.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSearchId(c.id);
                    setActiveId(c.id);
                  }}
                  className={`font-mono px-2 py-0.5 rounded border transition-colors ${
                    selectedTicket?.id === c.id
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                >
                  {c.id}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Ticket Dashboard */}
      {selectedTicket ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-100 shadow-sm space-y-6">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-cyan-400 font-bold">
                  {selectedTicket.id}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  {selectedTicket.category} · {selectedTicket.assignedDepartment}
                </span>

                {selectedTicket.isEmergency && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    EMERGENCY EXPRESS
                  </span>
                )}

                {selectedTicket.isHodCulprit && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                    HOD CONFLICT BYPASS
                  </span>
                )}

                {selectedTicket.slaBreached && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    SLA BREACH - AUTO-ESCALATED
                  </span>
                )}
              </div>
              <h3 className="text-base font-semibold text-white">
                Grievance Case: {selectedTicket.category} Incident
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onInspectProof(selectedTicket)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-cyan-400 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Inspect C2PA Proof</span>
              </button>
            </div>
          </div>

          {/* Visual 5-Stage Step-by-Step Progress Tracker */}
          <div className="py-4">
            <div className="relative">
              {/* Connector line */}
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-800 -z-0" />
              <div
                className="absolute top-4 left-0 h-0.5 bg-cyan-500 transition-all duration-500 -z-0"
                style={{
                  width: `${((Math.min(5, currentStage) - 1) / 4) * 100}%`,
                }}
              />

              <div className="grid grid-cols-5 text-center relative z-10">
                {/* Step 1 */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      currentStage >= 1
                        ? 'bg-cyan-500 text-slate-950 ring-4 ring-slate-900 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    1
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-white">Submitted</div>
                  <div className="text-[10px] text-slate-400">AES-256 Vault</div>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      currentStage >= 2
                        ? 'bg-cyan-500 text-slate-950 ring-4 ring-slate-900 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    2
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-white">AI Authenticated</div>
                  <div className="text-[10px] text-slate-400">EXIF Scrubbed</div>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      currentStage >= 3
                        ? 'bg-cyan-500 text-slate-950 ring-4 ring-slate-900 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    3
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-white">Under Review</div>
                  <div className="text-[10px] text-slate-400">
                    {selectedTicket.accusedUnknown || selectedTicket.isHodCulprit ? 'Director Direct' : 'HOD Assessment'}
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      currentStage >= 4
                        ? 'bg-cyan-500 text-slate-950 ring-4 ring-slate-900 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    4
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-white">
                    {selectedTicket.slaBreached ? 'Auto-Escalated' : 'Action Taken'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {selectedTicket.warningTierIssued > 0
                      ? `Tier ${selectedTicket.warningTierIssued} Notice`
                      : 'Tribunal Docket'}
                  </div>
                </div>

                {/* Step 5 */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      currentStage >= 5
                        ? 'bg-emerald-400 text-slate-950 ring-4 ring-slate-900 shadow-md shadow-emerald-400/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    5
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-white">Resolved</div>
                  <div className="text-[10px] text-slate-400">Monitoring Active</div>
                </div>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          {selectedTicket.status === 'rejected' && <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-100"><div className="font-bold text-sm">Complaint cancelled by authority</div><p className="mt-1 text-xs">Reason: {selectedTicket.cancellationReason || selectedTicket.actionNotes[0] || 'No reason provided.'}</p></div>}
          {selectedTicket.accusedUnknown && <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-indigo-100"><div className="font-bold text-sm">Director investigation</div><p className="mt-1 text-xs">Accused identity is unknown; the case is routed directly to the Director. Check the timeline below for status and identity updates.</p></div>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Box 1: Accused Information */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-800 space-y-2">
              <div className="text-slate-400 font-medium">Accused Individual</div>
              <div className="text-sm font-semibold text-white">{selectedTicket.culpritName}</div>
              <div className="text-slate-400">
                Role: <span className="text-slate-200">{selectedTicket.culpritRole}</span>
              </div>
              <div className="text-slate-400">
                Department: <span className="text-slate-200">{selectedTicket.culpritDepartment}</span>
              </div>
              <div className="pt-1 text-[11px] text-emerald-400 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Reporter identity concealed via AES-256</span>
              </div>
            </div>

            {/* Box 2: SLA Status */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-800 space-y-2">
              <div className="text-slate-400 font-medium">48-Hour SLA Tracking</div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-semibold text-white">{sla?.hoursText}</span>
              </div>
              <div className="text-slate-400">
                Created: <span className="text-slate-200">{selectedTicket.createdAt.slice(0, 10)}</span>
              </div>
              <div className="text-slate-400">
                Assigned Authority:{' '}
                <span className="text-slate-200 uppercase font-mono">{selectedTicket.assignedToRole}</span>
              </div>
            </div>

            {/* Box 3: Disciplinary Sanction Status */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-800 space-y-2">
              <div className="text-slate-400 font-medium">Sanction & Warning Status</div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                <Scale className="w-4 h-4" />
                <span>
                  {selectedTicket.warningTierIssued === 0
                    ? 'Pending Sanction Hearing'
                    : selectedTicket.warningTierIssued === 1
                    ? 'Tier 1 Warning Dispatched'
                    : selectedTicket.warningTierIssued === 2
                    ? 'Tier 2 Probation Active'
                    : 'Tier 3 Suspension Enacted'}
                </span>
              </div>
              {selectedTicket.probationActive && (
                <div className="text-amber-300 text-[11px] font-medium">
                  • Offender placed on campus probation
                </div>
              )}
              {selectedTicket.suspensionActive && (
                <div className="text-rose-400 text-[11px] font-medium">
                  • Executive 30-Day Campus Suspension Active
                </div>
              )}
              {selectedTicket.warningTierIssued > 0 && (
                <div className="space-y-1.5 pt-1 border-t border-slate-700/60">
                  {onViewWarningNotice && (
                    <button
                      onClick={() => onViewWarningNotice(selectedTicket)}
                      className="text-[11px] text-amber-300 hover:text-amber-200 underline flex items-center gap-1 font-semibold"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Inspect Official Disciplinary Notice</span>
                    </button>
                  )}

                  {onInspectCulpritEmail && (
                    <button
                      onClick={() => onInspectCulpritEmail(selectedTicket)}
                      className="text-[11px] text-cyan-300 hover:text-cyan-200 underline flex items-center gap-1 font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Inspect Warning Email Served to Culprit ({selectedTicket.culpritEmail})</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Narrative Description */}
          <div className="p-4 rounded-lg bg-slate-800/30 border border-slate-800 space-y-1 text-xs">
            <div className="text-slate-400 font-medium">Incident Narrative on Record:</div>
            <p className="text-slate-200 leading-relaxed">{selectedTicket.description}</p>
          </div>

          {/* Timeline Log */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Immutable Cryptographic Audit Trail
            </h4>
            <div className="space-y-2 text-xs">
              {selectedTicket.timeline.map((event) => (
                <div
                  key={event.id}
                  className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200">{event.stage}</span>
                      {event.badge && (
                        <span className="px-1.5 py-0.2 text-[10px] font-mono rounded bg-slate-800 border border-slate-700 text-cyan-300">
                          {event.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-[11px]">{event.details}</p>
                    <div className="text-[10px] text-slate-500 font-mono">Actor: {event.actor}</div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
                    {event.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-3">
          <FileText className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-sm font-semibold text-slate-300">No Docket Selected</h3>
          <p className="text-xs max-w-sm mx-auto">
            Please enter your valid Complaint ID above to view real-time cryptographic audit trail and disciplinary action status.
          </p>
        </div>
      )}
    </div>
  );
};
