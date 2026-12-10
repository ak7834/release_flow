import React, { useState } from 'react';
import { CalendarRange, CheckCircle2, Play, Plus } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import type { Sprint } from '../../types/releaseflow.types';

export function ManagerSprintsPage() {
  const {
    sprints,
    projectTickets,
    settings,
    createSprint,
    updateSprintStatus,
  } = useWorkspace();

  const defaultStart = new Date().toISOString().slice(0, 10);
  const defaultEnd = new Date(
    Date.now() + Math.max(7, settings.manager.defaultSprintDays) * 86400 * 1000
  )
    .toISOString()
    .slice(0, 10);

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [status, setStatus] = useState<Sprint['status']>('PLANNED');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return;
    setSubmitting(true);
    try {
      await createSprint({ name, goal, status, startDate, endDate });
      setName('');
      setGoal('');
      setStatus('PLANNED');
      setShowCreate(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Sprint Planning & Release Cycles
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Schedule delivery windows, activate upcoming sprints, and track completion velocity (Default length:{' '}
            <span className="font-mono font-semibold text-slate-700">
              {settings.manager.defaultSprintDays} days
            </span>
            )
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setStartDate(new Date().toISOString().slice(0, 10));
            setEndDate(
              new Date(
                Date.now() + Math.max(7, settings.manager.defaultSprintDays) * 86400 * 1000
              )
                .toISOString()
                .slice(0, 10)
            );
            setShowCreate((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Release Sprint
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Plan New Release Sprint</h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sprint Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sprint 26 — Checkout Stability & Compliance"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial State
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Sprint['status'])}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
              >
                <option value="PLANNED">Planned</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Release Goal & Acceptance Criteria
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Summarize key deliverables and QA exit criteria..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Sprint'}
            </button>
          </div>
        </form>
      )}

      {/* Sprint Cards List */}
      <div className="space-y-4">
        {sprints.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
            No sprints planned for this project yet.
          </div>
        ) : (
          sprints.map((sprint) => {
            const sprintTickets = projectTickets.filter((t) => t.sprintId === sprint.id);
            const doneCount = sprintTickets.filter(
              (t) => t.status === 'VERIFIED' || t.status === 'CLOSED'
            ).length;
            const totalPoints = sprintTickets.reduce((acc, t) => acc + (t.storyPoints || 0), 0);
            const completionPct =
              sprintTickets.length > 0
                ? Math.round((doneCount / sprintTickets.length) * 100)
                : 0;

            return (
              <div
                key={sprint.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <CalendarRange className="w-4 h-4 text-blue-600 shrink-0" />
                      <h2 className="text-sm font-semibold text-slate-900">{sprint.name}</h2>
                      <span className="text-slate-300">·</span>
                      <span
                        className={`font-semibold ${
                          sprint.status === 'ACTIVE'
                            ? 'text-blue-700'
                            : sprint.status === 'COMPLETED'
                              ? 'text-emerald-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {sprint.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{sprint.goal || 'No goal set'}</p>
                    <div className="text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                      {sprint.startDate} → {sprint.endDate} · {sprintTickets.length} issues ·{' '}
                      {totalPoints} story points
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {sprint.status === 'PLANNED' && (
                      <button
                        type="button"
                        onClick={() => updateSprintStatus(sprint.id, 'ACTIVE')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        Start Sprint
                      </button>
                    )}
                    {sprint.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => updateSprintStatus(sprint.id, 'COMPLETED')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Complete Sprint
                      </button>
                    )}
                    {sprint.status === 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => updateSprintStatus(sprint.id, 'ACTIVE')}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                    <span>Sprint Completion</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {doneCount}/{sprintTickets.length} resolved ({completionPct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
