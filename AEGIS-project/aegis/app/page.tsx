'use client';

import React, { useState, useEffect } from 'react';
import {
  Complaint,
  ProofMedia,
  UserSession,
  WarningTier,
  WarningNoticeDocument,
  CulpritWarningEmail,
} from '@/lib/types';
import {
  INITIAL_COMPLAINTS,
  INITIAL_USERS,
  DEFAULT_GUEST_USER,
  loadStoredComplaints,
  saveStoredComplaints,
  loadActiveSession,
  saveActiveSession,
} from '@/lib/store';
import { TopNav } from '@/components/TopNav';
import { PanicButton } from '@/components/PanicButton';
import { StudentPortal } from '@/components/StudentPortal';
import { HODPortal } from '@/components/HODPortal';
import { DirectorPortal } from '@/components/DirectorPortal';
import { TicketTracker } from '@/components/TicketTracker';
import { ProofInspectionModal } from '@/components/ProofInspectionModal';
import { WarningModal } from '@/components/WarningModal';
import { WarningNoticeModal } from '@/components/WarningNoticeModal';
import { VictimUpliftModal } from '@/components/VictimUpliftModal';
import { RoleSwitcherModal } from '@/components/RoleSwitcherModal';
import { AuthorityLoginModal } from '@/components/AuthorityLoginModal';
import { CreateAccountModal } from '@/components/CreateAccountModal';
import { CulpritEmailModal } from '@/components/CulpritEmailModal';
import { storeProofMedia } from '@/lib/mediaStore';
import { AuroraBackground } from '@/components/landing/AuroraBackground';
import { Hero } from '@/components/landing/Hero';
import { TrustMarquee } from '@/components/landing/TrustMarquee';
import { ProtocolFlow } from '@/components/landing/ProtocolFlow';
import { FeatureGrid } from '@/components/landing/FeatureGrid';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Database,
  Building,
  KeyRound,
  ShieldCheck,
  Scale,
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react';

