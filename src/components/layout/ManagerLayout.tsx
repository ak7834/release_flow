import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  CalendarRange,
  CheckCheck,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Avatar } from '../common/Avatar';
import { BrandMark } from '../common/BrandMark';
import { formatRelativeTime } from '../../utils/analytics';
import type { ManagerNavSection, UserRole } from '../../types/releaseflow.types';

interface ManagerLayoutProps {
  children: React.ReactNode;
  onOpenCreateTicket: () => void;
}

const MANAGER_NAV_ITEMS: { id: ManagerNavSection; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Bug & Release Dashboard', icon: BarChart3 },
  { id: 'issues', label: 'All Issues & Triage', icon: ListChecks },
  { id: 'sprints', label: 'Sprint Planning', icon: CalendarRange },
  { id: 'qa-gate', label: 'QA & Release Gate', icon: ShieldCheck },
  { id: 'settings', label: 'Manager Settings', icon: Settings },
];

const PORTAL_SWITCHER: { role: UserRole; label: string }[] = [
  { role: 'ROLE_ADMIN', label: 'Admin' },
  { role: 'ROLE_MANAGER', label: 'Manager' },
  { role: 'ROLE_USER', label: 'User' },
];

export function ManagerLayout({ children, onOpenCreateTicket }: ManagerLayoutProps) {
  const {
    user,
    settings,
    managerNav,
    setManagerNav,
    globalSearch,
    setGlobalSearch,
    projects,
    activeProject,
    setActiveProjectId,
    projectNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    switchActiveRole,
    logout,
    errorBanner,
    clearError,
    toastMessage,
  } = useWorkspace();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col text-slate-900">
      {/* Crisp White Jira-Inspired Top Navigation Bar */}
      <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-5 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <BrandMark className="w-7 h-7" tone="blue" />
            <div className="hidden sm:flex items-baseline gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                {settings.admin.orgName}
              </span>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-semibold text-blue-700">Manager Hub</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 ml-2 pl-3 border-l border-slate-200">
            <select
              value={activeProject?.id || ''}
              onChange={(e) => setActiveProjectId(e.target.value)}
              aria-label="Select project"
              className="text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md px-2.5 py-1.5 max-w-[200px] truncate focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {projects.length === 0 ? (
                <option value="">No projects</option>
              ) : (
                projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectKey} — {p.name}
                  </option>
                ))
              )}
            </select>

            {activeProject && (
              <button
                type="button"
                onClick={onOpenCreateTicket}
                className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Create
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Global Search */}
          <div className="relative hidden xl:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search issues, assignees..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-52 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Interface Switcher */}
          <div className="hidden sm:flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg border border-slate-200">
            {PORTAL_SWITCHER.map((item) => {
              const active = user.role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => switchActiveRole(item.role)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-blue-700 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Alerts */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">
                    Release & QA Alerts ({unreadCount})
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {projectNotifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">No alerts yet.</div>
                  ) : (
                    projectNotifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer ${
                          !n.read ? 'bg-blue-50/40' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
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
                        <p className="text-[11px] text-slate-600 mt-1">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setManagerNav('settings')}
            title="Manager Settings"
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <Avatar name={user.displayName} src={user.avatarUrl} size="sm" />
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Clean White Left Navigation Rail */}
        <aside
          className={`fixed lg:static inset-y-14 left-0 z-40 w-60 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-3 space-y-5 overflow-y-auto">
            {/* Mobile Switcher */}
            <div className="sm:hidden pb-3 border-b border-slate-100">
              <div className="text-[11px] font-medium text-slate-500 mb-1.5 px-2">
                Switch Interface
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {PORTAL_SWITCHER.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => switchActiveRole(item.role)}
                    className={`py-1 text-xs font-medium rounded-md cursor-pointer ${
                      user.role === item.role
                        ? 'bg-white text-blue-700 font-semibold shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400">
                Release Operations
              </div>
              <nav className="space-y-0.5">
                {MANAGER_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = managerNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setManagerNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-50 text-blue-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {activeProject && (
              <div className="px-2.5 pt-4 border-t border-slate-100 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">Manager Policy</div>
                <div className="text-[11px] text-slate-600 flex justify-between">
                  <span>Sprint Length</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {settings.manager.defaultSprintDays}d
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 flex justify-between">
                  <span>Target QA Rate</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {settings.manager.targetQaPassRate}%
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 flex justify-between">
                  <span>Release Gate</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {settings.admin.readinessThreshold}%
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3.5 border-t border-slate-100 text-xs">
            <div className="font-semibold text-slate-900 truncate">{user.displayName}</div>
            <div className="text-[11px] text-blue-700">Engineering & QA Manager</div>
          </div>
        </aside>

        {/* Main Operations Workspace */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto min-w-0">
          {errorBanner && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between gap-3">
              <span className="text-xs text-red-800">{errorBanner}</span>
              <button
                type="button"
                onClick={clearError}
                className="text-xs font-semibold text-red-700 hover:text-red-900 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
