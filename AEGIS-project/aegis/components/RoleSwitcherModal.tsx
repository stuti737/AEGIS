'use client';

import React from 'react';
import { UserSession } from '@/lib/types';
import { INITIAL_USERS } from '@/lib/store';
import {
  X,
  UserCheck,
  ShieldAlert,
  Building,
  GraduationCap,
  KeyRound,
  CheckCircle,
} from 'lucide-react';

interface RoleSwitcherModalProps {
  currentUser: UserSession;
  onSelectUser: (user: UserSession) => void;
  onClose: () => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({
  currentUser,
  onSelectUser,
  onClose,
}) => {
  const users = Object.values(INITIAL_USERS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-xl w-full overflow-hidden text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Departmental Role & Access Management
              </h3>
              <p className="text-xs text-slate-400">
                Switch user identity to test departmental isolation and administrative authority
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

        {/* User List */}
        <div className="p-5 space-y-3">
          {users.map((user) => {
            const isSelected = user.id === currentUser.id;

            return (
              <div
                key={user.id}
                onClick={() => {
                  onSelectUser(user);
                  onClose();
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/60 ring-1 ring-cyan-500/40'
                    : 'bg-slate-800/40 border-slate-700/70 hover:bg-slate-800/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-cyan-400 shrink-0 font-bold text-sm">
                    {user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{user.name}</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.2 rounded border ${
                          user.role === 'student'
                            ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                            : user.role === 'hod'
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {user.role.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">{user.designation}</div>
                    <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <span>{user.email}</span>
                      <span>·</span>
                      <span className="text-cyan-400">{user.department}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {isSelected ? (
                    <div className="flex items-center gap-1 text-cyan-400 text-xs font-medium">
                      <CheckCircle className="w-4 h-4" />
                      <span>Active</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 hover:text-slate-200">Switch</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Security Isolation Notice */}
        <div className="p-4 mx-5 mb-5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-400 leading-relaxed space-y-1">
          <div className="font-semibold text-slate-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            Enforced Security Policies:
          </div>
          <div>
            • <strong>Student:</strong> Strictly views own filed grievances. Zero admin access.
          </div>
          <div>
            • <strong>HOD:</strong> Scoped exclusively to assigned department. Complaints where the HOD is
            the culprit are automatically bypassed and invisible to the HOD.
          </div>
          <div>
            • <strong>Director:</strong> Master institutional dashboard with 48h SLA auto-escalation
            inbox and executive suspension authority.
          </div>
        </div>
      </div>
    </div>
  );
};
