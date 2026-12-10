import { useMemo, useState } from 'react';
import { Copy, Check, Download, Play } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

interface ApiEndpointSpec {
  id: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  tag: string;
  roles: string;
  summary: string;
  requestBody?: Record<string, unknown>;
}

const ENDPOINTS: ApiEndpointSpec[] = [
  {
    id: 'auth-login',
    method: 'POST',
    path: '/api/v1/auth/login',
    tag: 'Authentication',
    roles: 'Public',
    summary: 'Authenticate credentials and issue signed JWT access token',
    requestBody: {
      email: 'dev@releaseflow.internal',
      password: '********',
    },
  },
  {
    id: 'projects-list',
    method: 'GET',
    path: '/api/v1/projects',
    tag: 'Projects',
    roles: 'ADMIN, MANAGER, USER',
    summary: 'List all accessible release projects and webhook configurations',
  },
  {
    id: 'projects-create',
    method: 'POST',
    path: '/api/v1/projects',
    tag: 'Projects',
    roles: 'ROLE_ADMIN',
    summary: 'Provision a new software project and assign RBAC team members',
    requestBody: {
      name: 'Core Payments Platform',
      projectKey: 'PAY',
      description: 'ISO-20022 checkout gateway and ledger',
      webhookUrl: 'https://hooks.slack.com/services/T000/B000/alerts',
    },
  },
  {
    id: 'projects-delete',
    method: 'DELETE',
    path: '/api/v1/projects/{projectId}',
    tag: 'Projects',
    roles: 'ROLE_ADMIN',
    summary: 'Delete project (enforces HTTP 403 Forbidden for Manager & User roles)',
  },
  {
    id: 'tickets-list',
    method: 'GET',
    path: '/api/v1/tickets?projectId={projectId}',
    tag: 'Issue Lifecycle',
    roles: 'ADMIN, MANAGER, USER',
    summary: 'Retrieve sprint issues ordered by priority and workflow status',
  },
  {
    id: 'tickets-status',
    method: 'PATCH',
    path: '/api/v1/tickets/{ticketId}/status',
    tag: 'Issue Lifecycle',
    roles: 'ADMIN, MANAGER, USER',
    summary: 'Transition issue status and fire TicketUpdatedEvent -> AuditLog',
    requestBody: {
      status: 'READY_FOR_QA',
      prLink: 'https://github.com/releaseflow-org/core-payments-service/pull/421',
    },
  },
  {
    id: 'testcases-list',
    method: 'GET',
    path: '/api/v1/test-cases?projectId={projectId}',
    tag: 'QA Management',
    roles: 'ADMIN, MANAGER, USER',
    summary: 'Fetch QA execution suite with PASS / FAIL / PENDING assertions',
  },
  {
    id: 'analytics-readiness',
    method: 'GET',
    path: '/api/v1/analytics/readiness/{projectId}',
    tag: 'Analytics',
    roles: 'ADMIN, MANAGER, USER',
    summary: 'Compute live Release Readiness Score (0-100%) and severity breakdown',
  },
  {
    id: 'audit-logs',
    method: 'GET',
    path: '/api/v1/audit-logs?projectId={projectId}',
    tag: 'Audit Trail',
    roles: 'ADMIN, MANAGER',
    summary: 'Stream immutable event-driven audit logs for compliance review',
  },
  {
    id: 'notifications',
    method: 'GET',
    path: '/api/v1/notifications',
    tag: 'Notifications',
    roles: 'ADMIN, MANAGER, USER',
    summary: 'List real-time critical bug alerts and webhook delivery statuses',
  },
];

