import React, { useMemo, useState } from 'react';
import { Check, Clock, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatTimestamp } from '../utils/analytics';
import type { TestCaseStatus } from '../types/releaseflow.types';

interface TestManagementPageProps {
  onOpenSignOff: () => void;
}

export function TestManagementPage({ onOpenSignOff }: TestManagementPageProps) {
  const {
    user,
    activeSprint,
    projectTickets,
    projectTestCases,
    projectSignoffs,
    readiness,
    globalSearch,
    settings,
    createTestCase,
    executeTestCase,
  } = useWorkspace();
  const rowPad = settings.user.tableDensity === 'compact' ? 'py-2' : 'py-3.5';

  const [statusFilter, setStatusFilter] = useState<'ALL' | TestCaseStatus>('ALL');
  const [localSearch, setLocalSearch] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [ticketKey, setTicketKey] = useState('');
  const [steps, setSteps] = useState('');
  const [expectedResult, setExpectedResult] = useState('');

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return projectTestCases.filter((tc) => {
      if (statusFilter !== 'ALL' && tc.status !== statusFilter) return false;
      if (query) {
        const hay = `${tc.title} ${tc.ticketKey} ${tc.executedBy} ${tc.expectedResult}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [projectTestCases, query, statusFilter]);

  if (!user) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) return;
    await createTestCase({
      sprintId: activeSprint?.id || 'spr-default',
      ticketKey: ticketKey || projectTickets[0]?.ticketKey || '',
      title,
      steps,
      expectedResult,
    });
    setTitle('');
    setSteps('');
    setExpectedResult('');
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            QA Test Suite & Release Sign-Off
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pass/Fail test execution updates the Dashboard Release Readiness Score in real time
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-blue-600" />
            New Test Case
          </button>
          {user.role !== 'ROLE_USER' && (
            <button
              type="button"
              onClick={onOpenSignOff}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Release Sign-Off ({readiness.score}%)
            </button>
          )}
        </div>
      </div>

      {/* 4-Column QA Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">QA Pass Rate</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {readiness.testPassRate}%
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            {readiness.passedTests} of {readiness.totalTests} cases passing
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Failing Assertions</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-rose-700 tabular-nums">
            {readiness.failedTests}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Each failure deducts 15% readiness
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Pending Execution</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {readiness.pendingTests}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Awaiting staging verification</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Release Gate Status</div>
          <div
            className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
              readiness.verdict === 'READY'
                ? 'text-emerald-700'
                : readiness.verdict === 'CAUTION'
                  ? 'text-amber-700'
                  : 'text-rose-700'
            }`}
          >
            {readiness.score}%
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">{readiness.verdictLabel}</div>
        </div>
      </div>

      {/* Add Test Case Form */}
      {showCreateForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Author QA Test Case</h2>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Test case title (e.g. Verify coupon discount math on checkout)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <select
              value={ticketKey}
              onChange={(e) => setTicketKey(e.target.value)}
              className="px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
            >
              <option value="">Link to issue (optional)</option>
              {projectTickets.map((t) => (
                <option key={t.id} value={t.ticketKey}>
                  {t.ticketKey} — {t.title.slice(0, 32)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea
              rows={2}
              placeholder="Execution steps..."
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg resize-none"
            />
            <textarea
              rows={2}
              placeholder="Expected assertion result..."
              value={expectedResult}
              onChange={(e) => setExpectedResult(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg resize-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Save Test Case
            </button>
          </div>
        </form>
      )}

      {/* Test Execution Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search test cases or linked keys..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-60 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md">
            {(['ALL', 'PASSED', 'FAILED', 'PENDING'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  statusFilter === s
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-4">Test Case & Expected Result</th>
                <th className="py-3 px-3">Linked Issue</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Executed By</th>
                <th className="py-3 pl-3 pr-5 text-right">Mark Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No test cases found. Click <strong>New Test Case</strong> above to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((tc) => (
                  <tr key={tc.id} className="hover:bg-slate-50/70">
                    <td className={`${rowPad} pl-5 pr-4 max-w-md`}>
                      <div className="font-semibold text-slate-900">{tc.title}</div>
                      {tc.steps && (
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {tc.steps}
                        </div>
                      )}
                      {tc.expectedResult && (
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Expected: {tc.expectedResult}
                        </div>
                      )}
                    </td>
                    <td className={`${rowPad} px-3 font-mono font-semibold text-blue-600 whitespace-nowrap`}>
                      {tc.ticketKey || '—'}
                    </td>
                    <td className={`${rowPad} px-3 whitespace-nowrap`}>
                      <span
                        className={`font-semibold ${
                          tc.status === 'PASSED'
                            ? 'text-emerald-700'
                            : tc.status === 'FAILED'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {tc.status}
                      </span>
                    </td>
                    <td className={`${rowPad} px-3 text-slate-600 whitespace-nowrap`}>
                      <div>{tc.executedBy || 'Unassigned'}</div>
                      <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {formatTimestamp(tc.updatedAt)}
                      </div>
                    </td>
                    <td className={`${rowPad} pl-3 pr-5 text-right whitespace-nowrap`}>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => executeTestCase(tc.id, 'PASSED')}
                          title="Mark Passed"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            tc.status === 'PASSED'
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => executeTestCase(tc.id, 'FAILED')}
                          title="Mark Failed"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            tc.status === 'FAILED'
                              ? 'bg-rose-700 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-800'
                          }`}
                        >
                          <X className="w-3 h-3" />
                          Fail
                        </button>
                        <button
                          type="button"
                          onClick={() => executeTestCase(tc.id, 'PENDING')}
                          title="Reset to Pending"
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            tc.status === 'PENDING'
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Release Sign-Off History */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-[13px] font-semibold text-slate-900">
          Release Sign-Off Ledger
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 mb-3">
          Immutable production gate decisions signed by QA leadership
        </p>

        {projectSignoffs.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">
            No release sign-offs recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {projectSignoffs.map((so) => (
              <div
                key={so.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">
                      {so.versionTag}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span
                      className={`font-semibold ${
                        so.decision === 'APPROVED' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {so.decision}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      Score {so.readinessScore}%
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1 leading-relaxed">{so.notes}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-medium text-slate-900">{so.signedBy}</div>
                  <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {formatTimestamp(so.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
