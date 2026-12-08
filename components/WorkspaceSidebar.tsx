'use client';

import {
  CheckSquare,
  ClipboardList,
  Cloud,
  FileText,
  GitBranch,
  HelpCircle,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  calculateEvidenceTestability,
  calculateTopicCoverage,
} from '@/lib/spec-metrics';
import type { ProjectBundle, WorkspaceSection } from '@/lib/types';
import type { User } from 'firebase/auth';

interface WorkspaceSidebarProps {
  projects: ProjectBundle[];
  activeProjectId: string;
  activeSection: WorkspaceSection;
  onSelectProject: (projectId: string) => void;
  onSelectSection: (section: WorkspaceSection) => void;
  onOpenNewProject: () => void;
  onDeleteProject: (projectId: string) => void;
  user: User | null;
  authReady: boolean;
  authError: string | null;
  syncStatus: 'local' | 'syncing' | 'synced';
  onSignIn: () => void;
  onSignOut: () => void;
}

const SECTION_NAV: {
  id: WorkspaceSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'intake', label: '01. Project Intake', icon: ClipboardList },
  { id: 'interview', label: '02. Guided Interview', icon: MessageSquare },
  { id: 'workflows', label: '03. Workflows & Access', icon: GitBranch },
  { id: 'requirements', label: '04. Requirements Register', icon: CheckSquare },
  { id: 'followups', label: '05. Follow-up & Decisions', icon: HelpCircle },
  { id: 'specification', label: '06. Client Specification', icon: FileText },
  { id: 'handoff', label: '07. Handoff & Pilot', icon: Cloud },
];

export function WorkspaceSidebar({
  projects,
  activeProjectId,
  activeSection,
  onSelectProject,
  onSelectSection,
  onOpenNewProject,
  onDeleteProject,
  user,
  authReady,
  authError,
  syncStatus,
  onSignIn,
  onSignOut,
}: WorkspaceSidebarProps) {
  const activeBundle = projects.find((p) => p.project.id === activeProjectId) ?? projects[0];
  const coverage = activeBundle ? calculateTopicCoverage(activeBundle) : { resolved: 0, total: 9, percent: 0 };
  const testability = activeBundle
    ? calculateEvidenceTestability(activeBundle)
    : { passing: 0, totalConfirmedMust: 0, percent: 0 };
  const openCount = activeBundle
    ? activeBundle.followUps.filter((f) => f.status === 'Open').length
    : 0;

  return (
    <aside className="w-full lg:w-[260px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto">
      <div className="p-4 border-b border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="active-project-select"
            className="text-xs font-semibold text-slate-500"
          >
            Active Project
          </label>
          <button
            type="button"
            onClick={onOpenNewProject}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1.5 py-0.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Project
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            id="active-project-select"
            value={activeProjectId}
            onChange={(e) => onSelectProject(e.target.value)}
            className="w-full text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-md px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {projects.map((p) => (
              <option key={p.project.id} value={p.project.id}>
                {p.project.title}
              </option>
            ))}
          </select>
          {projects.length > 1 && activeBundle && (
            <button
              type="button"
              onClick={() => onDeleteProject(activeBundle.project.id)}
              aria-label={`Delete project ${activeBundle.project.title}`}
              title={`Delete project ${activeBundle.project.title}`}
              className="p-2 text-slate-400 hover:text-red-600 border border-slate-200 rounded-md hover:border-red-200 transition-colors shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {activeBundle && (
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{activeBundle.project.stage}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{activeBundle.project.activeRevision}</span>
          </div>
        )}
      </div>

      <nav aria-label="Specification stages" className="hidden lg:block p-3 space-y-1 flex-1">
        {SECTION_NAV.map((item) => {
          const Icon = item.icon;
          const isCurrent = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isCurrent
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'followups' && openCount > 0 && (
                <span className="font-mono tabular-nums text-xs text-amber-700 font-semibold shrink-0">
                  {openCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="lg:hidden px-4 py-2.5 bg-slate-50/80 border-t border-slate-200 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-mono tabular-nums text-slate-700">
          <span>Topics {coverage.resolved}/{coverage.total}</span>
          <span aria-hidden="true">·</span>
          <span>Musts {testability.passing}/{testability.totalConfirmedMust}</span>
        </div>
        {authReady && (
          user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="text-xs font-medium text-slate-700 underline whitespace-nowrap shrink-0"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0"
            >
              Sign in
            </button>
          )
        )}
      </div>

      <div className="hidden lg:block p-4 border-t border-slate-200 space-y-3 bg-slate-50/70">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Topic Coverage</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {coverage.resolved}/{coverage.total} ({coverage.percent}%)
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Testable Musts</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {testability.passing}/{testability.totalConfirmedMust} ({testability.percent}%)
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Open Decisions</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                openCount > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {openCount}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-2">
          {!authReady ? (
            <p className="text-xs text-slate-500">Checking workspace sync...</p>
          ) : user ? (
            <div className="space-y-2">
              <div className="text-xs text-slate-700 truncate">
                Signed in as <span className="font-medium">{user.displayName || user.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  {syncStatus === 'syncing'
                    ? 'Saving to cloud...'
                    : syncStatus === 'synced'
                      ? 'Synced to Firestore'
                      : 'Local mode'}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 leading-relaxed">
                Saved locally in this browser. Sign in to sync projects across sessions.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                Sign in with Google
              </button>
              {authError && <p className="text-xs text-red-600">{authError}</p>}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
