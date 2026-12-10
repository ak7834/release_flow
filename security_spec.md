# ReleaseFlow Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are rejected by default.
2. **PII Isolation**: `/users/{userId}` contains user email and role metadata and is readable/writable strictly by `request.auth.uid == userId` or a verified admin. Users cannot self-escalate to `ROLE_ADMIN` on creation or update.
3. **Master Gate Relational Sync**: Every subcollection under `/projects/{projectId}/...` (`sprints`, `tickets`, `testCases`, `auditLogs`, `notifications`, `releaseSignoffs`) requires membership/ownership of the existing parent `/projects/{projectId}` document.
4. **Immutable Trails**: `auditLogs` and `releaseSignoffs` are append-only (`allow update, delete: if false`).
5. **Terminal State Locking**: Once a Ticket reaches `CLOSED` or a Sprint reaches `COMPLETED`, standard updates are locked unless performed by a verified admin.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on updates.
7. **Strict Validation & Size Bounds**: Every string field enforces `.size()` limits, every ID wildcard enforces `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and every create/update checks `hasAll` / `hasOnly` / `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Ticket Create**: Adding `"isSuperVerified": true` -> Rejected by `hasOnly(...)`.
2. **Role Self-Escalation on User Create**: Non-admin creating `/users/{uid}` with `role: "ROLE_ADMIN"` -> Rejected by role restriction.
3. **PII Blanket Read**: User B attempting `get` on `/users/userA` -> Rejected by `isOwner(userId) || isAdmin()`.
4. **Orphaned Ticket Creation**: Creating `/projects/nonexistent/tickets/t1` -> Rejected by parent `exists()` / `get()` check.
5. **Identity Spoofing on Project Create**: Setting `ownerId` to another UID -> Rejected by `data.ownerId == request.auth.uid`.
6. **Unverified Email Admin Spoof**: Matching admin email with `email_verified: false` -> Rejected by `request.auth.token.email_verified == true`.
7. **ID Poisoning**: Document ID > 128 chars or containing spaces/slashes -> Rejected by `isValidId()`.
8. **Audit Log Tampering**: Attempting `update` or `delete` on `/projects/{p}/auditLogs/{id}` -> Rejected by `allow update, delete: if false`.
9. **Terminal Ticket Mutation**: Non-admin attempting to edit a `CLOSED` ticket -> Rejected by terminal lock `existing().status != 'CLOSED'`.
10. **Client Timestamp Forgery**: Creating a ticket with backdated `createdAt` != `request.time` -> Rejected by temporal integrity rule.
11. **Value Poisoning on Update**: Updating `status` to `"HACKED"` or a 2KB string -> Rejected by `isValidTicket(incoming())` wrapping the update block.
12. **Unbounded Member Array**: Creating a project with > 20 `memberIds` -> Rejected by `data.memberIds.size() <= 20`.
