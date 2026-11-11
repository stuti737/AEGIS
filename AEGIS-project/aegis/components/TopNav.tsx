'use client';

import React from 'react';
import { UserSession } from '@/lib/types';
import { Shield, ShieldAlert, User, ChevronDown, UserPlus, LogIn, LogOut, Lock } from 'lucide-react';

interface TopNavProps {
  activePortal: 'student' | 'hod' | 'director' | 'tracker';
  setActivePortal: (portal: 'student' | 'hod' | 'director' | 'tracker') => void;
  currentUser: UserSession;
  onExitAuthoritySession: () => void;
  onOpenCreateAccount?: (mode?: 'register' | 'login') => void;
  onLogOut?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activePortal,
  setActivePortal,
  currentUser,
  onExitAuthoritySession,
  onOpenCreateAccount,
  onLogOut,
}) => {
  const isAuthoritySession = currentUser.role === 'hod' || currentUser.role === 'director';
  const isGuest = currentUser.id === 'usr_guest_unregistered';

  return (
    <header className="sticky top-0 z-40 bg-[#0c130d]/70 backdrop-blur-2xl border-b border-white/10 text-slate-100 shadow-[0_10px_40px_-20px_rgba(137,164,130,0.35)] relative">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
      {/* Authority Active Banner (Only visible when HOD or Director has logged in via footer) */}
      {isAuthoritySession && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-300 font-medium max-w-2xl truncate">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>
              Authorized Disciplinary Session:{' '}
              <strong className="text-white">{currentUser.name}</strong> (
              {currentUser.role === 'hod' ? `HOD ${currentUser.department}` : 'Executive Disciplinary Board / Director'}
              )
            </span>
          </div>
          <button
            onClick={onExitAuthoritySession}
            className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-[11px] font-semibold transition-colors"
          >
            ← Exit to Public Grievance Portal
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark (single line, pure grievance portal branding) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActivePortal('student')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-md"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 flex items-center justify-center shadow-[0_0_24px_-2px_rgba(137,164,130,0.7)]">
              <span className="absolute inset-0 rounded-xl border border-cyan-300/60 pulse-ring" />
              <Shield className="w-5 h-5 text-slate-950 stroke-[2.4] relative" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-[0.18em] text-white whitespace-nowrap">
                AEGIS
              </span>
              <span className="hidden xl:inline-block ml-3 text-[11px] text-slate-400 font-normal tracking-wide">
                Institutional Grievance & Anti-Bullying Platform
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Navigation Links (Clean public platform tabs: Lodge, Track, Architecture) */}
        <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
          <button
            onClick={() => setActivePortal('student')}
            className={`whitespace-nowrap transition-all px-3.5 py-1.5 rounded-full border ${
              activePortal === 'student'
                ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200 font-semibold shadow-[0_0_20px_-6px_rgba(137,164,130,0.7)]'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Confidential Grievance Portal
          </button>

          <button
            onClick={() => setActivePortal('tracker')}
            className={`whitespace-nowrap transition-all px-3.5 py-1.5 rounded-full border ${
              activePortal === 'tracker'
                ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200 font-semibold shadow-[0_0_20px_-6px_rgba(137,164,130,0.7)]'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Track Docket Status
          </button>

          {isAuthoritySession && (
            <button
              onClick={() => setActivePortal(currentUser.role === 'hod' ? 'hod' : 'director')}
              className={`whitespace-nowrap transition-all px-3.5 py-1.5 rounded-full border ${
                activePortal === 'hod' || activePortal === 'director'
                  ? 'border-amber-400/50 bg-amber-400/10 text-amber-200 font-semibold shadow-[0_0_20px_-6px_rgba(251,191,36,0.7)]'
                  : 'border-transparent text-amber-400/80 hover:text-amber-200 hover:bg-white/5'
              }`}
            >
              {currentUser.role === 'hod' ? 'Department Review (HOD)' : 'Executive Disciplinary Tribunal'}
            </button>
          )}
        </nav>

        {/* Zone 3: Account Actions / Identity */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isAuthoritySession ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-300">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <div className="text-left hidden sm:block">
                <div className="font-semibold text-white leading-tight truncate max-w-[130px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-amber-400 font-mono">
                  {currentUser.role.toUpperCase()}
                </div>
              </div>
            </div>
          ) : isGuest ? (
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
                <span className="hidden sm:inline">Sign In</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300">
                <div className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0 font-bold text-xs">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="font-semibold text-slate-100 leading-tight truncate max-w-[130px]">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-cyan-400 truncate max-w-[130px]">
                    {currentUser.isAnonymous ? 'Anonymous session' : currentUser.department}
                  </div>
                </div>
              </div>

              {onLogOut && (
                <button
                  type="button"
                  onClick={onLogOut}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
                  title={currentUser.isAnonymous ? 'End this anonymous session; this browser may lose access to its cases' : 'Sign Out of Complainant Account'}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile sub-nav strip */}
      <div className="md:hidden border-t border-slate-800 bg-slate-900/90 px-4 py-2 flex items-center justify-between text-xs overflow-x-auto gap-3">
        <button
          onClick={() => setActivePortal('student')}
          className={`whitespace-nowrap px-3 py-1 rounded ${
            activePortal === 'student' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400'
          }`}
        >
          File Grievance
        </button>
        <button
          onClick={() => setActivePortal('tracker')}
          className={`whitespace-nowrap px-3 py-1 rounded ${
            activePortal === 'tracker' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400'
          }`}
        >
          Track Docket
        </button>
      </div>
    </header>
  );
};

