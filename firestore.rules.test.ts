/**
 * Security Rules Verification Suite (Phase 0 TDD — Dirty Dozen Payloads)
 * Designed for execution against the Firebase Emulator Suite (`@firebase/rules-unit-testing`).
 */

export interface AdversarialCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get';
  path: string;
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
  reason: string;
}

export const dirtyDozenCases: AdversarialCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Ticket Create',
    operation: 'create',
    path: '/projects/proj-1/tickets/tkt-shadow',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'Valid Bug', isSuperVerified: true },
    reason: 'Blocked by isValidTicket hasOnly() strict key enforcement.',
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Role Escalation',
    operation: 'create',
    path: '/users/regular-user',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'regular-user', role: 'ROLE_ADMIN' },
    reason: 'Blocked by non-admin role creation allowlist (ROLE_DEVELOPER, ROLE_QA).',
  },
  {
    id: 3,
    name: 'Cross-User PII Blanket Read',
    operation: 'get',
    path: '/users/other-user-uid',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isOwner(userId) || isAdmin() PII isolation gate.',
  },
  {
    id: 4,
    name: 'Orphaned Subcollection Ticket Creation',
    operation: 'create',
    path: '/projects/nonexistent-project/tickets/tkt-orphan',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by Master Gate parent project membership verification.',
  },
  {
    id: 5,
    name: 'Owner Identity Spoofing on Project Create',
    operation: 'create',
    path: '/projects/proj-spoof',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'victim-uid' },
    reason: 'Blocked by incoming().ownerId == request.auth.uid.',
  },
  {
    id: 6,
    name: 'Unverified Email Admin Spoof',
    operation: 'update',
    path: '/users/target-user',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isVerified() checking request.auth.token.email_verified == true.',
  },
  {
    id: 7,
    name: 'Path Variable ID Poisoning',
    operation: 'create',
    path: '/projects/proj-1/tickets/' + 'x'.repeat(200),
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isValidId() 128-char regex guard.',
  },
  {
    id: 8,
    name: 'Audit Log Tampering / Deletion',
    operation: 'delete',
    path: '/projects/proj-1/auditLogs/log-1',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by immutable allow update, delete: if false.',
  },
  {
    id: 9,
    name: 'Closed Ticket Mutation by Non-Admin',
    operation: 'update',
    path: '/projects/proj-1/tickets/tkt-closed',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'IN_PROGRESS' },
    reason: 'Blocked by Terminal State Locking existing().status != CLOSED.',
  },
  {
    id: 10,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/projects/proj-1/tickets/tkt-backdated',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    reason: 'Blocked by Temporal Integrity incoming().createdAt == request.time.',
  },
  {
    id: 11,
    name: 'Value Poisoning on Status Update',
    operation: 'update',
    path: '/projects/proj-1/tickets/tkt-1',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'INVALID_HACKED_STATUS' },
    reason: 'Blocked by isValidTicket(incoming()) wrapping the update block.',
  },
  {
    id: 12,
    name: 'Unbounded Member Array Injection',
    operation: 'create',
    path: '/projects/proj-dos',
    expected: 'PERMISSION_DENIED',
    payload: { memberIds: Array.from({ length: 25 }, (_, i) => `u-${i}`) },
    reason: 'Blocked by Total Array Guarding memberIds.size() <= 20.',
  },
];
