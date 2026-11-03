import { Complaint, UserSession, StudentAccount, WarningTier, ComplaintStatus } from './types';

export const INITIAL_USERS: Record<string, UserSession> = {
  hod_cs: {
    id: 'usr_hod_cs',
    name: 'Head of Department',
    email: 'hod.cs@crestview.edu',
    role: 'hod',
    department: 'Computer Science',
    designation: 'Head of Department · Computer Science',
    institution: 'Crestview Institute of Higher Education',
    ssoProvider: 'Institutional Faculty SSO',
  },
  hod_mech: {
    id: 'usr_hod_mech',
    name: 'Head of Department',
    email: 'hod.mech@crestview.edu',
    role: 'hod',
    department: 'Mechanical Engineering',
    designation: 'Head of Department · Mechanical Engineering',
    institution: 'Crestview Institute of Higher Education',
    ssoProvider: 'Institutional Faculty SSO',
  },
  director: {
    id: 'usr_director',
    name: 'Disciplinary Board Director',
    email: 'director@crestview.edu',
    role: 'director',
    department: 'Executive Administration & Board of Trustees',
    designation: 'Director of Student Affairs & Disciplinary Board Chair',
    institution: 'Crestview Institute of Higher Education',
    ssoProvider: 'Institutional Executive SSO with FIDO2',
  },
};

export const DEFAULT_GUEST_USER: UserSession = {
  id: 'usr_guest_unregistered',
  name: 'Unregistered Complainant',
  email: 'anonymous@crestview.edu',
  role: 'student',
  reporterRole: 'Student',
  department: 'General Campus',
  designation: 'Institutional Complainant (Guest / Anonymous)',
  institution: 'Crestview Institute of Higher Education',
  ssoProvider: 'Public Confidential Access Gateway',
};

// Account & Session storage keys
const ACCOUNTS_STORAGE_KEY = 'aegis_accounts_v1';
const SESSION_STORAGE_KEY = 'aegis_active_session_v1';

export function accountToSession(acc: StudentAccount): UserSession {
  return {
    id: acc.id,
    name: acc.name,
    email: acc.email,
    role: 'student',
    reporterRole: acc.reporterRole || 'Student',
    department: acc.department,
    designation: `${acc.reporterRole || 'Student'} · ID ${acc.studentId}`,
    institution: 'Crestview Institute of Higher Education',
    ssoProvider: 'Institutional Complainant ID SSO',
    avatarUrl: acc.avatarUrl,
  };
}

export function loadStoredAccounts(): StudentAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredAccounts(accounts: StudentAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn('Failed to save accounts to localStorage', e);
  }
}

export function loadActiveSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveActiveSession(session: UserSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch (e) {
    console.warn('Failed to save session to localStorage', e);
  }
}

// Real-time grievance store (starts completely clean with no dummy data)
export const INITIAL_COMPLAINTS: Complaint[] = [];

// Helper to calculate hours remaining or elapsed
export function getSlaInfo(createdAt: string, slaExpiresAt: string, slaBreached: boolean) {
  const now = new Date();
  const expires = new Date(slaExpiresAt);
  const diffMs = expires.getTime() - now.getTime();
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  if (slaBreached || diffMs <= 0) {
    const elapsedOverdue = Math.abs(Math.round((now.getTime() - expires.getTime()) / (1000 * 60 * 60)));
    return {
      isBreached: true,
      hoursText: `Breached (${elapsedOverdue}h overdue)`,
      badgeColor: 'text-rose-600 bg-rose-50 border-rose-200',
      percentRemaining: 0,
    };
  }

  const totalWindow = 48;
  const remaining = Math.max(0, diffHours);
  const percent = Math.min(100, Math.max(0, Math.round((remaining / totalWindow) * 100)));

  return {
    isBreached: false,
    hoursText: `${remaining}h remaining`,
    badgeColor: remaining <= 12 ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-slate-600 bg-slate-50 border-slate-200',
    percentRemaining: percent,
  };
}

// In-browser real-time storage sync helper
const STORAGE_KEY = 'aegis_complaints_realtime_v2';

export function loadStoredComplaints(): Complaint[] {
  if (typeof window === 'undefined') return [];
  try {
    try {
      localStorage.removeItem('aegis_complaints_db_v1');
    } catch {
      // Ignore
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredComplaints(complaints: Complaint[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  } catch (err) {
    console.warn('LocalStorage quota notice:', err);
    try {
      const sanitized = complaints.map((c) => {
        if (c.proof && c.proof.mediaBase64 && c.proof.mediaBase64.length > 200000) {
          const { mediaBase64, ...restProof } = c.proof;
          return {
            ...c,
            proof: restProof,
          };
        }
        return c;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // In-memory retains full data
    }
  }
}
