'use client';

import React from 'react';
import { Reveal, SpotCard } from './hooks';
import {
  ShieldCheck,
  GitBranch,
  Timer,
  Zap,
  TrendingUp,
  Gavel,
  EyeOff,
  Fingerprint,
} from 'lucide-react';

const FEATURES = [
  { icon: ShieldCheck, title: 'AI + C2PA Proof Forensics', desc: 'Every file is scanned for deepfakes and tampered provenance. Synthetic evidence is hard-blocked.', tag: 'Evidence integrity', c: 'text-cyan-300', bg: 'from-cyan-400/20' },
  { icon: GitBranch, title: 'Conflict-of-Interest Bypass', desc: 'Accuse a Head of Department and the HOD portal is locked out — straight to the Director.', tag: 'Anti-retaliation', c: 'text-violet-300', bg: 'from-violet-400/20' },
  { icon: Timer, title: '48-Hour SLA Auto-Escalation', desc: 'A background clock escalates untouched dockets to the Disciplinary Board.', tag: 'Accountability', c: 'text-amber-300', bg: 'from-amber-400/20' },
  { icon: Zap, title: 'Emergency Express Lane', desc: 'Severe threats skip the queue and alert the Executive Board instantly.', tag: 'Crisis response', c: 'text-rose-300', bg: 'from-rose-400/20' },
  { icon: TrendingUp, title: 'Victim Recurrence Uplift', desc: 'Harassment continues mid-case? One tap lifts it to the Director with a recurrence trail.', tag: 'Victim-first', c: 'text-fuchsia-300', bg: 'from-fuchsia-400/20' },
  { icon: Gavel, title: '3-Tier Sanction Engine', desc: 'Generate official notices and email the accused — warning, probation, suspension.', tag: 'Due process', c: 'text-sky-300', bg: 'from-sky-400/20' },
  { icon: Fingerprint, title: 'Sealed Reporter Identity', desc: 'EXIF, GPS and serials are stripped. The accused never learns who reported.', tag: 'Anonymity', c: 'text-emerald-300', bg: 'from-emerald-400/20' },
  { icon: EyeOff, title: 'Panic / Quick Exit', desc: 'Press ESC anywhere to vanish behind a decoy academic page in an instant.', tag: 'Personal safety', c: 'text-indigo-300', bg: 'from-indigo-400/20' },
];

export const FeatureGrid: React.FC = () => (
  <section className="space-y-8 py-6">
    <Reveal className="text-center space-y-3 max-w-2xl mx-auto">
      <div className="text-[11px] font-mono tracking-[0.3em] text-cyan-300">BUILT FOR TRUST</div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
        Eight safeguards. <span className="text-gradient">Zero blind spots.</span>
      </h2>
    </Reveal>

    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {FEATURES.map((f, i) => {
        const Icon = f.icon;
        return (
          <Reveal key={f.title} delay={(i % 4) * 90}>
            <SpotCard className="p-5 h-full overflow-hidden">
              <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${f.bg} to-transparent blur-2xl`} />
              <div className={`relative w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center ${f.c}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative mt-4 text-[10px] font-mono tracking-widest text-slate-500 uppercase">{f.tag}</div>
              <h3 className="relative font-display font-semibold text-white mt-1 leading-snug">{f.title}</h3>
              <p className="relative text-xs text-slate-400 leading-relaxed mt-2">{f.desc}</p>
            </SpotCard>
          </Reveal>
        );
      })}
    </div>
  </section>
);