export default function AegisPlatform() {
  const [currentUser, setCurrentUser] = useState<UserSession>(DEFAULT_GUEST_USER);
  const [activePortal, setActivePortal] = useState<'student' | 'hod' | 'director' | 'tracker'>('student');
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [isClientHydrated, setIsClientHydrated] = useState(false);

  // Modals state
  const [isCreateAccountOpen, setIsCreateAccountOpen] = useState(false);
  const [createAccountMode, setCreateAccountMode] = useState<'register' | 'login'>('register');
  const [inspectingCulpritEmailComplaint, setInspectingCulpritEmailComplaint] = useState<Complaint | null>(null);
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const [isAuthorityLoginModalOpen, setIsAuthorityLoginModalOpen] = useState(false);
  const [authorityLoginRole, setAuthorityLoginRole] = useState<'hod' | 'director'>('hod');
  const [inspectedComplaint, setInspectedComplaint] = useState<Complaint | null>(null);
  const [warningComplaint, setWarningComplaint] = useState<Complaint | null>(null);
  const [viewingNoticeDoc, setViewingNoticeDoc] = useState<{
    complaint: Complaint;
    doc?: WarningNoticeDocument;
  } | null>(null);
  const [upliftTargetComplaint, setUpliftTargetComplaint] = useState<Complaint | null>(null);
  const [trackedId, setTrackedId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronize with real-time storage post-hydration to avoid SSR/client markup divergence
  useEffect(() => {
    try {
      const stored = loadStoredComplaints();
      if (Array.isArray(stored)) {
        stored.forEach((c) => {
          if (c.proof && (c.proof.mediaBase64 || c.proof.previewUrl)) {
            storeProofMedia(c.proof.id, (c.proof.mediaBase64 || c.proof.previewUrl) as string);
          }
        });
        requestAnimationFrame(() => {
          setComplaints(stored);
          if (stored.length > 0) {
            setTrackedId(stored[0].id);
          }
          setIsClientHydrated(true);
        });
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    requestAnimationFrame(() => {
      setIsClientHydrated(true);
    });
  }, []);

  // Sync to local storage on update only after hydration
  useEffect(() => {
    if (isClientHydrated) {
      saveStoredComplaints(complaints);
    }
  }, [complaints, isClientHydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Switch role handler (auto-routes user to their role's relevant dashboard)
  const handleSelectUser = (user: UserSession) => {
    setCurrentUser(user);
    if (user.role === 'student') {
      setActivePortal('student');
    } else if (user.role === 'hod') {
      setActivePortal('hod');
    } else if (user.role === 'director') {
      setActivePortal('director');
    }
    showToast(`Switched identity to ${user.name} (${user.role.toUpperCase()})`);
  };

  // Switch department for HOD simulation
  const handleSwitchDepartment = (dept: 'Computer Science' | 'Mechanical Engineering') => {
    if (dept === 'Computer Science') {
      setCurrentUser(INITIAL_USERS.hod_cs);
    } else {
      setCurrentUser(INITIAL_USERS.hod_mech);
    }
  };

  // Create new complaint with Conflict Bypass & Emergency Routing
  const handleCreateComplaint = async (
    complaintData: Partial<Complaint>,
    proof: ProofMedia
  ): Promise<Complaint> => {
    const isHodCulprit = complaintData.culpritRole === 'HOD';
    const isEmergency = complaintData.isEmergency ?? false;
    const accusedUnknown = complaintData.accusedUnknown ?? false;

    // Direct routing: HOD culprit or Emergency goes to Director
    const assignedToRole: 'hod' | 'director' = isHodCulprit || isEmergency || accusedUnknown ? 'director' : 'hod';
    const escalationReason = isHodCulprit
      ? 'hod_conflict_bypass'
      : accusedUnknown
      ? 'none'
      : isEmergency
      ? 'emergency_express'
      : 'none';

    const hex = Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase();
    const newId = `AEG-2026-${hex}`;
    const now = new Date();
    const slaExpiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();

    const newTicket: Complaint = {
      id: newId,
      reporterId: currentUser.id,
      reporterEmail: currentUser.email,
      reporterDepartment: currentUser.department,
      isAnonymousToCulprit: true,
      category: complaintData.category || 'Harassment',
      culpritName: complaintData.culpritName || 'Unknown',
      culpritRole: complaintData.culpritRole || 'Student',
      culpritDepartment: complaintData.culpritDepartment || currentUser.department,
      culpritEmail: accusedUnknown ? '' : complaintData.culpritEmail ||
        `${(complaintData.culpritName || 'culprit').toLowerCase().replace(/[^a-z0-9]/g, '.')}@crestview.edu`,
      accusedUnknown,
      description: complaintData.description || '',
      location: complaintData.location,
      incidentDate: complaintData.incidentDate || now.toISOString().slice(0, 10),
      isEmergency,
      isHodCulprit,
      status: 'under_review',
      escalationReason,
      assignedToRole,
      assignedDepartment: complaintData.culpritDepartment || currentUser.department,
      warningTierIssued: 0,
      actionNotes: [],
      createdAt: now.toISOString(),
      slaExpiresAt,
      slaBreached: false,
      proof,
      timeline: [
        {
          id: `tl_${Date.now()}_1`,
          stage: 'Submitted & Encrypted',
          timestamp: now.toISOString().replace('T', ' ').slice(0, 16),
          actor: `${currentUser.email} (Reporter)`,
          details: 'Grievance encrypted via AES-256 in university security vault.',
        },
        {
          id: `tl_${Date.now()}_2`,
          stage: 'Advisory Evidence Review Complete',
          timestamp: now.toISOString().replace('T', ' ').slice(0, 16),
          actor: 'AEGIS Security Engine',
          details: proof.scanStatus === 'inconclusive'
            ? 'Automated review was inconclusive. Evidence was accepted for human review; C2PA provenance and metadata were not verified or removed.'
            : 'No strong AI-generation indicators were found. C2PA provenance and metadata were not verified or removed.',
        },
        ...(accusedUnknown
          ? [{ id: `tl_${Date.now()}_3`, stage: 'Assigned Directly to Director', timestamp: now.toISOString().replace('T', ' ').slice(0, 16), actor: 'Routing Engine', details: 'Accused identity is unknown. Routed directly to the Director for investigation and identification.', badge: 'Director Review' }]
          : isHodCulprit
          ? [
              {
                id: `tl_${Date.now()}_3`,
                stage: 'HOD Conflict Bypass Engaged',
                timestamp: now.toISOString().replace('T', ' ').slice(0, 16),
                actor: 'AEGIS Conflict Protection',
                details:
                  'Accused is Department Head. Local HOD portal locked out; routed exclusively to Director.',
                badge: 'Conflict Bypass',
              },
            ]
          : isEmergency
          ? [
              {
                id: `tl_${Date.now()}_3`,
                stage: 'Emergency Express Dispatch',
                timestamp: now.toISOString().replace('T', ' ').slice(0, 16),
                actor: 'Priority Engine',
                details: 'Severe threat flagged. Immediate alert dispatched to Executive Board.',
                badge: 'Express Lane',
              },
            ]
          : [
              {
                id: `tl_${Date.now()}_3`,
                stage: 'Assigned to Department HOD',
                timestamp: now.toISOString().replace('T', ' ').slice(0, 16),
                actor: 'Routing Engine',
                details: `Dispatched to Head of ${complaintData.culpritDepartment || currentUser.department}. 48-Hour SLA started.`,
              },
            ]),
      ],
    };

    if (proof.mediaBase64 || proof.previewUrl) {
      storeProofMedia(proof.id, (proof.mediaBase64 || proof.previewUrl) as string);
    }

    setComplaints((prev) => [newTicket, ...prev]);
    showToast(`Docket ${newId} created & dispatched successfully`);
    return newTicket;
  };

  // Issue 3-Tier Warning & Save Official Notice Document & Email Dispatch
  const handleIssueWarning = (
    complaintId: string,
    tier: WarningTier,
    note: string,
    generatedDocument?: WarningNoticeDocument,
    warningEmail?: CulpritWarningEmail
  ) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
        const probationActive = tier >= 2;
        const suspensionActive = tier === 3;
        const recipient = warningEmail?.recipientEmail || c.culpritEmail;

        const timelineEvent = {
          id: `tl_${Date.now()}`,
          stage: `Tier ${tier} Sanction Notice Generated & Emailed`,
          timestamp: now,
          actor: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
          details:
            `Formally served to ${c.culpritName} (${recipient}) via institutional mail. Directives: ${
              note ||
              (tier === 1
                ? 'Official written warning notice with counseling mandate.'
                : tier === 2
                ? 'Conduct citation placed in permanent academic record; probation active.'
                : 'Immediate 30-day suspension from university grounds enacted.')
            }`,
          badge: `Tier ${tier} Emailed`,
        };

        return {
          ...c,
          warningTierIssued: tier,
          warningNoticeSentAt: new Date().toISOString(),
          warningNoticeRef: generatedDocument?.refNumber,
          warningDocument: generatedDocument,
          culpritWarningEmail: warningEmail,
          probationActive,
          suspensionActive,
          status: 'action_taken',
          actionNotes: [note, ...c.actionNotes],
          timeline: [...c.timeline, timelineEvent],
        };
      })
    );
    showToast(`Official Tier ${tier} Warning Notice document & email dispatched to culprit`);
  };

  // Victim Uplift / Re-escalation (when victim faces repeated incident before resolution)
  const handleUpliftComplaint = (
    complaintId: string,
    recurrenceDescription: string,
    recurrenceDate: string,
    isSevere: boolean
  ) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const newCount = (c.upliftCount || 0) + 1;
        const timelineEvent = {
          id: `tl_${Date.now()}`,
          stage: `VICTIM RECURRENCE UPLIFT #${newCount}`,
          timestamp: now,
          actor: `${currentUser.email} (Complainant)`,
          details: `Victim reported recurring harassment on ${recurrenceDate}: "${recurrenceDescription}". Immediately elevated to Director & Executive Board for rapid intervention.`,
          badge: 'Recurrence Uplift',
        };

        return {
          ...c,
          isUplifted: true,
          upliftCount: newCount,
          lastUpliftedAt: new Date().toISOString(),
          recurrenceNotes: [recurrenceDescription, ...(c.recurrenceNotes || [])],
          status: 'escalated',
          escalationReason: 'victim_recurrence_uplift',
          assignedToRole: 'director',
          timeline: [...c.timeline, timelineEvent],
        };
      })
    );
    setUpliftTargetComplaint(null);
    showToast(`Grievance ${complaintId} successfully uplifted and escalated to Executive Board`);
  };

  // Executive Suspension
  const handleExecutiveSuspension = (complaintId: string, days: number, reason: string) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
        return {
          ...c,
          warningTierIssued: 3,
          suspensionActive: true,
          suspensionDays: days,
          suspensionReason: reason.trim(),
          suspensionIssuedAt: now,
          status: 'action_taken',
          actionNotes: [`Executive Order: ${days}-Day Suspension enacted. ${reason}`, ...c.actionNotes],
          timeline: [
            ...c.timeline,
            {
              id: `tl_${Date.now()}`,
              stage: 'Executive Campus Suspension Enacted',
              timestamp: now,
              actor: `${currentUser.name} (Disciplinary Board Chair)`,
              details: `Immediate ${days}-day administrative suspension from university grounds and network access. Summoned to Board of Trustees.`,
              badge: `${days}-Day Ban`,
            },
          ],
        };
      })
    );
    showToast(`Executive ${days}-day suspension enacted for docket ${complaintId}`);
  };

  // Resolve Complaint
  const handleResolveComplaint = (complaintId: string, note: string) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
        return {
          ...c,
          status: 'resolved',
          actionNotes: [note, ...c.actionNotes],
          timeline: [
            ...c.timeline,
            {
              id: `tl_${Date.now()}`,
              stage: 'Grievance Resolved',
              timestamp: now,
              actor: `${currentUser.name}`,
              details: note,
              badge: 'Resolved',
            },
          ],
        };
      })
    );
    showToast(`Docket ${complaintId} marked resolved`);
  };

  const handleCancelComplaint = (complaintId: string, reason: string) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setComplaints((prev) => prev.map((c) => c.id !== complaintId ? c : ({
      ...c, status: 'rejected', cancellationReason: reason,
      actionNotes: [reason, ...c.actionNotes],
      timeline: [...c.timeline, { id: `tl_${Date.now()}`, stage: 'Complaint Cancelled', timestamp: now, actor: `${currentUser.name} (${currentUser.role.toUpperCase()})`, details: reason, badge: 'Cancelled' }],
    })));
    showToast(`Docket ${complaintId} cancelled and reporter notified`);
  };

  const handleIdentifyAccused = (complaintId: string, name: string, role: Complaint['culpritRole'], department: string, email: string) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setComplaints((prev) => prev.map((c) => c.id !== complaintId ? c : ({
      ...c, culpritName: name, culpritRole: role, culpritDepartment: department, culpritEmail: email,
      accusedUnknown: false, isHodCulprit: role === 'HOD', status: 'under_review', assignedToRole: 'director', assignedDepartment: department,
      timeline: [...c.timeline, { id: `tl_${Date.now()}`, stage: 'Accused Identity Established', timestamp: now, actor: currentUser.name, details: `Accused identified as ${name} (${role}, ${department}). Director review continues; disciplinary action is now available.`, badge: 'Identity Established' }],
    })));
    showToast(`Accused identity recorded for ${complaintId}`);
  };

  const handleDirectorStatusUpdate = (complaintId: string, status: Complaint['status'], note: string) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setComplaints((prev) => prev.map((c) => c.id !== complaintId ? c : ({
      ...c, status, actionNotes: [note, ...c.actionNotes],
      timeline: [...c.timeline, { id: `tl_${Date.now()}`, stage: `Director Status Update: ${status.replace('_', ' ')}`, timestamp: now, actor: currentUser.name, details: note, badge: 'Director Update' }],
    })));
    showToast(`Director updated docket ${complaintId}`);
  };

  // 48-Hour Inaction SLA Auto-Escalation Simulation
  const handleSimulate48HourAdvance = () => {
    let breachedAny = false;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);

    setComplaints((prev) =>
      prev.map((c) => {
        // If ticket is under review and not yet breached
        if (!c.slaBreached && (c.status === 'under_review' || c.status === 'submitted')) {
          breachedAny = true;
          return {
            ...c,
            slaBreached: true,
            status: 'escalated',
            escalationReason: 'sla_breach_48h',
            assignedToRole: 'director',
            timeline: [
              ...c.timeline,
              {
                id: `tl_${Date.now()}`,
                stage: 'SLA BREACH - AUTO-ESCALATED',
                timestamp: now,
                actor: 'System Daemon (48-Hour SLA Engine)',
                details:
                  'CRITICAL: Inaction threshold of 48 hours elapsed with zero departmental resolution. Auto-escalated to Disciplinary Board Director.',
                badge: 'SLA BREACH',
              },
            ],
          };
        }
        return c;
      })
    );

    if (breachedAny) {
      showToast('Simulated +48 Hours: Inactive dockets auto-escalated to Director Master Dashboard!');
    } else {
      showToast('Simulated +48 Hours: All pending dockets are already escalated or resolved.');
    }
  };

  const handleExitAuthoritySession = () => {
    const activeStudent = loadActiveSession();
    setCurrentUser(activeStudent || DEFAULT_GUEST_USER);
    setActivePortal('student');
    showToast('Exited authority session. Returned to Public Grievance Portal');
  };

  const handleLogOut = () => {
    saveActiveSession(null);
    setCurrentUser(DEFAULT_GUEST_USER);
    setActivePortal('student');
    showToast('Signed out of complainant profile');
  };

  const handleAccountSuccess = (session: UserSession) => {
    saveActiveSession(session);
    setCurrentUser(session);
    setIsCreateAccountOpen(false);
    setActivePortal('student');
    showToast(`Welcome, ${session.name}! Complainant account active.`);
  };

  const handleAuthorityLogin = (session: UserSession) => {
    setCurrentUser(session);
    if (session.role === 'hod') {
      setActivePortal('hod');
    } else {
      setActivePortal('director');
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    showToast(`Authority Authenticated: Logged in as ${session.name}`);
  };

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Ambient aurora + trust-network canvas */}
      <AuroraBackground />

      {/* Top Navigation conforming to Top Bar Contract */}
      <TopNav
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        currentUser={currentUser}
        onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)}
        onExitAuthoritySession={handleExitAuthoritySession}
        onOpenCreateAccount={(mode) => {
          setCreateAccountMode(mode || 'register');
          setIsCreateAccountOpen(true);
        }}
        onLogOut={handleLogOut}
      />

      {/* Omnipresent Floating Panic / Quick Exit Button */}
      <PanicButton />

      {/* Real-time Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-4 sm:left-6 z-50 max-w-sm overflow-hidden rounded-xl bg-slate-900/90 border border-cyan-400/40 text-cyan-100 text-xs shadow-[0_20px_60px_-15px_rgba(137,164,130,0.5)] animate-fade-in backdrop-blur-xl">
          <div className="p-3.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 text-slate-950" />
            </div>
            <span className="leading-relaxed">{toastMessage}</span>
          </div>
          <div className="h-0.5 bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 origin-left animate-[toastbar_4s_linear_forwards]" />
          <style>{`@keyframes toastbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}`}</style>
        </div>
      )}

      {/* Main Workspace Canvas with Fixed Padding & Spacing */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 space-y-12">
        {activePortal === 'student' && (
          <>
            <Hero
              complaints={complaints}
              onStartFiling={() =>
                document.getElementById('file-grievance')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              onTrack={() => setActivePortal('tracker')}
            />
            <TrustMarquee />
            <div id="file-grievance" className="scroll-mt-28">
              <StudentPortal
                currentUser={currentUser}
                complaints={complaints}
                onCreateComplaint={handleCreateComplaint}
                onInspectProof={(c) => setInspectedComplaint(c)}
                onSelectTrackId={(id) => {
                  setTrackedId(id);
                  setActivePortal('tracker');
                }}
                onOpenUpliftModal={(c) => setUpliftTargetComplaint(c)}
                onViewWarningNotice={(c) => setViewingNoticeDoc({ complaint: c, doc: c.warningDocument })}
                onInspectCulpritEmail={(c) => setInspectingCulpritEmailComplaint(c)}
                onOpenCreateAccount={(mode) => {
                  setCreateAccountMode(mode || 'register');
                  setIsCreateAccountOpen(true);
                }}
                onLogOut={handleLogOut}
              />
            </div>
            <ProtocolFlow />
            <FeatureGrid />
          </>
        )}

        {activePortal === 'hod' && (
          <HODPortal
            currentUser={currentUser}
            complaints={complaints}
            onInspectProof={(c) => setInspectedComplaint(c)}
            onOpenWarningModal={(c) => setWarningComplaint(c)}
            onResolveComplaint={handleResolveComplaint}
            onCancelComplaint={handleCancelComplaint}
            onSwitchDepartment={handleSwitchDepartment}
            onViewGeneratedNotice={(c) => setViewingNoticeDoc({ complaint: c, doc: c.warningDocument })}
            onInspectCulpritEmail={(c) => setInspectingCulpritEmailComplaint(c)}
          />
        )}

        {activePortal === 'director' && (
          <DirectorPortal
            currentUser={currentUser}
            complaints={complaints}
            onInspectProof={(c) => setInspectedComplaint(c)}
            onOpenWarningModal={(c) => setWarningComplaint(c)}
            onExecutiveSuspension={handleExecutiveSuspension}
            onCancelComplaint={handleCancelComplaint}
            onIdentifyAccused={handleIdentifyAccused}
            onUpdateStatus={handleDirectorStatusUpdate}
            onSimulate48HourAdvance={handleSimulate48HourAdvance}
            onViewGeneratedNotice={(c) => setViewingNoticeDoc({ complaint: c, doc: c.warningDocument })}
            onInspectCulpritEmail={(c) => setInspectingCulpritEmailComplaint(c)}
          />
        )}

        {activePortal === 'tracker' && (
          <TicketTracker
            complaints={complaints}
            initialSelectedId={trackedId}
            onInspectProof={(c) => setInspectedComplaint(c)}
            onViewWarningNotice={(c) => setViewingNoticeDoc({ complaint: c, doc: c.warningDocument })}
            onInspectCulpritEmail={(c) => setInspectingCulpritEmailComplaint(c)}
          />
        )}
      </main>

      {/* Official Institutional Authority Login Footer */}
      <footer className="relative z-10 mt-12 border-t border-white/10 bg-[#070d08]/80 backdrop-blur-xl text-xs text-slate-400">
        <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Authority gateway */}
          <div className="gradient-border relative flex flex-col lg:flex-row items-center justify-between gap-5 p-5 rounded-2xl bg-white/[0.03]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-700/60 to-slate-900 border border-white/10 flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="font-display text-sm font-semibold text-white flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  Institutional Disciplinary Administration
                </div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                  Restricted · Requires Verified Credentials
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAuthorityLoginRole('hod');
                  setIsAuthorityLoginModalOpen(true);
                }}
                className="group px-4 py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-slate-100 border border-purple-400/30 hover:border-purple-300/70 text-xs font-semibold transition-all flex items-center gap-2 hover:shadow-[0_0_30px_-6px_rgba(134,179,160,0.7)]"
              >
                <Building className="w-4 h-4 text-purple-300" />
                <span>HOD Login</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthorityLoginRole('director');
                  setIsAuthorityLoginModalOpen(true);
                }}
                className="group px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-slate-100 border border-rose-400/30 hover:border-rose-300/70 text-xs font-semibold transition-all flex items-center gap-2 hover:shadow-[0_0_30px_-6px_rgba(244,63,94,0.7)]"
              >
                <Scale className="w-4 h-4 text-rose-300" />
                <span>Director Login</span>
              </button>
            </div>
          </div>

          {/* Bottom Compliance & Provenance Summary */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-slate-950" />
              </div>
              <span className="font-display font-bold text-slate-200 tracking-wide">AEGIS</span>
              <span className="hidden sm:inline">·</span>
              <span>Crestview Institute Institutional Anti-Bullying Protocol</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">Title IX Compliant</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
              <span>C2PA Hardware Provenance</span>
              <span>AES-256 Vault Encryption</span>
              <span>Departmental Isolation</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {isAuthorityLoginModalOpen && (
        <AuthorityLoginModal
          initialRole={authorityLoginRole}
          onClose={() => setIsAuthorityLoginModalOpen(false)}
          onLoginSuccess={(session) => {
            handleAuthorityLogin(session);
            setIsAuthorityLoginModalOpen(false);
          }}
        />
      )}

      {isCreateAccountOpen && (
        <CreateAccountModal
          initialMode={createAccountMode}
          onClose={() => setIsCreateAccountOpen(false)}
          onSuccess={handleAccountSuccess}
        />
      )}

      {inspectingCulpritEmailComplaint && (
        <CulpritEmailModal
          complaint={inspectingCulpritEmailComplaint}
          emailData={inspectingCulpritEmailComplaint.culpritWarningEmail}
          onClose={() => setInspectingCulpritEmailComplaint(null)}
        />
      )}

      {isRoleSwitcherOpen && (
        <RoleSwitcherModal
          currentUser={currentUser}
          onSelectUser={handleSelectUser}
          onClose={() => setIsRoleSwitcherOpen(false)}
        />
      )}

      {inspectedComplaint && (
        <ProofInspectionModal
          proof={inspectedComplaint.proof}
          complaintId={inspectedComplaint.id}
          onClose={() => setInspectedComplaint(null)}
        />
      )}

      {warningComplaint && (
        <WarningModal
          complaint={warningComplaint}
          onClose={() => setWarningComplaint(null)}
          onIssueWarning={handleIssueWarning}
          onViewGeneratedNotice={(complaint, doc) => {
            setWarningComplaint(null);
            setViewingNoticeDoc({ complaint, doc });
          }}
          onInspectCulpritEmail={(complaint, email) => {
            setWarningComplaint(null);
            setInspectingCulpritEmailComplaint(complaint);
          }}
        />
      )}

      {viewingNoticeDoc && (
        <WarningNoticeModal
          complaint={viewingNoticeDoc.complaint}
          document={viewingNoticeDoc.doc}
          onClose={() => setViewingNoticeDoc(null)}
        />
      )}

      {upliftTargetComplaint && (
        <VictimUpliftModal
          complaint={upliftTargetComplaint}
          onClose={() => setUpliftTargetComplaint(null)}
          onConfirmUplift={handleUpliftComplaint}
        />
      )}
    </div>
  );
}
