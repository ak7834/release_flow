import React, { useEffect, useState } from 'react';
import { Bell, LayoutList, RotateCcw, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import type { TicketType } from '../../types/releaseflow.types';

export function UserSettingsPage() {
  const { user, settings, updateUserSettings, resetInterfaceSettings, loginWithGoogle } =
    useWorkspace();

  const [displayName, setDisplayName] = useState(user?.displayName || settings.user.displayName);
  const [jobTitle, setJobTitle] = useState(settings.user.jobTitle);
  const [tableDensity, setTableDensity] = useState<'comfortable' | 'compact'>(
    settings.user.tableDensity
  );
  const [defaultIssueType, setDefaultIssueType] = useState<TicketType>(
    settings.user.defaultIssueType
  );
  const [notifyCriticalAssigned, setNotifyCriticalAssigned] = useState(
    settings.user.notifyCriticalAssigned
  );
  const [notifyQaStatusChange, setNotifyQaStatusChange] = useState(
    settings.user.notifyQaStatusChange
  );
  const [notifyReleaseDecisions, setNotifyReleaseDecisions] = useState(
    settings.user.notifyReleaseDecisions
  );

  useEffect(() => {
    setDisplayName(user?.displayName || settings.user.displayName);
    setJobTitle(settings.user.jobTitle);
    setTableDensity(settings.user.tableDensity);
    setDefaultIssueType(settings.user.defaultIssueType);
    setNotifyCriticalAssigned(settings.user.notifyCriticalAssigned);
    setNotifyQaStatusChange(settings.user.notifyQaStatusChange);
    setNotifyReleaseDecisions(settings.user.notifyReleaseDecisions);
  }, [settings.user, user?.displayName]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserSettings({
      displayName: displayName.trim() || user?.displayName || 'Engineer',
      jobTitle: jobTitle.trim() || 'Software Engineer',
      tableDensity,
      defaultIssueType,
      notifyCriticalAssigned,
      notifyQaStatusChange,
      notifyReleaseDecisions,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            User Profile & Workspace Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Personalize your display profile, table density, default issue template, and alert delivery
          </p>
        </div>

        <button
          type="button"
          onClick={() => resetInterfaceSettings('user')}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore Defaults
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Profile */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <UserIcon className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">Personal Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Used as the actor name on new issues, test runs, and audit logs.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Job Title / Specialty
              </label>
              <input
                type="text"
                maxLength={60}
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Display & Workflow Defaults */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <LayoutList className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Display Density & Reporting Defaults
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Issue Table Row Density
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['comfortable', 'compact'] as const).map((density) => (
                  <button
                    key={density}
                    type="button"
                    onClick={() => setTableDensity(density)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer capitalize ${
                      tableDensity === density
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {density}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Live-adjusts row spacing across issue, QA, and audit tables.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Default Issue Report Type
              </label>
              <select
                value={defaultIssueType}
                onChange={(e) => setDefaultIssueType(e.target.value as TicketType)}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="BUG">Bug Report</option>
                <option value="TASK">Engineering Task</option>
                <option value="STORY">Feature Story</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                Pre-selected whenever you click Report Issue.
              </p>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Bell className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">Personal Alert Preferences</h2>
          </div>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Critical Bug Assignments
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Alert immediately when a Critical severity defect is assigned to you.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyCriticalAssigned}
              onChange={(e) => setNotifyCriticalAssigned(e.target.checked)}
              className="mt-1 h-4 w-4 accent-emerald-600 cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                QA Verification & Test Updates
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Notify when linked QA test assertions pass or fail on your pull requests.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyQaStatusChange}
              onChange={(e) => setNotifyQaStatusChange(e.target.checked)}
              className="mt-1 h-4 w-4 accent-emerald-600 cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Production Release Sign-Off Decisions
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Receive summary alerts when a Manager approves or rejects a release build.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyReleaseDecisions}
              onChange={(e) => setNotifyReleaseDecisions(e.target.checked)}
              className="mt-1 h-4 w-4 accent-emerald-600 cursor-pointer"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save User Settings
          </button>
        </div>
      </form>

      {/* Account Sync Status */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Account & Cloud Sync ({user?.email})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {user?.mode === 'firebase'
                ? 'Signed in with Cloud Firestore sync enabled across sessions.'
                : 'Connect your Google / Gmail account to sync projects and issues to Cloud Firestore.'}
            </p>
          </div>
        </div>
        {user?.mode !== 'firebase' && (
          <button
            type="button"
            onClick={() => loginWithGoogle()}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            Connect Google Account
          </button>
        )}
      </div>
    </div>
  );
}
