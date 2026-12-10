import React, { useEffect, useState } from 'react';
import { BellRing, CalendarRange, RotateCcw, Save } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

export function ManagerSettingsPage() {
  const { settings, teamMembers, updateManagerSettings, resetInterfaceSettings } = useWorkspace();

  const [defaultSprintDays, setDefaultSprintDays] = useState(settings.manager.defaultSprintDays);
  const [targetQaPassRate, setTargetQaPassRate] = useState(settings.manager.targetQaPassRate);
  const [autoEscalateCritical, setAutoEscalateCritical] = useState(
    settings.manager.autoEscalateCritical
  );
  const [notifyOnFailedTest, setNotifyOnFailedTest] = useState(
    settings.manager.notifyOnFailedTest
  );
  const [defaultTriageAssignee, setDefaultTriageAssignee] = useState(
    settings.manager.defaultTriageAssignee
  );
  const [weeklyDigestEnabled, setWeeklyDigestEnabled] = useState(
    settings.manager.weeklyDigestEnabled
  );

  useEffect(() => {
    setDefaultSprintDays(settings.manager.defaultSprintDays);
    setTargetQaPassRate(settings.manager.targetQaPassRate);
    setAutoEscalateCritical(settings.manager.autoEscalateCritical);
    setNotifyOnFailedTest(settings.manager.notifyOnFailedTest);
    setDefaultTriageAssignee(settings.manager.defaultTriageAssignee);
    setWeeklyDigestEnabled(settings.manager.weeklyDigestEnabled);
  }, [settings.manager]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateManagerSettings({
      defaultSprintDays: Number(defaultSprintDays) || 14,
      targetQaPassRate: Math.max(70, Math.min(100, Number(targetQaPassRate) || 90)),
      autoEscalateCritical,
      notifyOnFailedTest,
      defaultTriageAssignee,
      weeklyDigestEnabled,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Manager Operations Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure sprint cadence defaults, QA pass-rate benchmarks, and triage escalation rules
          </p>
        </div>

        <button
          type="button"
          onClick={() => resetInterfaceSettings('manager')}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore Defaults
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Sprint & QA Cadence */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <CalendarRange className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Sprint Cadence & Triage Routing
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Default Sprint Duration
              </label>
              <select
                value={defaultSprintDays}
                onChange={(e) => setDefaultSprintDays(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={7}>7 Days (1 Week)</option>
                <option value={10}>10 Days</option>
                <option value={14}>14 Days (2 Weeks Standard)</option>
                <option value={21}>21 Days (3 Weeks)</option>
                <option value={30}>30 Days (Monthly Release)</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                Automatically pre-fills target end dates when scheduling new sprints.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Default Triage Assignee
              </label>
              <select
                value={defaultTriageAssignee}
                onChange={(e) => setDefaultTriageAssignee(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.title})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                Pre-selected owner when Managers create and triage incoming issues.
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Target QA Pass Rate Benchmark
              </label>
              <span className="font-mono text-xs font-bold text-blue-700 tabular-nums">
                {targetQaPassRate}%
              </span>
            </div>
            <input
              type="range"
              min={70}
              max={100}
              step={5}
              value={targetQaPassRate}
              onChange={(e) => setTargetQaPassRate(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Displayed alongside real-time QA pass rates on the Manager Release Dashboard.
            </p>
          </div>
        </div>

        {/* Escalation & QA Alerts */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <BellRing className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Escalation & Release Notifications
            </h2>
          </div>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Auto-Escalate Critical Bugs
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Immediately emits a high-priority notification and webhook event whenever a Critical bug is logged or escalated.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoEscalateCritical}
              onChange={(e) => setAutoEscalateCritical(e.target.checked)}
              className="mt-1 h-4 w-4 accent-blue-600 cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Notify Engineers on Failed QA Tests
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Automatically dispatches a regression warning alert when any test assertion is marked FAILED.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyOnFailedTest}
              onChange={(e) => setNotifyOnFailedTest(e.target.checked)}
              className="mt-1 h-4 w-4 accent-blue-600 cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Weekly Release Velocity Digest
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Include sprint burndown summary and QA sign-off outcomes in Monday leadership digest.
              </p>
            </div>
            <input
              type="checkbox"
              checked={weeklyDigestEnabled}
              onChange={(e) => setWeeklyDigestEnabled(e.target.checked)}
              className="mt-1 h-4 w-4 accent-blue-600 cursor-pointer"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Manager Settings
          </button>
        </div>
      </form>
    </div>
  );
}