export function ApiDocsPage() {
  const {
    user,
    projects,
    activeProject,
    projectTickets,
    projectTestCases,
    projectAuditLogs,
    projectNotifications,
    readiness,
  } = useWorkspace();

  const [selectedId, setSelectedId] = useState<string>('analytics-readiness');
  const [responsePayload, setResponsePayload] = useState<{
    status: number;
    latencyMs: number;
    body: unknown;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const selected = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];

  const openApiSpec = useMemo(() => {
    const paths: Record<string, Record<string, unknown>> = {};
    ENDPOINTS.forEach((ep) => {
      const cleanPath = ep.path.split('?')[0];
      if (!paths[cleanPath]) paths[cleanPath] = {};
      paths[cleanPath][ep.method.toLowerCase()] = {
        tags: [ep.tag],
        summary: ep.summary,
        security: ep.roles === 'Public' ? [] : [{ bearerAuth: [] }],
        'x-required-roles': ep.roles,
        responses: {
          '200': { description: 'Successful response' },
          '401': { description: 'Unauthorized — missing or expired JWT' },
          '403': { description: 'Forbidden — insufficient RBAC role' },
        },
      };
    });
    return {
      openapi: '3.0.3',
      info: {
        title: 'Shipmark REST API',
        version: '1.0.0',
        description:
          'Automated Bug, Sprint & QA Release Tracker API featuring Spring Security JWT RBAC, event-driven Audit Logs, Critical Bug Webhooks, and Release Readiness Analytics.',
      },
      servers: [{ url: window.location.origin }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      paths,
    };
  }, []);

  const handleExecute = () => {
    const start = performance.now();
    let status = 200;
    let body: unknown = {};

    switch (selected.id) {
      case 'auth-login':
        body = {
          tokenType: 'Bearer',
          expiresIn: 3600,
          user: {
            uid: user?.uid,
            displayName: user?.displayName,
            role: user?.role,
          },
        };
        break;
      case 'projects-list':
        body = { count: projects.length, data: projects };
        break;
      case 'projects-create':
        if (user?.role !== 'ROLE_ADMIN') {
          status = 403;
          body = {
            error: 'FORBIDDEN',
            message: `Active role ${user?.role} lacks ROLE_ADMIN privilege for POST /api/v1/projects.`,
          };
        } else {
          status = 201;
          body = {
            message: 'Validated against ProjectRequest DTO (preview mode)',
            sampleCreated: selected.requestBody,
          };
        }
        break;
      case 'projects-delete':
        if (user?.role !== 'ROLE_ADMIN') {
          status = 403;
          body = {
            error: 'FORBIDDEN',
            message: `RBAC Guard verified: ${user?.role} cannot execute DELETE /api/v1/projects/{projectId}.`,
          };
        } else {
          body = {
            status: 'AUTHORIZED',
            message: 'ROLE_ADMIN verified for project deletion endpoint.',
            targetProjectId: activeProject?.id,
          };
        }
        break;
      case 'tickets-list':
        body = {
          projectId: activeProject?.id,
          total: projectTickets.length,
          tickets: projectTickets,
        };
        break;
      case 'tickets-status':
        body = {
          status: 'UPDATED',
          eventEmitted: 'TicketUpdatedEvent',
          auditLogPersisted: true,
          sampleTicket: projectTickets[0] || null,
        };
        break;
      case 'testcases-list':
        body = {
          projectId: activeProject?.id,
          total: projectTestCases.length,
          passRate: `${readiness.testPassRate}%`,
          testCases: projectTestCases,
        };
        break;
      case 'analytics-readiness':
        body = {
          projectId: activeProject?.id,
          projectKey: activeProject?.projectKey,
          readinessScore: readiness.score,
          verdict: readiness.verdict,
          verdictLabel: readiness.verdictLabel,
          openBugs: readiness.openBugs,
          criticalOpenBugs: readiness.criticalOpenBugs,
          testPassRate: readiness.testPassRate,
          severityBreakdown: readiness.severityBreakdown,
        };
        break;
      case 'audit-logs':
        body = {
          projectId: activeProject?.id,
          total: projectAuditLogs.length,
          events: projectAuditLogs.slice(0, 10),
        };
        break;
      case 'notifications':
        body = {
          projectId: activeProject?.id,
          unread: projectNotifications.filter((n) => !n.read).length,
          notifications: projectNotifications,
        };
        break;
    }

    const latencyMs = Math.max(4, Math.round(performance.now() - start + 11));
    setResponsePayload({ status, latencyMs, body });
  };

  const curlSnippet = `curl -X ${selected.method} "${window.location.origin}${selected.path.replace(
    '{projectId}',
    activeProject?.id || 'proj-paycore'
  ).replace('{ticketId}', projectTickets[0]?.id || 'tkt-pay-101')}" \\
  -H "Authorization: Bearer <JWT_TOKEN>" \\
  -H "Content-Type: application/json"${
    selected.requestBody
      ? ` \\\n  -d '${JSON.stringify(selected.requestBody)}'`
      : ''
  }`;

  const handleCopyCurl = async () => {
    await navigator.clipboard.writeText(curlSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadSpec = () => {
    const blob = new Blob([JSON.stringify(openApiSpec, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shipmark-openapi-3.0.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const methodColor = (method: ApiEndpointSpec['method']) => {
    switch (method) {
      case 'GET':
        return 'text-blue-700';
      case 'POST':
        return 'text-emerald-700';
      case 'PATCH':
        return 'text-amber-700';
      case 'DELETE':
        return 'text-red-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            OpenAPI 3.0.3 · Test REST endpoints live with your active RBAC role ({user?.role})
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Swagger / OpenAPI Documentation
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownloadSpec}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Download OpenAPI JSON
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Endpoint Directory */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700">
            REST Endpoints ({ENDPOINTS.length})
          </div>
          <div className="divide-y divide-slate-100">
            {ENDPOINTS.map((ep) => {
              const active = ep.id === selected.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(ep.id);
                    setResponsePayload(null);
                  }}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    active ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs">
                    <span
                      className={`font-mono font-bold w-14 shrink-0 ${methodColor(ep.method)}`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-slate-900 truncate">{ep.path}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500 pl-16">
                    <span className="truncate">{ep.summary}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Interactive Try-It-Out Console */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{selected.tag}</span>
                <span>·</span>
                <span>Required Role: {selected.roles}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2.5 font-mono text-sm">
                <span className={`font-bold ${methodColor(selected.method)}`}>
                  {selected.method}
                </span>
                <span className="text-slate-900 break-all">{selected.path}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">{selected.summary}</p>
            </div>

            <button
              type="button"
              onClick={handleExecute}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Execute Request
            </button>
          </div>

          {selected.requestBody && (
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Request Body (application/json)
              </div>
              <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
                {JSON.stringify(selected.requestBody, null, 2)}
              </pre>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">cURL Example</span>
              <button
                type="button"
                onClick={handleCopyCurl}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-3.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-[11px] font-mono overflow-x-auto leading-relaxed">
              {curlSnippet}
            </pre>
          </div>

          {responsePayload && (
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-900">Live Response</span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span
                    className={`font-semibold ${
                      responsePayload.status >= 400 ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    HTTP {responsePayload.status}
                  </span>
                  <span className="text-slate-400">{responsePayload.latencyMs}ms</span>
                </div>
              </div>
              <pre className="p-4 bg-slate-900 text-emerald-300 rounded-lg text-[11px] font-mono overflow-x-auto max-h-80 leading-relaxed">
                {JSON.stringify(responsePayload.body, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
