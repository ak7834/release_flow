import { useMemo } from 'react';
import {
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
  ArrowUpRight,
  FolderKanban,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  computeExtendedDashboardMetrics,
  formatTimestamp,
  roleDisplayLabel,
} from '../../utils/analytics';

export function AdminOverviewPage() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    projectTickets,
    projectTestCases,
    projectAuditLogs,
    teamMembers,
    settings,
    setAdminNav,
    seedCloudWorkspace,
    user,
  } = useWorkspace();

  const metrics = useMemo(
    () =>
      computeExtendedDashboardMetrics(
        projectTickets,
        projectTestCases,
        settings.admin.readinessThreshold
      ),
    [projectTickets, projectTestCases, settings.admin.readinessThreshold]
  );

  const pieData = metrics.priorityDistribution.filter((d) => d.count > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            {settings.admin.orgName} — Organization Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            System-wide governance, release gate posture, and RBAC health across all managed projects
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user?.mode === 'firebase' && projects.length === 0 && (
            <button
              type="button"
              onClick={seedCloudWorkspace}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Seed Sample Project
            </button>
          )}
          <button
            type="button"
            onClick={() => setAdminNav('projects-access')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            Manage Projects & Team
          </button>
          <button
            type="button"
            onClick={() => setAdminNav('settings')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Policy Settings
          </button>
        </div>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Provisioned Projects</span>
            <FolderKanban className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {projects.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 truncate">
            Active: {activeProject ? `${activeProject.projectKey} (${activeProject.name})` : 'None'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Workspace Members</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {teamMembers.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {teamMembers.filter((m) => m.role === 'ROLE_ADMIN').length} Admin ·{' '}
            {teamMembers.filter((m) => m.role === 'ROLE_MANAGER').length} Manager ·{' '}
            {teamMembers.filter((m) => m.role === 'ROLE_USER').length} User
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Release Readiness Gate</span>
            <ShieldCheck className="w-4 h-4 text-slate-400" />
          </div>
          <div
            className={`mt-2 font-mono text-3xl font-bold tabular-nums ${
              metrics.verdict === 'READY'
                ? 'text-emerald-700'
                : metrics.verdict === 'CAUTION'
                  ? 'text-amber-700'
                  : 'text-rose-700'
            }`}
          >
            {metrics.score}%
          </div>
          <div className="mt-1 text-[11px] text-slate-500 truncate">
            Threshold {settings.admin.readinessThreshold}% · {metrics.verdict}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Open Critical Defects</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-rose-700 tabular-nums">
            {metrics.criticalOpenBugs}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {metrics.openBugs} total open bugs · {projectAuditLogs.length} audit events
          </div>
        </div>
      </div>

      {/* Active Policy Posture Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-600">
          <span>
            <strong className="text-slate-900">PR Gate:</strong>{' '}
            {settings.admin.requirePrForQa ? 'Enforced before QA' : 'Optional'}
          </span>
          <span className="text-slate-300">·</span>
          <span>
            <strong className="text-slate-900">Closed Issues:</strong>{' '}
            {settings.admin.lockClosedTickets ? 'Locked for Non-Admins' : 'Editable'}
          </span>
          <span className="text-slate-300">·</span>
          <span>
            <strong className="text-slate-900">Critical Webhooks:</strong>{' '}
            {settings.admin.autoDispatchWebhooks ? 'Active' : 'Paused'}
          </span>
          <span className="text-slate-300">·</span>
          <span className="font-mono tabular-nums">
            <strong className="font-sans text-slate-900">Audit Retention:</strong>{' '}
            {settings.admin.auditRetentionDays}d
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAdminNav('settings')}
          className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          Configure policies
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Active Project Issues by Priority
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Distribution across {metrics.totalIssues} tracked issues
          </p>
          <div className="flex items-center gap-4">
            <div className="w-44 h-44 shrink-0">
              {pieData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No issues yet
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
                      innerRadius={38}
                      outerRadius={68}
                      paddingAngle={2}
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
            <div className="flex-1 space-y-2.5 text-xs">
              {metrics.priorityDistribution.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="text-slate-700 font-medium">{row.name}</span>
                  </div>
                  <span className="font-mono text-slate-900 font-semibold tabular-nums">
                    {row.count} <span className="text-slate-400 font-normal">({row.pct}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Created vs Resolved Velocity (7-Day Window)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Cumulative engineering throughput for {activeProject?.name || 'selected project'}
          </p>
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
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Projects Table + Recent Audit Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Managed Projects</h2>
            <button
              type="button"
              onClick={() => setAdminNav('projects-access')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              Manage all →
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {projects.length === 0 ? (
              <div className="p-6 text-xs text-slate-500 text-center">
                No projects yet. Provision one in Projects & Access.
              </div>
            ) : (
              projects.map((p) => {
                const isSelected = p.id === activeProject?.id;
                return (
                  <div
                    key={p.id}
                    className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                      isSelected ? 'bg-indigo-50/40' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-indigo-700">{p.projectKey}</span>
                        <span className="font-semibold text-slate-900 truncate">{p.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{p.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveProjectId(p.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Inspect'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Compliance Events</h2>
            <button
              type="button"
              onClick={() => setAdminNav('audit-logs')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              Full audit log →
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {projectAuditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-indigo-700">{log.ticketKey}</span>
                    <span className="text-slate-700 font-medium truncate">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {log.actorName} ({roleDisplayLabel(log.actorRole)}) · {log.oldValue} →{' '}
                    <span className="font-medium text-slate-800">{log.newValue}</span>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                  {formatTimestamp(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
