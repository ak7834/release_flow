import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import type { ReleaseDecision } from '../../types/releaseflow.types';

interface ReleaseSignOffModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReleaseSignOffModal({ open, onClose }: ReleaseSignOffModalProps) {
  const { activeProject, activeSprint, readiness, submitReleaseSignoff } = useWorkspace();
  const [versionTag, setVersionTag] = useState('v2.4.0-rc2');
  const [decision, setDecision] = useState<ReleaseDecision>(
    readiness.verdict === 'READY' ? 'APPROVED' : 'REJECTED'
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open || !activeProject) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionTag.trim()) return;
    setSubmitting(true);
    try {
      await submitReleaseSignoff({
        versionTag,
        decision,
        notes:
          notes.trim() ||
          (decision === 'APPROVED'
            ? 'All regression test cases passed and open critical defects are cleared.'
            : 'Release held pending resolution of blocking defects.'),
      });
      setNotes('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signoff-modal-title"
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="signoff-modal-title" className="text-base font-semibold text-slate-900">
              QA Release Sign-Off
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeProject.name} {activeSprint ? `· ${activeSprint.name}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-off dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Current Gate Snapshot */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">Current Readiness Score</div>
              <div className="text-xs font-medium text-slate-800 mt-0.5">
                {readiness.verdictLabel}
              </div>
            </div>
            <div
              className={`font-mono text-2xl font-bold tabular-nums ${
                readiness.verdict === 'READY'
                  ? 'text-emerald-700'
                  : readiness.verdict === 'CAUTION'
                    ? 'text-amber-700'
                    : 'text-red-700'
              }`}
            >
              {readiness.score}%
            </div>
          </div>

          {readiness.criticalOpenBugs > 0 && decision === 'APPROVED' && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
              <span>
                Warning: {readiness.criticalOpenBugs} open Critical bug(s) remain unresolved. Approving overrides the automated release gate and will be permanently logged in the audit trail.
              </span>
            </div>
          )}

          <div>
            <label htmlFor="so-version" className="block text-xs font-medium text-slate-700 mb-1.5">
              Release Candidate Tag
            </label>
            <input
              id="so-version"
              type="text"
              required
              maxLength={40}
              value={versionTag}
              onChange={(e) => setVersionTag(e.target.value)}
              placeholder="v2.4.0-rc2"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <div className="block text-xs font-medium text-slate-700 mb-1.5">
              Sign-Off Decision
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDecision('APPROVED')}
                className={`py-2.5 px-3 text-xs font-semibold rounded-lg border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  decision === 'APPROVED'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve for Prod
              </button>
              <button
                type="button"
                onClick={() => setDecision('REJECTED')}
                className={`py-2.5 px-3 text-xs font-semibold rounded-lg border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  decision === 'REJECTED'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Reject / Hold Build
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="so-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
              Verification Summary & Release Notes
            </label>
            <textarea
              id="so-notes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document regression pass summary, staging soak test results, or blocking defects..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Recording...' : 'Record Sign-Off'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
