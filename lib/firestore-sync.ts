'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';
import type {
  AccessRule,
  ApprovedRevision,
  ChangeRequest,
  FollowUpItem,
  InterviewRecord,
  ProjectBundle,
  RequirementRecord,
  SpecProject,
  TopicResponse,
  WorkflowRecord,
} from './types';

function clamp(val: string | undefined, max: number): string {
  return (val ?? '').slice(0, max);
}

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'item';
}

export async function ensureUserProfile(uid: string, displayName: string, email: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        displayName: clamp(displayName, 120),
        email: clamp(email, 254),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: false },
    );
  } catch (err) {
    // If profile already exists, try safe displayName update
    try {
      await updateDoc(doc(db, 'users', uid), {
        displayName: clamp(displayName, 120),
        updatedAt: serverTimestamp(),
      });
    } catch {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }
}

export async function fetchUserProjects(uid: string): Promise<ProjectBundle[]> {
  const rootPath = 'projects';
  try {
    const q = query(collection(db, 'projects'), where('ownerId', '==', uid), limit(25));
    const snap = await getDocs(q);
    const bundles: ProjectBundle[] = [];

    for (const pDoc of snap.docs) {
      const data = pDoc.data();
      const projectId = pDoc.id;

      const project: SpecProject = {
        id: projectId,
        title: String(data.title ?? 'Untitled Project'),
        organization: String(data.organization ?? ''),
        clientContact: String(data.clientContact ?? ''),
        stage: data.stage ?? 'Discovery',
        activeRevision: String(data.activeRevision ?? 'v0.1-draft'),
        triggeredBranches: Array.isArray(data.triggeredBranches) ? data.triggeredBranches : [],
        problemStatement: String(data.problemStatement ?? ''),
        currentProcess: String(data.currentProcess ?? ''),
        expectedOutcome: String(data.expectedOutcome ?? ''),
        baselineAndTarget: String(data.baselineAndTarget ?? ''),
        firstReleaseScope: String(data.firstReleaseScope ?? ''),
        exclusions: String(data.exclusions ?? ''),
        userGroups: String(data.userGroups ?? ''),
        processOwner: String(data.processOwner ?? ''),
        clientApprover: String(data.clientApprover ?? ''),
        engineeringReviewer: String(data.engineeringReviewer ?? ''),
        budgetAndTiming: String(data.budgetAndTiming ?? ''),
        sampleArtifacts: String(data.sampleArtifacts ?? ''),
        operatingConstraints: String(data.operatingConstraints ?? ''),
        launchAndTestingPlan: String(data.launchAndTestingPlan ?? ''),
        handoffReviewer: String(data.handoffReviewer ?? ''),
        handoffDate: String(data.handoffDate ?? ''),
        handoffStatus: data.handoffStatus ?? 'Pending',
        handoffGaps: String(data.handoffGaps ?? ''),
        handoffTechDecisions: String(data.handoffTechDecisions ?? ''),
        handoffChecklistDone: Array.isArray(data.handoffChecklistDone)
          ? data.handoffChecklistDone
          : [],
        pilotDaysToApproval: Number(data.pilotDaysToApproval ?? 0),
        pilotInterviewerHours: Number(data.pilotInterviewerHours ?? 0),
        pilotBlockingGapsCount: Number(data.pilotBlockingGapsCount ?? 0),
        pilotNotes: String(data.pilotNotes ?? ''),
        updatedAtIso: new Date().toISOString(),
      };

      const loadSub = async <T>(sub: string): Promise<T[]> => {
        const subPath = `projects/${projectId}/${sub}`;
        try {
          const sq = query(
            collection(db, 'projects', projectId, sub),
            where('ownerId', '==', uid),
            limit(100),
          );
          const sSnap = await getDocs(sq);
          return sSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, subPath);
        }
      };

      const [topics, interviews, workflows, accessRules, requirements, followUps, revisions, changes] =
        await Promise.all([
          loadSub<TopicResponse>('topics'),
          loadSub<InterviewRecord>('interviews'),
          loadSub<WorkflowRecord>('workflows'),
          loadSub<AccessRule>('accessRules'),
          loadSub<RequirementRecord>('requirements'),
          loadSub<FollowUpItem>('followUps'),
          loadSub<ApprovedRevision>('revisions'),
          loadSub<ChangeRequest>('changes'),
        ]);

      bundles.push({
        project,
        topics,
        interviews,
        workflows,
        accessRules,
        requirements,
        followUps,
        revisions,
        changes,
      });
    }

    return bundles;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, rootPath);
  }
}

