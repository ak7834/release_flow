import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Building2,
  CheckCheck,
  FolderCog,
  History,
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
import type { AdminNavSection, UserRole } from '../../types/releaseflow.types';

interface AdminLayoutProps {
  children: React.ReactNode;
  onOpenCreateTicket: () => void;
}

const ADMIN_NAV_ITEMS: { id: AdminNavSection; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Organization Overview', icon: Building2 },
  { id: 'projects-access', label: 'Projects & Access', icon: FolderCog },
  { id: 'audit-logs', label: 'Audit & Compliance', icon: History },
  { id: 'api-docs', label: 'OpenAPI & Docs', icon: BookOpen },
  { id: 'settings', label: 'Admin Settings', icon: Settings },
];

const PORTAL_SWITCHER: { role: UserRole; label: string }[] = [
  { role: 'ROLE_ADMIN', label: 'Admin' },
  { role: 'ROLE_MANAGER', label: 'Manager' },
  { role: 'ROLE_USER', label: 'User' },
];

export function AdminLayout({ children, onOpenCreateTicket }: AdminLayoutProps) {
  const {
    user,
    settings,
    adminNav,
    setAdminNav,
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
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-900">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Dark Slate Authoritative Admin Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800 transition-transform lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-8 h-8" tone="indigo" />
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-white truncate">
                {settings.admin.orgName}
              </div>
              <div className="text-[11px] text-slate-400 leading-none mt-0.5">
                Admin Control Plane
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interface Switcher */}
        <div className="px-4 py-3.5 border-b border-slate-800">
          <div className="text-[11px] font-medium text-slate-400 mb-2">
            Switch Interface
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950/70 rounded-lg border border-slate-800">
            {PORTAL_SWITCHER.map((item) => {
              const active = user.role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => switchActiveRole(item.role)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Admin Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-2.5 pb-1.5 text-[11px] font-medium text-slate-500">
            Governance & Platform
          </div>
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = adminNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAdminNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Admin User Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar name={user.displayName} src={user.avatarUrl} size="sm" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user.displayName}</div>
              <div className="text-[11px] text-slate-400 truncate">Administrator</div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-medium text-slate-500 hidden sm:inline">Project:</span>
              <select
                value={activeProject?.id || ''}
                onChange={(e) => setActiveProjectId(e.target.value)}
                aria-label="Active project"
                className="text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 max-w-[200px] sm:max-w-xs truncate focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {projects.length === 0 ? (
                  <option value="">No projects provisioned</option>
                ) : (
                  projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectKey} — {p.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search projects, logs, issues..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-md w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {activeProject && (
              <button
                type="button"
                onClick={onOpenCreateTicket}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Issue
              </button>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Alerts"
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
                      Platform Alerts ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {projectNotifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No alerts recorded yet.
                      </div>
                    ) : (
                      projectNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                            !n.read ? 'bg-indigo-50/40' : ''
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
                          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                            {n.message}
                          </p>
                          <div className="text-[10px] font-mono text-slate-400 mt-1">
                            {n.webhookStatus}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {errorBanner && (
          <div className="mx-4 lg:mx-6 mt-4 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between gap-3">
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

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg border border-slate-700">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
