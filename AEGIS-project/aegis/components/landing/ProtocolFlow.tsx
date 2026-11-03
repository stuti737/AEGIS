'use client';

import React from 'react';
import { Reveal, SpotCard } from './hooks';
import { FileText, ScanSearch, Route, Timer, Gavel } from 'lucide-react';

const STEPS = [
  { icon: FileText, title: 'Report', desc: 'Lodge a grievance with evidence. Your identity is sealed from the accused.', tone: 'from-cyan-400 to-sky-500' },
  { icon: ScanSearch, title: 'AI Forensics', desc: 'Deepfake, synthetic-media and C2PA tamper checks. EXIF/GPS is scrubbed.', tone: 'from-sky-400 to-indigo-500' },
  { icon: Route, title: 'Smart Routing', desc: 'HOD by default. Director directly if the HOD is accused or it is an emergency.', tone: 'from-indigo-400 to-violet-500' },
  { icon: Timer, title: '48h SLA Clock', desc: 'No action? The case auto-escalates to the Disciplinary Board.', tone: 'from-violet-400 to-fuchsia-500' },
  { icon: Gavel, title: 'Sanction & Close', desc: '3-tier notices, official documents and email served to the accused.', tone: 'from-fuchsia-400 to-rose-500' },
];

const RoutingDiagram: React.FC = () => (
  <svg viewBox="0 0 920 335" className="w-full h-auto">
    <defs>
      <linearGradient id="routeA" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="920" y2="0">
        <stop offset="0%" stopColor="#89a482" />
        <stop offset="100%" stopColor="#89a482" />
      </linearGradient>
      <linearGradient id="routeB" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="800" y2="0">
        <stop offset="0%" stopColor="#86b3a0" />
        <stop offset="100%" stopColor="#fb7185" />
      </linearGradient>
      <filter id="glowF" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* paths */}
    <path id="p-main1" d="M150 110 H300" stroke="url(#routeA)" strokeWidth="2.5" fill="none" className="flow-line" />
    <path id="p-main2" d="M440 110 H590" stroke="url(#routeA)" strokeWidth="2.5" fill="none" className="flow-line" />
    <path id="p-main3" d="M730 110 H770" stroke="url(#routeA)" strokeWidth="2.5" fill="none" className="flow-line" />
    <path id="p-bypass" d="M370 150 C 370 300, 800 300, 800 150" stroke="url(#routeB)" strokeWidth="2.5" fill="none" className="flow-line" />
    <path id="p-sla" d="M660 70 C 660 10, 800 10, 800 70" stroke="#fbbf24" strokeWidth="2" fill="none" className="flow-line" opacity="0.9" />

    {/* packets */}
    <circle r="5" fill="#d1edd3" filter="url(#glowF)">
      <animateMotion dur="3s" repeatCount="indefinite" path="M150 110 H590" />
    </circle>
    <circle r="5" fill="#f9a8d4" filter="url(#glowF)">
      <animateMotion dur="4.2s" begin="1s" repeatCount="indefinite" path="M370 150 C 370 300, 800 300, 800 150" />
    </circle>
    <circle r="4.5" fill="#fde68a" filter="url(#glowF)">
      <animateMotion dur="3.4s" begin="0.5s" repeatCount="indefinite" path="M660 70 C 660 10, 800 10, 800 70" />
    </circle>

    {/* nodes */}
    {[
      { x: 20, w: 130, label: 'Complainant', sub: 'identity sealed', c: '#89a482' },
      { x: 300, w: 140, label: 'AI Forensic Gate', sub: 'C2PA · deepfake scan', c: '#acc5a6' },
      { x: 590, w: 140, label: 'Dept. HOD', sub: 'isolated by department', c: '#86b3a0' },
      { x: 770, w: 130, label: 'Director / Board', sub: 'executive authority', c: '#fb7185' },
    ].map((n) => (
      <g key={n.label}>
        <rect x={n.x} y="78" width={n.w} height="64" rx="16" fill="rgba(12,20,14,0.9)" stroke={n.c} strokeOpacity="0.7" />
        <rect x={n.x} y="78" width={n.w} height="64" rx="16" fill={n.c} opacity="0.07" />
        <text x={n.x + n.w / 2} y="107" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700" fontFamily="var(--font-display)">{n.label}</text>
        <text x={n.x + n.w / 2} y="126" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="var(--font-mono)">{n.sub}</text>
      </g>
    ))}

    {/* labels */}
    <text x="585" y="318" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">
      HOD IS ACCUSED  /  EMERGENCY  →  EXPRESS BYPASS
    </text>
    <text x="580" y="276" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="var(--font-mono)" opacity="0.0">.</text>
    <text x="730" y="30" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">
      48H INACTION → AUTO-ESCALATE
    </text>
  </svg>
);

export const ProtocolFlow: React.FC = () => (
  <section className="space-y-10 py-6">
    <Reveal className="text-center space-y-3 max-w-2xl mx-auto">
      <div className="text-[11px] font-mono tracking-[0.3em] text-cyan-300">THE AEGIS PROTOCOL</div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
        From silence to <span className="text-gradient">sanction</span> — automatically.
      </h2>
      <p className="text-sm text-slate-400">
        Five hardened stages. No single person can sit on your complaint, and no one can
        quietly bury one filed against them.
      </p>
    </Reveal>

    <div className="relative">
      {/* connecting rail (desktop) */}
      <div className="hidden lg:block absolute top-[2.15rem] left-[10%] right-[10%] h-px bg-gradient-to-r from-cyan-400/60 via-violet-400/60 to-rose-400/60" />
      <div className="hidden lg:block absolute top-[1.95rem] left-[10%] right-[10%] h-[9px] overflow-hidden">
        <span className="absolute top-0 left-0 w-16 h-[9px] rounded-full bg-gradient-to-r from-transparent via-cyan-200 to-transparent blur-[2px] animate-[rail_4s_linear_infinite]" />
      </div>
      <style>{`@keyframes rail{from{transform:translateX(-10%)}to{transform:translateX(1500%)}}`}</style>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <Reveal key={s.title} delay={i * 110}>
              <SpotCard className="p-5 h-full text-center">
                <div className={`mx-auto w-[3.4rem] h-[3.4rem] rounded-2xl bg-gradient-to-br ${s.tone} flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/20 -mt-1 relative`}>
                  <Icon className="w-6 h-6" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-950 border border-white/20 text-[10px] font-mono font-bold text-white flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-white mt-4">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mt-1.5">{s.desc}</p>
              </SpotCard>
            </Reveal>
          );
        })}
      </div>
    </div>

    <Reveal>
      <div className="glass-card gradient-border p-5 sm:p-7 !rounded-3xl">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-2">
          <div>
            <div className="text-[11px] font-mono tracking-[0.25em] text-violet-300">LIVE ROUTING MAP</div>
            <h3 className="font-display text-xl font-bold text-white">Conflict-proof escalation paths</h3>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5"><i className="w-3 h-0.5 bg-cyan-300 inline-block" /> Standard</span>
            <span className="flex items-center gap-1.5"><i className="w-3 h-0.5 bg-rose-300 inline-block" /> Bypass</span>
            <span className="flex items-center gap-1.5"><i className="w-3 h-0.5 bg-amber-300 inline-block" /> SLA breach</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <RoutingDiagram />
          </div>
        </div>
      </div>
    </Reveal>
  </section>
);
