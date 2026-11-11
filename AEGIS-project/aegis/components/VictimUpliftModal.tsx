'use client';

import React, { useState } from 'react';
import { Complaint } from '@/lib/types';
import {
  X,
  AlertTriangle,
  ArrowUpRight,
  ShieldAlert,
  Send,
  Calendar,
  MapPin,
  FileText,
  Lock,
} from 'lucide-react';

interface VictimUpliftModalProps {
  complaint: Complaint;
  onClose: () => void;
  onConfirmUplift: (
    complaintId: string,
    recurrenceDescription: string,
    recurrenceDate: string,
    isSevere: boolean
  ) => Promise<void>;
}

export const VictimUpliftModal: React.FC<VictimUpliftModalProps> = ({
  complaint,
  onClose,
  onConfirmUplift,
}) => {
  const [recurrenceDesc, setRecurrenceDesc] = useState('');
  const [recurrenceDate, setRecurrenceDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [recurrenceLocation, setRecurrenceLocation] = useState('');
  const [isSevere, setIsSevere] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recurrenceDesc.trim()) {
      alert('Please describe the recurring incident.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirmUplift(
        complaint.id,
        `${recurrenceDesc.trim()} (Location: ${recurrenceLocation || 'Campus premises'})`,
        recurrenceDate,
        isSevere
      );
      onClose();
    } catch {
      // The parent displays the save error and keeps this form open for retry.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-rose-500/50 rounded-2xl max-w-lg w-full text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-rose-950/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Uplift & Re-Escalate Active Grievance
              </h3>
              <p className="text-xs text-rose-300">
                Docket: <span className="font-mono">{complaint.id}</span> · Accused: {complaint.culpritName}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Institutional Protection Banner */}
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-2.5 text-slate-300 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong>Victim Safety Recurrence Protocol:</strong> If the perpetrator approaches, intimidates,
              or retaliates against you again before this docket is marked resolved, uplifting this complaint
              immediately triggers an <strong>expedited Executive Board Escalation</strong> and shortens the resolution window.
            </div>
          </div>

          {/* Date & Location */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">Recurrence Date:</label>
              <input
                type="date"
                required
                value={recurrenceDate}
                onChange={(e) => setRecurrenceDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">Incident Location:</label>
              <input
                type="text"
                placeholder="e.g. Library 2nd Floor, Campus Quad"
                value={recurrenceLocation}
                onChange={(e) => setRecurrenceLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Narrative of recurring harassment */}
          <div className="space-y-1">
            <label className="text-slate-300 font-medium block">
              Describe the Continued or Recurring Harassment: <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={recurrenceDesc}
              onChange={(e) => setRecurrenceDesc(e.target.value)}
              placeholder="State what occurred: did the individual approach you, send threatening messages, attempt retaliation, or disregard existing warnings? Provide exact words, times, or witness names..."
              className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
            />
          </div>

          {/* Emergency Escalation Checkbox */}
          <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/50 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-semibold text-rose-300 block">
                Direct Executive Escalation & Emergency Dispatch
              </span>
              <span className="text-[11px] text-slate-400">
                Immediately bypasses local department review and dispatches ticket to Director & Campus Safety.
              </span>
            </div>
            <input
              type="checkbox"
              checked={isSevere}
              onChange={(e) => setIsSevere(e.target.checked)}
              className="w-4 h-4 rounded text-rose-600 bg-slate-900 border-slate-700 focus:ring-rose-500"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1.5 transition-all shadow-lg shadow-rose-950/50 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Uplifting Docket...' : 'Submit Recurrence & Re-Escalate'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
