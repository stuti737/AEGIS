import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AEGIS - Institutional Anti-Bullying & Grievance Platform',
  description:
    'Zero-trust institutional anti-bullying and confidential grievance platform with AI C2PA proof verification, conflict-of-interest bypass, 48-hour SLA auto-escalation, and role-based access control.',
  openGraph: {
    title: 'AEGIS - Institutional Anti-Bullying & Grievance Platform',
    description:
      'Zero-trust institutional anti-bullying and confidential grievance platform with AI C2PA proof verification, conflict-of-interest bypass, and 48-hour SLA auto-escalation.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AEGIS - Institutional Anti-Bullying & Grievance Platform',
    description:
      'Zero-trust institutional anti-bullying and confidential grievance platform with AI C2PA proof verification, conflict-of-interest bypass, and 48-hour SLA auto-escalation.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body suppressHydrationWarning className="noise bg-[#0a110b] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
