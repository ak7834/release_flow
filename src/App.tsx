import { useState } from 'react';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { BrandMark } from './components/common/BrandMark';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';

// Admin Interface
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProjectsAccessPage } from './pages/admin/AdminProjectsAccessPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { ApiDocsPage } from './pages/ApiDocsPage';

// Manager Interface
import { ManagerLayout } from './components/layout/ManagerLayout';
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage';
import { ManagerIssuesPage } from './pages/manager/ManagerIssuesPage';
import { ManagerSprintsPage } from './pages/manager/ManagerSprintsPage';
import { ManagerSettingsPage } from './pages/manager/ManagerSettingsPage';
import { TestManagementPage } from './pages/TestManagementPage';

// User Interface
import { UserLayout } from './components/layout/UserLayout';
import { UserWorkspacePage } from './pages/user/UserWorkspacePage';
import { UserIssuesPage } from './pages/user/UserIssuesPage';
import { UserSettingsPage } from './pages/user/UserSettingsPage';

// Shared Modals & 2-Day Free Demo Banner
import { CreateTicketModal } from './components/common/CreateTicketModal';
import { TicketDetailModal } from './components/kanban/TicketDetailModal';
import { ReleaseSignOffModal } from './components/qa/ReleaseSignOffModal';
import { SubscriptionOfferModal } from './components/common/SubscriptionOfferModal';
import { TrialStatusBanner } from './components/common/TrialStatusBanner';
import { normalizeRole } from './utils/analytics';
import type { Ticket, UserRole } from './types/releaseflow.types';

function WorkspaceRouter() {
  const { user, authReady, adminNav, managerNav, userNav, isTrialExpired } = useWorkspace();

  const [publicView, setPublicView] = useState<'website' | 'auth'>('website');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [preferredRole, setPreferredRole] = useState<UserRole>('ROLE_USER');

  const [createTicketOpen, setCreateTicketOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [signOffOpen, setSignOffOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <BrandMark className="w-9 h-9 mx-auto" tone="blue" />
          <div className="text-xs font-medium text-slate-500">Loading Shipmark...</div>
        </div>
      </div>
    );
  }

  // Public Unauthenticated Experience: Full Product Website -> Sign In / Sign Up
  if (!user) {
    if (publicView === 'auth') {
      return (
        <LoginPage
          key={`${authMode}-${preferredRole}`}
          initialMode={authMode}
          initialRole={preferredRole}
          onBackToWebsite={() => setPublicView('website')}
        />
      );
    }
    return (
      <LandingPage
        onOpenAuth={(mode, role) => {
          setAuthMode(mode);
          if (role) setPreferredRole(role);
          setPublicView('auth');
        }}
      />
    );
  }

  const normalizedRole = normalizeRole(user.role);

  const renderModals = () => (
    <>
      <CreateTicketModal
        open={createTicketOpen}
        onClose={() => setCreateTicketOpen(false)}
      />
      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />
      <ReleaseSignOffModal
        open={signOffOpen}
        onClose={() => setSignOffOpen(false)}
      />
      <SubscriptionOfferModal
        open={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        lockedByExpiry={isTrialExpired}
      />
    </>
  );

  // 1. Dedicated Admin Interface
  if (normalizedRole === 'ROLE_ADMIN') {
    return (
      <div className="min-h-screen flex flex-col">
        <TrialStatusBanner onOpenOffer={() => setOfferModalOpen(true)} />
        <AdminLayout onOpenCreateTicket={() => setCreateTicketOpen(true)}>
          {adminNav === 'overview' && <AdminOverviewPage />}
          {adminNav === 'projects-access' && <AdminProjectsAccessPage />}
          {adminNav === 'audit-logs' && <AuditLogsPage />}
          {adminNav === 'api-docs' && <ApiDocsPage />}
          {adminNav === 'settings' && <AdminSettingsPage />}
        </AdminLayout>
        {renderModals()}
      </div>
    );
  }

  // 2. Dedicated Manager Interface
  if (normalizedRole === 'ROLE_MANAGER') {
    return (
      <div className="min-h-screen flex flex-col">
        <TrialStatusBanner onOpenOffer={() => setOfferModalOpen(true)} />
        <ManagerLayout onOpenCreateTicket={() => setCreateTicketOpen(true)}>
          {managerNav === 'dashboard' && (
            <ManagerDashboardPage
              onOpenCreateTicket={() => setCreateTicketOpen(true)}
              onSelectTicket={setSelectedTicket}
              onOpenSignOff={() => setSignOffOpen(true)}
            />
          )}
          {managerNav === 'issues' && (
            <ManagerIssuesPage
              onOpenCreateTicket={() => setCreateTicketOpen(true)}
              onSelectTicket={setSelectedTicket}
            />
          )}
          {managerNav === 'sprints' && <ManagerSprintsPage />}
          {managerNav === 'qa-gate' && (
            <TestManagementPage onOpenSignOff={() => setSignOffOpen(true)} />
          )}
          {managerNav === 'settings' && <ManagerSettingsPage />}
        </ManagerLayout>
        {renderModals()}
      </div>
    );
  }

  // 3. Dedicated User Interface
  return (
    <div className="min-h-screen flex flex-col">
      <TrialStatusBanner onOpenOffer={() => setOfferModalOpen(true)} />
      <UserLayout onOpenCreateTicket={() => setCreateTicketOpen(true)}>
        {userNav === 'workspace' && (
          <UserWorkspacePage
            onOpenCreateTicket={() => setCreateTicketOpen(true)}
            onSelectTicket={setSelectedTicket}
          />
        )}
        {userNav === 'my-issues' && (
          <UserIssuesPage
            onOpenCreateTicket={() => setCreateTicketOpen(true)}
            onSelectTicket={setSelectedTicket}
          />
        )}
        {userNav === 'test-runs' && (
          <TestManagementPage onOpenSignOff={() => setSignOffOpen(true)} />
        )}
        {userNav === 'settings' && <UserSettingsPage />}
      </UserLayout>
      {renderModals()}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceProvider>
        <WorkspaceRouter />
      </WorkspaceProvider>
    </ErrorBoundary>
  );
}
