import { useMemo, useState } from 'react';
import { GitPullRequest, Plus, Search } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { formatShortDate, STATUS_COLUMNS } from '../../utils/analytics';
import type { Ticket, TicketStatus } from '../../types/releaseflow.types';

interface UserIssuesPageProps {
  onOpenCreateTicket: () => void;
  onSelectTicket: (ticket: Ticket) => void;
}

export function UserIssuesPage({ onOpenCreateTicket, onSelectTicket }: UserIssuesPageProps) {
  const { user, projectTickets, settings, globalSearch, transitionTicketStatus } = useWorkspace();
  const [scope, setScope] = useState<'assigned' | 'reported' | 'all'>('assigned');
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');

  const query = (localSearch || globalSearch).trim().toLowerCase();
  const rowPad = settings.user.tableDensity === 'compact' ? 'py-2' : 'py-3';

  const filtered = useMemo(() => {
    if (!user) return [];
    const me = user.displayName.toLowerCase();
    return projectTickets.filter((t) => {
      if (scope === 'assigned' && t.assigneeName.toLowerCase() !== me) return false;
      if (scope === 'reported' && t.reporterName.toLowerCase() !== me) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (query) {
        const hay = `${t.ticketKey} ${t.title} ${t.type} ${t.priority}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [projectTickets, user, scope, statusFilter, query]);

  if (!user) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            My Issues & Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track bugs and tasks assigned to you or reported by you across the active project
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateTicket}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Report Issue
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md">
              {(
                [
                  { id: 'assigned', label: 'Assigned to Me' },
                  { id: 'reported', label: 'Reported by Me' },
                  { id: 'all', label: 'All Project Issues' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    scope === tab.id
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search issues..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-52 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {filtered.length} issues
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">Key</th>
                <th className="py-3 px-3">Summary</th>
                <th className="py-3 px-3">Priority</th>
                <th className="py-3 px-3">Workflow Status</th>
                <th className="py-3 px-3">Pull Request</th>
                <th className="py-3 pl-3 pr-5 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No issues found in this view. Try switching to <strong>All Project Issues</strong> or report a new one.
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
                          className="font-mono font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          {t.ticketKey}
                        </button>
                      </td>
                      <td className={`${rowPad} px-3 max-w-md`}>
                        <button
                          type="button"
                          onClick={() => onSelectTicket(t)}
                          className="text-left font-medium text-slate-900 hover:text-emerald-700 line-clamp-1 cursor-pointer"
                        >
                          {t.title}
                        </button>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {t.type} · Assignee: {t.assigneeName}
                        </div>
                      </td>
                      <td className={`${rowPad} px-3 font-semibold whitespace-nowrap`}>
                        <span
                          className={
                            t.priority === 'CRITICAL'
                              ? 'text-rose-700'
                              : t.priority === 'HIGH'
                                ? 'text-orange-700'
                                : t.priority === 'MEDIUM'
                                  ? 'text-blue-700'
                                  : 'text-emerald-700'
                          }
                        >
                          {t.priority}
                        </span>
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
                            <option
                              key={c.id}
                              value={c.id}
                              disabled={c.id === 'VERIFIED'}
                            >
                              {c.label}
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
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 hover:underline"
                          >
                            <GitPullRequest className="w-3.5 h-3.5" />
                            View PR
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectTicket(t)}
                            className="text-[11px] text-slate-500 hover:text-slate-900 underline cursor-pointer"
                          >
                            Attach PR
                          </button>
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
