import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GitPullRequest,
  Play,
  Plus,
  Send,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { formatRelativeTime, STATUS_COLUMNS } from '../../utils/analytics';
import type { Ticket } from '../../types/releaseflow.types';

interface UserWorkspacePageProps {
  onOpenCreateTicket: () => void;
  onSelectTicket: (ticket: Ticket) => void;
}

export function UserWorkspacePage({
  onOpenCreateTicket,
  onSelectTicket,
}: UserWorkspacePageProps) {
  const {
    user,
    activeProject,
    activeSprint,
    projectTickets,
    projectNotifications,
    settings,
    setUserNav,
    transitionTicketStatus,
  } = useWorkspace();

  const myTickets = useMemo(() => {
    if (!user) return [];
    const mine = projectTickets.filter(
      (t) => t.assigneeName.toLowerCase() === user.displayName.toLowerCase()
    );
    return mine.length > 0 ? mine : projectTickets;
  }, [projectTickets, user]);

  const stats = useMemo(() => {
    const todo = myTickets.filter((t) => t.status === 'TODO').length;
    const inProgress = myTickets.filter((t) => t.status === 'IN_PROGRESS').length;
    const readyForQa = myTickets.filter((t) => t.status === 'READY_FOR_QA').length;
    const done = myTickets.filter(
      (t) => t.status === 'VERIFIED' || t.status === 'CLOSED'
    ).length;
    return { todo, inProgress, readyForQa, done };
  }, [myTickets]);

  const activeQueue = useMemo(
    () => myTickets.filter((t) => t.status !== 'CLOSED' && t.status !== 'VERIFIED'),
    [myTickets]
  );

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user.displayName.split(' ')[0]}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeProject ? `${activeProject.projectKey} · ${activeProject.name}` : 'Personal Workspace'}{' '}
            {activeSprint ? `· ${activeSprint.name}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setUserNav('my-issues')}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
          >
            View All My Issues
          </button>
          <button
            type="button"
            onClick={onOpenCreateTicket}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Report {settings.user.defaultIssueType === 'BUG' ? 'Bug' : settings.user.defaultIssueType === 'STORY' ? 'Story' : 'Task'}
          </button>
        </div>
      </div>

      {/* Personal 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">To Do Queue</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.todo}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Waiting to start</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">In Progress</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {stats.inProgress}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Active engineering</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Ready for QA</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-violet-700 tabular-nums">
            {stats.readyForQa}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Awaiting manager verification</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Verified & Closed</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {stats.done}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Completed items</div>
        </div>
      </div>

      {/* Main Split: Active Work Queue + Recent Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                My Active Work Queue ({activeQueue.length})
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Start tasks, attach Pull Request URLs, and submit fixes directly for QA verification
              </p>
            </div>
            {settings.admin.requirePrForQa && (
              <span className="text-[11px] font-medium text-amber-700 shrink-0">
                PR required for QA
              </span>
            )}
          </div>

          {activeQueue.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
              All assigned items are verified or closed.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeQueue.map((ticket) => {
                const statusLabel =
                  STATUS_COLUMNS.find((c) => c.id === ticket.status)?.label || ticket.status;
                return (
                  <div
                    key={ticket.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => onSelectTicket(ticket)}
                          className="font-mono font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          {ticket.ticketKey}
                        </button>
                        <span className="text-slate-300">·</span>
                        <span
                          className={`font-semibold ${
                            ticket.priority === 'CRITICAL'
                              ? 'text-rose-700'
                              : ticket.priority === 'HIGH'
                                ? 'text-orange-700'
                                : 'text-slate-600'
                          }`}
                        >
                          {ticket.priority}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500">{statusLabel}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket)}
                        className="text-left text-sm font-semibold text-slate-900 hover:text-emerald-700 mt-1 block cursor-pointer"
                      >
                        {ticket.title}
                      </button>

                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                        <span>{ticket.type}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">{ticket.storyPoints} pts</span>
                        {ticket.prLink ? (
                          <>
                            <span>·</span>
                            <a
                              href={ticket.prLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-emerald-700 hover:underline"
                            >
                              <GitPullRequest className="w-3 h-3" />
                              PR linked
                            </a>
                          </>
                        ) : (
                          <>
                            <span>·</span>
                            <button
                              type="button"
                              onClick={() => onSelectTicket(ticket)}
                              className="text-slate-600 hover:text-slate-900 underline cursor-pointer"
                            >
                              Attach PR
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {ticket.status === 'TODO' && (
                        <button
                          type="button"
                          onClick={() => transitionTicketStatus(ticket.id, 'IN_PROGRESS')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3 h-3" />
                          Start Work
                        </button>
                      )}
                      {ticket.status === 'IN_PROGRESS' && (
                        <button
                          type="button"
                          onClick={() => transitionTicketStatus(ticket.id, 'READY_FOR_QA')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-3 h-3" />
                          Submit for QA
                        </button>
                      )}
                      {ticket.status === 'READY_FOR_QA' && (
                        <button
                          type="button"
                          onClick={() => onSelectTicket(ticket)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          Inspect PR
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Recent Updates & Activity */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Updates</h2>
            <button
              type="button"
              onClick={() => setUserNav('settings')}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              Preferences
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {projectNotifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No recent updates.</div>
            ) : (
              projectNotifications.slice(0, 6).map((n) => (
                <div key={n.id} className="px-5 py-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-semibold ${
                        n.severity === 'CRITICAL'
                          ? 'text-rose-700'
                          : n.severity === 'WARNING'
                            ? 'text-amber-700'
                            : 'text-slate-900'
                      }`}
                    >
                      {n.title}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