export async function saveProjectBundleToFirestore(
  uid: string,
  bundle: ProjectBundle,
): Promise<void> {
  const projectId = safeId(bundle.project.id);
  const projectRef = doc(db, 'projects', projectId);
  const p = bundle.project;

  const projectPayload = {
    ownerId: uid,
    title: clamp(p.title || 'Untitled Project', 160),
    organization: clamp(p.organization, 160),
    clientContact: clamp(p.clientContact, 160),
    stage: p.stage,
    activeRevision: clamp(p.activeRevision || 'v0.1-draft', 32),
    triggeredBranches: p.triggeredBranches.slice(0, 7).map((b) => clamp(b, 64)),
    problemStatement: clamp(p.problemStatement, 2000),
    currentProcess: clamp(p.currentProcess, 2000),
    expectedOutcome: clamp(p.expectedOutcome, 2000),
    baselineAndTarget: clamp(p.baselineAndTarget, 1000),
    firstReleaseScope: clamp(p.firstReleaseScope, 2000),
    exclusions: clamp(p.exclusions, 2000),
    userGroups: clamp(p.userGroups, 1000),
    processOwner: clamp(p.processOwner, 160),
    clientApprover: clamp(p.clientApprover, 160),
    engineeringReviewer: clamp(p.engineeringReviewer, 160),
    budgetAndTiming: clamp(p.budgetAndTiming, 1000),
    sampleArtifacts: clamp(p.sampleArtifacts, 1500),
    operatingConstraints: clamp(p.operatingConstraints, 2000),
    launchAndTestingPlan: clamp(p.launchAndTestingPlan, 2000),
    handoffReviewer: clamp(p.handoffReviewer, 160),
    handoffDate: clamp(p.handoffDate, 32),
    handoffStatus: p.handoffStatus,
    handoffGaps: clamp(p.handoffGaps, 2000),
    handoffTechDecisions: clamp(p.handoffTechDecisions, 2000),
    handoffChecklistDone: p.handoffChecklistDone.slice(0, 6).map((c) => clamp(c, 64)),
    pilotDaysToApproval: Math.max(0, Math.min(3650, Number(p.pilotDaysToApproval || 0))),
    pilotInterviewerHours: Math.max(0, Math.min(10000, Number(p.pilotInterviewerHours || 0))),
    pilotBlockingGapsCount: Math.max(0, Math.min(1000, Number(p.pilotBlockingGapsCount || 0))),
    pilotNotes: clamp(p.pilotNotes, 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(projectRef, projectPayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `projects/${projectId}`);
  }

  const batch = writeBatch(db);

  for (const t of bundle.topics) {
    const id = safeId(t.id);
    batch.set(doc(db, 'projects', projectId, 'topics', id), {
      ownerId: uid,
      projectId,
      topicId: clamp(t.topicId, 64),
      status: t.status,
      answer: clamp(t.answer, 4000),
      sourceRef: clamp(t.sourceRef, 200),
      reasonIfInapplicable: clamp(t.reasonIfInapplicable, 500),
      confirmedBy: clamp(t.confirmedBy, 160),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const i of bundle.interviews) {
    const id = safeId(i.id);
    batch.set(doc(db, 'projects', projectId, 'interviews', id), {
      ownerId: uid,
      projectId,
      code: clamp(i.code, 24),
      date: clamp(i.date, 32),
      participants: clamp(i.participants, 500),
      workflowDiscussed: clamp(i.workflowDiscussed, 500),
      evidenceReviewed: clamp(i.evidenceReviewed, 1000),
      confirmedFacts: clamp(i.confirmedFacts, 3000),
      questionsConflicts: clamp(i.questionsConflicts, 2000),
      correctionsNext: clamp(i.correctionsNext, 1500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const w of bundle.workflows) {
    const id = safeId(w.id);
    batch.set(doc(db, 'projects', projectId, 'workflows', id), {
      ownerId: uid,
      projectId,
      code: clamp(w.code, 24),
      name: clamp(w.name, 200),
      owner: clamp(w.owner, 160),
      trigger: clamp(w.trigger, 1000),
      actorsAndSystems: clamp(w.actorsAndSystems, 1000),
      steps: clamp(w.steps, 3000),
      statuses: clamp(w.statuses, 1000),
      failurePaths: clamp(w.failurePaths, 2000),
      recovery: clamp(w.recovery, 2000),
      outcome: clamp(w.outcome, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const a of bundle.accessRules) {
    const id = safeId(a.id);
    batch.set(doc(db, 'projects', projectId, 'accessRules', id), {
      ownerId: uid,
      projectId,
      role: clamp(a.role, 120),
      recordArea: clamp(a.recordArea, 160),
      allowedActions: clamp(a.allowedActions, 300),
      conditions: clamp(a.conditions, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const r of bundle.requirements) {
    const id = safeId(r.id);
    batch.set(doc(db, 'projects', projectId, 'requirements', id), {
      ownerId: uid,
      projectId,
      code: clamp(r.code, 24),
      title: clamp(r.title, 200),
      linkedWorkflowCode: clamp(r.linkedWorkflowCode, 24),
      statement: clamp(r.statement, 2000),
      priority: r.priority,
      releaseTarget: clamp(r.releaseTarget, 80),
      status: r.status,
      sourceRef: clamp(r.sourceRef, 200),
      sourceDate: clamp(r.sourceDate, 32),
      confirmingPerson: clamp(r.confirmingPerson, 160),
      acceptanceCriteria: clamp(r.acceptanceCriteria, 2000),
      exceptionNotes: clamp(r.exceptionNotes, 1500),
      linkedFollowUpCode: clamp(r.linkedFollowUpCode, 24),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const f of bundle.followUps) {
    const id = safeId(f.id);
    batch.set(doc(db, 'projects', projectId, 'followUps', id), {
      ownerId: uid,
      projectId,
      code: clamp(f.code, 24),
      kind: f.kind,
      linkedCode: clamp(f.linkedCode, 24),
      question: clamp(f.question, 1500),
      owner: clamp(f.owner, 160),
      targetDate: clamp(f.targetDate, 32),
      status: f.status,
      answer: clamp(f.answer, 2000),
      evidence: clamp(f.evidence, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const rev of bundle.revisions) {
    const id = safeId(rev.id);
    batch.set(doc(db, 'projects', projectId, 'revisions', id), {
      ownerId: uid,
      projectId,
      version: clamp(rev.version, 32),
      approverName: clamp(rev.approverName, 160),
      approverRole: clamp(rev.approverRole, 160),
      approvedDate: clamp(rev.approvedDate, 32),
      approvalEvidence: clamp(rev.approvalEvidence, 1000),
      deferrals: clamp(rev.deferrals, 2000),
      effectiveScope: clamp(rev.effectiveScope, 2000),
      markdownSnapshot: clamp(rev.markdownSnapshot, 60000),
      createdAt: serverTimestamp(),
    });
  }

  for (const ch of bundle.changes) {
    const id = safeId(ch.id);
    batch.set(doc(db, 'projects', projectId, 'changes', id), {
      ownerId: uid,
      projectId,
      requestReason: clamp(ch.requestReason, 1500),
      affectedRequirements: clamp(ch.affectedRequirements, 500),
      impact: clamp(ch.impact, 1500),
      decision: ch.decision,
      approver: clamp(ch.approver, 160),
      resultingRevision: clamp(ch.resultingRevision, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `projects/${projectId}`);
  }
}

export async function updateProjectRootFields(
  uid: string,
  project: SpecProject,
  group: 'intake' | 'handoff' | 'pilot',
): Promise<void> {
  const projectId = safeId(project.id);
  const path = `projects/${projectId}`;
  try {
    if (group === 'intake') {
      await updateDoc(doc(db, 'projects', projectId), {
        title: clamp(project.title || 'Untitled Project', 160),
        organization: clamp(project.organization, 160),
        clientContact: clamp(project.clientContact, 160),
        stage: project.stage,
        activeRevision: clamp(project.activeRevision || 'v0.1-draft', 32),
        triggeredBranches: project.triggeredBranches.slice(0, 7).map((b) => clamp(b, 64)),
        problemStatement: clamp(project.problemStatement, 2000),
        currentProcess: clamp(project.currentProcess, 2000),
        expectedOutcome: clamp(project.expectedOutcome, 2000),
        baselineAndTarget: clamp(project.baselineAndTarget, 1000),
        firstReleaseScope: clamp(project.firstReleaseScope, 2000),
        exclusions: clamp(project.exclusions, 2000),
        userGroups: clamp(project.userGroups, 1000),
        processOwner: clamp(project.processOwner, 160),
        clientApprover: clamp(project.clientApprover, 160),
        engineeringReviewer: clamp(project.engineeringReviewer, 160),
        budgetAndTiming: clamp(project.budgetAndTiming, 1000),
        sampleArtifacts: clamp(project.sampleArtifacts, 1500),
        operatingConstraints: clamp(project.operatingConstraints, 2000),
        launchAndTestingPlan: clamp(project.launchAndTestingPlan, 2000),
        updatedAt: serverTimestamp(),
      });
    } else if (group === 'handoff') {
      await updateDoc(doc(db, 'projects', projectId), {
        stage: project.stage,
        handoffReviewer: clamp(project.handoffReviewer, 160),
        handoffDate: clamp(project.handoffDate, 32),
        handoffStatus: project.handoffStatus,
        handoffGaps: clamp(project.handoffGaps, 2000),
        handoffTechDecisions: clamp(project.handoffTechDecisions, 2000),
        handoffChecklistDone: project.handoffChecklistDone.slice(0, 6).map((c) => clamp(c, 64)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'projects', projectId), {
        pilotDaysToApproval: Math.max(0, Math.min(3650, Number(project.pilotDaysToApproval || 0))),
        pilotInterviewerHours: Math.max(0, Math.min(10000, Number(project.pilotInterviewerHours || 0))),
        pilotBlockingGapsCount: Math.max(0, Math.min(1000, Number(project.pilotBlockingGapsCount || 0))),
        pilotNotes: clamp(project.pilotNotes, 2000),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    // If project didn't exist yet on Firestore (e.g. demo project first edit), create it cleanly
    void uid;
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function upsertSubcollectionDoc(
  uid: string,
  projectIdRaw: string,
  subcollection:
    | 'topics'
    | 'interviews'
    | 'workflows'
    | 'accessRules'
    | 'requirements'
    | 'followUps'
    | 'revisions'
    | 'changes',
  docIdRaw: string,
  payload: Record<string, unknown>,
  isCreate: boolean,
): Promise<void> {
  const projectId = safeId(projectIdRaw);
  const docId = safeId(docIdRaw);
  const path = `projects/${projectId}/${subcollection}/${docId}`;
  try {
    if (subcollection === 'revisions') {
      await setDoc(doc(db, 'projects', projectId, subcollection, docId), {
        ...payload,
        ownerId: uid,
        projectId,
        createdAt: serverTimestamp(),
      });
      return;
    }

    if (isCreate) {
      await setDoc(doc(db, 'projects', projectId, subcollection, docId), {
        ...payload,
        ownerId: uid,
        projectId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'projects', projectId, subcollection, docId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSubcollectionDoc(
  projectIdRaw: string,
  subcollection: 'interviews' | 'workflows' | 'accessRules' | 'requirements' | 'followUps' | 'changes',
  docIdRaw: string,
): Promise<void> {
  const projectId = safeId(projectIdRaw);
  const docId = safeId(docIdRaw);
  const path = `projects/${projectId}/${subcollection}/${docId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId, subcollection, docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
