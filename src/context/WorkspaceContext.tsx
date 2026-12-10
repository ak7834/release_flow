import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  logOutFirebase,
  signInWithEmailFirebase,
  signInWithGoogle,
  signUpWithEmailFirebase,
} from '../firebase';
import {
  createInitialSeedDataset,
  DEFAULT_WORKSPACE_SETTINGS,
  DEMO_ACCOUNTS,
  DEMO_PROFILES,
  INITIAL_TEAM_MEMBERS,
} from '../data/seedData';
import * as fs from '../services/firestoreService';
import {
  computeReleaseReadiness,
  normalizeRole,
  roleDisplayLabel,
  sanitizeExternalUrl,
} from '../utils/analytics';
import type {
  AdminNavSection,
  AdminSettings,
  AuditLog,
  ManagerNavSection,
  ManagerSettings,
  NotificationItem,
  Project,
  ReleaseDecision,
  ReleaseReadinessMetrics,
  ReleaseSignoff,
  Sprint,
  TeamMember,
  TestCase,
  TestCaseStatus,
  Ticket,
  TicketPriority,
  TicketStatus,
  TicketType,
  UserNavSection,
  UserProfile,
  UserRole,
  UserSettings,
  WorkspaceSettings,
} from '../types/releaseflow.types';

interface CreateProjectInput {
  name: string;
  projectKey: string;
  description: string;
  repositoryUrl: string;
  webhookUrl: string;
}

interface CreateSprintInput {
  name: string;
  goal: string;
  status: Sprint['status'];
  startDate: string;
  endDate: string;
}

interface CreateTicketInput {
  sprintId: string;
  title: string;
  description: string;
  type: TicketType;
  priority: TicketPriority;
  status?: TicketStatus;
  assigneeName: string;
  assigneeRole: UserRole;
  prLink: string;
  storyPoints: number;
}

interface CreateTestCaseInput {
  sprintId: string;
  ticketKey: string;
  title: string;
  steps: string;
  expectedResult: string;
}

interface AddTeamMemberInput {
  name: string;
  email: string;
  role: UserRole;
  title: string;
}

interface WorkspaceContextValue {
  user: UserProfile | null;
  authReady: boolean;
  loadingData: boolean;
  errorBanner: string | null;
  clearError: () => void;

