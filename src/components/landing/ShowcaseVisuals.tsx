import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitPullRequest,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import heroEngineeringImg from '../../assets/images/hero_engineering_team_1796895050507.jpg';
import qaReleaseReviewImg from '../../assets/images/qa_release_review_1796895082818.jpg';
import visual3dReleaseCube from '../../assets/images/visual_3d_release_cube_1796898699558.jpg';
import visual3dTriageLayers from '../../assets/images/visual_3d_triage_layers_1796898628572.jpg';
import visual3dRolePortals from '../../assets/images/visual_3d_role_portals_1796898683259.jpg';
import type { UserRole } from '../../types/releaseflow.types';

/* -------------------------------------------------------------------------- */
/* 1. Calm, High-Craft Hero Visual Carousel (2-Second Auto-Switch + Controls) */
/* -------------------------------------------------------------------------- */

const HERO_SCENES = [
  {
    id: 'team-review',
    label: 'Release Review',
    caption: 'Engineering & QA leads reviewing live defect gates before production deploy',
    image: heroEngineeringImg,
    alt: 'Engineering team reviewing software release metrics together',
    facts: [
      { label: 'Portals', value: 'Admin · Manager · User' },
      { label: 'Free Evaluation', value: '48 Hours Full Access' },
      { label: 'Audit Format', value: 'Immutable + CSV' },
    ],
  },
  {
    id: 'pipeline-3d',
    label: 'QA Release Gate',
    caption: 'Automated verification from Pull Request check to production sign-off',
    image: visual3dReleaseCube,
    alt: 'Isometric 3D visual of modular software verification blocks and release gate',
    facts: [
      { label: 'Gate Rule', value: 'Auto-Blocks Criticals' },
      { label: 'PR Enforcement', value: 'Optional Admin Lock' },
      { label: 'Sign-Off', value: 'Permanent Ledger' },
    ],
  },
  {
    id: 'triage-view',
    label: 'Issue Triage',
    caption: 'Structured inline tables paired directly with bug severity analytics',
    image: visual3dTriageLayers,
    alt: 'Layered architectural software interface planes for structured bug triage',
    facts: [
      { label: 'Triage View', value: 'Inline Table Editing' },
      { label: 'Charts', value: '8 Live Widgets' },
      { label: 'API Spec', value: 'OpenAPI 3.0 Ready' },
    ],
  },
  {
    id: 'role-portals',
    label: 'Role Portals',
    caption: 'Independent Admin, Manager, and Engineer interfaces with per-role settings',
    image: visual3dRolePortals,
    alt: 'Three architectural workspaces representing Admin, Manager, and User portals',
    facts: [
      { label: 'Admin', value: 'Projects & RBAC' },
      { label: 'Manager', value: 'Sprints & QA Gate' },
      { label: 'User', value: 'Work Queue & PRs' },
    ],
  },
];

