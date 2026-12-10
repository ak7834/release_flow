import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  History,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Minus,
  Phone,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { BrandMark } from '../components/common/BrandMark';
import {
  HeroVisualCarousel,
  InteractiveReleaseExplorer,
  PortalVisualPreview,
  SecurityVault3DStage,
} from '../components/landing/ShowcaseVisuals';
import { DEMO_ACCOUNTS } from '../data/seedData';
import type { UserRole } from '../types/releaseflow.types';
import qaReleaseReviewImg from '../assets/images/qa_release_review_1796895082818.jpg';

interface LandingPageProps {
  onOpenAuth: (mode: 'signin' | 'signup', preferredRole?: UserRole) => void;
}

type FooterDocKey =
  | 'privacy'
  | 'terms'
  | 'security'
  | 'dpa'
  | 'changelog'
  | 'migration'
  | 'contact';

type TeamTrackId = 'fintech' | 'saas' | 'qa-compliance';

const KNOWN_STACK_ITEMS = [
  'GitHub & GitLab Pull Requests',
  'Slack & PagerDuty Webhooks',
  'Cloud Firestore Real-Time Sync',
  'OpenAPI 3.0 / Swagger Docs',
  'Playwright & JUnit QA Logs',
  'SOC 2 CSV Audit Exports',
];

const COMPARISON_ROWS: {
  capability: string;
  shipmark: string;
  jira: string;
  generic: string;
  jiraHas: 'no' | 'partial';
  genericHas: 'no' | 'partial';
}[] = [
  {
    capability: 'Role-Separated Interfaces (Admin / Manager / User)',
    shipmark: 'Built-in 3 portals with dedicated navigation & settings',
    jira: 'One crowded UI shared across all roles',
    generic: 'Flat team workspace with minimal RBAC',
    jiraHas: 'no',
    genericHas: 'no',
  },
  {
    capability: 'High-Density Issue Triage (No Kanban Board Clutter)',
    shipmark: 'Inline status, priority & owner triage tables + live charts',
    jira: 'Heavy board reloads and nested edit modals',
    generic: 'Card-first views; bulk QA triage is slow',
    jiraHas: 'partial',
    genericHas: 'partial',
  },
  {
    capability: 'Native QA Pass/Fail Test Suite',
    shipmark: 'Included — test cases linked directly to ticket keys',
    jira: 'Requires paid 3rd-party plugin ($10–$15/seat extra)',
    generic: 'Not included — requires external QA tools',
    jiraHas: 'no',
    genericHas: 'no',
  },
  {
    capability: 'Real-Time Release Readiness Score (0–100%)',
    shipmark: 'Automatic gate from Critical defects & QA pass rate',
    jira: 'Manual status meetings & sign-off spreadsheets',
    generic: 'Static checklists with no defect weighting',
    jiraHas: 'no',
    genericHas: 'no',
  },
  {
    capability: 'Pull Request URL Enforcement Before QA',
    shipmark: 'One-click Admin policy toggle across all projects',
    jira: 'Requires custom workflow scripts & admin plugins',
    generic: 'Optional PR link, cannot block QA handoff',
    jiraHas: 'partial',
    genericHas: 'no',
  },
  {
    capability: 'Immutable Audit Trail & CSV Compliance Export',
    shipmark: 'Every status, priority, PR & QA event logged + CSV',
    jira: 'Locked behind Enterprise tier pricing',
    generic: 'Basic activity stream without compliance export',
    jiraHas: 'partial',
    genericHas: 'no',
  },
  {
    capability: 'Time to Production Onboarding',
    shipmark: 'Under 10 minutes · 48-hour full-access free demo',
    jira: '2–4 weeks of workflow & permission consulting',
    generic: 'Fast start, but lacks QA & release governance',
    jiraHas: 'no',
    genericHas: 'partial',
  },
  {
    capability: 'All-In Monthly Seat Cost (With QA + Audit)',
    shipmark: '$14/seat with LAUNCH40 (zero add-on fees)',
    jira: '$28–$45/seat after QA & compliance plugins',
    generic: '$16/seat + separate QA platform subscription',
    jiraHas: 'no',
    genericHas: 'partial',
  },
];

const SWITCH_REASONS = [
  {
    index: '01.',
    title: 'Zero plugin tax for QA and audit compliance',
    body: 'Most teams start with Jira and end up paying separately for test case tracking, audit logs, and release dashboards. Shipmark includes QA test suites, sign-off ledgers, and 365-day CSV audit exports in one license.',
  },
  {
    index: '02.',
    title: 'Built for release readiness, not just backlog cards',
    body: 'Generic trackers stop once a ticket moves to Done. Shipmark ties open defect severity, linked PRs, and staging test verdicts into one deterministic Go/No-Go gate so Critical bugs automatically block sign-off.',
  },
  {
    index: '03.',
    title: 'Focused views for Admins, Managers, and Engineers',
    body: 'Engineers should not dig through governance menus, and release managers should not sift through developer queues. Each role works in its own interface with dedicated settings.',
  },
];

