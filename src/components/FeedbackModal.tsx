import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { FeedbackReportInput } from '../types/scripture';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  targetType: FeedbackReportInput['targetType'];
  targetId: string;
  targetLabel: string;
}

const FEEDBACK_STORAGE_KEY = 'arsa_feedback_reports_v1';

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
}) => {
  const [category, setCategory] = useState<FeedbackReportInput['category']>('Citation');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMessage('');
      setSubmittedId(null);
      setError('');
    }
  }, [open, targetId]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 4) {
      setError('Please describe the correction or missing detail in at least a few words.');
      return;
    }

    setSubmitting(true);
    setError('');
    const payload: FeedbackReportInput = {
      targetType,
      targetId,
      targetLabel,
      category,
      message: trimmed,
    };

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const reportId = data.id || `local-${Date.now()}`;
      try {
        const existingRaw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        localStorage.setItem(
          FEEDBACK_STORAGE_KEY,
          JSON.stringify([{ id: reportId, ...payload, savedAt: new Date().toISOString() }, ...existing.slice(0, 19)])
        );
      } catch {
        // ignore storage restrictions
      }
      setSubmittedId(reportId);
    } catch {
      const fallbackId = `local-${Date.now()}`;
      try {
        const existingRaw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        localStorage.setItem(
          FEEDBACK_STORAGE_KEY,
          JSON.stringify([{ id: fallbackId, ...payload, savedAt: new Date().toISOString() }, ...existing.slice(0, 19)])
        );
      } catch {
        // ignore
      }
      setSubmittedId(fallbackId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report a correction or missing connection"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#161210] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-[#D4AF37]/25 pb-3">
          <div>
            <p className="text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" />
              <span>Archival Review</span>
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1] mt-0.5">
              Spotted an error?
            </h2>
            <p className="text-xs text-[#665649] dark:text-[#B0A394] mt-0.5">
              Entry: <strong className="text-[#23170F] dark:text-[#F2ECE1]">{targetLabel}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close correction form"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedId ? (
          <div className="py-4 space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-[#23170F] dark:text-[#F2ECE1]">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Dhanyavāda! Note recorded for editorial review.</p>
                <p className="text-xs text-[#665649] dark:text-[#B0A394] mt-1 font-mono-tabular">
                  Reference ID: {submittedId}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="feedback-category" className="block text-xs font-medium text-[#23170F] dark:text-[#F2ECE1]">
                What needs attention?
              </label>
              <select
                id="feedback-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackReportInput['category'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4AF37]/35 bg-white dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
              >
                <option value="Citation">Scripture Citation / Reference</option>
                <option value="Translation">Translation / Meaning nuance</option>
                <option value="Relationship">Missing or inaccurate relationship</option>
                <option value="Sanskrit Spelling">Sanskrit / IAST diacritics</option>
                <option value="Other">Other editorial note</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="feedback-message" className="block text-xs font-medium text-[#23170F] dark:text-[#F2ECE1]">
                Correction or source citation
              </label>
              <textarea
                id="feedback-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share the text chapter/verse or detail you noticed..."
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-lg border border-[#D4AF37]/35 bg-white dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] placeholder:text-[#665649]/70 focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
              />
            </div>

            {error && <p className="text-xs text-[#C85A17] dark:text-[#E59A3C]">{error}</p>}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-[#D4AF37]/30 text-xs font-medium text-[#665649] dark:text-[#B0A394] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit note'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
