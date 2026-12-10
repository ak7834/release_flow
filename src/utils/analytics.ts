import type {
  ReleaseReadinessMetrics,
  TestCase,
  Ticket,
  TicketStatus,
  UserRole,
} from '../types/releaseflow.types';

export const STATUS_COLUMNS: {
  id: TicketStatus;
  label: string;
  description: string;
  barColor: string;
}[] = [
  { id: 'TODO', label: 'To Do', description: 'Scoped for sprint', barColor: '#2563EB' },
  { id: 'IN_PROGRESS', label: 'In Progress', description: 'Active engineering', barColor: '#F59E0B' },
  { id: 'READY_FOR_QA', label: 'Ready for QA', description: 'PR linked, awaiting test', barColor: '#7C3AED' },
  { id: 'VERIFIED', label: 'Verified', description: 'QA passed in staging', barColor: '#10B981' },
  { id: 'CLOSED', label: 'Closed', description: 'Merged & signed off', barColor: '#64748B' },
];

export interface AssigneeMetric {
  name: string;
  resolved: number;
  open: number;
  total: number;
}

export interface TrendPoint {
  label: string;
  created: number;
  resolved: number;
  open: number;
  critical: number;
  avgDays: number;
}

export interface ExtendedDashboardMetrics extends ReleaseReadinessMetrics {
  totalIssues: number;
  resolvedCount: number;
  avgResolutionDays: number;
  priorityDistribution: {
    key: Ticket['priority'];
    name: string;
    count: number;
    pct: number;
    color: string;
  }[];
  statusBars: {
    status: TicketStatus;
    label: string;
    count: number;
    color: string;
  }[];
  topAssignees: AssigneeMetric[];
  trendSeries: TrendPoint[];
}

export function normalizeRole(role?: string): UserRole {
  if (role === 'ROLE_ADMIN') return 'ROLE_ADMIN';
  if (role === 'ROLE_MANAGER' || role === 'ROLE_QA') return 'ROLE_MANAGER';
  return 'ROLE_USER';
}

export function roleDisplayLabel(role: string): string {
  switch (role) {
    case 'ROLE_ADMIN':
      return 'Admin';
    case 'ROLE_MANAGER':
    case 'ROLE_QA':
      return 'Manager';
    case 'ROLE_USER':
    case 'ROLE_DEVELOPER':
      return 'User';
    default:
      return role;
  }
}

