import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { createInitialSeedDataset } from '../data/seedData';
import { normalizeRole } from '../utils/analytics';
import type {
  AuditLog,
  NotificationItem,
  Project,
  ReleaseSignoff,
  Sprint,
  TestCase,
  Ticket,
  UserRole,
} from '../types/releaseflow.types';

function toIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function clamp(str: string, max: number): string {
  return str.trim().slice(0, max);
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}-${ts}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string,
  defaultRole: UserRole
) {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        displayName: clamp(displayName || 'Engineer', 100),
        email: clamp(email || 'user@releaseflow.internal', 180),
        role: defaultRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return defaultRole;
    }
    const data = snap.data();
    return normalizeRole(String(data.role || defaultRole));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserProjects(uid: string): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        projectKey: String(data.projectKey || 'PRJ'),
        description: String(data.description || ''),
        repositoryUrl: String(data.repositoryUrl || ''),
        webhookUrl: String(data.webhookUrl || ''),
        ownerId: String(data.ownerId || uid),
        memberIds: Array.isArray(data.memberIds) ? data.memberIds : [uid],
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchProjectResources(projectId: string, uid: string) {
  const basePath = `projects/${projectId}`;
  try {
    const [sprintsSnap, ticketsSnap, testsSnap, logsSnap, notifsSnap, signoffsSnap] =
      await Promise.all([
        getDocs(
          query(
            collection(db, 'projects', projectId, 'sprints'),
            where('ownerId', '==', uid),
            limit(30)
          )
        ),
        getDocs(
          query(
            collection(db, 'projects', projectId, 'tickets'),
            where('ownerId', '==', uid),
            limit(100)
          )
        ),
        getDocs(
          query(
            collection(db, 'projects', projectId, 'testCases'),
            where('ownerId', '==', uid),
            limit(100)
          )
        ),
        getDocs(
          query(
            collection(db, 'projects', projectId, 'auditLogs'),
            where('ownerId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(100)
          )
        ).catch(() =>
          getDocs(
            query(
              collection(db, 'projects', projectId, 'auditLogs'),
              where('ownerId', '==', uid),
              limit(100)
            )
          )
        ),
        getDocs(
          query(
            collection(db, 'projects', projectId, 'notifications'),
            where('ownerId', '==', uid),
            limit(50)
          )
        ),
        getDocs(
          query(
            collection(db, 'projects', projectId, 'releaseSignoffs'),
            where('ownerId', '==', uid),
            limit(30)
          )
        ),
      ]);

    const sprints: Sprint[] = sprintsSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        projectId,
        name: String(x.name),
        goal: String(x.goal || ''),
        status: x.status,
        startDate: String(x.startDate),
        endDate: String(x.endDate),
        ownerId: String(x.ownerId),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      };
    });

    const tickets: Ticket[] = ticketsSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        projectId,
        sprintId: String(x.sprintId),
        ticketKey: String(x.ticketKey),
        title: String(x.title),
        description: String(x.description || ''),
        type: x.type,
        priority: x.priority,
        status: x.status,
        assigneeName: String(x.assigneeName),
        assigneeRole: normalizeRole(String(x.assigneeRole || 'ROLE_USER')),
        reporterName: String(x.reporterName),
        prLink: String(x.prLink || ''),
        storyPoints: Number(x.storyPoints || 0),
        ownerId: String(x.ownerId),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      };
    });

    const testCases: TestCase[] = testsSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        projectId,
        sprintId: String(x.sprintId),
        ticketKey: String(x.ticketKey || ''),
        title: String(x.title),
        steps: String(x.steps || ''),
        expectedResult: String(x.expectedResult || ''),
        status: x.status,
        executedBy: String(x.executedBy || ''),
        ownerId: String(x.ownerId),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      };
    });

    const auditLogs: AuditLog[] = logsSnap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          projectId,
          ticketKey: String(x.ticketKey),
          actorName: String(x.actorName),
          actorRole: normalizeRole(String(x.actorRole || 'ROLE_USER')),
          action: String(x.action),
          fieldChanged: String(x.fieldChanged),
          oldValue: String(x.oldValue || ''),
          newValue: String(x.newValue || ''),
          ownerId: String(x.ownerId),
          createdAt: toIso(x.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const notifications: NotificationItem[] = notifsSnap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          projectId,
          ticketKey: String(x.ticketKey),
          severity: x.severity,
          title: String(x.title),
          message: String(x.message),
          recipientRole:
            x.recipientRole === 'ALL'
              ? ('ALL' as const)
              : normalizeRole(String(x.recipientRole || 'ROLE_USER')),
          webhookStatus: String(x.webhookStatus || ''),
          read: Boolean(x.read),
          ownerId: String(x.ownerId),
          createdAt: toIso(x.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const signoffs: ReleaseSignoff[] = signoffsSnap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          projectId,
          sprintId: String(x.sprintId),
          versionTag: String(x.versionTag),
          readinessScore: Number(x.readinessScore || 0),
          decision: x.decision,
          notes: String(x.notes || ''),
          signedBy: String(x.signedBy),
          ownerId: String(x.ownerId),
          createdAt: toIso(x.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return { sprints, tickets, testCases, auditLogs, notifications, signoffs };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, basePath);
  }
}

