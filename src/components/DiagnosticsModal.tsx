import React from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck, X, XCircle } from 'lucide-react';
import { DiagnosticReport } from '../types/scripture';

interface DiagnosticsModalProps {
  open: boolean;
  report: DiagnosticReport | null;
  onClose: () => void;
  onRerun: () => void;
}

export const DiagnosticsModal: React.FC<DiagnosticsModalProps> = ({
  open,
  report,
  onClose,
  onRerun,
}) => {
  if (!open || !report) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="diagnostics-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#1B1613] p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2
                id="diagnostics-modal-title"
                className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]"
              >
                Post-Deployment Verification Suite
              </h2>
            </div>
            <p className="text-xs text-[#665649] dark:text-[#B0A394] tabular-nums">
              Status: <strong className="text-[#23170F] dark:text-[#F2ECE1]">{report.overallStatus}</strong> · Checked{' '}
              {new Date(report.timestamp).toLocaleTimeString()} · AI: {report.aiStatus}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close diagnostics modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {report.checks.map((check) => (
            <div
              key={check.id}
              className="rounded-xl border border-[#D4AF37]/25 bg-white/85 dark:bg-[#110E0C] p-4 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                {check.status === 'passed' && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                )}
                {check.status === 'warning' && (
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                )}
                {check.status === 'failed' && (
                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                )}
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                    {check.name}
                  </div>
                  <p className="text-xs text-[#665649] dark:text-[#B0A394] leading-relaxed">
                    {check.detail}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono-tabular text-[#C85A17] dark:text-[#E59A3C] whitespace-nowrap shrink-0">
                {check.metrics}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#D4AF37]/20">
          <button
            type="button"
            onClick={onRerun}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/35 text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Re-run Verification</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