export function HeroVisualCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const scene = HERO_SCENES[activeIndex];

  return (
    <div
      className="w-full bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Visual Stage */}
      <div className="relative h-72 sm:h-80 bg-slate-100 overflow-hidden">
        <img
          key={scene.id}
          src={scene.image}
          alt={scene.alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center animate-stage-fade"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent pointer-events-none" />
        <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
          <div key={`cap-${scene.id}`} className="animate-stage-fade text-white">
            <div className="text-[11px] font-mono text-blue-200">
              0{activeIndex + 1} / 0{HERO_SCENES.length} · {scene.label}
            </div>
            <div className="text-xs sm:text-sm font-medium text-white mt-0.5 leading-snug">
              {scene.caption}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume auto-switch' : 'Pause auto-switch'}
            className="p-2 rounded-lg bg-slate-950/65 hover:bg-slate-950/85 text-white border border-white/15 cursor-pointer shrink-0"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2-Second Progress Selector */}
      <div className="grid grid-cols-4 border-t border-slate-200 bg-slate-50">
        {HERO_SCENES.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative px-2.5 py-2.5 text-left text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                isActive ? 'text-slate-900 bg-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="truncate block">{item.label}</span>
              {isActive && (
                <span
                  key={`prog-${activeIndex}-${paused}`}
                  className={`absolute inset-x-0 bottom-0 h-0.5 bg-blue-600 ${
                    paused ? 'w-full' : 'animate-progress-2s'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Grounded Feature Facts Row */}
      <div
        key={`facts-${scene.id}`}
        className="p-4 sm:p-5 bg-white border-t border-slate-200 grid grid-cols-3 gap-3 animate-stage-fade"
      >
        {scene.facts.map((fact) => (
          <div key={fact.label}>
            <div className="text-[11px] text-slate-500">{fact.label}</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5 truncate">
              {fact.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. REAL Interactive Release Readiness Sandbox (Not a Dummy Animation!)     */
/* -------------------------------------------------------------------------- */

interface SandboxIssue {
  key: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  resolved: boolean;
  prLinked: boolean;
}

interface SandboxTest {
  id: string;
  title: string;
  passed: boolean;
}

const INITIAL_SANDBOX_ISSUES: SandboxIssue[] = [
  {
    key: 'PAY-101',
    title: 'Duplicate webhook dispatch on retry timeout',
    priority: 'CRITICAL',
    resolved: false,
    prLinked: true,
  },
  {
    key: 'PAY-102',
    title: 'Ledger balance precision rounding for JPY settlements',
    priority: 'HIGH',
    resolved: true,
    prLinked: true,
  },
  {
    key: 'PAY-103',
    title: 'OpenAPI 3.0 schema export for settlement batch endpoint',
    priority: 'MEDIUM',
    resolved: true,
    prLinked: true,
  },
];

const INITIAL_SANDBOX_TESTS: SandboxTest[] = [
  { id: 'TC-01', title: 'Webhook idempotency key rejects duplicate retries', passed: true },
  { id: 'TC-02', title: 'Multi-currency settlement ledger balances to 0.00', passed: true },
  { id: 'TC-03', title: 'SSO JWT refresh succeeds under 401 rotation', passed: false },
];

export function InteractiveReleaseExplorer({
  onTryWorkspace,
}: {
  onTryWorkspace: () => void;
}) {
  const [issues, setIssues] = useState<SandboxIssue[]>(INITIAL_SANDBOX_ISSUES);
  const [tests, setTests] = useState<SandboxTest[]>(INITIAL_SANDBOX_TESTS);
  const [requirePrGate, setRequirePrGate] = useState(true);
  const [threshold] = useState(85);
  const [lastEvent, setLastEvent] = useState(
    'Click any issue, PR toggle, or QA check to see how Shipmark recalculates the release gate live.'
  );

  // Genuine calculation matching Shipmark's actual readiness formula
  const openCritical = issues.filter((i) => !i.resolved && i.priority === 'CRITICAL').length;
  const openHigh = issues.filter((i) => !i.resolved && i.priority === 'HIGH').length;
  const openMedium = issues.filter((i) => !i.resolved && i.priority === 'MEDIUM').length;
  const missingPrCount = requirePrGate ? issues.filter((i) => !i.prLinked).length : 0;

  const passedTests = tests.filter((t) => t.passed).length;
  const qaPassRate = Math.round((passedTests / tests.length) * 100);
  const failedTests = tests.length - passedTests;

  const penalty =
    openCritical * 22 + openHigh * 10 + openMedium * 4 + failedTests * 9 + missingPrCount * 8;
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const isReady = openCritical === 0 && missingPrCount === 0 && score >= threshold;

  const toggleIssueResolved = (key: string) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const nextResolved = !item.resolved;
        setLastEvent(
          `Audit Log: ${item.key} marked ${nextResolved ? 'VERIFIED' : 'OPEN'} (${item.priority})`
        );
        return { ...item, resolved: nextResolved };
      })
    );
  };

  const toggleIssuePr = (key: string) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const nextPr = !item.prLinked;
        setLastEvent(
          `Audit Log: ${item.key} Pull Request link ${nextPr ? 'attached (#421)' : 'removed'}`
        );
        return { ...item, prLinked: nextPr };
      })
    );
  };

  const toggleTest = (id: string) => {
    setTests((prev) =>
      prev.map((tc) => {
        if (tc.id !== id) return tc;
        const nextPassed = !tc.passed;
        setLastEvent(
          `Audit Log: QA Assertion ${tc.id} recorded as ${nextPassed ? 'PASS' : 'FAIL'}`
        );
        return { ...tc, passed: nextPassed };
      })
    );
  };

  const resetSandbox = () => {
    setIssues(INITIAL_SANDBOX_ISSUES);
    setTests(INITIAL_SANDBOX_TESTS);
    setRequirePrGate(true);
    setLastEvent('Interactive explorer reset to initial Sprint 24 snapshot.');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Top Toolbar */}
      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-slate-900">
            Interactive Release Gate Explorer — Try It Live
          </div>
          <div className="text-[11px] text-slate-500">
            Toggle defects, PR links, or QA checks below to test Shipmark&apos;s real Go / No-Go logic.
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={requirePrGate}
              onChange={(e) => {
                setRequirePrGate(e.target.checked);
                setLastEvent(
                  `Admin Policy: Require PR URL before QA ${e.target.checked ? 'enabled' : 'disabled'}`
                );
              }}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Enforce PR-Link Gate
          </label>
          <button
            type="button"
            onClick={resetSandbox}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Issues + QA Tests on Left, Live Computed Readiness Gate on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-6">
          {/* Issues List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">
                1. Sprint 24 Defect Queue (Click status or PR to toggle)
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {openCritical} Critical open
              </span>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {issues.map((issue) => (
                <div
                  key={issue.key}
                  className="px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-blue-700">{issue.key}</span>
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          issue.priority === 'CRITICAL'
                            ? 'text-rose-700'
                            : issue.priority === 'HIGH'
                              ? 'text-orange-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {issue.priority}
                      </span>
                    </div>
                    <div className="text-slate-800 font-medium mt-0.5">{issue.title}</div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleIssuePr(issue.key)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                        issue.prLinked
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      <GitPullRequest className="w-3 h-3" />
                      {issue.prLinked ? 'PR Linked' : 'No PR'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleIssueResolved(issue.key)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                        issue.resolved
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                      }`}
                    >
                      {issue.resolved ? 'Verified' : 'Open Bug'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* QA Assertions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">
                2. Linked Staging QA Assertions (Click Pass / Fail)
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                QA Pass Rate: {qaPassRate}%
              </span>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {tests.map((tc) => (
                <div
                  key={tc.id}
                  className="px-4 py-2.5 bg-white flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-slate-500 mr-2">{tc.id}</span>
                    <span className="text-slate-800">{tc.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleTest(tc.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer shrink-0 transition-colors ${
                      tc.passed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                    }`}
                  >
                    {tc.passed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        PASS
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        FAIL
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Computed Release Readiness Verdict */}
        <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-700">Live Computed Verdict</div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl text-center space-y-2">
              <div
                className={`font-mono text-4xl font-bold tabular-nums ${
                  isReady ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {score}%
              </div>
              <div className="text-xs text-slate-500">
                Admin Pass Threshold: <span className="font-mono font-semibold text-slate-800">{threshold}%</span>
              </div>
              <div className="pt-2">
                {isReady ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Ready for Production Sign-Off
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                    <AlertTriangle className="w-4 h-4" />
                    Release Gate Blocked
                  </div>
                )}
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1.5">
              {openCritical > 0 && (
                <div>• Resolve open Critical defect ({openCritical}) to lift hard block.</div>
              )}
              {missingPrCount > 0 && (
                <div>• Attach PR link on {missingPrCount} ticket(s) (PR Gate active).</div>
              )}
              {failedTests > 0 && (
                <div>• {failedTests} staging QA assertion(s) currently failing.</div>
              )}
              {isReady && (
                <div className="text-emerald-700 font-medium">
                  • All release conditions satisfied. Ready to record production sign-off.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="text-[11px] font-mono text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed">
              {lastEvent}
            </div>
            <button
              type="button"
              onClick={onTryWorkspace}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition-colors"
            >
              Open Full Workspace (2-Day Free Demo)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Clean Portal Visual Preview Card (No Excessive Tilt)                    */
/* -------------------------------------------------------------------------- */

const PORTAL_VISUAL_MAP: Record<
  UserRole,
  { image: string; alt: string; badge: string; statLeft: string; statRight: string }
> = {
  ROLE_ADMIN: {
    image: visual3dRolePortals,
    alt: 'Isometric architecture view of Admin Control Plane and RBAC governance',
    badge: 'Admin Control Plane',
    statLeft: 'RBAC + Multi-Project',
    statRight: 'OpenAPI 3.0 + CSV Audit',
  },
  ROLE_MANAGER: {
    image: qaReleaseReviewImg,
    alt: 'Release manager reviewing live bug tracking charts and QA pass rates',
    badge: 'Manager Operations Hub',
    statLeft: '8-Widget Live Dashboard',
    statRight: 'Inline Triage & Sign-Off',
  },
  ROLE_USER: {
    image: visual3dTriageLayers,
    alt: 'Layered engineering queue and pull request handoff interface',
    badge: 'User Engineering Workspace',
    statLeft: '1-Click Submit for QA',
    statRight: 'PR Links & Test Runs',
  },
};

export function PortalVisualPreview({ role }: { role: UserRole }) {
  const vis = PORTAL_VISUAL_MAP[role];
  return (
    <div
      key={role}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-stage-fade"
    >
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        <img
          src={vis.image}
          alt={vis.alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 to-transparent" />
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
          <span className="font-semibold">{vis.badge}</span>
          <span className="font-mono text-[11px] text-blue-200">{vis.statLeft}</span>
        </div>
      </div>
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
        <span>Active interface preview</span>
        <span className="font-semibold text-slate-900">{vis.statRight}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Single Intentional 3D Isometric Security Architecture Diagram           */
/* -------------------------------------------------------------------------- */

const SECURITY_LAYERS = [
  {
    id: 'soc2',
    code: 'LAYER 04',
    title: 'SOC 2 Audit Vault',
    detail: 'Append-only CSV compliance ledger with 365–730 day retention',
    accent: 'border-emerald-400 bg-emerald-950/90 text-emerald-200',
  },
  {
    id: 'rbac',
    code: 'LAYER 03',
    title: 'RBAC Security Rules',
    detail: 'Server-enforced Admin, Manager, and User tenant isolation',
    accent: 'border-blue-400 bg-blue-950/90 text-blue-200',
  },
  {
    id: 'tls',
    code: 'LAYER 02',
    title: 'TLS 1.3 In Transit',
    detail: 'End-to-end encrypted API, webhook, and real-time sync channels',
    accent: 'border-indigo-400 bg-indigo-950/90 text-indigo-200',
  },
  {
    id: 'aes',
    code: 'LAYER 01',
    title: 'AES-256 At Rest',
    detail: 'Cloud Firestore managed encryption keys for all workspace records',
    accent: 'border-slate-500 bg-slate-900/95 text-slate-200',
  },
];

export function SecurityVault3DStage() {
  const [activeLayer, setActiveLayer] = useState(0);

  const current = SECURITY_LAYERS[activeLayer];

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-slate-100 flex flex-col justify-between min-h-[340px]">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Defense-in-Depth Architecture
        </span>
        <span className="font-mono text-[11px] text-slate-400">Click any layer to inspect</span>
      </div>

      {/* Isometric 3D Stacked Security Planes */}
      <div className="my-5 flex items-center justify-center py-4 iso-stage">
        <div className="relative w-56 h-44 iso-plane">
          {SECURITY_LAYERS.map((layer, index) => {
            const isActive = index === activeLayer;
            const baseZ = (SECURITY_LAYERS.length - 1 - index) * 26;
            const liftZ = isActive ? baseZ + 14 : baseZ;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayer(index)}
                style={{
                  transform: `translateZ(${liftZ}px)`,
                  transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms ease',
                }}
                className={`absolute inset-0 rounded-xl border-2 p-3.5 text-left flex flex-col justify-between cursor-pointer shadow-lg ${
                  isActive
                    ? `${layer.accent} opacity-100`
                    : 'bg-slate-900/75 border-slate-700/80 text-slate-400 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span>{layer.code}</span>
                  <Lock className="w-3 h-3" />
                </div>
                <div className="font-display text-sm font-bold text-white">{layer.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Layer Readout */}
      <div
        key={current.id}
        className="pt-4 border-t border-slate-800 flex items-start justify-between gap-3 animate-stage-fade"
      >
        <div>
          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {current.title}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{current.detail}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
          {SECURITY_LAYERS.map((l, i) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveLayer(i)}
              aria-label={`Inspect ${l.title}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === activeLayer ? 'w-5 bg-blue-400' : 'w-1.5 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
