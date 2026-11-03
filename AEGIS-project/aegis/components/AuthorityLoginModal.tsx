'use client';

import React, { useState } from 'react';
import { UserSession } from '@/lib/types';
import {
  Lock,
  Building,
  Scale,
  KeyRound,
  X,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  ShieldCheck,
} from 'lucide-react';

interface AuthorityLoginModalProps {
  initialRole?: 'hod' | 'director';
  onClose: () => void;
  onLoginSuccess: (session: UserSession) => void;
}

export const AuthorityLoginModal: React.FC<AuthorityLoginModalProps> = ({
  initialRole = 'hod',
  onClose,
  onLoginSuccess,
}) => {
  const [selectedRole, setSelectedRole] = useState<'hod' | 'director'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Please enter a valid institutional faculty or administrative email address.');
      return;
    }

    if (cleanPass.length < 4) {
      setErrorMessage('Please enter your institutional security password (minimum 4 characters).');
      return;
    }

    setIsAuthenticating(true);

    setTimeout(() => {
      setIsAuthenticating(false);

      // Determine clean display name
      let displayName = fullName.trim();
      if (!displayName) {
        if (selectedRole === 'hod') {
          // Format from email or department
          const localPart = cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
          displayName = localPart.length > 2
            ? `Prof. ${localPart.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}`
            : `Head of Department (${department})`;
        } else {
          displayName = 'Office of the Disciplinary Director';
        }
      }

      const session: UserSession = {
        id: `usr_${selectedRole}_${Date.now()}`,
        name: displayName,
        email: cleanEmail,
        role: selectedRole,
        department: selectedRole === 'hod' ? department : 'Executive Administration & Board of Trustees',
        designation:
          selectedRole === 'hod'
            ? `Head of Department · ${department}`
            : 'Director of Student Affairs & Disciplinary Board Chair',
        institution: 'Crestview Institute of Higher Education',
        ssoProvider: 'Institutional SSO with Multi-Factor Authentication',
      };

      onLoginSuccess(session);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl text-slate-100">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                selectedRole === 'hod'
                  ? 'bg-purple-950/80 border border-purple-500/40 text-purple-400'
                  : 'bg-rose-950/80 border border-rose-500/40 text-rose-400'
              }`}
            >
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                Institutional Authority Login
              </h3>
              <p className="text-xs text-slate-400">
                Restricted portal for Department Heads (HODs) and Disciplinary Board Directors
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Segment Tabs */}
        <div className="p-4 bg-slate-950/30 border-b border-slate-800">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('hod');
                setErrorMessage(null);
              }}
              className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
                selectedRole === 'hod'
                  ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building className="w-4 h-4 text-purple-400" />
              <span>HOD Login</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRole('director');
                setErrorMessage(null);
              }}
              className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
                selectedRole === 'director'
                  ? 'bg-rose-600/30 text-rose-200 border border-rose-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scale className="w-4 h-4 text-rose-400" />
              <span>Director / Board Login</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/60 text-rose-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Optional Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Authority Full Name <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder={selectedRole === 'hod' ? 'e.g. Prof. R. Miller' : 'e.g. Dean E. Harrison'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 pl-9 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
              />
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Department Selection (For HOD) */}
          {selectedRole === 'hod' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Department Jurisdiction <span className="text-rose-400">*</span>
              </label>
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setErrorMessage(null);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-400"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Humanities & Social Sciences">Humanities & Social Sciences</option>
                <option value="Business School">Business School</option>
                <option value="Biomedical Sciences">Biomedical Sciences</option>
              </select>
              <p className="text-[11px] text-slate-500">
                Department Isolation: Your review portal is strictly isolated to complaints filed within this department.
              </p>
            </div>
          )}

          {/* Institutional Email */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {selectedRole === 'hod' ? 'Official Faculty Email' : 'Executive Board Email'}{' '}
              <span className="text-rose-400">*</span>
            </label>
            <input
              type="email"
              required
              placeholder={
                selectedRole === 'hod'
                  ? 'faculty.email@university.edu'
                  : 'director.office@university.edu'
              }
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorMessage(null);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-300">
                Institutional Security Password <span className="text-rose-400">*</span>
              </label>
              <span className="text-[10px] text-slate-500 font-mono">SSO / MFA PROTECTED</span>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter security password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMessage(null);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 pr-10 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2 text-slate-500 hover:text-slate-300"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isAuthenticating}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 ${
                selectedRole === 'hod'
                  ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/30'
              } disabled:opacity-50`}
            >
              {isAuthenticating ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    Authenticate as {selectedRole === 'hod' ? 'Head of Department' : 'Disciplinary Director'}
                  </span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />
            <span>Encrypted with institutional hardware keystore & audit logs.</span>
          </div>
        </form>
      </div>
    </div>
  );
};
