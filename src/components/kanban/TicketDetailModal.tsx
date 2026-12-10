import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, GitPullRequest, History, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { formatTimestamp, STATUS_COLUMNS } from '../../utils/analytics';
import type { Ticket, TicketPriority, TicketStatus, UserRole } from '../../types/releaseflow.types';

interface TicketDetailModalProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export function TicketDetailModal({ ticket, onClose }: TicketDetailModalProps) {
  const { user, teamMembers, settings, projectAuditLogs, projectTestCases, updateTicketDetails } =
    useWorkspace();
  const [status, setStatus] = useState<TicketStatus>('TODO');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [assigneeName, setAssigneeName] = useState('');
  const [prLink, setPrLink] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const assigneeOptions = useMemo(() => {
    const list: { name: string; role: UserRole }[] = teamMembers.map((m) => ({
      name: m.name,
      role: m.role,
    }));
    if (ticket && !list.some((m) => m.name === ticket.assigneeName)) {
      list.unshift({ name: ticket.assigneeName, role: ticket.assigneeRole });
    }
    return list;
  }, [teamMembers, ticket]);

  useEffect(() => {
    if (ticket) {
      setStatus(ticket.status);
      setPriority(ticket.priority);
      setAssigneeName(ticket.assigneeName);
      setPrLink(ticket.prLink || '');
      setDescription(ticket.description || '');
      setFormError('');
    }
  }, [ticket]);

  if (!ticket || !user) return null;

  const isLocked =
    settings.admin.lockClosedTickets && ticket.status === 'CLOSED' && user.role !== 'ROLE_ADMIN';
  const ticketLogs = projectAuditLogs.filter((l) => l.ticketKey === ticket.ticketKey);
  const linkedTests = projectTestCases.filter((tc) => tc.ticketKey === ticket.ticketKey);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const member = assigneeOptions.find((m) => m.name === assigneeName);
      const res = await updateTicketDetails(ticket.id, {
        status,
        priority,
        assigneeName,
        assigneeRole: member?.role || ticket.assigneeRole,
        prLink,
        description,
      });
      if (!res.ok) {
        setFormError(res.error || 'Could not update issue.');
      } else {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-detail-heading"
        className="w-full max-w-3xl max-h-[90vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-blue-700">{ticket.ticketKey}</span>
              <span aria-hidden="true">·</span>
              <span>{ticket.type}</span>
              <span aria-hidden="true">·</span>
              <span>Reported by {ticket.reporterName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{ticket.storyPoints} pts</span>
            </div>
            <h2
              id="ticket-detail-heading"
              className="text-base font-semibold text-slate-900 mt-1"
            >
              {ticket.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue detail"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <form onSubmit={handleSave} className="lg:col-span-7 p-6 space-y-4">
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            {isLocked && (
              <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
                This issue is Closed and locked by Admin policy. Switch to the Admin Interface to reopen.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Workflow Status
                </label>
                <select
                  disabled={isLocked}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TicketStatus)}
                  className="w-full px-2.5 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                >
                  {STATUS_COLUMNS.map((c) => (
                    <option
                      key={c.id}
                      value={c.id}
                      disabled={c.id === 'VERIFIED' && user.role === 'ROLE_USER'}
                    >
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Severity / Priority
                </label>
                <select
                  disabled={isLocked}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TicketPriority)}
                  className="w-full px-2.5 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                >
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assignee
                </label>
                <select
                  disabled={isLocked}
                  value={assigneeName}
                  onChange={(e) => setAssigneeName(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                >
                  {assigneeOptions.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Pull Request URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  disabled={isLocked}
                  value={prLink}
                  onChange={(e) => setPrLink(e.target.value)}
                  placeholder="https://github.com/releaseflow-org/service/pull/425"
                  className="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
                {ticket.prLink && (
                  <a
                    href={ticket.prLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg whitespace-nowrap shrink-0"
                  >
                    <GitPullRequest className="w-3.5 h-3.5" />
                    Open
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Technical Specification & Reproduction Notes
              </label>
              <textarea
                rows={4}
                disabled={isLocked}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg disabled:bg-slate-100 resize-none leading-relaxed"
              />
            </div>

            {linkedTests.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-700 mb-2">
                  Linked QA Test Cases ({linkedTests.length})
                </div>
                <div className="space-y-1.5">
                  {linkedTests.map((tc) => (
                    <div
                      key={tc.id}
                      className="flex items-center justify-between gap-2 text-xs py-1"
                    >
                      <span className="text-slate-700 truncate">{tc.title}</span>
                      <span
                        className={`font-mono font-semibold shrink-0 ${
                          tc.status === 'PASSED'
                            ? 'text-emerald-700'
                            : tc.status === 'FAILED'
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {tc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              {!isLocked && (
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 p-6 bg-slate-50/70">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-4 h-4 text-slate-500" />
              <h3 className="text-xs font-semibold text-slate-900">
                Automated Audit Log Timeline
              </h3>
            </div>

            {ticketLogs.length === 0 ? (
              <p className="text-xs text-slate-500">
                No audit events recorded for this issue yet.
              </p>
            ) : (
              <div className="space-y-4">
                {ticketLogs.map((log) => (
                  <div
                    key={log.id}
                    className="pb-3.5 border-b border-slate-200/80 last:border-0 last:pb-0 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{log.actorName}</span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {formatTimestamp(log.createdAt)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {log.action.replace(/_/g, ' ')} · Field: {log.fieldChanged}
                    </div>
                    <div className="mt-1.5 font-mono text-[11px] text-slate-700 bg-white border border-slate-200 rounded px-2.5 py-1.5 break-all">
                      <span className="text-slate-400">{log.oldValue}</span>
                      <span className="mx-1.5 text-slate-400">→</span>
                      <span className="font-semibold text-slate-900">{log.newValue}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
