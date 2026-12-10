import React, { useState } from 'react';
import { FolderPlus, Trash2, UserPlus, Check, Edit3 } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Avatar } from '../../components/common/Avatar';
import { roleDisplayLabel } from '../../utils/analytics';
import type { UserRole } from '../../types/releaseflow.types';

export function AdminProjectsAccessPage() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    createProject,
    updateProject,
    deleteProject,
    teamMembers,
    addTeamMember,
    updateTeamMemberRole,
    removeTeamMember,
    settings,
  } = useWorkspace();

  const rowPad = settings.user.tableDensity === 'compact' ? 'py-2' : 'py-3';

  // Project create form
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projName, setProjName] = useState('');
  const [projKey, setProjKey] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projRepo, setProjRepo] = useState('');
  const [projHook, setProjHook] = useState('');
  const [creatingProj, setCreatingProj] = useState(false);

  // Project inline edit
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [editWebhook, setEditWebhook] = useState('');
  const [editRepo, setEditRepo] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add team member form
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [memName, setMemName] = useState('');
  const [memEmail, setMemEmail] = useState('');
  const [memTitle, setMemTitle] = useState('');
  const [memRole, setMemRole] = useState<UserRole>('ROLE_USER');
  const [memberError, setMemberError] = useState('');

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim() || !projKey.trim()) return;
    setCreatingProj(true);
    try {
      await createProject({
        name: projName,
        projectKey: projKey,
        description: projDesc,
        repositoryUrl: projRepo,
        webhookUrl: projHook,
      });
      setProjName('');
      setProjKey('');
      setProjDesc('');
      setProjRepo('');
      setProjHook('');
      setShowProjectForm(false);
    } finally {
      setCreatingProj(false);
    }
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addTeamMember({
      name: memName,
      email: memEmail,
      title: memTitle,
      role: memRole,
    });
    if (!res.ok) {
      setMemberError(res.error || 'Could not add team member.');
    } else {
      setMemberError('');
      setMemName('');
      setMemEmail('');
      setMemTitle('');
      setMemRole('ROLE_USER');
      setShowMemberForm(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
          Projects & RBAC Access Control
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Provision software projects, configure webhook endpoints, and manage Admin, Manager, and User workspace roles
        </p>
      </div>

      {/* Section 1: Projects Management */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Provisioned Projects ({projects.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each project maintains isolated sprints, issue queues, QA test cases, and audit logs
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowProjectForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            New Project
          </button>
        </div>

        {showProjectForm && (
          <form
            onSubmit={handleCreateProject}
            className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="e.g., Billing & Subscriptions API"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Key *
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={projKey}
                  onChange={(e) => setProjKey(e.target.value.toUpperCase())}
                  placeholder="BILL"
                  className="w-full px-3 py-2 text-xs font-mono uppercase bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Repository URL
                </label>
                <input
                  type="url"
                  value={projRepo}
                  onChange={(e) => setProjRepo(e.target.value)}
                  placeholder="https://github.com/org/repo"
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Scope, core services, and release owners..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Critical Alert Webhook URL
                </label>
                <input
                  type="url"
                  value={projHook}
                  onChange={(e) => setProjHook(e.target.value)}
                  placeholder={settings.admin.defaultWebhookUrl}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowProjectForm(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingProj}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                {creatingProj ? 'Provisioning...' : 'Provision Project'}
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">Project</th>
                <th className="py-3 px-3">Repository & Webhook</th>
                <th className="py-3 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-slate-500">
                    No projects provisioned yet.
                  </td>
                </tr>
              ) : (
                projects.map((proj) => {
                  const isEditing = editingProjId === proj.id;
                  const isActive = proj.id === activeProject?.id;
                  return (
                    <tr key={proj.id} className="hover:bg-slate-50/60">
                      <td className={`${rowPad} pl-5 pr-3 align-top`}>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-indigo-700">
                            {proj.projectKey}
                          </span>
                          <span className="font-semibold text-slate-900">{proj.name}</span>
                          {isActive && (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              · Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 max-w-md">
                          {proj.description || 'No description provided'}
                        </p>
                      </td>
                      <td className={`${rowPad} px-3 align-top`}>
                        {isEditing ? (
                          <div className="space-y-2 max-w-md">
                            <input
                              type="url"
                              value={editRepo}
                              onChange={(e) => setEditRepo(e.target.value)}
                              placeholder="Repository URL"
                              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-md"
                            />
                            <input
                              type="url"
                              value={editWebhook}
                              onChange={(e) => setEditWebhook(e.target.value)}
                              placeholder="Webhook URL"
                              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-md"
                            />
                          </div>
                        ) : (
                          <div className="space-y-0.5 font-mono text-[11px] text-slate-600">
                            <div className="truncate max-w-sm">
                              Repo: {proj.repositoryUrl || 'Not linked'}
                            </div>
                            <div className="truncate max-w-sm text-slate-400">
                              Hook: {proj.webhookUrl || 'Default org webhook'}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className={`${rowPad} pl-3 pr-5 text-right whitespace-nowrap align-top`}>
                        <div className="inline-flex items-center gap-1.5">
                          {isEditing ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateProject(proj.id, {
                                  repositoryUrl: editRepo,
                                  webhookUrl: editWebhook,
                                });
                                setEditingProjId(null);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Save
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProjId(proj.id);
                                setEditRepo(proj.repositoryUrl || '');
                                setEditWebhook(proj.webhookUrl || '');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              Configure
                            </button>
                          )}

                          {!isActive && (
                            <button
                              type="button"
                              onClick={() => setActiveProjectId(proj.id)}
                              className="px-2.5 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md cursor-pointer"
                            >
                              Select
                            </button>
                          )}

                          {confirmDeleteId === proj.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteProject(proj.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(proj.id)}
                              title="Delete project"
                              className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: RBAC Team Member Roster */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Team Directory & Role Assignments ({teamMembers.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Members listed here appear in issue assignee selectors and inherit interface permissions
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMemberForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Member
          </button>
        </div>

        {showMemberForm && (
          <form
            onSubmit={handleAddMember}
            className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            {memberError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {memberError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={memName}
                  onChange={(e) => setMemName(e.target.value)}
                  placeholder="e.g., Elena Rostova"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={memEmail}
                  onChange={(e) => setMemEmail(e.target.value)}
                  placeholder="elena@company.com"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={memTitle}
                  onChange={(e) => setMemTitle(e.target.value)}
                  placeholder="Release Engineer"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assigned Interface Role
                </label>
                <select
                  value={memRole}
                  onChange={(e) => setMemRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
                >
                  <option value="ROLE_ADMIN">Admin Interface</option>
                  <option value="ROLE_MANAGER">Manager Interface</option>
                  <option value="ROLE_USER">User Interface</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMemberForm(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
              >
                Grant Access
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">Member</th>
                <th className="py-3 px-3">Title</th>
                <th className="py-3 px-3">Interface Access</th>
                <th className="py-3 pl-3 pr-5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {teamMembers.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/60">
                  <td className={`${rowPad} pl-5 pr-3 whitespace-nowrap`}>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={member.name} src={member.avatarUrl} size="sm" />
                      <div>
                        <div className="font-semibold text-slate-900">{member.name}</div>
                        <div className="text-[11px] text-slate-500">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className={`${rowPad} px-3 text-slate-600`}>{member.title}</td>
                  <td className={`${rowPad} px-3 whitespace-nowrap`}>
                    <select
                      aria-label={`Role for ${member.name}`}
                      value={member.role}
                      onChange={(e) => updateTeamMemberRole(member.id, e.target.value as UserRole)}
                      className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="ROLE_ADMIN">{roleDisplayLabel('ROLE_ADMIN')}</option>
                      <option value="ROLE_MANAGER">{roleDisplayLabel('ROLE_MANAGER')}</option>
                      <option value="ROLE_USER">{roleDisplayLabel('ROLE_USER')}</option>
                    </select>
                  </td>
                  <td className={`${rowPad} pl-3 pr-5 text-right whitespace-nowrap`}>
                    <button
                      type="button"
                      disabled={teamMembers.length <= 1}
                      onClick={() => removeTeamMember(member.id)}
                      title="Remove member"
                      className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
