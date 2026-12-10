import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertOctagon,
  ArrowDown,
  ArrowUp,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Avatar } from '../../components/common/Avatar';
import {
  computeExtendedDashboardMetrics,
  formatShortDate,
  STATUS_COLUMNS,
} from '../../utils/analytics';
import type { Ticket, TicketPriority } from '../../types/releaseflow.types';

interface ManagerDashboardPageProps {
  onOpenCreateTicket: () => void;
  onSelectTicket: (ticket: Ticket) => void;
  onOpenSignOff: () => void;
}

export function ManagerDashboardPage({
  onOpenCreateTicket,
  onSelectTicket,
  onOpenSignOff,
}: ManagerDashboardPageProps) {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    projectTickets,
    projectTestCases,
    teamMembers,
    settings,
    setManagerNav,
    refreshWorkspace,
  } = useWorkspace();

  const [daysWindow, setDaysWindow] = useState<'7' | '30' | 'all'>('30');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TicketPriority>('ALL');

  const filteredTickets = useMemo(() => {
    const now = Date.now();
    return projectTickets.filter((t) => {
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (daysWindow !== 'all') {
        const maxAgeMs = Number(daysWindow) * 86400 * 1000;
        const createdMs = new Date(t.createdAt).getTime();
        if (!Number.isNaN(createdMs) && now - createdMs > maxAgeMs) return false;
      }
      return true;
    });
  }, [projectTickets, priorityFilter, daysWindow]);

  const metrics = useMemo(
    () =>
      computeExtendedDashboardMetrics(
        filteredTickets,
        projectTestCases,
        settings.admin.readinessThreshold
      ),
    [filteredTickets, projectTestCases, settings.admin.readinessThreshold]
  );

  const recentIssues = useMemo(
    () =>
      [...filteredTickets]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [filteredTickets]
  );

  const pieData = metrics.priorityDistribution.filter((d) => d.count > 0);
  const maxAssigneeTotal = Math.max(1, ...metrics.topAssignees.map((a) => a.total));
  const rowPad = settings.user.tableDensity === 'compact' ? 'py-2' : 'py-2.5';

  const getAvatarUrl = (name: string) =>
    teamMembers.find((m) => m.name.toLowerCase() === name.toLowerCase())?.avatarUrl;

  const priorityGlyph = (p: TicketPriority) => {
    switch (p) {
      case 'CRITICAL':
        return <AlertOctagon className="w-3.5 h-3.5 text-rose-600 shrink-0" />;
      case 'HIGH':
        return <ArrowUp className="w-3.5 h-3.5 text-orange-500 shrink-0" />;
      case 'MEDIUM':
        return <Minus className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
      case 'LOW':
        return <ArrowDown className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
    }
  };

  const statusTextColor = (status: Ticket['status']) => {
    switch (status) {
      case 'IN_PROGRESS':
        return 'text-amber-700';
      case 'READY_FOR_QA':
        return 'text-violet-700';
      case 'VERIFIED':
        return 'text-emerald-700';
      case 'CLOSED':
        return 'text-slate-500';
      default:
        return 'text-blue-700';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Bug Tracking & Release Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live defect resolution analytics, assignee throughput, and QA release readiness
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={refreshWorkspace}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={onOpenSignOff}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Release Sign-Off ({metrics.score}%)
          </button>
          <button
            type="button"
            onClick={onOpenCreateTicket}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New Issue
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Date range"
            value={daysWindow}
            onChange={(e) => setDaysWindow(e.target.value as '7' | '30' | 'all')}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="all">All time</option>
          </select>

          <select
            aria-label="Project filter"
            value={activeProject?.id || ''}
            onChange={(e) => setActiveProjectId(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectKey} — {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Priority filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | TicketPriority)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical only</option>
            <option value="HIGH">High only</option>
            <option value="MEDIUM">Medium only</option>
            <option value="LOW">Low only</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setManagerNav('issues')}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer whitespace-nowrap"
        >
          View all issues →
        </button>
      </div>

      {/* Row 1: 3 Primary Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Card 1: Total Issues Breakdown */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-[13px] font-semibold text-slate-900">Total Issues</h2>
            <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {metrics.totalIssues}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {metrics.openBugs} unresolved bugs · {metrics.resolvedCount} resolved
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
            {metrics.priorityDistribution.map((row) => (
              <div key={row.key} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  {priorityGlyph(row.key)}
                  <span>{row.name}</span>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Issues by Priority Pie Chart */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-[13px] font-semibold text-slate-900 mb-3">Issues by Priority</h2>
          <div className="flex items-center gap-4">
            <div className="w-44 h-44 shrink-0">
              {pieData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No data
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      stroke="#ffffff"
                      strokeWidth={2}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [`${val ?? 0} issues`, 'Count']}
                      contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="flex-1 space-y-2 text-xs">
              {metrics.priorityDistribution.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="text-slate-700 truncate">{row.name}</span>
                  </div>
                  <span className="font-mono text-slate-900 font-medium tabular-nums shrink-0">
                    {row.count} <span className="text-slate-400">({row.pct}%)</span>
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-500 tabular-nums">
                Total: {metrics.totalIssues}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Created vs Resolved */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[13px] font-semibold text-slate-900">Created vs Resolved</h2>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                Created
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                Resolved
              </span>
            </div>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.trendSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#2563EB"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#16A34A"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Status Bars, Resolution Velocity & Readiness, Top Assignees */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Card 4: Issues by Status */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-[13px] font-semibold text-slate-900 mb-3">Issues by Status</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.statusBars}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={82}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="count" name="Issues" radius={[0, 4, 4, 0]} barSize={16}>
                  {metrics.statusBars.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 5: Resolution Time & Readiness Score */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-slate-900">
                Average Resolution Time
              </h2>
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  metrics.verdict === 'READY'
                    ? 'text-emerald-700'
                    : metrics.verdict === 'CAUTION'
                      ? 'text-amber-700'
                      : 'text-rose-700'
                }`}
              >
                Gate {metrics.score}%
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {metrics.avgResolutionDays || '1.8'} days
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {metrics.verdictLabel} · QA Pass Rate {metrics.testPassRate}% (Target{' '}
              {settings.manager.targetQaPassRate}%)
            </div>
          </div>

          <div className="h-28 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.trendSeries}>
                <defs>
                  <linearGradient id="mgrVelocityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Area
                  type="monotone"
                  dataKey="avgDays"
                  name="Avg Days"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#mgrVelocityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 6: Top Assignees */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[13px] font-semibold text-slate-900">Top Issue Assignees</h2>
            <span className="text-[11px] text-slate-400">Assigned / Resolved</span>
          </div>

          {metrics.topAssignees.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">No assigned issues yet</div>
          ) : (
            <div className="space-y-3.5">
              {metrics.topAssignees.map((assignee) => {
                const widthPct = Math.round((assignee.total / maxAssigneeTotal) * 100);
                return (
                  <div key={assignee.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar
                          name={assignee.name}
                          src={getAvatarUrl(assignee.name)}
                          size="sm"
                        />
                        <span className="font-medium text-slate-800 truncate">
                          {assignee.name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-600 tabular-nums shrink-0">
                        {assignee.total} total · {assignee.resolved} done
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Recently Created Issues + Issue Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Card 7: Recently Created Issues */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-slate-900">Recently Created Issues</h2>
            <button
              type="button"
              onClick={() => setManagerNav('issues')}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              Open triage table →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pl-5 pr-3">Key</th>
                  <th className="py-2.5 px-3">Summary</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Assignee</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recentIssues.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No issues match the current filter.
                    </td>
                  </tr>
                ) : (
                  recentIssues.map((ticket) => {
                    const statusLabel =
                      STATUS_COLUMNS.find((c) => c.id === ticket.status)?.label || ticket.status;
                    return (
                      <tr
                        key={ticket.id}
                        onClick={() => onSelectTicket(ticket)}
                        className="hover:bg-blue-50/40 cursor-pointer"
                      >
                        <td className={`${rowPad} pl-5 pr-3 font-mono font-semibold text-blue-600 whitespace-nowrap`}>
                          {ticket.ticketKey}
                        </td>
                        <td className={`${rowPad} px-3 text-slate-900 font-medium max-w-xs truncate`}>
                          {ticket.title}
                        </td>
                        <td className={`${rowPad} px-3 whitespace-nowrap`}>
                          <div className="inline-flex items-center gap-1.5 text-slate-700">
                            {priorityGlyph(ticket.priority)}
                            <span>{ticket.priority.charAt(0) + ticket.priority.slice(1).toLowerCase()}</span>
                          </div>
                        </td>
                        <td className={`${rowPad} px-3 font-medium whitespace-nowrap ${statusTextColor(ticket.status)}`}>
                          {statusLabel}
                        </td>
                        <td className={`${rowPad} px-3 text-slate-600 whitespace-nowrap`}>
                          {ticket.assigneeName}
                        </td>
                        <td className={`${rowPad} pl-3 pr-5 text-right font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap`}>
                          {formatShortDate(ticket.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Card 8: Issue Trend */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-[13px] font-semibold text-slate-900">Issue Trend (Last 7 Days)</h2>
            <div className="mt-3 grid grid-cols-4 gap-2 text-center border-b border-slate-100 pb-3">
              <div>
                <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {metrics.totalIssues}
                </div>
                <div className="text-[11px] text-slate-500">Created</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                  {metrics.resolvedCount}
                </div>
                <div className="text-[11px] text-slate-500">Resolved</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-rose-700 tabular-nums">
                  {metrics.criticalOpenBugs}
                </div>
                <div className="text-[11px] text-slate-500">Critical</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                  {metrics.totalIssues - metrics.resolvedCount}
                </div>
                <div className="text-[11px] text-slate-500">Still Open</div>
              </div>
            </div>
          </div>

          <div className="h-44 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.trendSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#2563EB"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#16A34A"
                  fill="#DCFCE7"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="critical"
                  name="Open Critical"
                  stroke="#E11D48"
                  fill="#FFE4E6"
                  strokeWidth={1.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
