import { useMemo, useState } from 'react';
import { GitPullRequest, Plus, Search } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { formatShortDate, STATUS_COLUMNS } from '../../utils/analytics';
import type {
  Ticket,
  TicketPriority,
  TicketStatus,
  TicketType,
} from '../../types/releaseflow.types';

interface ManagerIssuesPageProps {
  onOpenCreateTicket: () => void;
  onSelectTicket: (ticket: Ticket) => void;
}

export function ManagerIssuesPage({
  onOpenCreateTicket,
  onSelectTicket,
}: ManagerIssuesPageProps) {
  const {
    projectTickets,
    teamMembers,
    sprints,
    settings,
    globalSearch,
    transitionTicketStatus,
    updateTicketDetails,
  } = useWorkspace();

  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TicketPriority>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TicketType>('ALL');

  const query = (localSearch || globalSearch).trim().toLowerCase();
  const rowPad = settings.user.tableDensity === 'compact' ? 'py-2' : 'py-3';

  const filtered = useMemo(() => {
    return projectTickets.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
      if (query) {
        const hay = `${t.ticketKey} ${t.title} ${t.assigneeName} ${t.reporterName} ${t.type}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [projectTickets, statusFilter, priorityFilter, typeFilter, query]);

  const sprintNameMap = useMemo(() => {
    const map = new Map<string, string>();
    sprints.forEach((s) => map.set(s.id, s.name));
    return map;
  }, [sprints]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            All Issues & Triage Queue
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Inline status progression, priority escalation, and engineering assignment — every change logs an immutable audit event
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateTicket}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Issue
        </button>
      </div>

      {/* Filters & Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search key, summary, assignee..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-60 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TicketStatus)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_COLUMNS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | TicketPriority)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="ALL">All Priorities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            <select
              aria-label="Filter type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | TicketType)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="ALL">All Types</option>
              <option value="BUG">Bug</option>
              <option value="TASK">Task</option>
              <option value="STORY">Story</option>
            </select>
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {filtered.length} of {projectTickets.length} issues
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">Key</th>
                <th className="py-3 px-3">Summary & Sprint</th>
                <th className="py-3 px-3">Priority</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Assignee</th>
                <th className="py-3 px-3">PR</th>
                <th className="py-3 pl-3 pr-5 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No issues match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const locked = settings.admin.lockClosedTickets && t.status === 'CLOSED';
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className={`${rowPad} pl-5 pr-3 whitespace-nowrap`}>
                        <button
                          type="button"
                          onClick={() => onSelectTicket(t)}
                          className="font-mono font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          {t.ticketKey}
                        </button>
                      </td>
                      <td className={`${rowPad} px-3 max-w-sm`}>
                        <button
                          type="button"
                          onClick={() => onSelectTicket(t)}
                          className="text-left font-medium text-slate-900 hover:text-blue-700 line-clamp-1 cursor-pointer"
                        >
                          {t.title}
                        </button>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {t.type} · {sprintNameMap.get(t.sprintId) || 'Backlog'} · {t.storyPoints}{' '}
                          pts
                        </div>
                      </td>
                      <td className={`${rowPad} px-3 whitespace-nowrap`}>
                        <select
                          disabled={locked}
                          aria-label={`Priority for ${t.ticketKey}`}
                          value={t.priority}
                          onChange={(e) =>
                            updateTicketDetails(t.id, {
                              priority: e.target.value as TicketPriority,
                            })
                          }
                          className={`px-2 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-md disabled:bg-slate-100 ${
                            t.priority === 'CRITICAL'
                              ? 'text-rose-700'
                              : t.priority === 'HIGH'
                                ? 'text-orange-700'
                                : t.priority === 'MEDIUM'
                                  ? 'text-blue-700'
                                  : 'text-emerald-700'
                          }`}
                        >
                          <option value="CRITICAL">Critical</option>
                          <option value="HIGH">High</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="LOW">Low</option>
                        </select>
                      </td>
                      <td className={`${rowPad} px-3 whitespace-nowrap`}>
                        <select
                          disabled={locked}
                          aria-label={`Status for ${t.ticketKey}`}
                          value={t.status}
                          onChange={(e) =>
                            transitionTicketStatus(t.id, e.target.value as TicketStatus)
                          }
                          className="px-2 py-1 text-xs font-medium bg-white border border-slate-200 rounded-md disabled:bg-slate-100"
                        >
                          {STATUS_COLUMNS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={`${rowPad} px-3 whitespace-nowrap`}>
                        <select
                          disabled={locked}
                          aria-label={`Assignee for ${t.ticketKey}`}
                          value={t.assigneeName}
                          onChange={(e) => {
                            const member = teamMembers.find((m) => m.name === e.target.value);
                            updateTicketDetails(t.id, {
                              assigneeName: e.target.value,
                              assigneeRole: member?.role || 'ROLE_USER',
                            });
                          }}
                          className="px-2 py-1 text-xs bg-white border border-slate-200 rounded-md max-w-[140px] disabled:bg-slate-100"
                        >
                          {!teamMembers.some((m) => m.name === t.assigneeName) && (
                            <option value={t.assigneeName}>{t.assigneeName}</option>
                          )}
                          {teamMembers.map((m) => (
                            <option key={m.id} value={m.name}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={`${rowPad} px-3 whitespace-nowrap`}>
                        {t.prLink ? (
                          <a
                            href={t.prLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-blue-600 hover:underline"
                          >
                            <GitPullRequest className="w-3.5 h-3.5" />
                            PR
                          </a>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className={`${rowPad} pl-3 pr-5 text-right font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap`}>
                        {formatShortDate(t.updatedAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
