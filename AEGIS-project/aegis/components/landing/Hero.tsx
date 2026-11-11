'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Complaint } from '@/lib/types';
import { useCountUp } from './hooks';
import {
  ArrowRight,
  ScanSearch,
  EyeOff,
  Timer,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

// 👇 Hydration error fix karne ke liye AegisShield ko dynamic import banaya hai (SSR: false)
const AegisShield = dynamic(() => import('./AegisShield').then((mod) => mod.AegisShield), {
  ssr: false,
});

interface HeroProps {
  complaints: Complaint[];
  onStartFiling: () => void;
  onTrack: () => void;
}

const StatTile: React.FC<{
  value: number;
  suffix?: string;
  label: string;
  hint: string;
  accent: string;
}> = ({ value, suffix = '', label, hint, accent }) => {
  const v = useCountUp(value);
  return (
    <div className="glass-card px-4 py-3.5 !rounded-2xl">
      <div
        suppressHydrationWarning
        className={`font-display text-3xl font-bold tabular-nums ${accent}`}
      >
        {v}
        {suffix}
      </div>
      <div className="text-[11px] font-semibold text-white mt-0.5">{label}</div>
      <div className="text-[10px] text-slate-400">{hint}</div>
    </div>
  );
};

export const Hero: React.FC<HeroProps> = ({ complaints, onStartFiling, onTrack }) => {
  const total = complaints.length;
  const active = complaints.filter((c) => c.status !== 'resolved' && c.status !== 'rejected').length;
  const escalated = complaints.filter(
    (c) => c.status === 'escalated' || c.slaBreached || c.isHodCulprit || c.isEmergency
  ).length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;

  return (
    <section className="relative pt-4 sm:pt-8 pb-6">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-6 items-center">
        {/* Copy */}
        <div className="space-y-7 animate-fade-in">
          <div className="inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-[11px] font-semibold text-cyan-200 tracking-wide">
            <span className="relative flex w-2.5 h-2.5">
              <span className="absolute inset-0 rounded-full bg-emerald-400 pulse-ring" />
              <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </span>
            ZERO-TRUST GRIEVANCE INFRASTRUCTURE · LIVE
          </div>

          <h1 className="font-display font-bold text-white text-[2.5rem] leading-[1.04] sm:text-6xl lg:text-[4.1rem]">
            Speak up safely.
            <br />
            <span className="text-gradient">Be protected absolutely.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300/90 max-w-xl leading-relaxed">
            AEGIS is the institution&apos;s shield against bullying, ragging and harassment —
            AI-verified evidence, an identity the accused can never see, and a ticking 48-hour
            clock that escalates on its own when no one acts.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartFiling}
              className="group relative px-6 py-3.5 rounded-xl text-sm font-bold text-slate-950 flex items-center gap-2.5 bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 shadow-[0_14px_40px_-10px_rgba(137,164,130,0.65)] hover:shadow-[0_18px_50px_-8px_rgba(137,164,130,0.85)] hover:-translate-y-0.5 transition-all overflow-hidden"
            >
              <span className="absolute inset-0 shimmer opacity-60" />
              <Sparkles className="w-4 h-4 relative" />
              <span className="relative">File a Confidential Grievance</span>
              <ArrowRight className="w-4 h-4 relative group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              type="button"
              onClick={onTrack}
              className="px-5 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/15 hover:border-cyan-300/50 backdrop-blur transition-all"
            >
              Track a Docket
            </button>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-cyan-300" /> Reporter hidden from accused
            </span>
            <span className="flex items-center gap-2">
              <ScanSearch className="w-4 h-4 text-violet-300" /> Deepfake &amp; tamper blocking
            </span>
            <span className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-amber-300" /> 48-hour auto-escalation
            </span>
          </div>
        </div>

        {/* Visual */}
        <div className="relative px-6 sm:px-12 lg:px-4">
          <AegisShield />
        </div>
      </div>

      {/* Live stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-10">
        <StatTile value={total} label="Dockets Filed" hint="live from this campus vault" accent="text-cyan-300" />
        <StatTile value={active} label="Active Cases" hint="awaiting authority action" accent="text-sky-300" />
        <StatTile value={escalated} label="Escalated / Priority" hint="SLA, bypass or emergency" accent="text-rose-300" />
        <StatTile value={resolved} label="Resolved" hint="closed with a sanction record" accent="text-emerald-300" />
      </div>

      <button
        type="button"
        onClick={onStartFiling}
        aria-label="Scroll to grievance form"
        className="mx-auto mt-8 flex flex-col items-center gap-1 text-[11px] text-slate-500 hover:text-cyan-300 transition-colors"
      >
        <span className="tracking-[0.25em] uppercase">Begin</span>
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </button>
    </section>
  );
};