  // Separate portal navigation state
  adminNav: AdminNavSection;
  setAdminNav: (nav: AdminNavSection) => void;
  managerNav: ManagerNavSection;
  setManagerNav: (nav: ManagerNavSection) => void;
  userNav: UserNavSection;
  setUserNav: (nav: UserNavSection) => void;

  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  refreshWorkspace: () => Promise<void>;
  loginWithGoogle: (preferredRole?: UserRole) => Promise<void>;
  registerWithEmail: (input: {
    displayName: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginWithEmail: (input: {
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginAsDemo: (role: UserRole) => void;
  switchActiveRole: (role: UserRole) => void;
  logout: () => Promise<void>;
  seedCloudWorkspace: () => Promise<void>;

  // 2-Day Free Demo Trial & Paid Subscription State
  subscription: SubscriptionState;
  trialRemainingMs: number;
  isTrialExpired: boolean;
  upgradeSubscription: (
    plan: 'PRO' | 'ENTERPRISE',
    billingCycle: 'monthly' | 'annual',
    promoCode?: string
  ) => void;
  simulateTrialExpiry: () => void;
  restartTwoDayDemo: () => void;

  // Dedicated settings per interface
  settings: WorkspaceSettings;
  updateAdminSettings: (patch: Partial<AdminSettings>) => void;
  updateManagerSettings: (patch: Partial<ManagerSettings>) => void;
  updateUserSettings: (patch: Partial<UserSettings>) => void;
  resetInterfaceSettings: (scope: 'admin' | 'manager' | 'user') => void;

  // Live team roster managed by Admin
  teamMembers: TeamMember[];
  addTeamMember: (input: AddTeamMemberInput) => { ok: boolean; error?: string };
  updateTeamMemberRole: (memberId: string, role: UserRole) => void;
  removeTeamMember: (memberId: string) => void;

  projects: Project[];
  activeProjectId: string | null;
  activeProject: Project | null;
  setActiveProjectId: (id: string) => void;

  sprints: Sprint[];
  activeSprintId: string | null;
  activeSprint: Sprint | null;
  setActiveSprintId: (id: string) => void;

  tickets: Ticket[];
  projectTickets: Ticket[];
  testCases: TestCase[];
  projectTestCases: TestCase[];
  auditLogs: AuditLog[];
  projectAuditLogs: AuditLog[];
  notifications: NotificationItem[];
  projectNotifications: NotificationItem[];
  unreadCount: number;
  signoffs: ReleaseSignoff[];
  projectSignoffs: ReleaseSignoff[];
  readiness: ReleaseReadinessMetrics;

  createProject: (input: CreateProjectInput) => Promise<void>;
  updateProject: (
    projectId: string,
    updates: Partial<Pick<Project, 'name' | 'description' | 'repositoryUrl' | 'webhookUrl'>>
  ) => Promise<void>;
  deleteProject: (projectId: string) => Promise<{ ok: boolean; error?: string }>;
  createSprint: (input: CreateSprintInput) => Promise<Sprint | null>;
  updateSprintStatus: (sprintId: string, status: Sprint['status']) => Promise<void>;
  createTicket: (input: CreateTicketInput) => Promise<Ticket | null>;
  transitionTicketStatus: (
    ticketId: string,
    newStatus: TicketStatus
  ) => Promise<{ ok: boolean; error?: string }>;
  updateTicketDetails: (
    ticketId: string,
    updates: Partial<
      Pick<
        Ticket,
        | 'title'
        | 'description'
        | 'priority'
        | 'assigneeName'
        | 'assigneeRole'
        | 'prLink'
        | 'storyPoints'
        | 'status'
      >
    >
  ) => Promise<{ ok: boolean; error?: string }>;
  createTestCase: (input: CreateTestCaseInput) => Promise<void>;
  executeTestCase: (testCaseId: string, status: TestCaseStatus) => Promise<void>;
  submitReleaseSignoff: (input: {
    versionTag: string;
    decision: ReleaseDecision;
    notes: string;
  }) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

const ADMIN_BOOTSTRAP_EMAIL = 'a87438920@gmail.com';
const SETTINGS_STORAGE_KEY = 'releaseflow_portal_settings_v2';
const TEAM_STORAGE_KEY = 'releaseflow_team_roster_v2';
const ACCOUNTS_STORAGE_KEY = 'releaseflow_registered_accounts_v1';
const SUBSCRIPTION_STORAGE_PREFIX = 'releaseflow_subscription_v1_';
const TWO_DAYS_MS = 48 * 60 * 60 * 1000;

export interface SubscriptionState {
  plan: 'TRIAL_2_DAY' | 'PRO' | 'ENTERPRISE';
  billingCycle: 'monthly' | 'annual';
  trialStartedAt: string;
  trialExpiresAt: string;
  promoCodeApplied?: string;
  upgradedAt?: string;
}

function createFreshTrial(): SubscriptionState {
  const now = Date.now();
  return {
    plan: 'TRIAL_2_DAY',
    billingCycle: 'annual',
    trialStartedAt: new Date(now).toISOString(),
    trialExpiresAt: new Date(now + TWO_DAYS_MS).toISOString(),
  };
}

function loadSubscription(uid: string): SubscriptionState {
  try {
    const raw = localStorage.getItem(`${SUBSCRIPTION_STORAGE_PREFIX}${uid}`);
    if (!raw) {
      const fresh = createFreshTrial();
      localStorage.setItem(`${SUBSCRIPTION_STORAGE_PREFIX}${uid}`, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as SubscriptionState;
  } catch {
    return createFreshTrial();
  }
}

function saveSubscription(uid: string, sub: SubscriptionState) {
  try {
    localStorage.setItem(`${SUBSCRIPTION_STORAGE_PREFIX}${uid}`, JSON.stringify(sub));
  } catch {
    // ignore
  }
}

interface StoredLocalAccount {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadLocalAccounts(): StoredLocalAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredLocalAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: StoredLocalAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function loadStoredSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<WorkspaceSettings>;
    const mergedAdmin = { ...DEFAULT_WORKSPACE_SETTINGS.admin, ...(parsed.admin || {}) };
    if (mergedAdmin.orgName === 'ReleaseFlow') {
      mergedAdmin.orgName = 'Shipmark';
    }
    return {
      admin: mergedAdmin,
      manager: { ...DEFAULT_WORKSPACE_SETTINGS.manager, ...(parsed.manager || {}) },
      user: { ...DEFAULT_WORKSPACE_SETTINGS.user, ...(parsed.user || {}) },
    };
  } catch {
    return DEFAULT_WORKSPACE_SETTINGS;
  }
}

function loadStoredTeam(): TeamMember[] {
  try {
    const raw = localStorage.getItem(TEAM_STORAGE_KEY);
    if (!raw) return INITIAL_TEAM_MEMBERS;
    const parsed = JSON.parse(raw) as TeamMember[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_TEAM_MEMBERS;
  } catch {
    return INITIAL_TEAM_MEMBERS;
  }
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [adminNav, setAdminNav] = useState<AdminNavSection>('overview');
  const [managerNav, setManagerNav] = useState<ManagerNavSection>('dashboard');
  const [userNav, setUserNav] = useState<UserNavSection>('workspace');
  const [globalSearch, setGlobalSearch] = useState('');
  const pendingRoleRef = useRef<UserRole | null>(null);

  const [settings, setSettings] = useState<WorkspaceSettings>(loadStoredSettings);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(loadStoredTeam);
  const [subscription, setSubscription] = useState<SubscriptionState>(createFreshTrial);
  const [clockTick, setClockTick] = useState(() => Date.now());

  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [activeSprintId, setActiveSprintId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [signoffs, setSignoffs] = useState<ReleaseSignoff[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota error
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(teamMembers));
    } catch {
      // ignore quota error
    }
  }, [teamMembers]);

  // Load user's 2-day demo trial / paid plan state on sign-in
  useEffect(() => {
    if (user?.uid) {
      setSubscription(loadSubscription(user.uid));
    }
  }, [user?.uid]);

  // Keep trial countdown ticking smoothly every 30 seconds
  useEffect(() => {
    const id = window.setInterval(() => setClockTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const trialRemainingMs = useMemo(() => {
    const expires = new Date(subscription.trialExpiresAt).getTime();
    return Math.max(0, expires - clockTick);
  }, [subscription.trialExpiresAt, clockTick]);

  const isTrialExpired = subscription.plan === 'TRIAL_2_DAY' && trialRemainingMs <= 0;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const upgradeSubscription = useCallback(
    (plan: 'PRO' | 'ENTERPRISE', billingCycle: 'monthly' | 'annual', promoCode?: string) => {
      if (!user) return;
      const next: SubscriptionState = {
        ...subscription,
        plan,
        billingCycle,
        promoCodeApplied: promoCode?.trim().toUpperCase() || undefined,
        upgradedAt: new Date().toISOString(),
      };
      setSubscription(next);
      saveSubscription(user.uid, next);
      showToast(
        `${plan === 'PRO' ? 'Pro Team' : 'Enterprise Scale'} plan activated — thank you for upgrading!`
      );
    },
    [showToast, subscription, user]
  );

  const simulateTrialExpiry = useCallback(() => {
    if (!user) return;
    const expired: SubscriptionState = {
      ...subscription,
      plan: 'TRIAL_2_DAY',
      trialExpiresAt: new Date(Date.now() - 60000).toISOString(),
    };
    setSubscription(expired);
    saveSubscription(user.uid, expired);
    setClockTick(Date.now());
  }, [subscription, user]);

  const restartTwoDayDemo = useCallback(() => {
    if (!user) return;
    const fresh = createFreshTrial();
    setSubscription(fresh);
    saveSubscription(user.uid, fresh);
    setClockTick(Date.now());
    showToast('2-Day Free Demo timer reset (48 hours remaining)');
  }, [showToast, user]);

  const clearError = useCallback(() => setErrorBanner(null), []);

  const updateAdminSettings = useCallback(
    (patch: Partial<AdminSettings>) => {
      setSettings((prev) => ({
        ...prev,
        admin: { ...prev.admin, ...patch },
      }));
      showToast('Admin governance settings saved');
    },
    [showToast]
  );

  const updateManagerSettings = useCallback(
    (patch: Partial<ManagerSettings>) => {
      setSettings((prev) => ({
        ...prev,
        manager: { ...prev.manager, ...patch },
      }));
      showToast('Manager operations settings saved');
    },
    [showToast]
  );

  const updateUserSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({
        ...prev,
        user: { ...prev.user, ...patch },
      }));
      if (patch.displayName && patch.displayName.trim()) {
        const cleanName = patch.displayName.trim();
        setUser((prev) => (prev ? { ...prev, displayName: cleanName } : prev));
      }
      showToast('User preferences saved');
    },
    [showToast]
  );

  const resetInterfaceSettings = useCallback(
    (scope: 'admin' | 'manager' | 'user') => {
      setSettings((prev) => ({
        ...prev,
        [scope]: DEFAULT_WORKSPACE_SETTINGS[scope],
      }));
      showToast(`${scope.charAt(0).toUpperCase() + scope.slice(1)} settings restored to defaults`);
    },
    [showToast]
  );

  const addTeamMember = useCallback(
    (input: AddTeamMemberInput): { ok: boolean; error?: string } => {
      if (!user || user.role !== 'ROLE_ADMIN') {
        return { ok: false, error: 'Only Admins can provision workspace members.' };
      }
      const cleanName = input.name.trim();
      const cleanEmail = input.email.trim().toLowerCase();
      if (cleanName.length < 2 || !cleanEmail.includes('@')) {
        return { ok: false, error: 'Enter a valid full name and work email address.' };
      }
      if (teamMembers.some((m) => m.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'A member with this email already exists.' };
      }
      const member: TeamMember = {
        id: fs.makeSafeId('mem'),
        name: cleanName,
        email: cleanEmail,
        role: input.role,
        title: input.title.trim() || roleDisplayLabel(input.role),
        initials: makeInitials(cleanName),
        status: 'ACTIVE',
      };
      setTeamMembers((prev) => [...prev, member]);
      showToast(`Added ${cleanName} as ${roleDisplayLabel(input.role)}`);
      return { ok: true };
    },
    [showToast, teamMembers, user]
  );

  const updateTeamMemberRole = useCallback(
    (memberId: string, role: UserRole) => {
      if (!user || user.role !== 'ROLE_ADMIN') {
        setErrorBanner('RBAC Denied: Only Admins can modify member roles.');
        return;
      }
      setTeamMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
      showToast(`Member role updated to ${roleDisplayLabel(role)}`);
    },
    [showToast, user]
  );

  const removeTeamMember = useCallback(
    (memberId: string) => {
      if (!user || user.role !== 'ROLE_ADMIN') {
        setErrorBanner('RBAC Denied: Only Admins can remove workspace members.');
        return;
      }
      setTeamMembers((prev) => prev.filter((m) => m.id !== memberId));
      showToast('Member removed from workspace access list');
    },
    [showToast, user]
  );

  const loadCloudProjects = useCallback(async (uid: string, preferredProjectId?: string) => {
    setLoadingData(true);
    try {
      const userProjects = await fs.fetchUserProjects(uid);
      setProjects(userProjects);
      const targetId =
        preferredProjectId && userProjects.some((p) => p.id === preferredProjectId)
          ? preferredProjectId
          : userProjects[0]?.id || null;
      setActiveProjectId(targetId);

      if (targetId) {
        const res = await fs.fetchProjectResources(targetId, uid);
        setSprints(res.sprints);
        setTickets(res.tickets);
        setTestCases(res.testCases);
        setAuditLogs(res.auditLogs);
        setNotifications(res.notifications);
        setSignoffs(res.signoffs);
        const activeSpr = res.sprints.find((s) => s.status === 'ACTIVE') || res.sprints[0];
        setActiveSprintId(activeSpr?.id || null);
      } else {
        setSprints([]);
        setTickets([]);
        setTestCases([]);
        setAuditLogs([]);
        setNotifications([]);
        setSignoffs([]);
        setActiveSprintId(null);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load workspace data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const defaultRole: UserRole =
          pendingRoleRef.current ||
          (fbUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL ? 'ROLE_ADMIN' : 'ROLE_USER');
        pendingRoleRef.current = null;
        let resolvedRole: UserRole = defaultRole;
        try {
          resolvedRole = normalizeRole(
            await fs.ensureUserProfile(
              fbUser.uid,
              fbUser.displayName || fbUser.email?.split('@')[0] || 'Engineer',
              fbUser.email || '',
              defaultRole
            )
          );
        } catch {
          // fallback to defaultRole
        }
        const displayName = fbUser.displayName || fbUser.email?.split('@')[0] || 'Engineer';
        setUser({
          uid: fbUser.uid,
          displayName,
          email: fbUser.email || '',
          role: resolvedRole,
          avatarUrl: fbUser.photoURL || undefined,
          mode: 'firebase',
        });
        setSettings((prev) => ({
          ...prev,
          user: { ...prev.user, displayName },
        }));
        await loadCloudProjects(fbUser.uid);
      } else {
        setUser((prev) => (prev?.mode === 'demo' ? prev : null));
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadCloudProjects]);

  useEffect(() => {
    if (!user || user.mode !== 'firebase' || !activeProjectId) return;
    let cancelled = false;
    const run = async () => {
      setLoadingData(true);
      try {
        const res = await fs.fetchProjectResources(activeProjectId, user.uid);
        if (cancelled) return;
        setSprints(res.sprints);
        setTickets(res.tickets);
        setTestCases(res.testCases);
        setAuditLogs(res.auditLogs);
        setNotifications(res.notifications);
        setSignoffs(res.signoffs);
        const activeSpr = res.sprints.find((s) => s.status === 'ACTIVE') || res.sprints[0];
        setActiveSprintId(activeSpr?.id || null);
      } catch (err) {
        if (!cancelled) {
          setErrorBanner(err instanceof Error ? err.message : 'Failed to load project resources.');
        }
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [activeProjectId, user]);

  const hydrateLocalSession = useCallback(
    (profile: { uid: string; displayName: string; email: string; role: UserRole; title?: string; avatarUrl?: string }) => {
      const seed = createInitialSeedDataset(profile.uid);
      setUser({
        uid: profile.uid,
        displayName: profile.displayName,
        email: profile.email,
        role: profile.role,
        avatarUrl: profile.avatarUrl,
        mode: 'demo',
      });
      setSettings((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          displayName: profile.displayName,
          jobTitle: profile.title || roleDisplayLabel(profile.role),
        },
      }));
      setProjects(seed.projects);
      setActiveProjectId(seed.projects[0].id);
      setSprints(seed.sprints);
      setActiveSprintId(seed.sprints[0].id);
      setTickets(seed.tickets);
      setTestCases(seed.testCases);
      setAuditLogs(seed.auditLogs);
      setNotifications(seed.notifications);
      setSignoffs(seed.signoffs);
      setAdminNav('overview');
      setManagerNav('dashboard');
      setUserNav('workspace');
      setErrorBanner(null);
    },
    []
  );

  const loginWithGoogle = useCallback(async (preferredRole?: UserRole) => {
    setErrorBanner(null);
    if (preferredRole) {
      pendingRoleRef.current = preferredRole;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      pendingRoleRef.current = null;
      setErrorBanner(
        err instanceof Error ? err.message : 'Google sign-in popup was dismissed or blocked.'
      );
    }
  }, []);

  const registerWithEmail = useCallback(
    async (input: {
      displayName: string;
      email: string;
      password: string;
      role: UserRole;
    }): Promise<{ ok: boolean; error?: string }> => {
      setErrorBanner(null);
      const cleanName = input.displayName.trim();
      const cleanEmail = input.email.trim().toLowerCase();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }

      const existingLocal = loadLocalAccounts();
      if (existingLocal.some((a) => a.email === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }

      pendingRoleRef.current = input.role;
      try {
        await signUpWithEmailFirebase(cleanName, cleanEmail, input.password);
        showToast(`Welcome ${cleanName} — account created in Cloud Firestore`);
        return { ok: true };
      } catch (err) {
        pendingRoleRef.current = null;
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/email-already-in-use') {
          return { ok: false, error: 'This email is already registered. Please sign in instead.' };
        }
        if (code === 'auth/weak-password') {
          return { ok: false, error: 'Please choose a stronger password (at least 6 characters).' };
        }
        // Fallback when Email/Password provider isn't enabled in Firebase console
        const salt = fs.makeSafeId('salt');
        const passwordHash = await hashPassword(input.password, salt);
        const uid = fs.makeSafeId('usr');
        const newAccount: StoredLocalAccount = {
          uid,
          displayName: cleanName,
          email: cleanEmail,
          role: input.role,
          salt,
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        saveLocalAccounts([...existingLocal, newAccount]);
        setTeamMembers((prev) =>
          prev.some((m) => m.email.toLowerCase() === cleanEmail)
            ? prev
            : [
                ...prev,
                {
                  id: uid,
                  name: cleanName,
                  email: cleanEmail,
                  role: input.role,
                  title: roleDisplayLabel(input.role),
                  initials: makeInitials(cleanName),
                  status: 'ACTIVE',
                },
              ]
        );
        hydrateLocalSession({
          uid,
          displayName: cleanName,
          email: cleanEmail,
          role: input.role,
        });
        showToast(`Account registered — welcome to your ${roleDisplayLabel(input.role)} Interface`);
        return { ok: true };
      }
    },
    [hydrateLocalSession, showToast]
  );

  const loginWithEmail = useCallback(
    async (input: { email: string; password: string }): Promise<{ ok: boolean; error?: string }> => {
      setErrorBanner(null);
      const cleanIdentifier = input.email.trim().toLowerCase();
      if (!cleanIdentifier || !input.password) {
        return { ok: false, error: 'Enter your Demo ID or email address and password.' };
      }

      // 1. Check built-in Demo ID / Demo Email + Password accounts
      const demoMatch = DEMO_ACCOUNTS.find(
        (acc) =>
          acc.demoId.toLowerCase() === cleanIdentifier ||
          acc.email.toLowerCase() === cleanIdentifier ||
          (acc.aliases || []).some((alias) => alias.toLowerCase() === cleanIdentifier)
      );
      if (demoMatch) {
        if (input.password !== demoMatch.password) {
          return {
            ok: false,
            error: `Incorrect password for ${demoMatch.demoId}. Check the Demo Credentials panel.`,
          };
        }
        const profile = DEMO_PROFILES[demoMatch.role];
        hydrateLocalSession({
          uid: profile.uid,
          displayName: demoMatch.displayName,
          email: demoMatch.email,
          role: demoMatch.role,
          title: demoMatch.title,
          avatarUrl: demoMatch.avatarUrl,
        });
        showToast(`Signed in as ${demoMatch.displayName} (${demoMatch.demoId}) — 2-Day Free Demo active`);
        return { ok: true };
      }

      // 2. Check registered local workspace accounts
      const localAccounts = loadLocalAccounts();
      const matched = localAccounts.find((a) => a.email === cleanIdentifier);
      if (matched) {
        const candidateHash = await hashPassword(input.password, matched.salt);
        if (candidateHash !== matched.passwordHash) {
          return { ok: false, error: 'Incorrect password. Please try again.' };
        }
        hydrateLocalSession({
          uid: matched.uid,
          displayName: matched.displayName,
          email: matched.email,
          role: matched.role,
        });
        showToast(`Signed in as ${matched.displayName}`);
        return { ok: true };
      }

      // 3. Otherwise authenticate via Firebase Auth
      try {
        await signInWithEmailFirebase(cleanIdentifier, input.password);
        showToast('Signed in successfully');
        return { ok: true };
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (
          code === 'auth/user-not-found' ||
          code === 'auth/wrong-password' ||
          code === 'auth/invalid-credential'
        ) {
          return { ok: false, error: 'Invalid credentials. Check your Demo ID/Email or switch to Sign Up.' };
        }
        return {
          ok: false,
          error: 'No account found with those credentials. Create a free 2-day demo account or sign in with Google.',
        };
      }
    },
    [hydrateLocalSession, showToast]
  );

  const loginAsDemo = useCallback(
    (role: UserRole) => {
      const profile = DEMO_PROFILES[role];
      hydrateLocalSession({
        uid: profile.uid,
        displayName: profile.displayName,
        email: profile.email,
        role,
        title: profile.title,
        avatarUrl: profile.avatarUrl,
      });
      showToast(`Launched ${roleDisplayLabel(role)} Interface as ${profile.displayName}`);
    },
    [hydrateLocalSession, showToast]
  );

  const switchActiveRole = useCallback(
    (role: UserRole) => {
      setUser((prev) => {
        if (!prev) return prev;
        if (prev.mode === 'demo') {
          const demo = DEMO_PROFILES[role];
          setSettings((s) => ({
            ...s,
            user: { ...s.user, displayName: demo.displayName, jobTitle: demo.title },
          }));
          return {
            ...prev,
            displayName: demo.displayName,
            email: demo.email,
            avatarUrl: demo.avatarUrl,
            role,
          };
        }
        return { ...prev, role };
      });
      setGlobalSearch('');
      if (role === 'ROLE_ADMIN') setAdminNav('overview');
      if (role === 'ROLE_MANAGER') setManagerNav('dashboard');
      if (role === 'ROLE_USER') setUserNav('workspace');
      showToast(`Switched to ${roleDisplayLabel(role)} Interface`);
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    if (user?.mode === 'firebase') {
      await logOutFirebase();
    }
    setUser(null);
    setProjects([]);
    setSprints([]);
    setTickets([]);
    setTestCases([]);
    setAuditLogs([]);
    setNotifications([]);
    setSignoffs([]);
    setActiveProjectId(null);
    setActiveSprintId(null);
  }, [user?.mode]);

  const seedCloudWorkspace = useCallback(async () => {
    if (!user || user.mode !== 'firebase') return;
    setLoadingData(true);
    try {
      const newProjectId = await fs.seedSampleProjectToFirestore(user.uid);
      await loadCloudProjects(user.uid, newProjectId);
      showToast('Sample Payments Platform project seeded to Cloud Firestore');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to seed sample workspace.');
    } finally {
      setLoadingData(false);
    }
  }, [loadCloudProjects, showToast, user]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || null,
    [projects, activeProjectId]
  );

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === activeProjectId),
    [sprints, activeProjectId]
  );

  const activeSprint = useMemo(() => {
    const found = projectSprints.find((s) => s.id === activeSprintId);
    return found || projectSprints.find((s) => s.status === 'ACTIVE') || projectSprints[0] || null;
  }, [projectSprints, activeSprintId]);

  const projectTickets = useMemo(
    () => tickets.filter((t) => t.projectId === activeProjectId),
    [tickets, activeProjectId]
  );

  const projectTestCases = useMemo(
    () => testCases.filter((tc) => tc.projectId === activeProjectId),
    [testCases, activeProjectId]
  );

  const projectAuditLogs = useMemo(
    () =>
      auditLogs
        .filter((l) => l.projectId === activeProjectId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [auditLogs, activeProjectId]
  );

  const projectNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.projectId === activeProjectId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [notifications, activeProjectId]
  );

  const unreadCount = useMemo(
    () => projectNotifications.filter((n) => !n.read).length,
    [projectNotifications]
  );

  const projectSignoffs = useMemo(
    () =>
      signoffs
        .filter((s) => s.projectId === activeProjectId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [signoffs, activeProjectId]
  );

  const readiness = useMemo(
    () =>
      computeReleaseReadiness(
        projectTickets,
        projectTestCases,
        settings.admin.readinessThreshold
      ),
    [projectTickets, projectTestCases, settings.admin.readinessThreshold]
  );

  const appendAudit = useCallback(
    async (
      projectId: string,
      ticketKey: string,
      action: string,
      fieldChanged: string,
      oldValue: string,
      newValue: string
    ) => {
      if (!user) return;
      const nowIso = new Date().toISOString();
      const base = {
        ticketKey,
        actorName: user.displayName,
        actorRole: user.role,
        action,
        fieldChanged,
        oldValue,
        newValue,
      };
      if (user.mode === 'firebase') {
        const id = await fs.createAuditLogDoc(user.uid, projectId, base);
        setAuditLogs((prev) => [
          { ...base, id, projectId, ownerId: user.uid, createdAt: nowIso },
          ...prev,
        ]);
      } else {
        setAuditLogs((prev) => [
          {
            ...base,
            id: fs.makeSafeId('log'),
            projectId,
            ownerId: user.uid,
            createdAt: nowIso,
          },
          ...prev,
        ]);
      }
    },
    [user]
  );

  const emitNotification = useCallback(
    async (
      projectId: string,
      ticketKey: string,
      severity: NotificationItem['severity'],
      title: string,
      message: string,
      recipientRole: NotificationItem['recipientRole'],
      webhookStatus: string
    ) => {
      if (!user) return;
      const nowIso = new Date().toISOString();
      const base = {
        ticketKey,
        severity,
        title,
        message,
        recipientRole,
        webhookStatus,
        read: false,
      };
      if (user.mode === 'firebase') {
        const id = await fs.createNotificationDoc(user.uid, projectId, base);
        setNotifications((prev) => [
          { ...base, id, projectId, ownerId: user.uid, createdAt: nowIso },
          ...prev,
        ]);
      } else {
        setNotifications((prev) => [
          {
            ...base,
            id: fs.makeSafeId('ntf'),
            projectId,
            ownerId: user.uid,
            createdAt: nowIso,
          },
          ...prev,
        ]);
      }
    },
    [user]
  );

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      if (!user) return;
      if (user.role !== 'ROLE_ADMIN') {
        setErrorBanner('RBAC Denied: Only Admins can create new projects.');
        return;
      }
      const safeRepo = sanitizeExternalUrl(input.repositoryUrl);
      const safeHook = sanitizeExternalUrl(input.webhookUrl || settings.admin.defaultWebhookUrl);
      const key =
        input.projectKey.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'REL';
      const nowIso = new Date().toISOString();

      const projectId =
        user.mode === 'firebase'
          ? await fs.createProjectDoc(user.uid, {
              name: input.name,
              projectKey: key,
              description: input.description,
              repositoryUrl: safeRepo,
              webhookUrl: safeHook,
            })
          : fs.makeSafeId('proj');

      const newProj: Project = {
        id: projectId,
        name: input.name.trim(),
        projectKey: key,
        description: input.description.trim(),
        repositoryUrl: safeRepo,
        webhookUrl: safeHook,
        ownerId: user.uid,
        memberIds: [user.uid],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const sprintDays = Math.max(7, settings.manager.defaultSprintDays || 14);
      const sprintPayload = {
        name: 'Sprint 1 — Initial Release',
        goal: 'Core feature delivery and QA release baseline.',
        status: 'ACTIVE' as const,
        startDate: nowIso.slice(0, 10),
        endDate: new Date(Date.now() + sprintDays * 86400 * 1000).toISOString().slice(0, 10),
      };

      const sprintId =
        user.mode === 'firebase'
          ? await fs.createSprintDoc(user.uid, projectId, sprintPayload)
          : fs.makeSafeId('spr');

      const newSprint: Sprint = {
        ...sprintPayload,
        id: sprintId,
        projectId,
        ownerId: user.uid,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setProjects((prev) => [newProj, ...prev]);
      setSprints((prev) => [newSprint, ...prev]);
      setActiveProjectId(projectId);
      setActiveSprintId(sprintId);
      await appendAudit(projectId, key, 'PROJECT_CREATED', 'project', 'NONE', newProj.name);
      showToast(`Project ${newProj.name} (${key}) created`);
    },
    [appendAudit, settings.admin.defaultWebhookUrl, settings.manager.defaultSprintDays, showToast, user]
  );

  const updateProject = useCallback(
    async (
      projectId: string,
      updates: Partial<Pick<Project, 'name' | 'description' | 'repositoryUrl' | 'webhookUrl'>>
    ) => {
      if (!user || user.role !== 'ROLE_ADMIN') {
        setErrorBanner('RBAC Denied: Only Admins can edit project configurations.');
        return;
      }
      const next = {
        ...updates,
        repositoryUrl:
          updates.repositoryUrl !== undefined
            ? sanitizeExternalUrl(updates.repositoryUrl)
            : undefined,
        webhookUrl:
          updates.webhookUrl !== undefined ? sanitizeExternalUrl(updates.webhookUrl) : undefined,
      };
      if (user.mode === 'firebase') {
        await fs.updateProjectDoc(projectId, next);
      }
      const nowIso = new Date().toISOString();
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, ...next, updatedAt: nowIso } : p))
      );
      showToast('Project configuration updated');
    },
    [showToast, user]
  );

  const deleteProject = useCallback(
    async (projectId: string): Promise<{ ok: boolean; error?: string }> => {
      if (!user) return { ok: false, error: 'Not signed in' };
      if (user.role !== 'ROLE_ADMIN') {
        const msg = '403 Forbidden: Only Admin accounts can delete projects.';
        setErrorBanner(msg);
        return { ok: false, error: msg };
      }
      if (user.mode === 'firebase') {
        await fs.deleteProjectDoc(projectId);
      }
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== projectId);
        if (activeProjectId === projectId) {
          setActiveProjectId(next[0]?.id || null);
        }
        return next;
      });
      showToast('Project deleted');
      return { ok: true };
    },
    [activeProjectId, showToast, user]
  );