const CAPABILITIES = [
  {
    icon: Users,
    title: 'Three Role-Separated Interfaces',
    description:
      'Dedicated Admin Control Plane, Manager Operations Hub, and User Engineering Workspace — each with tailored navigation, views, and RBAC boundaries.',
  },
  {
    icon: BarChart3,
    title: '8-Widget Bug & Release Analytics',
    description:
      'Live defect severity charts, Created vs Resolved velocity, assignee throughput, and automated Release Readiness scoring (0–100%).',
  },
  {
    icon: ClipboardCheck,
    title: 'Native QA Pass/Fail Test Suite',
    description:
      'Link staging test assertions directly to ticket keys, measure pass rates against Manager targets, and record permanent production sign-offs.',
  },
  {
    icon: History,
    title: 'Append-Only Audit Trail & OpenAPI 3.0',
    description:
      'Every issue creation, status transition, PR link, and QA verdict writes an immutable ledger record exportable to CSV alongside live OpenAPI 3.0 docs.',
  },
  {
    icon: BellRing,
    title: 'Critical Defect Alerts & Webhooks',
    description:
      'Critical bugs automatically notify leads, dispatch configured Slack or PagerDuty webhooks, and pause the release readiness gate.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Live Per-Interface Settings',
    description:
      'Admins tune readiness pass thresholds and PR URL locks; Managers set sprint duration and triage routing; Users customize table density and personal alerts.',
  },
];

const PORTAL_TABS: {
  role: UserRole;
  name: string;
  tagline: string;
  accent: string;
  highlights: string[];
  settingsIncluded: string[];
}[] = [
  {
    role: 'ROLE_ADMIN',
    name: 'Admin Interface',
    tagline: 'Organization governance, multi-project provisioning, and RBAC access control.',
    accent: 'text-indigo-700',
    highlights: [
      'Provision software projects with GitHub/GitLab repository links and webhook URLs',
      'Add team members and update Admin, Manager, or User interface permissions live',
      'Review organization-wide compliance history with 1-click CSV export',
      'Inspect and test REST endpoints inside the live OpenAPI 3.0 explorer',
    ],
    settingsIncluded: [
      'Organization Brand Name',
      'Global Release Readiness Pass Threshold (%)',
      'Require Pull Request URL before Ready for QA',
      'Lock Closed Issues for Non-Admins & Retention Policy',
    ],
  },
  {
    role: 'ROLE_MANAGER',
    name: 'Manager Interface',
    tagline: 'Bug resolution analytics, triage tables, sprint cycles, and QA release sign-off.',
    accent: 'text-blue-700',
    highlights: [
      '8-widget live Bug Tracking & Release Readiness Analytics Dashboard',
      'High-density Issue Triage table with inline priority, status, and owner controls',
      'Sprint Planning lifecycle manager (Planned → Active → Completed)',
      'QA Test Suite verification and formal Release Sign-Off ledger',
    ],
    settingsIncluded: [
      'Default Sprint Duration (7–30 days)',
      'Target QA Pass Rate Benchmark (%)',
      'Default Triage Assignee & Auto-Escalate Critical Bugs',
      'Auto-Notify Engineers on Failed QA Assertions',
    ],
  },
  {
    role: 'ROLE_USER',
    name: 'User Interface',
    tagline: 'Distraction-free engineering workspace for active work queues and PR handoffs.',
    accent: 'text-emerald-700',
    highlights: [
      'Personal work queue with 1-click Start Work and Submit for QA transitions',
      'Attach GitHub/GitLab Pull Request links and inspect linked QA assertions',
      'Filter Assigned to Me, Reported by Me, or All Project Issues in clean tables',
      'Execute staging verification checks and monitor personal regression alerts',
    ],
    settingsIncluded: [
      'Personal Display Name & Job Title',
      'Issue Table Row Density (Comfortable / Compact)',
      'Default Issue Report Type (Bug / Task / Story)',
      'Granular Critical Bug & Release Sign-Off Alerts',
    ],
  },
];

