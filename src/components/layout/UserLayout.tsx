import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  ClipboardCheck,
  FileText,
  Home,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Avatar } from '../common/Avatar';
import { BrandMark } from '../common/BrandMark';
import { formatRelativeTime } from '../../utils/analytics';
import type { UserNavSection, UserRole } from '../../types/releaseflow.types';

interface UserLayoutProps {
  children: React.ReactNode;
  onOpenCreateTicket: () => void;
}

const USER_NAV_ITEMS: { id: UserNavSection; label: string; icon: React.ElementType }[] = [
  { id: 'workspace', label: 'My Workspace', icon: Home },
  { id: 'my-issues', label: 'My Issues & Reports', icon: FileText },
  { id: 'test-runs', label: 'Test Execution', icon: ClipboardCheck },
  { id: 'settings', label: 'User Settings', icon: Settings },
];

const PORTAL_SWITCHER: { role: UserRole; label: string }[] = [
  { role: 'ROLE_ADMIN', label: 'Admin' },
  { role: 'ROLE_MANAGER', label: 'Manager' },
  { role: 'ROLE_USER', label: 'User' },
];

export function UserLayout({ children, onOpenCreateTicket }: UserLayoutProps) {
  const {
    user,
    settings,
    userNav,
    setUserNav,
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
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col text-slate-900">
      {/* Clean Distraction-Free Contributor Header */}
      <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <BrandMark className="w-7 h-7" tone="emerald" />
            <div className="hidden sm:flex items-baseline gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                {settings.admin.orgName}
              </span>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-semibold text-emerald-700">User Workspace</span>
            </div>
          </div>

          <select
            value={activeProject?.id || ''}
            onChange={(e) => setActiveProjectId(e.target.value)}
            aria-label="Active project"
            className="ml-1 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 max-w-[180px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {projects.length === 0 ? (
              <option value="">No project</option>
            ) : (
              projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectKey} — {p.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative hidden lg:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Filter my issues..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-48 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {activeProject && (
            <button
              type="button"
              onClick={onOpenCreateTicket}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Report Issue
            </button>
          )}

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
                      ? 'bg-white text-emerald-700 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Notifications */}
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
                    My Alerts ({unreadCount})
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-900 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {projectNotifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">All caught up.</div>
                  ) : (
                    projectNotifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer ${
                          !n.read ? 'bg-emerald-50/40' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900">{n.title}</span>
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
        {/* Compact Contributor Navigation */}
        <aside
          className={`fixed lg:static inset-y-14 left-0 z-40 w-56 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-3 space-y-4">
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
                        ? 'bg-white text-emerald-700 font-semibold shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <nav className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-semibold text-slate-400">
                Personal Space
              </div>
              {USER_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = userNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setUserNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-slate-100 text-xs">
            <div className="font-semibold text-slate-900 truncate">{user.displayName}</div>
            <div className="text-[11px] text-slate-500 truncate">{settings.user.jobTitle}</div>
          </div>
        </aside>

        <main className="flex-1 p-4 lg:p-6 max-w-[1320px] w-full mx-auto min-w-0">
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
