'use client';

import React from 'react';
import { ShieldCheck, Lock, Timer, GitBranch, Fingerprint } from 'lucide-react';

const Chip: React.FC<{
  className: string;
  icon: React.ReactNode;
  title: string;
  sub: string;
  delay?: string;
}> = ({ className, icon, title, sub, delay = '0s' }) => (
  <div
    className={`absolute z-10 animate-float ${className}`}
    style={{ animationDelay: delay }}
  >
    <div className="flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-xl bg-slate-900/80 border border-cyan-400/25 backdrop-blur-md shadow-[0_10px_40px_-10px_rgba(137,164,130,0.45)]">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400/25 to-violet-500/25 border border-white/10 flex items-center justify-center text-cyan-300">
        {icon}
      </div>
      <div className="leading-tight">
        <div className="text-[11px] font-semibold text-white whitespace-nowrap">{title}</div>
        <div className="text-[10px] text-slate-400 font-mono whitespace-nowrap">{sub}</div>
      </div>
    </div>
  </div>
);

export const AegisShield: React.FC = () => {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  return (
    <div className="relative w-full max-w-[520px] mx-auto aspect-square select-none">
      {/* glow */}
      <div className="absolute inset-10 rounded-full bg-cyan-400/20 blur-3xl" />

      <svg viewBox="0 0 520 520" className="absolute inset-0 w-full h-full overflow-visible">
        <defs>
          <linearGradient id="shieldStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d1edd3" />
            <stop offset="55%" stopColor="#acc5a6" />
            <stop offset="100%" stopColor="#86b3a0" />
          </linearGradient>
          <linearGradient id="shieldFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26402c" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#111b13" stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id="coreGlow" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#89a482" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#89a482" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#89a482" stopOpacity="0" />
            <stop offset="50%" stopColor="#d1edd3" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#89a482" stopOpacity="0" />
          </linearGradient>
          <pattern id="hex" width="28" height="48.5" patternUnits="userSpaceOnUse" patternTransform="scale(0.9)">
            <path
              d="M14 0 L28 8 L28 24.2 L14 32.3 L0 24.2 L0 8 Z M14 32.3 L14 48.5 M28 24.2 L28 40.4 M0 24.2 L0 40.4"
              fill="none"
              stroke="#acc5a6"
              strokeOpacity="0.2"
              strokeWidth="1"
            />
          </pattern>
          <clipPath id="shieldClip">
            <path d="M260 78 C328 106 386 116 426 118 C428 256 398 352 260 440 C122 352 92 256 94 118 C134 116 192 106 260 78 Z" />
          </clipPath>
        </defs>

        {/* outer tick ring */}
        <g className="animate-spin-slower" style={{ transformOrigin: '260px 260px' }}>
          <circle cx="260" cy="260" r="246" fill="none" stroke="#89a482" strokeOpacity="0.18" />
          {ticks.map((i) => {
            const a = (i / ticks.length) * Math.PI * 2;
            const long = i % 6 === 0;
            const r1 = 246;
            const r2 = long ? 234 : 240;
            return (
              <line
                key={i}
                x1={260 + Math.cos(a) * r1}
                y1={260 + Math.sin(a) * r1}
                x2={260 + Math.cos(a) * r2}
                y2={260 + Math.sin(a) * r2}
                stroke={long ? '#d1edd3' : '#acc5a6'}
                strokeOpacity={long ? 0.7 : 0.3}
                strokeWidth={long ? 1.6 : 1}
              />
            );
          })}
        </g>

        {/* dashed orbit with satellites */}
        <g className="animate-spin-slow" style={{ transformOrigin: '260px 260px' }}>
          <circle cx="260" cy="260" r="212" fill="none" stroke="#89a482" strokeOpacity="0.35" strokeDasharray="3 9" />
          <circle cx="260" cy="48" r="6" fill="#89a482" />
          <circle cx="260" cy="48" r="12" fill="none" stroke="#89a482" strokeOpacity="0.5" className="pulse-ring" />
          <circle cx="472" cy="260" r="4.5" fill="#86b3a0" />
          <circle cx="110" cy="410" r="4.5" fill="#d1edd3" />
        </g>

        {/* core glow + shield */}
        <circle cx="260" cy="250" r="170" fill="url(#coreGlow)" />
        <path
          d="M260 78 C328 106 386 116 426 118 C428 256 398 352 260 440 C122 352 92 256 94 118 C134 116 192 106 260 78 Z"
          fill="url(#shieldFill)"
        />
        <g clipPath="url(#shieldClip)">
          <rect x="80" y="70" width="360" height="380" fill="url(#hex)" />
          <g className="scan-sweep">
            <rect x="80" y="70" width="360" height="70" fill="url(#scanGrad)" />
            <line x1="80" y1="140" x2="440" y2="140" stroke="#d1edd3" strokeOpacity="0.9" strokeWidth="1.5" />
          </g>
        </g>
        <path
          d="M260 78 C328 106 386 116 426 118 C428 256 398 352 260 440 C122 352 92 256 94 118 C134 116 192 106 260 78 Z"
          fill="none"
          stroke="url(#shieldStroke)"
          strokeWidth="3"
        />
        <path
          d="M260 104 C316 128 364 136 398 138 C399 250 374 332 260 408 C146 332 121 250 122 138 C156 136 204 128 260 104 Z"
          fill="none"
          stroke="#d1edd3"
          strokeOpacity="0.25"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* emblem: padlock-in-check */}
        <g transform="translate(260 252)">
          <circle r="58" fill="#0e170f" stroke="url(#shieldStroke)" strokeWidth="2" />
          <circle r="58" fill="none" stroke="#89a482" strokeOpacity="0.5" className="pulse-ring" />
          <path d="M-22 -4 V-16 a22 22 0 0 1 44 0 V-4" fill="none" stroke="#d1edd3" strokeWidth="5" strokeLinecap="round" />
          <rect x="-30" y="-6" width="60" height="46" rx="10" fill="url(#shieldStroke)" />
          <path d="M-12 18 l9 9 l17 -17" fill="none" stroke="#0e170f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>

      <Chip
        className="top-[10%] -left-2 sm:-left-8"
        icon={<ShieldCheck className="w-4 h-4" />}
        title="C2PA Verified"
        sub="provenance: authentic"
      />
      <Chip
        className="top-[30%] -right-2 sm:-right-10"
        icon={<Lock className="w-4 h-4" />}
        title="AES-256 Vault"
        sub="end-to-end encrypted"
        delay="1.2s"
      />
      <Chip
        className="bottom-[26%] -left-3 sm:-left-12"
        icon={<Timer className="w-4 h-4" />}
        title="48h SLA Clock"
        sub="auto-escalation armed"
        delay="2.1s"
      />
      <Chip
        className="bottom-[8%] right-0 sm:-right-6"
        icon={<GitBranch className="w-4 h-4" />}
        title="Conflict Bypass"
        sub="HOD accused → Director"
        delay="0.6s"
      />
      <Chip
        className="-top-1 right-[14%]"
        icon={<Fingerprint className="w-4 h-4" />}
        title="Identity Shielded"
        sub="hidden from accused"
        delay="1.7s"
      />
    </div>
  );
};