  const createSprint = useCallback(
    async (input: CreateSprintInput): Promise<Sprint | null> => {
      if (!user || !activeProject) return null;
      if (user.role === 'ROLE_USER') {
        setErrorBanner('RBAC Denied: Only Managers and Admins can create release sprints.');
        return null;
      }
      const nowIso = new Date().toISOString();
      const sprintId =
        user.mode === 'firebase'
          ? await fs.createSprintDoc(user.uid, activeProject.id, input)
          : fs.makeSafeId('spr');

      const newSprint: Sprint = {
        ...input,
        id: sprintId,
        projectId: activeProject.id,
        ownerId: user.uid,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setSprints((prev) => [newSprint, ...prev]);
      setActiveSprintId(sprintId);
      await appendAudit(
        activeProject.id,
        activeProject.projectKey,
        'SPRINT_CREATED',
        'sprint',
        'NONE',
        newSprint.name
      );
      showToast(`Sprint "${newSprint.name}" created`);
      return newSprint;
    },
    [activeProject, appendAudit, showToast, user]
  );

  const updateSprintStatus = useCallback(
    async (sprintId: string, status: Sprint['status']) => {
      if (!user || !activeProject) return;
      if (user.role === 'ROLE_USER') {
        setErrorBanner('RBAC Denied: Only Managers and Admins can change sprint lifecycle state.');
        return;
      }
      const target = sprints.find((s) => s.id === sprintId);
      if (!target || target.status === status) return;
      const nowIso = new Date().toISOString();
      setSprints((prev) =>
        prev.map((s) => (s.id === sprintId ? { ...s, status, updatedAt: nowIso } : s))
      );
      if (user.mode === 'firebase') {
        await fs.updateSprintStatusDoc(activeProject.id, sprintId, status);
      }
      await appendAudit(
        activeProject.id,
        activeProject.projectKey,
        'SPRINT_STATUS_UPDATED',
        target.name,
        target.status,
        status
      );
      showToast(`${target.name} marked ${status}`);
    },
    [activeProject, appendAudit, showToast, sprints, user]
  );

  const createTicket = useCallback(
    async (input: CreateTicketInput): Promise<Ticket | null> => {
      if (!user || !activeProject) return null;
      const sprintId =
        input.sprintId || activeSprint?.id || projectSprints[0]?.id || 'spr-default';
      const existingNums = projectTickets
        .map((t) => parseInt(t.ticketKey.split('-')[1] || '100', 10))
        .filter((n) => !Number.isNaN(n));
      const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 101;
      const ticketKey = `${activeProject.projectKey}-${nextNum}`;
      const safePr = sanitizeExternalUrl(input.prLink);
      const nowIso = new Date().toISOString();

      const payload = {
        sprintId,
        ticketKey,
        title: input.title.trim(),
        description: input.description.trim(),
        type: input.type,
        priority: input.priority,
        status: (input.status || 'TODO') as TicketStatus,
        assigneeName: input.assigneeName || user.displayName || teamMembers[2]?.name || 'Ananya Rao',
        assigneeRole: normalizeRole(input.assigneeRole || user.role),
        reporterName: user.displayName,
        prLink: safePr,
        storyPoints: Number(input.storyPoints) || 3,
      };

      const id =
        user.mode === 'firebase'
          ? await fs.createTicketDoc(user.uid, activeProject.id, payload)
          : fs.makeSafeId('tkt');

      const created: Ticket = {
        ...payload,
        id,
        projectId: activeProject.id,
        ownerId: user.uid,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setTickets((prev) => [created, ...prev]);
      await appendAudit(
        activeProject.id,
        ticketKey,
        'TICKET_CREATED',
        'priority',
        'NONE',
        `${created.type} / ${created.priority}`
      );

      if (
        created.priority === 'CRITICAL' &&
        created.type === 'BUG' &&
        settings.manager.autoEscalateCritical
      ) {
        await emitNotification(
          activeProject.id,
          ticketKey,
          'CRITICAL',
          `Critical Bug Raised — ${ticketKey}`,
          `${created.title} (Assigned to ${created.assigneeName}). Release readiness score recalculated.`,
          'ROLE_MANAGER',
          settings.admin.autoDispatchWebhooks
            ? `Webhook 200 OK · ${activeProject.webhookUrl ? 'Slack Release Channel' : 'Default Webhook'}`
            : 'In-App Alert Only (Webhooks Paused)'
        );
        showToast(`Critical bug ${ticketKey} raised — alert dispatched`);
      } else {
        showToast(`Issue ${ticketKey} created`);
      }

      return created;
    },
    [
      activeProject,
      activeSprint?.id,
      appendAudit,
      emitNotification,
      projectSprints,
      projectTickets,
      settings.admin.autoDispatchWebhooks,
      settings.manager.autoEscalateCritical,
      showToast,
      teamMembers,
      user,
    ]
  );

  const transitionTicketStatus = useCallback(
    async (ticketId: string, newStatus: TicketStatus): Promise<{ ok: boolean; error?: string }> => {
      if (!user || !activeProject) return { ok: false, error: 'No active workspace' };
      const target = tickets.find((t) => t.id === ticketId);
      if (!target || target.status === newStatus) return { ok: true };

      if (
        settings.admin.lockClosedTickets &&
        target.status === 'CLOSED' &&
        user.role !== 'ROLE_ADMIN'
      ) {
        const msg = 'Closed issues are locked by Admin policy. Only an Admin can reopen them.';
        showToast(msg);
        return { ok: false, error: msg };
      }

      if (newStatus === 'VERIFIED' && user.role === 'ROLE_USER') {
        const msg = 'QA Gate Enforced: Submit work to Ready for QA; Managers or Admins verify fixes.';
        showToast(msg);
        return { ok: false, error: msg };
      }

      if (
        settings.admin.requirePrForQa &&
        newStatus === 'READY_FOR_QA' &&
        !target.prLink.trim()
      ) {
        const msg = 'Admin Policy: Attach a valid Pull Request URL before moving to Ready for QA.';
        showToast(msg);
        return { ok: false, error: msg };
      }

      const oldStatus = target.status;
      const nowIso = new Date().toISOString();

      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: newStatus, updatedAt: nowIso } : t
        )
      );

      try {
        if (user.mode === 'firebase') {
          await fs.updateTicketDoc(activeProject.id, ticketId, { status: newStatus });
        }
        await appendAudit(
          activeProject.id,
          target.ticketKey,
          'STATUS_TRANSITION',
          'status',
          oldStatus,
          newStatus
        );

        if (newStatus === 'READY_FOR_QA') {
          await emitNotification(
            activeProject.id,
            target.ticketKey,
            'INFO',
            `Ready for QA — ${target.ticketKey}`,
            `${user.displayName} submitted "${target.title}" for QA verification.`,
            'ROLE_MANAGER',
            'In-App Event · QA Queue Updated'
          );
        } else if (newStatus === 'VERIFIED' && target.priority === 'CRITICAL') {
          await emitNotification(
            activeProject.id,
            target.ticketKey,
            'INFO',
            `Critical Fix Verified — ${target.ticketKey}`,
            `${user.displayName} verified critical bug fix. Release readiness updated.`,
            'ALL',
            'Webhook 200 OK · Release Gate Refreshed'
          );
        }

        showToast(`${target.ticketKey} updated to ${newStatus.replace(/_/g, ' ')}`);
        return { ok: true };
      } catch (err) {
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, status: oldStatus } : t))
        );
        const msg = err instanceof Error ? err.message : 'Status update failed';
        setErrorBanner(msg);
        return { ok: false, error: msg };
      }
    },
    [
      activeProject,
      appendAudit,
      emitNotification,
      settings.admin.lockClosedTickets,
      settings.admin.requirePrForQa,
      showToast,
      tickets,
      user,
    ]
  );

  const updateTicketDetails = useCallback(
    async (
      ticketId: string,
      updates: Partial<
        Pick<
          Ticket,
          | 'title'
          | 'description'
          | 'priority'
          | 'assigneeName'
          | 'assigneeRole'
          | 'prLink'
          | 'storyPoints'
          | 'status'
        >
      >
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!user || !activeProject) return { ok: false, error: 'No active workspace' };
      const target = tickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: 'Issue not found' };

      if (
        settings.admin.lockClosedTickets &&
        target.status === 'CLOSED' &&
        user.role !== 'ROLE_ADMIN'
      ) {
        const msg = 'Closed issues are locked by Admin policy.';
        showToast(msg);
        return { ok: false, error: msg };
      }

      if (updates.status === 'VERIFIED' && user.role === 'ROLE_USER') {
        const msg = 'QA Gate Enforced: Only Managers or Admins can mark an issue Verified.';
        showToast(msg);
        return { ok: false, error: msg };
      }

      const nextUpdates = { ...updates };
      if (nextUpdates.prLink !== undefined) {
        const trimmed = nextUpdates.prLink.trim();
        if (trimmed && !sanitizeExternalUrl(trimmed)) {
          return { ok: false, error: 'PR Link must be a valid http:// or https:// URL.' };
        }
        nextUpdates.prLink = trimmed ? sanitizeExternalUrl(trimmed) : '';
      }

      const effectivePr =
        nextUpdates.prLink !== undefined ? nextUpdates.prLink : target.prLink;
      if (
        settings.admin.requirePrForQa &&
        nextUpdates.status === 'READY_FOR_QA' &&
        !effectivePr.trim()
      ) {
        return {
          ok: false,
          error: 'Admin Policy: Attach a Pull Request URL before moving to Ready for QA.',
        };
      }

      const nowIso = new Date().toISOString();
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, ...nextUpdates, updatedAt: nowIso } : t))
      );

      if (user.mode === 'firebase') {
        await fs.updateTicketDoc(activeProject.id, ticketId, nextUpdates);
      }

      if (nextUpdates.prLink !== undefined && nextUpdates.prLink !== target.prLink) {
        await appendAudit(
          activeProject.id,
          target.ticketKey,
          'PR_LINKED',
          'prLink',
          target.prLink || 'Unlinked',
          nextUpdates.prLink || 'Cleared'
        );
      }
      if (nextUpdates.priority !== undefined && nextUpdates.priority !== target.priority) {
        await appendAudit(
          activeProject.id,
          target.ticketKey,
          'PRIORITY_UPDATED',
          'priority',
          target.priority,
          nextUpdates.priority
        );
        if (nextUpdates.priority === 'CRITICAL' && settings.manager.autoEscalateCritical) {
          await emitNotification(
            activeProject.id,
            target.ticketKey,
            'CRITICAL',
            `Priority Escalated to CRITICAL — ${target.ticketKey}`,
            `${user.displayName} escalated "${target.title}" to CRITICAL severity.`,
            'ROLE_USER',
            'Webhook 200 OK · Escalation Alert Sent'
          );
        }
      }
      if (nextUpdates.status !== undefined && nextUpdates.status !== target.status) {
        await appendAudit(
          activeProject.id,
          target.ticketKey,
          'STATUS_TRANSITION',
          'status',
          target.status,
          nextUpdates.status
        );
      }
      if (nextUpdates.assigneeName !== undefined && nextUpdates.assigneeName !== target.assigneeName) {
        await appendAudit(
          activeProject.id,
          target.ticketKey,
          'ASSIGNEE_UPDATED',
          'assignee',
          target.assigneeName,
          nextUpdates.assigneeName
        );
      }

      showToast(`Saved updates to ${target.ticketKey}`);
      return { ok: true };
    },
    [
      activeProject,
      appendAudit,
      emitNotification,
      settings.admin.lockClosedTickets,
      settings.admin.requirePrForQa,
      settings.manager.autoEscalateCritical,
      showToast,
      tickets,
      user,
    ]
  );

  const createTestCase = useCallback(
    async (input: CreateTestCaseInput) => {
      if (!user || !activeProject) return;
      const nowIso = new Date().toISOString();
      const payload = {
        sprintId: input.sprintId || activeSprint?.id || 'spr-default',
        ticketKey: input.ticketKey.trim().toUpperCase(),
        title: input.title.trim(),
        steps: input.steps.trim(),
        expectedResult: input.expectedResult.trim(),
        status: 'PENDING' as TestCaseStatus,
        executedBy: user.displayName,
      };

      const id =
        user.mode === 'firebase'
          ? await fs.createTestCaseDoc(user.uid, activeProject.id, payload)
          : fs.makeSafeId('tc');

      setTestCases((prev) => [
        { ...payload, id, projectId: activeProject.id, ownerId: user.uid, createdAt: nowIso, updatedAt: nowIso },
        ...prev,
      ]);
      await appendAudit(
        activeProject.id,
        payload.ticketKey || activeProject.projectKey,
        'TEST_CASE_CREATED',
        'testCase',
        'NONE',
        payload.title
      );
      showToast('QA test case added to suite');
    },
    [activeProject, activeSprint?.id, appendAudit, showToast, user]
  );

  const executeTestCase = useCallback(
    async (testCaseId: string, status: TestCaseStatus) => {
      if (!user || !activeProject) return;
      const target = testCases.find((tc) => tc.id === testCaseId);
      if (!target || target.status === status) return;
      const oldStatus = target.status;
      const nowIso = new Date().toISOString();

      setTestCases((prev) =>
        prev.map((tc) =>
          tc.id === testCaseId
            ? { ...tc, status, executedBy: user.displayName, updatedAt: nowIso }
            : tc
        )
      );

      if (user.mode === 'firebase') {
        await fs.updateTestCaseStatusDoc(activeProject.id, testCaseId, status, user.displayName);
      }

      await appendAudit(
        activeProject.id,
        target.ticketKey || activeProject.projectKey,
        'TEST_CASE_EXECUTED',
        target.title.slice(0, 50),
        oldStatus,
        status
      );

      if (status === 'FAILED' && settings.manager.notifyOnFailedTest) {
        await emitNotification(
          activeProject.id,
          target.ticketKey || activeProject.projectKey,
          'WARNING',
          `QA Test Failed — ${target.ticketKey || 'Regression Suite'}`,
          `"${target.title}" failed verification by ${user.displayName}.`,
          'ROLE_USER',
          'Webhook 200 OK · QA Regression Alert'
        );
      }
      showToast(`Test marked ${status}`);
    },
    [
      activeProject,
      appendAudit,
      emitNotification,
      settings.manager.notifyOnFailedTest,
      showToast,
      testCases,
      user,
    ]
  );

  const submitReleaseSignoff = useCallback(
    async (input: { versionTag: string; decision: ReleaseDecision; notes: string }) => {
      if (!user || !activeProject) return;
      if (user.role === 'ROLE_USER') {
        setErrorBanner('RBAC Denied: Release Sign-off requires Manager or Admin authority.');
        return;
      }
      const nowIso = new Date().toISOString();
      const payload = {
        sprintId: activeSprint?.id || 'spr-default',
        versionTag: input.versionTag.trim(),
        readinessScore: readiness.score,
        decision: input.decision,
        notes: input.notes.trim(),
        signedBy: user.displayName,
      };

      const id =
        user.mode === 'firebase'
          ? await fs.createReleaseSignoffDoc(user.uid, activeProject.id, payload)
          : fs.makeSafeId('so');

      setSignoffs((prev) => [
        { ...payload, id, projectId: activeProject.id, ownerId: user.uid, createdAt: nowIso },
        ...prev,
      ]);

      await appendAudit(
        activeProject.id,
        payload.versionTag,
        'RELEASE_SIGNOFF',
        'decision',
        `Score ${readiness.score}%`,
        payload.decision
      );

      await emitNotification(
        activeProject.id,
        payload.versionTag,
        input.decision === 'APPROVED' ? 'INFO' : 'CRITICAL',
        `Release ${payload.versionTag} ${input.decision}`,
        `${user.displayName} signed off ${payload.versionTag} (${readiness.score}% readiness): ${payload.notes}`,
        'ALL',
        `Webhook 200 OK · Deployment Gate ${input.decision}`
      );

      showToast(`Release ${payload.versionTag} ${input.decision.toLowerCase()} recorded`);
    },
    [activeProject, activeSprint?.id, appendAudit, emitNotification, readiness.score, showToast, user]
  );

  const markNotificationRead = useCallback(
    async (notifId: string) => {
      if (!user || !activeProject) return;
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
      );
      if (user.mode === 'firebase') {
        await fs.markNotificationReadDoc(activeProject.id, notifId);
      }
    },
    [activeProject, user]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!user || !activeProject) return;
    const unread = projectNotifications.filter((n) => !n.read);
    setNotifications((prev) =>
      prev.map((n) => (n.projectId === activeProject.id ? { ...n, read: true } : n))
    );
    if (user.mode === 'firebase') {
      await Promise.all(unread.map((n) => fs.markNotificationReadDoc(activeProject.id, n.id)));
    }
  }, [activeProject, projectNotifications, user]);

  const refreshWorkspace = useCallback(async () => {
    if (!user) return;
    if (user.mode === 'firebase') {
      await loadCloudProjects(user.uid, activeProjectId || undefined);
      showToast('Synced latest records from Cloud Firestore');
    } else {
      showToast('Workspace data refreshed');
    }
  }, [activeProjectId, loadCloudProjects, showToast, user]);

  const value: WorkspaceContextValue = {
    user,
    authReady,
    loadingData,
    errorBanner,
    clearError,
    adminNav,
    setAdminNav,
    managerNav,
    setManagerNav,
    userNav,
    setUserNav,
    globalSearch,
    setGlobalSearch,
    refreshWorkspace,
    loginWithGoogle,
    registerWithEmail,
    loginWithEmail,
    loginAsDemo,
    switchActiveRole,
    logout,
    seedCloudWorkspace,
    subscription,
    trialRemainingMs,
    isTrialExpired,
    upgradeSubscription,
    simulateTrialExpiry,
    restartTwoDayDemo,
    settings,
    updateAdminSettings,
    updateManagerSettings,
    updateUserSettings,
    resetInterfaceSettings,
    teamMembers,
    addTeamMember,
    updateTeamMemberRole,
    removeTeamMember,
    projects,
    activeProjectId,
    activeProject,
    setActiveProjectId,
    sprints: projectSprints,
    activeSprintId: activeSprint?.id || null,
    activeSprint,
    setActiveSprintId,
    tickets,
    projectTickets,
    testCases,
    projectTestCases,
    auditLogs,
    projectAuditLogs,
    notifications,
    projectNotifications,
    unreadCount,
    signoffs,
    projectSignoffs,
    readiness,
    createProject,
    updateProject,
    deleteProject,
    createSprint,
    updateSprintStatus,
    createTicket,
    transitionTicketStatus,
    updateTicketDetails,
    createTestCase,
    executeTestCase,
    submitReleaseSignoff,
    markNotificationRead,
    markAllNotificationsRead,
    toastMessage,
    showToast,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
