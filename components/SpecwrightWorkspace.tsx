'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { DEMO_PROJECTS } from '@/lib/playbook-data';
import { generateSpecificationMarkdown } from '@/lib/spec-metrics';
import {
  deleteSubcollectionDoc,
  fetchUserProjects,
  saveProjectBundleToFirestore,
  updateProjectRootFields,
  upsertSubcollectionDoc,
} from '@/lib/firestore-sync';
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
  WorkspaceSection,
} from '@/lib/types';
import { useFirebaseAuth } from './FirebaseProvider';
import { TopNavBar } from './TopNavBar';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { NewProjectModal } from './NewProjectModal';
import { IntakeView } from './IntakeView';
import { InterviewView } from './InterviewView';
import { WorkflowsView } from './WorkflowsView';
import { RequirementsView } from './RequirementsView';
import { FollowUpLogView } from './FollowUpLogView';
import { SpecificationView } from './SpecificationView';
import { HandoffPilotView } from './HandoffPilotView';

const STORAGE_KEY = 'specwright_projects_v1';
const ACTIVE_PROJECT_KEY = 'specwright_active_project_v1';

const MOBILE_SECTIONS: { id: WorkspaceSection; label: string }[] = [
  { id: 'intake', label: 'Intake' },
  { id: 'interview', label: 'Interview' },
  { id: 'workflows', label: 'Workflows' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'followups', label: 'Follow-ups' },
  { id: 'specification', label: 'Spec' },
  { id: 'handoff', label: 'Handoff' },
];

