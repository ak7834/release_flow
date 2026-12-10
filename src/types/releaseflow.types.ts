export type UserRole = 'ROLE_ADMIN' | 'ROLE_MANAGER' | 'ROLE_USER';

export type SprintStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED';

export type TicketType = 'BUG' | 'TASK' | 'STORY';

export type TicketPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type TicketStatus =
  | 'TODO'
  | 'IN_PROGRESS'
  | 'READY_FOR_QA'
  | 'VERIFIED'
  | 'CLOSED';

export type TestCaseStatus = 'PENDING' | 'PASSED' | 'FAILED';

export type NotificationSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export type ReleaseDecision = 'APPROVED' | 'REJECTED';

export type AdminNavSection =
  | 'overview'
  | 'projects-access'
  | 'audit-logs'
  | 'api-docs'
  | 'settings';

export type ManagerNavSection =
  | 'dashboard'
  | 'issues'
  | 'sprints'
  | 'qa-gate'
  | 'settings';

export type UserNavSection =
  | 'workspace'
  | 'my-issues'
  | 'test-runs'
  | 'settings';

export interface AdminSettings {
  orgName: string;
  readinessThreshold: number;
  requirePrForQa: boolean;
  lockClosedTickets: boolean;
  autoDispatchWebhooks: boolean;
  defaultWebhookUrl: string;
  auditRetentionDays: number;
}

export interface ManagerSettings {
  defaultSprintDays: number;
  targetQaPassRate: number;
  autoEscalateCritical: boolean;
  notifyOnFailedTest: boolean;
  defaultTriageAssignee: string;
  weeklyDigestEnabled: boolean;
}

export interface UserSettings {
  displayName: string;
  jobTitle: string;
  tableDensity: 'comfortable' | 'compact';
  defaultIssueType: TicketType;
  notifyCriticalAssigned: boolean;
  notifyQaStatusChange: boolean;
  notifyReleaseDecisions: boolean;
}

export interface WorkspaceSettings {
  admin: AdminSettings;
  manager: ManagerSettings;
  user: UserSettings;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  mode: 'firebase' | 'demo';
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarUrl?: string;
  initials: string;
  status: 'ACTIVE' | 'INVITED';
}

export interface Project {
  id: string;
  name: string;
  projectKey: string;
  description: string;
  repositoryUrl?: string;
  webhookUrl?: string;
  ownerId: string;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: string;
  endDate: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Ticket {
  id: string;
  projectId: string;
  sprintId: string;
  ticketKey: string;
  title: string;
  description: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  assigneeName: string;
  assigneeRole: UserRole;
  reporterName: string;
  prLink: string;
  storyPoints: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestCase {
  id: string;
  projectId: string;
  sprintId: string;
  ticketKey: string;
  title: string;
  steps: string;
  expectedResult: string;
  status: TestCaseStatus;
  executedBy: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  projectId: string;
  ticketKey: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  ownerId: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  projectId: string;
  ticketKey: string;
  severity: NotificationSeverity;
  title: string;
  message: string;
  recipientRole: UserRole | 'ALL';
  webhookStatus: string;
  read: boolean;
  ownerId: string;
  createdAt: string;
}

export interface ReleaseSignoff {
  id: string;
  projectId: string;
  sprintId: string;
  versionTag: string;
  readinessScore: number;
  decision: ReleaseDecision;
  notes: string;
  signedBy: string;
  ownerId: string;
  createdAt: string;
}

export interface ReleaseReadinessMetrics {
  score: number;
  verdict: 'READY' | 'CAUTION' | 'BLOCKED';
  verdictLabel: string;
  openBugs: number;
  criticalOpenBugs: number;
  highOpenBugs: number;
  mediumOpenBugs: number;
  lowOpenBugs: number;
  passedTests: number;
  failedTests: number;
  pendingTests: number;
  totalTests: number;
  testPassRate: number;
  verifiedOrClosedCount: number;
  totalTickets: number;
  severityBreakdown: { name: string; open: number; resolved: number; color: string }[];
  statusBreakdown: { status: string; label: string; count: number }[];
}
