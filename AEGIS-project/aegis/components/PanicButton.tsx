'use client';

import React, { useState, useEffect } from 'react';
import { LogOut, EyeOff, ShieldAlert, X } from 'lucide-react';

interface PanicButtonProps {
  onTriggerDecoy?: () => void;
}

export const PanicButton: React.FC<PanicButtonProps> = () => {
  const [isDecoyActive, setIsDecoyActive] = useState(false);

  const executePanicExit = () => {
    // Attempt top window redirection first
    try {
      if (typeof window !== 'undefined') {
        window.location.replace('https://en.wikipedia.org/wiki/Portal:Current_events');
      }
    } catch {
      // In sandboxed iframes where top redirect might be restricted, activate instant decoy disguise
      setIsDecoyActive(true);
    }
    // Also toggle decoy state as instant fallback
    setIsDecoyActive(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Double tap Escape triggers quick exit
      if (e.key === 'Escape') {
        executePanicExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      {/* Floating Panic / Quick Exit Button */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
        <button
          onClick={executePanicExit}
          type="button"
          aria-label="Quick Exit or Panic Button"
          className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white shadow-[0_10px_40px_-8px_rgba(244,63,94,0.75)] border border-rose-300/40 transition-all duration-150 transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 backdrop-blur"
          title="Quick Exit / Emergency Disguise (or press ESC)"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-rose-300 animate-ping group-hover:animate-none" />
          <LogOut className="w-4 h-4 text-white" />
          <span className="text-xs font-bold tracking-wide uppercase whitespace-nowrap">
            Panic / Quick Exit
          </span>
          <kbd className="hidden lg:inline-block ml-1 px-1.5 py-0.5 text-[10px] bg-rose-900/80 rounded border border-rose-600 text-rose-200 font-mono">
            ESC
          </kbd>
        </button>
      </div>

      {/* Instant Decoy Screen overlay for distressed student safety */}
      {isDecoyActive && (
        <div className="fixed inset-0 z-[9999] bg-white text-slate-800 p-8 overflow-y-auto font-sans">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-slate-100 border flex items-center justify-center font-serif font-bold text-slate-700 text-xl">
                  CI
                </div>
                <div>
                  <h1 className="text-lg font-serif font-bold text-slate-900">
                    Crestview Institute of Higher Education
                  </h1>
                  <p className="text-xs text-slate-500">Academic Affairs & Registrar Schedule 2026–2027</p>
                </div>
              </div>
              <button
                onClick={() => setIsDecoyActive(false)}
                className="text-xs text-slate-400 hover:text-slate-600 px-3 py-1 rounded border border-slate-200"
              >
                Return to Workspace
              </button>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-slate-700">
              <h2 className="text-base font-semibold text-slate-900">
                Fall Semester Examination Schedule & Library Hours
              </h2>
              <p>
                The Central Campus Library and Turing Study Pavilion will operate on extended 24-hour schedules
                beginning November 10th. All students must present active RFID identification at card turnstiles.
              </p>
              <table className="w-full text-left border text-xs">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Course / Module</th>
                    <th className="p-2.5">Examination Room</th>
                    <th className="p-2.5">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-600">
                  <tr>
                    <td className="p-2.5 font-mono">Nov 12, 2026</td>
                    <td className="p-2.5">CS 301: Distributed Algorithms</td>
                    <td className="p-2.5">Turing Lecture Hall 1</td>
                    <td className="p-2.5">3 Hours</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono">Nov 14, 2026</td>
                    <td className="p-2.5">ME 420: Fluid Dynamics & Heat Transfer</td>
                    <td className="p-2.5">Engineering Complex B</td>
                    <td className="p-2.5">3 Hours</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono">Nov 17, 2026</td>
                    <td className="p-2.5">LAW 210: Constitutional Jurisprudence</td>
                    <td className="p-2.5">Moot Court Chamber</td>
                    <td className="p-2.5">2.5 Hours</td>
                  </tr>
                </tbody>
              </table>
              <div className="p-4 bg-slate-50 rounded border text-xs text-slate-500">
                Notice: For grade transcript inquiries or course change requests, visit the Registrar&apos;s Office in
                Administration Block Level 2 between 09:00 and 16:00.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
