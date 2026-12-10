import React, { useEffect, useMemo, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { roleDisplayLabel, STATUS_COLUMNS } from '../../utils/analytics';
import type { TicketPriority, TicketStatus, TicketType, UserRole } from '../../types/releaseflow.types';

interface CreateTicketModalProps {
  open: boolean;
  onClose: () => void;
  defaultType?: TicketType;
  defaultPriority?: TicketPriority;
  defaultStatus?: TicketStatus;
}

export function CreateTicketModal({
  open,
  onClose,
  defaultType,
  defaultPriority = 'HIGH',
  defaultStatus = 'TODO',
}: CreateTicketModalProps) {
  const { user, activeProject, sprints, activeSprint, teamMembers, settings, createTicket } =
    useWorkspace();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<TicketType>(defaultType || settings.user.defaultIssueType);
  const [priority, setPriority] = useState<TicketPriority>(defaultPriority);
  const [status, setStatus] = useState<TicketStatus>(defaultStatus);
  const [sprintId, setSprintId] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [prLink, setPrLink] = useState('');
  const [storyPoints, setStoryPoints] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const assigneeOptions = useMemo(() => {
    const list: { name: string; role: UserRole }[] = teamMembers.map((m) => ({
      name: m.name,
      role: m.role,
    }));
    if (user && !list.some((m) => m.name.toLowerCase() === user.displayName.toLowerCase())) {
      list.unshift({ name: user.displayName, role: user.role });
    }
    return list;
  }, [teamMembers, user]);

  useEffect(() => {
    if (open) {
      setType(defaultType || settings.user.defaultIssueType);
      setPriority(defaultPriority);
      setStatus(defaultStatus);
      setSprintId(activeSprint?.id || sprints[0]?.id || '');
      const defaultAssignee =
        user?.role === 'ROLE_MANAGER' &&
        assigneeOptions.some((a) => a.name === settings.manager.defaultTriageAssignee)
          ? settings.manager.defaultTriageAssignee
          : user?.displayName || assigneeOptions[0]?.name || '';
      setAssigneeName(defaultAssignee);
      setFormError('');
    }
  }, [
    open,
    defaultType,
    defaultPriority,
    defaultStatus,
    activeSprint?.id,
    sprints,
    user?.displayName,
    user?.role,
    assigneeOptions,
    settings.user.defaultIssueType,
    settings.manager.defaultTriageAssignee,
  ]);

  if (!open || !activeProject) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setFormError('Issue summary must be at least 3 characters.');
      return;
    }
    if (settings.admin.requirePrForQa && status === 'READY_FOR_QA' && !prLink.trim()) {
      setFormError('Admin policy requires a valid Pull Request URL for Ready for QA issues.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const selected = assigneeOptions.find((m) => m.name === assigneeName) || assigneeOptions[0];
      await createTicket({
        sprintId: sprintId || activeSprint?.id || sprints[0]?.id || 'spr-default',
        title,
        description,
        type,
        priority,
        status,
        assigneeName: selected?.name || user?.displayName || 'Unassigned',
        assigneeRole: selected?.role || 'ROLE_USER',
        prLink,
        storyPoints,
      });
      setTitle('');
      setDescription('');
      setPrLink('');
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create issue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-ticket-title"
        className="w-full max-w-2xl max-h-[90vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h2 id="create-ticket-title" className="text-base font-semibold text-slate-900">
              Create Issue / Task
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Project {activeProject.projectKey} · Live updates across Dashboards, Issue Queues & Audit Logs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-6 space-y-4 flex-1">
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="tkt-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Summary *
              </label>
              <input
                id="tkt-title"
                type="text"
                required
                autoFocus
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Error on checkout page when applying coupon code"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label htmlFor="tkt-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Issue Type
                </label>
                <select
                  id="tkt-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as TicketType)}
                  className="w-full px-2.5 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="BUG">Bug</option>
                  <option value="TASK">Task</option>
                  <option value="STORY">Story</option>
                </select>
              </div>

              <div>
                <label htmlFor="tkt-priority" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Priority
                </label>
                <select
                  id="tkt-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TicketPriority)}
                  className="w-full px-2.5 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div>
                <label htmlFor="tkt-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Workflow Status
                </label>
                <select
                  id="tkt-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TicketStatus)}
                  className="w-full px-2.5 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {STATUS_COLUMNS.map((col) => (
                    <option
                      key={col.id}
                      value={col.id}
                      disabled={col.id === 'VERIFIED' && user?.role === 'ROLE_USER'}
                    >
                      {col.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tkt-points" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Story Points
                </label>
                <input
                  id="tkt-points"
                  type="number"
                  min={1}
                  max={21}
                  value={storyPoints}
                  onChange={(e) => setStoryPoints(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="tkt-sprint" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Release Sprint
                </label>
                <select
                  id="tkt-sprint"
                  value={sprintId}
                  onChange={(e) => setSprintId(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {sprints.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tkt-assignee" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assignee
                </label>
                <select
                  id="tkt-assignee"
                  value={assigneeName}
                  onChange={(e) => setAssigneeName(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {assigneeOptions.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name} ({roleDisplayLabel(m.role)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="tkt-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Description & Reproduction Steps
              </label>
              <textarea
                id="tkt-desc"
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include reproduction steps, stack trace, or acceptance criteria..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label htmlFor="tkt-pr" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pull Request URL {settings.admin.requirePrForQa && status === 'READY_FOR_QA' ? '*' : '(Optional)'}
              </label>
              <input
                id="tkt-pr"
                type="url"
                maxLength={300}
                value={prLink}
                onChange={(e) => setPrLink(e.target.value)}
                placeholder="https://github.com/org/repo/pull/424"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {type === 'BUG' && priority === 'CRITICAL' && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                <p className="text-xs text-red-800 leading-relaxed">
                  Critical Bug deducts 25 points from the Release Readiness Score
                  {settings.manager.autoEscalateCritical
                    ? ' and dispatches an automatic escalation alert.'
                    : '.'}
                </p>
              </div>
            )}
          </div>

          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5 shrink-0">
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
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