export function SpecwrightWorkspace() {
  const { user, authReady, authError, signInWithGoogle, signOutUser } = useFirebaseAuth();

  const [projects, setProjects] = useState<ProjectBundle[]>(DEMO_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(DEMO_PROJECTS[0].project.id);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('intake');
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');

  const cloudInitializedUid = useRef<string | null>(null);
  const rootSaveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const subSaveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Hydrate from localStorage + optional ?section= query param
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as ProjectBundle[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProjects(parsed);
            const savedActive = window.localStorage.getItem(ACTIVE_PROJECT_KEY);
            if (savedActive && parsed.some((p) => p.project.id === savedActive)) {
              setActiveProjectId(savedActive);
            } else {
              setActiveProjectId(parsed[0].project.id);
            }
          }
        }
        const params = new URLSearchParams(window.location.search);
        const sec = params.get('section') as WorkspaceSection | null;
        if (sec && MOBILE_SECTIONS.some((s) => s.id === sec)) {
          setActiveSection(sec);
        }
      } catch {
        // Fall back to deterministic seed projects
      } finally {
        if (!cancelled) {
          setHydrated(true);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist locally whenever projects change after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
      window.localStorage.setItem(ACTIVE_PROJECT_KEY, activeProjectId);
    } catch {
      // Ignore quota errors on private browsing
    }
  }, [projects, activeProjectId, hydrated]);

  // Sync with Firestore once when user signs in
  useEffect(() => {
    if (!authReady || !user) {
      cloudInitializedUid.current = null;
      return;
    }
    if (cloudInitializedUid.current === user.uid) return;
    cloudInitializedUid.current = user.uid;

    const uid = user.uid;
    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (cancelled) return [];
        setSyncStatus('syncing');
        return fetchUserProjects(uid);
      })
      .then(async (cloudProjects) => {
        if (cancelled) return;
        if (cloudProjects.length > 0) {
          setProjects(cloudProjects);
          setActiveProjectId(cloudProjects[0].project.id);
          setSyncStatus('synced');
        } else {
          // Seed current local workspace projects into user's Firestore account once
          for (const b of projects) {
            await saveProjectBundleToFirestore(uid, b);
          }
          if (!cancelled) setSyncStatus('synced');
        }
      })
      .catch(() => {
        if (!cancelled) setSyncStatus('local');
      });

    return () => {
      cancelled = true;
    };
    // Intentionally depend only on authReady and user?.uid to avoid re-seeding loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid]);

  const effectiveSyncStatus: 'local' | 'syncing' | 'synced' =
    !authReady || !user ? 'local' : syncStatus;

  const activeBundle =
    projects.find((p) => p.project.id === activeProjectId) ?? projects[0];

  const scheduleProjectRootSync = useCallback(
    (project: SpecProject, group: 'intake' | 'handoff' | 'pilot') => {
      if (!user) return;
      const key = `${project.id}:${group}`;
      if (rootSaveTimers.current[key]) clearTimeout(rootSaveTimers.current[key]);
      setSyncStatus('syncing');
      rootSaveTimers.current[key] = setTimeout(() => {
        void updateProjectRootFields(user.uid, project, group)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('local'));
      }, 1000);
    },
    [user],
  );

  const scheduleSubDocSync = useCallback(
    (
      projectId: string,
      sub:
        | 'topics'
        | 'interviews'
        | 'workflows'
        | 'accessRules'
        | 'requirements'
        | 'followUps'
        | 'changes',
      docId: string,
      payload: Record<string, unknown>,
      isCreate: boolean,
    ) => {
      if (!user) return;
      const key = `${projectId}:${sub}:${docId}`;
      if (subSaveTimers.current[key]) clearTimeout(subSaveTimers.current[key]);
      setSyncStatus('syncing');
      subSaveTimers.current[key] = setTimeout(() => {
        void upsertSubcollectionDoc(user.uid, projectId, sub, docId, payload, isCreate)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('local'));
      }, 800);
    },
    [user],
  );

  const updateActiveBundle = (updater: (prev: ProjectBundle) => ProjectBundle) => {
    setProjects((prev) =>
      prev.map((item) => (item.project.id === activeBundle.project.id ? updater(item) : item)),
    );
  };

  const handleUpdateProject = (
    patch: Partial<SpecProject>,
    group: 'intake' | 'handoff' | 'pilot' = 'intake',
  ) => {
    const updatedProject: SpecProject = {
      ...activeBundle.project,
      ...patch,
      updatedAtIso: new Date().toISOString(),
    };
    updateActiveBundle((b) => ({ ...b, project: updatedProject }));
    scheduleProjectRootSync(updatedProject, group);
  };

  const handleToggleBranch = (branchId: string) => {
    const exists = activeBundle.project.triggeredBranches.includes(branchId);
    const nextBranches = exists
      ? activeBundle.project.triggeredBranches.filter((id) => id !== branchId)
      : [...activeBundle.project.triggeredBranches, branchId];
    handleUpdateProject({ triggeredBranches: nextBranches }, 'intake');
  };

  const handleUpsertTopic = (response: TopicResponse) => {
    const exists = activeBundle.topics.some((t) => t.topicId === response.topicId);
    updateActiveBundle((b) => ({
      ...b,
      topics: exists
        ? b.topics.map((t) => (t.topicId === response.topicId ? response : t))
        : [...b.topics, response],
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'topics',
      response.id,
      {
        topicId: response.topicId,
        status: response.status,
        answer: response.answer,
        sourceRef: response.sourceRef,
        reasonIfInapplicable: response.reasonIfInapplicable,
        confirmedBy: response.confirmedBy,
      },
      !exists,
    );
  };

  const handleAddInterview = (record: InterviewRecord) => {
    updateActiveBundle((b) => ({ ...b, interviews: [...b.interviews, record] }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'interviews',
        record.id,
        {
          code: record.code,
          date: record.date,
          participants: record.participants,
          workflowDiscussed: record.workflowDiscussed,
          evidenceReviewed: record.evidenceReviewed,
          confirmedFacts: record.confirmedFacts,
          questionsConflicts: record.questionsConflicts,
          correctionsNext: record.correctionsNext,
        },
        true,
      );
    }
  };

  const handleUpdateInterview = (record: InterviewRecord) => {
    updateActiveBundle((b) => ({
      ...b,
      interviews: b.interviews.map((i) => (i.id === record.id ? record : i)),
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'interviews',
      record.id,
      {
        date: record.date,
        participants: record.participants,
        workflowDiscussed: record.workflowDiscussed,
        evidenceReviewed: record.evidenceReviewed,
        confirmedFacts: record.confirmedFacts,
        questionsConflicts: record.questionsConflicts,
        correctionsNext: record.correctionsNext,
      },
      false,
    );
  };

  const handleDeleteInterview = (id: string) => {
    updateActiveBundle((b) => ({
      ...b,
      interviews: b.interviews.filter((i) => i.id !== id),
    }));
    if (user) void deleteSubcollectionDoc(activeBundle.project.id, 'interviews', id);
  };

  const handleAddWorkflow = (wf: WorkflowRecord) => {
    updateActiveBundle((b) => ({ ...b, workflows: [...b.workflows, wf] }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'workflows',
        wf.id,
        {
          code: wf.code,
          name: wf.name,
          owner: wf.owner,
          trigger: wf.trigger,
          actorsAndSystems: wf.actorsAndSystems,
          steps: wf.steps,
          statuses: wf.statuses,
          failurePaths: wf.failurePaths,
          recovery: wf.recovery,
          outcome: wf.outcome,
        },
        true,
      );
    }
  };

  const handleUpdateWorkflow = (wf: WorkflowRecord) => {
    updateActiveBundle((b) => ({
      ...b,
      workflows: b.workflows.map((w) => (w.id === wf.id ? wf : w)),
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'workflows',
      wf.id,
      {
        name: wf.name,
        owner: wf.owner,
        trigger: wf.trigger,
        actorsAndSystems: wf.actorsAndSystems,
        steps: wf.steps,
        statuses: wf.statuses,
        failurePaths: wf.failurePaths,
        recovery: wf.recovery,
        outcome: wf.outcome,
      },
      false,
    );
  };

  const handleDeleteWorkflow = (id: string) => {
    updateActiveBundle((b) => ({
      ...b,
      workflows: b.workflows.filter((w) => w.id !== id),
    }));
    if (user) void deleteSubcollectionDoc(activeBundle.project.id, 'workflows', id);
  };

  const handleAddAccessRule = (rule: AccessRule) => {
    updateActiveBundle((b) => ({ ...b, accessRules: [...b.accessRules, rule] }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'accessRules',
        rule.id,
        {
          role: rule.role,
          recordArea: rule.recordArea,
          allowedActions: rule.allowedActions,
          conditions: rule.conditions,
        },
        true,
      );
    }
  };

  const handleUpdateAccessRule = (rule: AccessRule) => {
    updateActiveBundle((b) => ({
      ...b,
      accessRules: b.accessRules.map((a) => (a.id === rule.id ? rule : a)),
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'accessRules',
      rule.id,
      {
        role: rule.role,
        recordArea: rule.recordArea,
        allowedActions: rule.allowedActions,
        conditions: rule.conditions,
      },
      false,
    );
  };

  const handleDeleteAccessRule = (id: string) => {
    updateActiveBundle((b) => ({
      ...b,
      accessRules: b.accessRules.filter((a) => a.id !== id),
    }));
    if (user) void deleteSubcollectionDoc(activeBundle.project.id, 'accessRules', id);
  };

  const handleAddRequirement = (req: RequirementRecord) => {
    updateActiveBundle((b) => ({ ...b, requirements: [...b.requirements, req] }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'requirements',
        req.id,
        {
          code: req.code,
          title: req.title,
          linkedWorkflowCode: req.linkedWorkflowCode,
          statement: req.statement,
          priority: req.priority,
          releaseTarget: req.releaseTarget,
          status: req.status,
          sourceRef: req.sourceRef,
          sourceDate: req.sourceDate,
          confirmingPerson: req.confirmingPerson,
          acceptanceCriteria: req.acceptanceCriteria,
          exceptionNotes: req.exceptionNotes,
          linkedFollowUpCode: req.linkedFollowUpCode,
        },
        true,
      );
    }
  };

  const handleUpdateRequirement = (req: RequirementRecord) => {
    updateActiveBundle((b) => ({
      ...b,
      requirements: b.requirements.map((r) => (r.id === req.id ? req : r)),
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'requirements',
      req.id,
      {
        title: req.title,
        linkedWorkflowCode: req.linkedWorkflowCode,
        statement: req.statement,
        priority: req.priority,
        releaseTarget: req.releaseTarget,
        status: req.status,
        sourceRef: req.sourceRef,
        sourceDate: req.sourceDate,
        confirmingPerson: req.confirmingPerson,
        acceptanceCriteria: req.acceptanceCriteria,
        exceptionNotes: req.exceptionNotes,
        linkedFollowUpCode: req.linkedFollowUpCode,
      },
      false,
    );
  };

  const handleDeleteRequirement = (id: string) => {
    updateActiveBundle((b) => ({
      ...b,
      requirements: b.requirements.filter((r) => r.id !== id),
    }));
    if (user) void deleteSubcollectionDoc(activeBundle.project.id, 'requirements', id);
  };

  const handleAddFollowUp = (item: FollowUpItem) => {
    updateActiveBundle((b) => ({ ...b, followUps: [...b.followUps, item] }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'followUps',
        item.id,
        {
          code: item.code,
          kind: item.kind,
          linkedCode: item.linkedCode,
          question: item.question,
          owner: item.owner,
          targetDate: item.targetDate,
          status: item.status,
          answer: item.answer,
          evidence: item.evidence,
        },
        true,
      );
    }
  };

  const handleUpdateFollowUp = (item: FollowUpItem) => {
    updateActiveBundle((b) => ({
      ...b,
      followUps: b.followUps.map((f) => (f.id === item.id ? item : f)),
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'followUps',
      item.id,
      {
        kind: item.kind,
        linkedCode: item.linkedCode,
        question: item.question,
        owner: item.owner,
        targetDate: item.targetDate,
        status: item.status,
        answer: item.answer,
        evidence: item.evidence,
      },
      false,
    );
  };

  const handleDeleteFollowUp = (id: string) => {
    updateActiveBundle((b) => ({
      ...b,
      followUps: b.followUps.filter((f) => f.id !== id),
    }));
    if (user) void deleteSubcollectionDoc(activeBundle.project.id, 'followUps', id);
  };

  const handleAddChangeRequest = (ch: ChangeRequest) => {
    updateActiveBundle((b) => ({ ...b, changes: [...b.changes, ch] }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'changes',
        ch.id,
        {
          requestReason: ch.requestReason,
          affectedRequirements: ch.affectedRequirements,
          impact: ch.impact,
          decision: ch.decision,
          approver: ch.approver,
          resultingRevision: ch.resultingRevision,
        },
        true,
      );
    }
  };

  const handleUpdateChangeRequest = (ch: ChangeRequest) => {
    updateActiveBundle((b) => ({
      ...b,
      changes: b.changes.map((c) => (c.id === ch.id ? ch : c)),
    }));
    scheduleSubDocSync(
      activeBundle.project.id,
      'changes',
      ch.id,
      {
        affectedRequirements: ch.affectedRequirements,
        impact: ch.impact,
        decision: ch.decision,
        approver: ch.approver,
        resultingRevision: ch.resultingRevision,
      },
      false,
    );
  };

  const handleDeleteChangeRequest = (id: string) => {
    updateActiveBundle((b) => ({
      ...b,
      changes: b.changes.filter((c) => c.id !== id),
    }));
    if (user) void deleteSubcollectionDoc(activeBundle.project.id, 'changes', id);
  };

  const handleApproveRevision = (revision: ApprovedRevision) => {
    const nextProject: SpecProject = {
      ...activeBundle.project,
      activeRevision: revision.version,
      stage: 'Approved',
      updatedAtIso: new Date().toISOString(),
    };
    updateActiveBundle((b) => ({
      ...b,
      project: nextProject,
      revisions: [...b.revisions, revision],
    }));
    if (user) {
      void upsertSubcollectionDoc(
        user.uid,
        activeBundle.project.id,
        'revisions',
        revision.id,
        {
          version: revision.version,
          approverName: revision.approverName,
          approverRole: revision.approverRole,
          approvedDate: revision.approvedDate,
          approvalEvidence: revision.approvalEvidence,
          deferrals: revision.deferrals,
          effectiveScope: revision.effectiveScope,
          markdownSnapshot: revision.markdownSnapshot,
        },
        true,
      );
      void updateProjectRootFields(user.uid, nextProject, 'intake');
    }
  };

  const handleCreateProject = (newBundle: ProjectBundle) => {
    setProjects((prev) => [newBundle, ...prev]);
    setActiveProjectId(newBundle.project.id);
    setActiveSection('intake');
    if (user) {
      setSyncStatus('syncing');
      void saveProjectBundleToFirestore(user.uid, newBundle)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('local'));
    }
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => {
      const remaining = prev.filter((p) => p.project.id !== projectId);
      if (remaining.length > 0 && activeProjectId === projectId) {
        setActiveProjectId(remaining[0].project.id);
      }
      return remaining;
    });
  };

  const handleTopExportSpec = () => {
    setActiveSection('specification');
    const md = generateSpecificationMarkdown(activeBundle);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBundle.project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${activeBundle.project.activeRevision}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50">
        <TopNavBar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onExportSpec={handleTopExportSpec}
        />

        {/* Mobile compact section bar */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 overflow-x-auto flex items-center gap-1.5">
          {MOBILE_SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                activeSection === item.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 flex flex-col lg:flex-row">
          <WorkspaceSidebar
            projects={projects}
            activeProjectId={activeBundle.project.id}
            activeSection={activeSection}
            onSelectProject={setActiveProjectId}
            onSelectSection={setActiveSection}
            onOpenNewProject={() => setIsNewProjectOpen(true)}
            onDeleteProject={handleDeleteProject}
            user={user}
            authReady={authReady}
            authError={authError}
            syncStatus={effectiveSyncStatus}
            onSignIn={signInWithGoogle}
            onSignOut={signOutUser}
          />

          <main id="workspace" className="flex-1 min-w-0 p-6 lg:p-10">
            <div className="max-w-5xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeBundle.project.id}:${activeSection}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeSection === 'intake' && (
                    <IntakeView
                      project={activeBundle.project}
                      onUpdateProject={(patch) => handleUpdateProject(patch, 'intake')}
                      onContinueToInterview={() => setActiveSection('interview')}
                    />
                  )}
                  {activeSection === 'interview' && (
                    <InterviewView
                      bundle={activeBundle}
                      onToggleBranch={handleToggleBranch}
                      onUpsertTopic={handleUpsertTopic}
                      onAddInterview={handleAddInterview}
                      onUpdateInterview={handleUpdateInterview}
                      onDeleteInterview={handleDeleteInterview}
                    />
                  )}
                  {activeSection === 'workflows' && (
                    <WorkflowsView
                      bundle={activeBundle}
                      onAddWorkflow={handleAddWorkflow}
                      onUpdateWorkflow={handleUpdateWorkflow}
                      onDeleteWorkflow={handleDeleteWorkflow}
                      onAddAccessRule={handleAddAccessRule}
                      onUpdateAccessRule={handleUpdateAccessRule}
                      onDeleteAccessRule={handleDeleteAccessRule}
                    />
                  )}
                  {activeSection === 'requirements' && (
                    <RequirementsView
                      bundle={activeBundle}
                      onAddRequirement={handleAddRequirement}
                      onUpdateRequirement={handleUpdateRequirement}
                      onDeleteRequirement={handleDeleteRequirement}
                    />
                  )}
                  {activeSection === 'followups' && (
                    <FollowUpLogView
                      bundle={activeBundle}
                      onAddFollowUp={handleAddFollowUp}
                      onUpdateFollowUp={handleUpdateFollowUp}
                      onDeleteFollowUp={handleDeleteFollowUp}
                      onAddChangeRequest={handleAddChangeRequest}
                      onUpdateChangeRequest={handleUpdateChangeRequest}
                      onDeleteChangeRequest={handleDeleteChangeRequest}
                    />
                  )}
                  {activeSection === 'specification' && (
                    <SpecificationView
                      bundle={activeBundle}
                      onApproveRevision={handleApproveRevision}
                    />
                  )}
                  {activeSection === 'handoff' && (
                    <HandoffPilotView
                      bundle={activeBundle}
                      allProjects={projects}
                      onUpdateProject={handleUpdateProject}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>

        <NewProjectModal
          isOpen={isNewProjectOpen}
          onClose={() => setIsNewProjectOpen(false)}
          onCreate={handleCreateProject}
        />
      </div>
    </MotionConfig>
  );
}