const TEAM_USE_CASES: {
  id: TeamTrackId;
  label: string;
  headline: string;
  challenge: string;
  workflow: { role: string; step: string }[];
  standards: string[];
  recommendedRole: UserRole;
}[] = [
  {
    id: 'fintech',
    label: 'Fintech & Payments',
    headline: 'Enforce PR verification and zero-Critical sign-off before ledger deployments.',
    challenge:
      'Payment gateways, settlement ledgers, and webhook processors cannot afford unverified hotfixes or missing approver records during audits.',
    workflow: [
      {
        role: 'Admin',
        step: 'Sets Release Readiness pass threshold to 90%, enables PR-Link Gate, and locks closed issues.',
      },
      {
        role: 'Engineer',
        step: 'Fixes settlement bug in User Workspace, attaches GitHub PR URL, and submits for QA.',
      },
      {
        role: 'Manager / QA',
        step: 'Runs linked regression checks, verifies 0 open Criticals, and logs formal Release Sign-Off.',
      },
    ],
    standards: ['PR URL Gate', 'Zero-Critical Block', '365-Day Audit CSV'],
    recommendedRole: 'ROLE_ADMIN',
  },
  {
    id: 'saas',
    label: 'B2B SaaS Engineering',
    headline: 'Run fast weekly releases without paying for separate QA and audit plugins.',
    challenge:
      'Growing product teams outgrow sticky-note boards once sprints pass 30+ issues across frontend, backend, and QA squads.',
    workflow: [
      {
        role: 'Manager',
        step: 'Triages bugs inline from the Manager Hub table and tracks Created vs Resolved velocity live.',
      },
      {
        role: 'Engineer',
        step: 'Uses Compact table density in User Settings to focus only on assigned bugs and PR handoffs.',
      },
      {
        role: 'Admin',
        step: 'Connects Slack release webhooks so Critical escalations alert leads within seconds.',
      },
    ],
    standards: ['Inline Bulk Triage', 'Sprint Lifecycle', 'Slack Webhooks'],
    recommendedRole: 'ROLE_MANAGER',
  },
  {
    id: 'qa-compliance',
    label: 'QA & SOC-2 Audits',
    headline: 'Keep every Pass/Fail test assertion and release approval ready for auditors.',
    challenge:
      'When compliance teams ask who approved a release and which QA tests passed, digging through Slack threads and spreadsheets wastes days.',
    workflow: [
      {
        role: 'QA Engineer',
        step: 'Executes staging test assertions linked directly to ticket keys inside Test Execution.',
      },
      {
        role: 'Manager',
        step: 'Records final build version, readiness score snapshot, and release notes in the Sign-Off Ledger.',
      },
      {
        role: 'Admin',
        step: 'Downloads a timestamped CSV audit report covering every change across the release cycle.',
      },
    ],
    standards: ['Linked Test Cases', 'Sign-Off Ledger', 'OpenAPI 3.0 Export'],
    recommendedRole: 'ROLE_USER',
  },
];

const SECURITY_PILLARS = [
  {
    title: 'SOC 2 Type II Controls',
    detail:
      'Immutable audit trails, role-scoped permissions, and automated retention schedules built for annual compliance reviews.',
  },
  {
    title: 'AES-256 & TLS 1.3 Encryption',
    detail:
      'All issue records, QA test runs, and audit logs are encrypted in transit over TLS 1.3 and at rest via AES-256.',
  },
  {
    title: 'Strict Role-Based Access Control',
    detail:
      'Server-enforced security rules separate Admin governance, Manager triage, and User execution permissions.',
  },
  {
    title: 'Full Data Portability',
    detail:
      'No vendor lock-in. Export audit logs to CSV or query project data cleanly via documented OpenAPI 3.0 endpoints.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does the 2-Day Free Demo work?',
    a: 'Every new account or demo login starts with an unrestricted 48-hour (2-day) evaluation across Admin, Manager, and User portals, live dashboards, QA suites, and per-interface settings. No credit card is asked upfront.',
  },
  {
    q: 'What makes Shipmark different from Jira or Linear?',
    a: 'Jira requires costly plugins for QA test management and audit exports, while generic trackers focus on backlog cards without release governance. Shipmark combines three role-separated interfaces, high-density triage tables, built-in QA pass/fail suites, and an automatic Release Readiness gate in one flat seat price.',
  },
  {
    q: 'What happens after the 2-day demo finishes?',
    a: 'All projects, tickets, QA test verdicts, and audit logs remain safely preserved. When you are ready to continue on Day 3, activate Pro Team or Enterprise Scale and apply code LAUNCH40 to save 40%.',
  },
  {
    q: 'Can we sign in with Gmail / Google or use Demo IDs?',
    a: 'Yes. Sign in immediately with Google / Gmail for Cloud Firestore sync, register with your work email, or sign in with any official Demo ID & Password (SM-ADMIN-01, SM-MGR-01, or SM-USER-01).',
  },
  {
    q: 'How does Shipmark handle security and data exports?',
    a: 'All workspace data is encrypted in transit (TLS 1.3) and at rest (AES-256), governed by role-based Firestore security rules. Admins can export complete audit logs as CSV or inspect the OpenAPI 3.0 specification anytime.',
  },
];