/**
 * Seeds a compact sample project (<= 10 docs total) on explicit user click
 * so Cloud Firestore workspaces stay quota-efficient.
 */
export async function seedSampleProjectToFirestore(uid: string) {
  const seed = createInitialSeedDataset(uid);
  const project = seed.projects[0];
  const projectId = makeSafeId('proj');
  const sprint = seed.sprints[0];
  const sprintId = makeSafeId('spr');

  const path = `projects/${projectId}`;
  try {
    // 1. Create parent project first so subcollection security rules see it
    await setDoc(doc(db, 'projects', projectId), {
      name: clamp(project.name, 100),
      projectKey: clamp(project.projectKey.toUpperCase(), 12),
      description: clamp(project.description, 600),
      repositoryUrl: clamp(project.repositoryUrl || '', 300),
      webhookUrl: clamp(project.webhookUrl || '', 300),
      ownerId: uid,
      memberIds: [uid],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 2. Batch compact sample records (1 sprint + 4 tickets + 2 test cases + 1 audit log + 1 notification = 9 docs)
    const batch = writeBatch(db);
    batch.set(doc(db, 'projects', projectId, 'sprints', sprintId), {
      projectId,
      name: clamp(sprint.name, 100),
      goal: clamp(sprint.goal, 400),
      status: sprint.status,
      startDate: sprint.startDate,
      endDate: sprint.endDate,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    seed.tickets.slice(0, 4).forEach((t) => {
      const tid = makeSafeId('tkt');
      batch.set(doc(db, 'projects', projectId, 'tickets', tid), {
        projectId,
        sprintId,
        ticketKey: clamp(t.ticketKey, 24),
        title: clamp(t.title, 160),
        description: clamp(t.description, 2000),
        type: t.type,
        priority: t.priority,
        status: t.status,
        assigneeName: clamp(t.assigneeName, 100),
        assigneeRole: t.assigneeRole,
        reporterName: clamp(t.reporterName, 100),
        prLink: clamp(t.prLink, 300),
        storyPoints: Math.max(0, Math.min(100, Math.round(t.storyPoints))),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    seed.testCases.slice(0, 2).forEach((tc) => {
      const tcid = makeSafeId('tc');
      batch.set(doc(db, 'projects', projectId, 'testCases', tcid), {
        projectId,
        sprintId,
        ticketKey: clamp(tc.ticketKey, 24),
        title: clamp(tc.title, 160),
        steps: clamp(tc.steps, 1000),
        expectedResult: clamp(tc.expectedResult, 500),
        status: tc.status,
        executedBy: clamp(tc.executedBy, 100),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    const firstLog = seed.auditLogs[0];
    batch.set(doc(db, 'projects', projectId, 'auditLogs', makeSafeId('log')), {
      projectId,
      ticketKey: clamp(firstLog.ticketKey, 32),
      actorName: clamp(firstLog.actorName, 100),
      actorRole: firstLog.actorRole,
      action: clamp(firstLog.action, 80),
      fieldChanged: clamp(firstLog.fieldChanged, 60),
      oldValue: clamp(firstLog.oldValue, 300),
      newValue: clamp(firstLog.newValue, 300),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });

    const firstNotif = seed.notifications[0];
    batch.set(doc(db, 'projects', projectId, 'notifications', makeSafeId('ntf')), {
      projectId,
      ticketKey: clamp(firstNotif.ticketKey, 32),
      severity: firstNotif.severity,
      title: clamp(firstNotif.title, 140),
      message: clamp(firstNotif.message, 500),
      recipientRole: firstNotif.recipientRole,
      webhookStatus: clamp(firstNotif.webhookStatus, 60),
      read: false,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createProjectDoc(
  uid: string,
  payload: { name: string; projectKey: string; description: string; repositoryUrl: string; webhookUrl: string }
) {
  const projectId = makeSafeId('proj');
  const path = `projects/${projectId}`;
  try {
    await setDoc(doc(db, 'projects', projectId), {
      name: clamp(payload.name, 100),
      projectKey: clamp(payload.projectKey.toUpperCase().replace(/[^A-Z0-9]/g, ''), 12) || 'REL',
      description: clamp(payload.description, 600),
      repositoryUrl: clamp(payload.repositoryUrl, 300),
      webhookUrl: clamp(payload.webhookUrl, 300),
      ownerId: uid,
      memberIds: [uid],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProjectDoc(
  projectId: string,
  updates: Partial<Pick<Project, 'name' | 'description' | 'repositoryUrl' | 'webhookUrl'>>
) {
  const path = `projects/${projectId}`;
  const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) sanitized.name = clamp(updates.name, 100);
  if (updates.description !== undefined) sanitized.description = clamp(updates.description, 600);
  if (updates.repositoryUrl !== undefined) sanitized.repositoryUrl = clamp(updates.repositoryUrl, 300);
  if (updates.webhookUrl !== undefined) sanitized.webhookUrl = clamp(updates.webhookUrl, 300);
  try {
    await updateDoc(doc(db, 'projects', projectId), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectDoc(projectId: string) {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createSprintDoc(
  uid: string,
  projectId: string,
  payload: Omit<Sprint, 'id' | 'projectId' | 'ownerId' | 'createdAt' | 'updatedAt'>
) {
  const sprintId = makeSafeId('spr');
  const path = `projects/${projectId}/sprints/${sprintId}`;
  try {
    await setDoc(doc(db, 'projects', projectId, 'sprints', sprintId), {
      projectId,
      name: clamp(payload.name, 100),
      goal: clamp(payload.goal, 400),
      status: payload.status,
      startDate: clamp(payload.startDate, 32),
      endDate: clamp(payload.endDate, 32),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return sprintId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSprintStatusDoc(
  projectId: string,
  sprintId: string,
  status: Sprint['status']
) {
  const path = `projects/${projectId}/sprints/${sprintId}`;
  try {
    await updateDoc(doc(db, 'projects', projectId, 'sprints', sprintId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createTicketDoc(
  uid: string,
  projectId: string,
  payload: Omit<Ticket, 'id' | 'projectId' | 'ownerId' | 'createdAt' | 'updatedAt'>
) {
  const ticketId = makeSafeId('tkt');
  const path = `projects/${projectId}/tickets/${ticketId}`;
  try {
    await setDoc(doc(db, 'projects', projectId, 'tickets', ticketId), {
      projectId,
      sprintId: payload.sprintId,
      ticketKey: clamp(payload.ticketKey.toUpperCase().replace(/[^A-Z0-9-]/g, ''), 24),
      title: clamp(payload.title, 160),
      description: clamp(payload.description, 2000),
      type: payload.type,
      priority: payload.priority,
      status: payload.status,
      assigneeName: clamp(payload.assigneeName, 100),
      assigneeRole: payload.assigneeRole,
      reporterName: clamp(payload.reporterName, 100),
      prLink: clamp(payload.prLink, 300),
      storyPoints: Math.max(0, Math.min(100, Math.round(payload.storyPoints))),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ticketId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTicketDoc(
  projectId: string,
  ticketId: string,
  updates: Partial<
    Pick<
      Ticket,
      | 'sprintId'
      | 'title'
      | 'description'
      | 'type'
      | 'priority'
      | 'status'
      | 'assigneeName'
      | 'assigneeRole'
      | 'prLink'
      | 'storyPoints'
    >
  >
) {
  const path = `projects/${projectId}/tickets/${ticketId}`;
  const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.sprintId !== undefined) sanitized.sprintId = updates.sprintId;
  if (updates.title !== undefined) sanitized.title = clamp(updates.title, 160);
  if (updates.description !== undefined) sanitized.description = clamp(updates.description, 2000);
  if (updates.type !== undefined) sanitized.type = updates.type;
  if (updates.priority !== undefined) sanitized.priority = updates.priority;
  if (updates.status !== undefined) sanitized.status = updates.status;
  if (updates.assigneeName !== undefined) sanitized.assigneeName = clamp(updates.assigneeName, 100);
  if (updates.assigneeRole !== undefined) sanitized.assigneeRole = updates.assigneeRole;
  if (updates.prLink !== undefined) sanitized.prLink = clamp(updates.prLink, 300);
  if (updates.storyPoints !== undefined) {
    sanitized.storyPoints = Math.max(0, Math.min(100, Math.round(updates.storyPoints)));
  }

  try {
    await updateDoc(doc(db, 'projects', projectId, 'tickets', ticketId), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createAuditLogDoc(
  uid: string,
  projectId: string,
  payload: Omit<AuditLog, 'id' | 'projectId' | 'ownerId' | 'createdAt'>
) {
  const logId = makeSafeId('log');
  const path = `projects/${projectId}/auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'projects', projectId, 'auditLogs', logId), {
      projectId,
      ticketKey: clamp(payload.ticketKey, 32),
      actorName: clamp(payload.actorName, 100),
      actorRole: payload.actorRole,
      action: clamp(payload.action, 80),
      fieldChanged: clamp(payload.fieldChanged, 60),
      oldValue: clamp(payload.oldValue, 300),
      newValue: clamp(payload.newValue, 300),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
    return logId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createNotificationDoc(
  uid: string,
  projectId: string,
  payload: Omit<NotificationItem, 'id' | 'projectId' | 'ownerId' | 'createdAt'>
) {
  const notifId = makeSafeId('ntf');
  const path = `projects/${projectId}/notifications/${notifId}`;
  try {
    await setDoc(doc(db, 'projects', projectId, 'notifications', notifId), {
      projectId,
      ticketKey: clamp(payload.ticketKey, 32),
      severity: payload.severity,
      title: clamp(payload.title, 140),
      message: clamp(payload.message, 500),
      recipientRole: payload.recipientRole,
      webhookStatus: clamp(payload.webhookStatus, 60),
      read: Boolean(payload.read),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
    return notifId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markNotificationReadDoc(projectId: string, notifId: string) {
  const path = `projects/${projectId}/notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'projects', projectId, 'notifications', notifId), {
      read: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createTestCaseDoc(
  uid: string,
  projectId: string,
  payload: Omit<TestCase, 'id' | 'projectId' | 'ownerId' | 'createdAt' | 'updatedAt'>
) {
  const tcId = makeSafeId('tc');
  const path = `projects/${projectId}/testCases/${tcId}`;
  try {
    await setDoc(doc(db, 'projects', projectId, 'testCases', tcId), {
      projectId,
      sprintId: payload.sprintId,
      ticketKey: clamp(payload.ticketKey, 24),
      title: clamp(payload.title, 160),
      steps: clamp(payload.steps, 1000),
      expectedResult: clamp(payload.expectedResult, 500),
      status: payload.status,
      executedBy: clamp(payload.executedBy, 100),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return tcId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTestCaseStatusDoc(
  projectId: string,
  testCaseId: string,
  status: TestCase['status'],
  executedBy: string
) {
  const path = `projects/${projectId}/testCases/${testCaseId}`;
  try {
    await updateDoc(doc(db, 'projects', projectId, 'testCases', testCaseId), {
      status,
      executedBy: clamp(executedBy, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createReleaseSignoffDoc(
  uid: string,
  projectId: string,
  payload: Omit<ReleaseSignoff, 'id' | 'projectId' | 'ownerId' | 'createdAt'>
) {
  const soId = makeSafeId('so');
  const path = `projects/${projectId}/releaseSignoffs/${soId}`;
  try {
    await setDoc(doc(db, 'projects', projectId, 'releaseSignoffs', soId), {
      projectId,
      sprintId: payload.sprintId,
      versionTag: clamp(payload.versionTag, 40),
      readinessScore: Math.max(0, Math.min(100, Math.round(payload.readinessScore))),
      decision: payload.decision,
      notes: clamp(payload.notes, 1000),
      signedBy: clamp(payload.signedBy, 100),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
    return soId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
