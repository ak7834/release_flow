import React, { useEffect, useState } from 'react';
import { Database, RotateCcw, Save, Shield, Webhook } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

export function AdminSettingsPage() {
  const {
    user,
    settings,
    updateAdminSettings,
    resetInterfaceSettings,
    seedCloudWorkspace,
    readiness,
  } = useWorkspace();

  const [orgName, setOrgName] = useState(settings.admin.orgName);
  const [readinessThreshold, setReadinessThreshold] = useState(settings.admin.readinessThreshold);
  const [requirePrForQa, setRequirePrForQa] = useState(settings.admin.requirePrForQa);
  const [lockClosedTickets, setLockClosedTickets] = useState(settings.admin.lockClosedTickets);
  const [autoDispatchWebhooks, setAutoDispatchWebhooks] = useState(
    settings.admin.autoDispatchWebhooks
  );
  const [defaultWebhookUrl, setDefaultWebhookUrl] = useState(settings.admin.defaultWebhookUrl);
  const [auditRetentionDays, setAuditRetentionDays] = useState(settings.admin.auditRetentionDays);

  useEffect(() => {
    setOrgName(settings.admin.orgName);
    setReadinessThreshold(settings.admin.readinessThreshold);
    setRequirePrForQa(settings.admin.requirePrForQa);
    setLockClosedTickets(settings.admin.lockClosedTickets);
    setAutoDispatchWebhooks(settings.admin.autoDispatchWebhooks);
    setDefaultWebhookUrl(settings.admin.defaultWebhookUrl);
    setAuditRetentionDays(settings.admin.auditRetentionDays);
  }, [settings.admin]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminSettings({
      orgName: orgName.trim() || 'Shipmark',
      readinessThreshold: Math.max(60, Math.min(100, Number(readinessThreshold) || 85)),
      requirePrForQa,
      lockClosedTickets,
      autoDispatchWebhooks,
      defaultWebhookUrl: defaultWebhookUrl.trim(),
      auditRetentionDays: Number(auditRetentionDays) || 365,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Admin Settings & Governance Policies
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes apply immediately across Admin, Manager, and User interfaces
          </p>
        </div>
        <button
          type="button"
          onClick={() => resetInterfaceSettings('admin')}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore Defaults
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Organization & Release Gate */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Shield className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Organization Identity & Release Gate Policy
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Organization Brand Name
              </label>
              <input
                type="text"
                maxLength={40}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Displayed in the navigation header across all three role portals.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Release Readiness Pass Threshold
                </label>
                <span className="font-mono text-xs font-bold text-indigo-700 tabular-nums">
                  {readinessThreshold}%
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                step={5}
                value={readinessThreshold}
                onChange={(e) => setReadinessThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Current project score is{' '}
                <strong className="font-mono text-slate-900">{readiness.score}%</strong> (
                {readiness.verdict}). Builds below {readinessThreshold}% require Manager review.
              </p>
            </div>
          </div>

          {/* Workflow Guardrails */}
          <div className="pt-2 space-y-3">
            <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Require Pull Request URL before Ready for QA
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Blocks moving any issue into Ready for QA unless a valid GitHub/GitLab PR link is attached.
                </p>
              </div>
              <input
                type="checkbox"
                checked={requirePrForQa}
                onChange={(e) => setRequirePrForQa(e.target.checked)}
                className="mt-1 h-4 w-4 accent-indigo-600 cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Lock Closed Issues for Non-Admins
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Prevents Managers and Users from editing or reopening Closed issues after release sign-off.
                </p>
              </div>
              <input
                type="checkbox"
                checked={lockClosedTickets}
                onChange={(e) => setLockClosedTickets(e.target.checked)}
                className="mt-1 h-4 w-4 accent-indigo-600 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Webhooks & Audit Retention */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Webhook className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Webhooks & Compliance Retention
            </h2>
          </div>

          <label className="flex items-start justify-between gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Auto-Dispatch Webhooks on Critical Defects
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Automatically sends release-gate webhook payloads when a Critical bug is logged.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoDispatchWebhooks}
              onChange={(e) => setAutoDispatchWebhooks(e.target.checked)}
              className="mt-1 h-4 w-4 accent-indigo-600 cursor-pointer"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Default Organization Webhook URL
              </label>
              <input
                type="url"
                value={defaultWebhookUrl}
                onChange={(e) => setDefaultWebhookUrl(e.target.value)}
                placeholder="https://hooks.slack.com/services/..."
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Audit Log Retention
              </label>
              <select
                value={auditRetentionDays}
                onChange={(e) => setAuditRetentionDays(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
              >
                <option value={90}>90 Days</option>
                <option value={180}>180 Days</option>
                <option value={365}>365 Days (SOC-2)</option>
                <option value={730}>730 Days (Enterprise)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Admin Settings
          </button>
        </div>
      </form>

      {/* Cloud Database Provisioning Helper */}
      {user?.mode === 'firebase' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Cloud Firestore Sample Data
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Provision a pre-populated Core Payments Platform project with sprints, issues, test cases, and audit logs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={seedCloudWorkspace}
            className="px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            Seed Sample Project
          </button>
        </div>
      )}
    </div>
  );
}