const FOOTER_DOCS: Record<
  FooterDocKey,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective January 15, 2026 · Shipmark Software Inc.',
    sections: [
      {
        heading: '1. Data We Collect',
        body: 'Shipmark collects only the account information required to operate your workspace: name, work email address, role assignment, and the projects, issues, QA test cases, and audit logs your team explicitly records.',
      },
      {
        heading: '2. How Your Workspace Data Is Used',
        body: 'We never sell customer data or use private issue descriptions, code links, or QA logs to train third-party models. Data is processed exclusively to render dashboards, enforce RBAC rules, and deliver configured webhooks.',
      },
      {
        heading: '3. Data Retention & Deletion',
        body: 'Admins configure audit log retention (30 to 730 days) inside Admin Settings. You may request full workspace export or permanent account deletion at any time by writing to privacy@shipmark.dev.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Effective January 15, 2026 · Shipmark Software Inc.',
    sections: [
      {
        heading: '1. 48-Hour Free Demo & Paid Subscriptions',
        body: 'Every newly created workspace includes a 48-hour full-access free evaluation period with no credit card required. Continued commercial access after the demo period requires selecting a monthly or annual Pro Team or Enterprise Scale plan.',
      },
      {
        heading: '2. Service Level & Uptime',
        body: 'Paid workspaces are covered by a 99.95% monthly uptime commitment with automated multi-region database replication and scheduled zero-downtime upgrades.',
      },
      {
        heading: '3. Ownership of Customer Content',
        body: 'Your organization retains 100% ownership and intellectual property rights over all tickets, QA test cases, sprint records, and exported CSV audit logs created in Shipmark.',
      },
    ],
  },
  security: {
    title: 'Security & Architecture Overview',
    updated: 'Last Reviewed March 2026 · security@shipmark.dev',
    sections: [
      {
        heading: 'Encryption & Infrastructure',
        body: 'All traffic is protected via HTTPS / TLS 1.3. Workspace records stored in Google Cloud Firestore are encrypted at rest with AES-256 managed keys and isolated by authenticated tenant ownership.',
      },
      {
        heading: 'Role-Based Access Control (RBAC)',
        body: 'Shipmark enforces separate Admin, Manager, and User permission boundaries at both the application layer and database security rules layer. Destructive project deletions and organization policy changes are restricted to verified Admins.',
      },
      {
        heading: 'Responsible Disclosure',
        body: 'Security researchers can report suspected vulnerabilities directly to security@shipmark.dev. We acknowledge all reports within 24 hours.',
      },
    ],
  },
  dpa: {
    title: 'Data Processing Addendum (GDPR / SOC 2)',
    updated: 'Standard Contractual Clauses Included · 2026 Edition',
    sections: [
      {
        heading: 'GDPR & International Transfers',
        body: 'Shipmark Software Inc. acts as a Data Processor on behalf of customer organizations and executes EU Standard Contractual Clauses (SCCs) for customers operating in the EEA and UK.',
      },
      {
        heading: 'Sub-Processors',
        body: 'Core cloud persistence and authentication are operated on Google Cloud Platform (Firebase / Firestore). A full sub-processor register is provided to Enterprise customers prior to onboarding.',
      },
    ],
  },
  changelog: {
    title: 'Shipmark Release Changelog',
    updated: 'Latest Releases · 2026',
    sections: [
      {
        heading: 'March 2026 — Role-Separated Portals & Per-Interface Settings',
        body: 'Introduced dedicated Admin Control Plane, Manager Operations Hub, and User Engineering Workspace with independent live settings for readiness thresholds, PR gates, sprint defaults, and table row density.',
      },
      {
        heading: 'February 2026 — High-Density Issue Triage Tables',
        body: 'Replaced drag-heavy Kanban columns with inline triage tables supporting instant status transitions, severity updates, and real-time synchronization with the 8-widget Bug & Release Dashboard.',
      },
      {
        heading: 'January 2026 — 48-Hour Full-Access Demo & Launch Offer',
        body: 'Enabled self-serve 2-day free evaluation workspaces with Google / Gmail authentication, Demo ID access, and transparent Pro Team upgrades.',
      },
    ],
  },
  migration: {
    title: 'Migrating from Jira or Spreadsheets to Shipmark',
    updated: 'Onboarding Guide · Est. Time: 10 Minutes',
    sections: [
      {
        heading: 'Step 1 — Mirror Your Project Keys',
        body: 'In the Admin Interface under Projects & Access, create matching project keys (such as PAY, AUTH, or CORE) and attach your GitHub or GitLab repository URLs.',
      },
      {
        heading: 'Step 2 — Configure Your Release Policy',
        body: 'Set your organization Release Readiness pass threshold (default 85%), toggle PR URL enforcement before Ready for QA, and configure your Slack or PagerDuty webhook endpoint.',
      },
      {
        heading: 'Step 3 — Onboard Managers & Engineers',
        body: 'Assign Manager and User roles inside Access Control. Teams typically complete their first live sprint triage and QA sign-off within the first 48-hour demo window.',
      },
    ],
  },
  contact: {
    title: 'Contact Shipmark Support & Sales',
    updated: 'Response SLA: Under 4 Business Hours',
    sections: [
      {
        heading: 'Direct Engineering Support',
        body: 'Email support@shipmark.dev for workspace assistance, SSO configuration, or Jira migration guidance. Enterprise customers receive 24/7 release engineering escalation.',
      },
      {
        heading: 'Sales & Custom Volume Licensing',
        body: 'Need more than 50 seats, custom SOC-2 review packages, or an invoiced annual contract? Reach our team at sales@shipmark.dev or call +1 (415) 890-4420 (Mon–Fri, 08:00–20:00 UTC).',
      },
      {
        heading: 'Registered Offices',
        body: 'San Francisco HQ: 548 Market St, Suite 41200, San Francisco, CA 94104, USA · India Engineering Hub: 100 Feet Road, Indiranagar, Bengaluru 560038.',
      },
    ],
  },
};

