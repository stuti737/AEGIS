import React from 'react';
import { ShieldCheck } from 'lucide-react';

const ITEMS = [
  'Title IX Aligned',
  'C2PA Hardware Provenance',
  'AES-256 Vault Encryption',
  'Departmental Isolation',
  'SHA-256 Evidence Hashing',
  'Zero-Knowledge Reporter Identity',
  '48-Hour SLA Guarantee',
  'Role-Based Access Control',
  'EXIF / GPS Scrubbing',
  'Panic Quick-Exit (ESC)',
];

export const TrustMarquee: React.FC = () => (
  <div
    className="marquee relative overflow-hidden border-y border-white/10 bg-white/[0.02] py-3.5"
    style={{
      maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
      WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
    }}
  >
    <div className="marquee-track flex items-center gap-10 whitespace-nowrap">
      {[...ITEMS, ...ITEMS].map((t, i) => (
        <span key={i} className="flex items-center gap-2.5 text-xs font-medium text-slate-400 tracking-wide">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400/80" />
          {t}
        </span>
      ))}
    </div>
  </div>
);