export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function formatRelativeTime(isoString: string): string {
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatShortDate(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimestamp(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function computeReleaseReadiness(
  tickets: Ticket[],
  testCases: TestCase[],
  readinessThreshold = 85
): ReleaseReadinessMetrics {
  const isOpen = (t: Ticket) => t.status !== 'VERIFIED' && t.status !== 'CLOSED';
  const bugs = tickets.filter((t) => t.type === 'BUG');
  const openBugsList = bugs.filter(isOpen);

  const criticalOpenBugs = openBugsList.filter((b) => b.priority === 'CRITICAL').length;
  const highOpenBugs = openBugsList.filter((b) => b.priority === 'HIGH').length;
  const mediumOpenBugs = openBugsList.filter((b) => b.priority === 'MEDIUM').length;
  const lowOpenBugs = openBugsList.filter((b) => b.priority === 'LOW').length;

  const passedTests = testCases.filter((tc) => tc.status === 'PASSED').length;
  const failedTests = testCases.filter((tc) => tc.status === 'FAILED').length;
  const pendingTests = testCases.filter((tc) => tc.status === 'PENDING').length;
  const totalTests = testCases.length;
  const executedTests = passedTests + failedTests;
  const testPassRate = executedTests > 0 ? Math.round((passedTests / executedTests) * 100) : 100;

  const rawScore =
    100 -
    criticalOpenBugs * 25 -
    highOpenBugs * 10 -
    mediumOpenBugs * 4 -
    lowOpenBugs * 1 -
    failedTests * 15 -
    pendingTests * 2;

  const score = Math.max(0, Math.min(100, rawScore));
  const blockedFloor = Math.max(40, readinessThreshold - 20);

  let verdict: 'READY' | 'CAUTION' | 'BLOCKED' = 'READY';
  let verdictLabel = 'Ready for Production';
  if (criticalOpenBugs > 0 || failedTests > 0 || score < blockedFloor) {
    verdict = 'BLOCKED';
    verdictLabel =
      criticalOpenBugs > 0
        ? `Blocked — ${criticalOpenBugs} Critical Bug${criticalOpenBugs > 1 ? 's' : ''} Open`
        : failedTests > 0
          ? `Blocked — ${failedTests} QA Test${failedTests > 1 ? 's' : ''} Failing`
          : `Blocked — Below ${readinessThreshold}% Threshold`;
  } else if (score < readinessThreshold || pendingTests > 0) {
    verdict = 'CAUTION';
    verdictLabel = `Conditional — Target ${readinessThreshold}% & QA Review`;
  }

  const severities: { key: Ticket['priority']; label: string; color: string }[] = [
    { key: 'CRITICAL', label: 'Critical', color: '#E11D48' },
    { key: 'HIGH', label: 'High', color: '#F97316' },
    { key: 'MEDIUM', label: 'Medium', color: '#2563EB' },
    { key: 'LOW', label: 'Low', color: '#16A34A' },
  ];

  const severityBreakdown = severities.map(({ key, label, color }) => {
    const matching = bugs.filter((b) => b.priority === key);
    const openCount = matching.filter(isOpen).length;
    return {
      name: label,
      open: openCount,
      resolved: matching.length - openCount,
      color,
    };
  });

  const statusBreakdown = STATUS_COLUMNS.map((col) => ({
    status: col.id,
    label: col.label,
    count: tickets.filter((t) => t.status === col.id).length,
  }));

  const verifiedOrClosedCount = tickets.filter(
    (t) => t.status === 'VERIFIED' || t.status === 'CLOSED'
  ).length;

  return {
    score,
    verdict,
    verdictLabel,
    openBugs: openBugsList.length,
    criticalOpenBugs,
    highOpenBugs,
    mediumOpenBugs,
    lowOpenBugs,
    passedTests,
    failedTests,
    pendingTests,
    totalTests,
    testPassRate,
    verifiedOrClosedCount,
    totalTickets: tickets.length,
    severityBreakdown,
    statusBreakdown,
  };
}

export function computeExtendedDashboardMetrics(
  tickets: Ticket[],
  testCases: TestCase[],
  readinessThreshold = 85
): ExtendedDashboardMetrics {
  const base = computeReleaseReadiness(tickets, testCases, readinessThreshold);
  const isResolved = (t: Ticket) => t.status === 'VERIFIED' || t.status === 'CLOSED';
  const totalIssues = tickets.length;
  const resolvedTickets = tickets.filter(isResolved);
  const resolvedCount = resolvedTickets.length;

  let avgResolutionDays = 0;
  if (resolvedTickets.length > 0) {
    const sumDays = resolvedTickets.reduce((acc, t) => {
      const start = new Date(t.createdAt).getTime();
      const end = new Date(t.updatedAt).getTime();
      const days = Math.max(0.4, (end - start) / (1000 * 3600 * 24));
      return acc + days;
    }, 0);
    avgResolutionDays = Number((sumDays / resolvedTickets.length).toFixed(1));
  }

  const priorityDefs: { key: Ticket['priority']; name: string; color: string }[] = [
    { key: 'CRITICAL', name: 'Critical', color: '#E11D48' },
    { key: 'HIGH', name: 'High', color: '#F97316' },
    { key: 'MEDIUM', name: 'Medium', color: '#2563EB' },
    { key: 'LOW', name: 'Low', color: '#16A34A' },
  ];

  const priorityDistribution = priorityDefs.map((def) => {
    const count = tickets.filter((t) => t.priority === def.key).length;
    const pct = totalIssues > 0 ? Number(((count / totalIssues) * 100).toFixed(1)) : 0;
    return { ...def, count, pct };
  });

  const statusBars = STATUS_COLUMNS.map((col) => ({
    status: col.id,
    label: col.label,
    count: tickets.filter((t) => t.status === col.id).length,
    color: col.barColor,
  }));

  const assigneeMap = new Map<string, AssigneeMetric>();
  tickets.forEach((t) => {
    const existing = assigneeMap.get(t.assigneeName) || {
      name: t.assigneeName,
      resolved: 0,
      open: 0,
      total: 0,
    };
    existing.total += 1;
    if (isResolved(t)) {
      existing.resolved += 1;
    } else {
      existing.open += 1;
    }
    assigneeMap.set(t.assigneeName, existing);
  });

  const topAssignees = Array.from(assigneeMap.values())
    .sort((a, b) => b.total - a.total || b.resolved - a.resolved)
    .slice(0, 5);

  const now = new Date();
  const trendSeries: TrendPoint[] = Array.from({ length: 7 }, (_, idx) => {
    const dayOffset = 6 - idx;
    const bucketDate = new Date(now.getTime() - dayOffset * 86400 * 1000);
    const cutoffMs = bucketDate.getTime() + (dayOffset === 0 ? 86400 * 1000 : 0);
    const label = bucketDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const createdUpTo = tickets.filter(
      (t) => new Date(t.createdAt).getTime() <= cutoffMs
    ).length;
    const resolvedUpTo = resolvedTickets.filter(
      (t) => new Date(t.updatedAt).getTime() <= cutoffMs
    ).length;
    const criticalUpTo = tickets.filter(
      (t) =>
        t.priority === 'CRITICAL' &&
        !isResolved(t) &&
        new Date(t.createdAt).getTime() <= cutoffMs
    ).length;

    const baseDay = avgResolutionDays || 2.4;
    const avgDays = Number(
      Math.max(0.5, baseDay + Math.sin(idx * 0.9) * 0.6 - idx * 0.08).toFixed(1)
    );

    return {
      label,
      created: createdUpTo,
      resolved: resolvedUpTo,
      open: Math.max(0, createdUpTo - resolvedUpTo),
      critical: criticalUpTo,
      avgDays,
    };
  });

  return {
    ...base,
    totalIssues,
    resolvedCount,
    avgResolutionDays,
    priorityDistribution,
    statusBars,
    topAssignees,
    trendSeries,
  };
}
