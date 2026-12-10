import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatTimestamp, roleDisplayLabel } from '../utils/analytics';
import type { UserRole } from '../types/releaseflow.types';

export function AuditLogsPage() {
  const { activeProject, projectAuditLogs, globalSearch, settings } = useWorkspace();
  const [localSearch, setLocalSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const rowPad = settings.user.tableDensity === 'compact' ? 'py-2' : 'py-3';

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return projectAuditLogs.filter((log) => {
      if (roleFilter !== 'ALL' && log.actorRole !== roleFilter) return false;
      if (query) {
        const hay = `${log.ticketKey} ${log.actorName} ${log.action} ${log.fieldChanged} ${log.oldValue} ${log.newValue}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [projectAuditLogs, query, roleFilter]);

  const counts = useMemo(() => {
    const transitions = projectAuditLogs.filter((l) => l.action === 'STATUS_TRANSITION').length;
    const creations = projectAuditLogs.filter((l) => l.action === 'TICKET_CREATED').length;
    const qaEvents = projectAuditLogs.filter(
      (l) => l.action === 'TEST_CASE_EXECUTED' || l.action === 'RELEASE_SIGNOFF'
    ).length;
    return { total: projectAuditLogs.length, transitions, creations, qaEvents };
  }, [projectAuditLogs]);

  const handleExportCsv = () => {
    const header = ['Timestamp', 'TicketKey', 'Actor', 'Role', 'Action', 'Field', 'OldValue', 'NewValue'];
    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [
        l.createdAt,
        l.ticketKey,
        l.actorName,
        l.actorRole,
        l.action,
        l.fieldChanged,
        l.oldValue,
        l.newValue,
      ]
        .map(escape)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shipmark-audit-${activeProject?.projectKey || 'log'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Automated Audit Logs
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable, append-only compliance history triggered on every ticket, sprint, and QA mutation
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Download CSV
        </button>
      </div>

      {/* 4-Column Audit Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Events</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {counts.total}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Status Transitions</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-blue-700 tabular-nums">
            {counts.transitions}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Issues Logged</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {counts.creations}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">QA & Sign-Off Events</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {counts.qaEvents}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter key, actor, field, diff..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md">
            {(['ALL', 'ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_USER'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  roleFilter === r
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === 'ALL' ? 'All Roles' : roleDisplayLabel(r)}
              </button>
            ))}
          </div>
        </div>

        {/* High-Density Audit Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">Timestamp</th>
                <th className="py-3 px-3">Entity / Key</th>
                <th className="py-3 px-3">Actor & Role</th>
                <th className="py-3 px-3">Event Action</th>
                <th className="py-3 pl-3 pr-5">State Transition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No audit events match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className={`${rowPad} pl-5 pr-3 font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap`}>
                      {formatTimestamp(log.createdAt)}
                    </td>
                    <td className={`${rowPad} px-3 font-mono font-semibold text-blue-600 whitespace-nowrap`}>
                      {log.ticketKey}
                    </td>
                    <td className={`${rowPad} px-3 whitespace-nowrap`}>
                      <span className="font-medium text-slate-900">{log.actorName}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="text-slate-500">{roleDisplayLabel(log.actorRole)}</span>
                    </td>
                    <td className={`${rowPad} px-3 font-mono text-[11px] text-slate-700 whitespace-nowrap`}>
                      {log.action}
                      <span className="text-slate-400"> ({log.fieldChanged})</span>
                    </td>
                    <td className={`${rowPad} pl-3 pr-5 font-mono text-[11px] text-slate-700 max-w-md truncate`}>
                      <span className="text-slate-400">{log.oldValue}</span>
                      <span className="mx-1.5 text-slate-400">→</span>
                      <span className="font-semibold text-slate-900">{log.newValue}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