export function LandingPage({ onOpenAuth }: LandingPageProps) {
  const { loginWithGoogle } = useWorkspace();
  const [selectedPortal, setSelectedPortal] = useState<UserRole>('ROLE_MANAGER');
  const [activeTeamTrack, setActiveTeamTrack] = useState<TeamTrackId>('fintech');
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeDoc, setActiveDoc] = useState<FooterDocKey | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const activePortal = PORTAL_TABS.find((p) => p.role === selectedPortal) || PORTAL_TABS[1];
  const activeTrack =
    TEAM_USE_CASES.find((t) => t.id === activeTeamTrack) || TEAM_USE_CASES[0];

  const proPrice = billingCycle === 'annual' ? 14 : 19;
  const proOriginal = billingCycle === 'annual' ? 24 : 32;
  const entPrice = billingCycle === 'annual' ? 44 : 59;
  const entOriginal = billingCycle === 'annual' ? 59 : 79;

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterStatus('error');
      return;
    }
    setNewsletterStatus('subscribed');
    setNewsletterEmail('');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Compact Launch Offer Bar */}
      <div className="bg-slate-950 text-slate-200 px-4 py-2 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <span>
            Start with a <strong className="text-white">2-Day Free Full-Access Demo</strong> — save{' '}
            <strong className="text-white">40% on Pro Team</strong> with code{' '}
            <span className="font-mono font-semibold text-amber-300">LAUNCH40</span>.
          </span>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="font-semibold text-blue-400 hover:text-blue-300 underline underline-offset-2 cursor-pointer whitespace-nowrap"
          >
            Claim 2-Day Demo
          </button>
        </div>
      </div>

      {/* Strict 3-Zone Editorial Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandMark className="w-8 h-8" tone="blue" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Shipmark
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#explore" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Live Demo
            </a>
            <a href="#compare" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Compare
            </a>
            <a href="#interfaces" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Portals
            </a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
            <a href="#security" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Start 2-Day Free Demo
            </button>
          </div>
        </div>
      </header>

      {/* Section 1: Hero + Calm 2-Second Auto-Switching Visual Showcase */}
      <section id="top" className="border-b border-slate-200 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="text-xs font-semibold text-blue-700">
              Bug Tracking · Sprint Control · QA Release Sign-Off
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
              Release software with verifiable QA gates, not guesswork.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Shipmark replaces cluttered Jira plugins, slow sticky boards, and Friday sign-off spreadsheets with three focused workspaces for Admins, Managers, and Engineers — backed by live Release Readiness scoring and immutable audit trails.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Start 2-Day Free Demo
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => loginWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                Continue with Google / Gmail
              </button>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span>48-hour full demo · No credit card required</span>
              <span aria-hidden="true">·</span>
              <span>Built-in QA test suite &amp; CSV audit logs</span>
              <span aria-hidden="true">·</span>
              <span>40% off after trial with LAUNCH40</span>
            </div>
          </div>

          {/* Right: 2-Second Switching Visual Showcase */}
          <div className="lg:col-span-6 flex">
            <HeroVisualCarousel />
          </div>
        </div>
      </section>

      {/* Section 2: Real Engineering Ecosystem Compatibility Strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <span className="text-xs font-semibold text-slate-500 shrink-0">
              Built around tools engineering teams already know:
            </span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-700">
              {KNOWN_STACK_ITEMS.map((tool, i) => (
                <React.Fragment key={tool}>
                  <span>{tool}</span>
                  {i < KNOWN_STACK_ITEMS.length - 1 && (
                    <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                      /
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Genuine Interactive Release Gate Explorer (Test It Yourself!) */}
      <section id="explore" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-semibold text-blue-700">Hands-On Product Sandbox</div>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
              Explore how the Release Gate works before creating an account.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              No canned screenshots. Toggle a Critical bug, remove a Pull Request link, or flip a staging QA assertion below and watch Shipmark&apos;s real scoring engine recalculate deployment readiness instantly.
            </p>
          </div>

          <InteractiveReleaseExplorer onTryWorkspace={() => onOpenAuth('signup')} />
        </div>
      </section>

      {/* Section 4: Direct Side-by-Side Comparison vs Jira & Generic Trackers */}
      <section id="compare" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-blue-700">Direct Comparison</div>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                What Shipmark includes that legacy trackers charge extra for.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Engineering leaders switch to Shipmark when managing Jira plugins, disconnected QA suites, and compliance spreadsheets costs more time than shipping code.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveDoc('migration')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
            >
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              Read 10-Min Jira Migration Guide
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs">
                    <th className="py-4 px-5 font-semibold text-slate-700 w-[26%]">Capability</th>
                    <th className="py-4 px-5 font-semibold text-blue-700 bg-blue-50/60 border-x border-blue-100 w-[28%]">
                      Shipmark
                    </th>
                    <th className="py-4 px-5 font-semibold text-slate-600 w-[23%]">
                      Jira + QA Add-Ons
                    </th>
                    <th className="py-4 px-5 font-semibold text-slate-600 w-[23%]">
                      Linear / Generic Trackers
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.capability} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-5 font-semibold text-slate-900 align-top">
                        {row.capability}
                      </td>
                      <td className="py-4 px-5 bg-blue-50/25 border-x border-blue-100/70 align-top">
                        <div className="flex items-start gap-2 text-slate-900 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{row.shipmark}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-600 align-top">
                        <div className="flex items-start gap-2">
                          {row.jiraHas === 'partial' ? (
                            <Minus className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                          ) : (
                            <X className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                          )}
                          <span>{row.jira}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-600 align-top">
                        <div className="flex items-start gap-2">
                          {row.genericHas === 'partial' ? (
                            <Minus className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                          ) : (
                            <X className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                          )}
                          <span>{row.generic}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {SWITCH_REASONS.map((reason) => (
              <div
                key={reason.index}
                className="p-6 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2.5"
              >
                <div className="font-mono text-xs font-bold text-blue-700">{reason.index}</div>
                <h3 className="text-base font-semibold text-slate-900">{reason.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{reason.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Core Platform Capabilities (Clean, Grounded Architecture) */}
      <section id="features" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-semibold text-blue-700">Platform Capabilities</div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                Everything required to move a fix from report to verified deployment.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every workflow in Shipmark shares one real-time data layer — so a PR link attached by an engineer immediately updates the Manager triage dashboard, QA verification list, and Admin compliance ledger.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <img
                  src={qaReleaseReviewImg}
                  alt="Engineering release manager reviewing live QA metrics and sign-off status"
                  referrerPolicy="no-referrer"
                  className="w-full h-64 sm:h-72 object-cover object-center"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="p-6 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 text-blue-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{cap.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Interactive 3 Role Portals Explorer */}
      <section id="interfaces" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-blue-700">Three Dedicated Portals</div>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                One source of truth, tailored to each role.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl shrink-0">
              {PORTAL_TABS.map((tab) => {
                const active = tab.role === selectedPortal;
                return (
                  <button
                    key={tab.role}
                    type="button"
                    onClick={() => setSelectedPortal(tab.role)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div
              key={`portal-copy-${activePortal.role}`}
              className="lg:col-span-7 space-y-5 animate-stage-fade"
            >
              <div>
                <div className={`text-xs font-semibold ${activePortal.accent}`}>
                  {activePortal.name}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">
                  {activePortal.tagline}
                </h3>
              </div>

              <ul className="space-y-3">
                {activePortal.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup', activePortal.role)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Start 2-Day Demo ({activePortal.name})
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin', activePortal.role)}
                  className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Sign In with Demo ID
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <PortalVisualPreview role={selectedPortal} />

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 mb-3">
                  <Settings className="w-4 h-4 text-blue-600" />
                  Dedicated Settings Included
                </div>
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {activePortal.settingsIncluded.map((setting) => (
                    <li
                      key={setting}
                      className="flex items-center gap-2.5 text-xs text-slate-700 py-2.5 font-medium"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{setting}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Explore Real Team Workflows (No Fake Testimonials!) */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-blue-700">Explore By Engineering Team</div>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                See how real release workflows run inside Shipmark.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shrink-0">
              {TEAM_USE_CASES.map((track) => {
                const active = track.id === activeTeamTrack;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setActiveTeamTrack(track.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={activeTrack.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-stage-fade"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-semibold text-blue-700">{activeTrack.label}</div>
              <h3 className="font-display text-2xl font-bold text-slate-900 leading-snug">
                {activeTrack.headline}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{activeTrack.challenge}</p>

              <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-500">
                {activeTrack.standards.map((std, i) => (
                  <React.Fragment key={std}>
                    <span className="text-slate-800 font-semibold">{std}</span>
                    {i < activeTrack.standards.length - 1 && <span aria-hidden="true">·</span>}
                  </React.Fragment>
                ))}
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup', activeTrack.recommendedRole)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Explore This Setup Free for 2 Days
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/70">
              {activeTrack.workflow.map((item, idx) => (
                <div key={item.role} className="p-5 flex items-start gap-4">
                  <div className="font-mono text-xs font-bold text-blue-700 pt-0.5 shrink-0">
                    0{idx + 1}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{item.role}</div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {item.step}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Pricing & 2-Day Free Demo */}
      <section id="pricing" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-blue-700">
                Simple Pricing · Zero Plugin Fees
              </div>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                Try free for 2 full days. Pay only when your team decides to stay.
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600">
                Every plan includes QA test management and audit exports. Apply code{' '}
                <strong className="font-mono text-slate-900">LAUNCH40</strong> when upgrading to lock in 40% off.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                  billingCycle === 'annual'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Annual (Save 25%)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                  billingCycle === 'monthly'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tier 1: 2-Day Free Demo */}
            <div className="p-7 bg-slate-50/70 border border-slate-200 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-emerald-700">Start Here</div>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  2-Day Free Demo
                </h3>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-4xl font-bold text-slate-900 tabular-nums">$0</span>
                  <span className="text-xs text-slate-500">/ first 48 hours</span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Unrestricted access to Admin, Manager, and User interfaces so your team can test real release workflows.
                </p>

                <ul className="mt-6 space-y-2.5 text-xs text-slate-700">
                  {[
                    'Full Admin, Manager & User portals included',
                    'Real bug dashboards, triage tables & QA suites',
                    'Live customizable settings for every interface',
                    'No credit card required to activate',
                    'All data preserved if you upgrade on Day 3',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="mt-8 w-full py-2.5 text-xs sm:text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
              >
                Start 2-Day Free Demo
              </button>
            </div>

            {/* Tier 2: Pro Team */}
            <div className="p-7 bg-white border-2 border-blue-600 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-700">40% Launch Offer · Most Popular</span>
                  <span className="font-mono font-bold text-emerald-700">LAUNCH40</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">Pro Team</h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-slate-900 tabular-nums">
                    ${proPrice}
                  </span>
                  <span className="font-mono text-base text-slate-400 line-through tabular-nums">
                    ${proOriginal}
                  </span>
                  <span className="text-xs text-slate-500">/ seat / mo</span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Continue seamlessly after your 2-day demo with unlimited projects, Cloud Firestore sync, and webhooks.
                </p>

                <ul className="mt-6 space-y-2.5 text-xs text-slate-700">
                  {[
                    'Starts with 2-Day Free Demo automatically',
                    'Unlimited Projects, Sprints & Issue Queues',
                    '365-Day Immutable Audit Log & CSV Exports',
                    'Automated Slack / PagerDuty Critical Webhooks',
                    'Full OpenAPI 3.0 Interactive Documentation',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="mt-8 w-full py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Start 2-Day Demo · Claim 40% Off
              </button>
            </div>

            {/* Tier 3: Enterprise Scale */}
            <div className="p-7 bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-indigo-300">Compliance &amp; Scale</div>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  Enterprise Scale
                </h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-white tabular-nums">
                    ${entPrice}
                  </span>
                  <span className="font-mono text-base text-slate-500 line-through tabular-nums">
                    ${entOriginal}
                  </span>
                  <span className="text-xs text-slate-400">/ seat / mo</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  For multi-team organizations needing SOC-2 retention, SAML SSO, and dedicated release engineering SLAs.
                </p>

                <ul className="mt-6 space-y-2.5 text-xs text-slate-200">
                  {[
                    'Everything in Pro Team + Unlimited Seats',
                    '730-Day Compliance Audit Log Archive',
                    'SAML 2.0 SSO & Custom RBAC Policy Engine',
                    'Dedicated API Sandbox & 99.95% Uptime SLA',
                    '24/7 Priority Release Engineering Support',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenAuth('signup', 'ROLE_ADMIN')}
                className="mt-8 w-full py-2.5 text-xs sm:text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Start 2-Day Enterprise Demo
              </button>
            </div>
          </div>

          {/* Compact Demo ID & Password Callout */}
          <div className="mt-10 p-6 bg-slate-50 border border-slate-200 rounded-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Evaluate immediately with pre-configured Demo Accounts
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Enter any official Demo ID and Password on the Sign In page to explore a populated 2-day demo workspace.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Go to Sign In
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.demoId}
                  className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 text-xs"
                >
                  <div className="font-semibold text-slate-900">{acc.portalLabel}</div>
                  <div className="space-y-1 font-mono text-[11px] text-slate-600">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 font-sans">Demo ID</span>
                      <span className="font-semibold text-blue-700 select-all">{acc.demoId}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 font-sans">Password</span>
                      <span className="font-semibold text-slate-900 select-all">{acc.password}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: Security, Compliance & Interactive 3D Defense-in-Depth Diagram */}
      <section id="security" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-semibold text-blue-700">Security &amp; Governance</div>
              <h2 className="font-display text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                Engineered to pass your security review on the first pass.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Release metadata, PR URLs, and defect reports are sensitive engineering assets. Shipmark enforces layered tenant isolation, immutable audit logs, and transparent data portability from day one.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveDoc('security')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Read Security Overview
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDoc('dpa')}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  View GDPR / DPA Terms
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SecurityVault3DStage />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SECURITY_PILLARS.map((item) => (
              <div
                key={item.title}
                className="p-5 bg-white border border-slate-200 rounded-xl space-y-2"
              >
                <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: FAQ Accordion */}
      <section id="faq" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <div className="text-xs font-semibold text-blue-700">Frequently Asked Questions</div>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 tracking-tight">
              Straight answers on pricing, switching, and security.
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed pr-8">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 11: Final Conversion Banner */}
      <section className="py-18 bg-slate-900 text-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-semibold text-amber-300">
              48-Hour Full-Access Demo · 40% Off With Code LAUNCH40
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight [text-wrap:balance]">
              Move your next release onto Shipmark in under ten minutes.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Register with Google / Gmail or work email, test Admin, Manager, and User interfaces free for 2 full days, and keep every ticket and QA sign-off when you upgrade.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row gap-3 lg:justify-end">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Start 2-Day Free Demo
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-4 h-4" />
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Section 12: Authentic, Trustworthy Enterprise Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="border-b border-slate-800/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-1.5">
              <h3 className="font-display text-base font-semibold text-white">
                Shipmark Engineering Dispatch
              </h3>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                Monthly product changelogs, security advisories, and practical QA release guides. Unsubscribe in one click.
              </p>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="flex flex-col sm:flex-row gap-2.5 lg:justify-end"
              >
                <div className="flex-1 max-w-sm">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Work email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
                    }}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Subscribe to Changelog
                </button>
              </form>
              {newsletterStatus === 'error' && (
                <p className="text-xs text-rose-400 mt-2 lg:text-right">
                  Please enter a valid work email address.
                </p>
              )}
              {newsletterStatus === 'subscribed' && (
                <p className="text-xs text-emerald-400 mt-2 lg:text-right">
                  Subscribed — you will receive the next Shipmark monthly release changelog.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-xs">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-8 h-8" tone="blue" />
              <span className="font-display text-base font-bold text-white tracking-tight">
                Shipmark
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed max-w-xs">
              Bug tracking, sprint lifecycle control, native QA test suites, and compliance audit logs engineered for teams shipping production software.
            </p>
            <div className="space-y-2 text-[11px] text-slate-400 pt-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                <span>548 Market St, Suite 41200, San Francisco, CA 94104</span>
              </div>
              <div className="flex items-start gap-2">
                <Building2 className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                <span>100 Feet Road, Indiranagar, Bengaluru 560038</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <button
                  type="button"
                  onClick={() => setActiveDoc('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  support@shipmark.dev
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="font-mono">+1 (415) 890-4420</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="font-semibold text-white">Product</div>
            <div className="flex flex-col gap-2.5 text-slate-400">
              <a href="#explore" className="hover:text-white transition-colors">
                Interactive Sandbox
              </a>
              <a href="#compare" className="hover:text-white transition-colors">
                Shipmark vs Jira
              </a>
              <a href="#features" className="hover:text-white transition-colors">
                Core Capabilities
              </a>
              <a href="#pricing" className="hover:text-white transition-colors">
                Pricing &amp; 2-Day Demo
              </a>
              <a href="#faq" className="hover:text-white transition-colors">
                FAQ
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="font-semibold text-white">Workspaces</div>
            <div className="flex flex-col gap-2.5 text-slate-400">
              <button
                type="button"
                onClick={() => onOpenAuth('signin', 'ROLE_ADMIN')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Admin Control Plane
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signin', 'ROLE_MANAGER')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Manager Operations Hub
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signin', 'ROLE_USER')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                User Engineering Portal
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="text-left text-blue-400 hover:text-blue-300 font-semibold transition-colors cursor-pointer"
              >
                Start 2-Day Free Demo
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="font-semibold text-white">Resources</div>
            <div className="flex flex-col gap-2.5 text-slate-400">
              <button
                type="button"
                onClick={() => setActiveDoc('migration')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Jira Migration Guide
              </button>
              <button
                type="button"
                onClick={() => setActiveDoc('changelog')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Release Changelog
              </button>
              <button
                type="button"
                onClick={() => setActiveDoc('security')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Security &amp; Architecture
              </button>
              <button
                type="button"
                onClick={() => setActiveDoc('contact')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Contact Support
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="font-semibold text-white">Legal</div>
            <div className="flex flex-col gap-2.5 text-slate-400">
              <button
                type="button"
                onClick={() => setActiveDoc('privacy')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveDoc('terms')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => setActiveDoc('dpa')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                GDPR &amp; Data Processing
              </button>
              <a href="#security" className="hover:text-white transition-colors">
                Compliance Standards
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} Shipmark Software Inc. All rights reserved.</span>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-slate-400">
              <span>SOC 2 Ready</span>
              <span aria-hidden="true">·</span>
              <span>GDPR Compliant</span>
              <span aria-hidden="true">·</span>
              <span>AES-256 &amp; TLS 1.3</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                99.95% Uptime SLA
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Working Document / Legal / Support Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          onClick={() => setActiveDoc(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="footer-doc-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[85vh] bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <h3
                  id="footer-doc-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {FOOTER_DOCS[activeDoc].title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{FOOTER_DOCS[activeDoc].updated}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                aria-label="Close dialog"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {FOOTER_DOCS[activeDoc].sections.map((sec) => (
                <div key={sec.heading} className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-slate-900">{sec.heading}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">Shipmark Software Inc.</span>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
