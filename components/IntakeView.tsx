'use client';

import type { ProjectStage, SpecProject } from '@/lib/types';

interface IntakeViewProps {
  project: SpecProject;
  onUpdateProject: (patch: Partial<SpecProject>) => void;
  onContinueToInterview: () => void;
}

const STAGES: ProjectStage[] = [
  'Discovery',
  'Drafting',
  'Client Review',
  'Approved',
  'Handoff Complete',
];

export function IntakeView({
  project,
  onUpdateProject,
  onContinueToInterview,
}: IntakeViewProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight text-balance">
            Project Intake & Scope Brief
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Establish whose work should improve, measurable first-release outcomes, exclusions, and named approval authorities before running client interviews.
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueToInterview}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          Open Guided Interview
        </button>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            01. Identity, Contacts & Stage
          </h2>
          <span className="font-mono tabular-nums text-xs text-slate-500">
            Revision {project.activeRevision}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="intake-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Project Title
            </label>
            <input
              id="intake-title"
              type="text"
              value={project.title}
              onChange={(e) => onUpdateProject({ title: e.target.value })}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-org" className="block text-xs font-semibold text-slate-700 mb-1">
              Organisation
            </label>
            <input
              id="intake-org"
              type="text"
              value={project.organization}
              onChange={(e) => onUpdateProject({ organization: e.target.value })}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-contact" className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Client Contact
            </label>
            <input
              id="intake-contact"
              type="text"
              value={project.clientContact}
              onChange={(e) => onUpdateProject({ clientContact: e.target.value })}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-stage" className="block text-xs font-semibold text-slate-700 mb-1">
              Workflow Stage
            </label>
            <select
              id="intake-stage"
              value={project.stage}
              onChange={(e) => onUpdateProject({ stage: e.target.value as ProjectStage })}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div>
            <label htmlFor="intake-process-owner" className="block text-xs font-semibold text-slate-700 mb-1">
              Client Process Owner
            </label>
            <input
              id="intake-process-owner"
              type="text"
              value={project.processOwner}
              onChange={(e) => onUpdateProject({ processOwner: e.target.value })}
              placeholder="Who owns the day-to-day workflow"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-approver" className="block text-xs font-semibold text-slate-700 mb-1">
              Client Approver
            </label>
            <input
              id="intake-approver"
              type="text"
              value={project.clientApprover}
              onChange={(e) => onUpdateProject({ clientApprover: e.target.value })}
              placeholder="Named authority to approve scope"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-eng-reviewer" className="block text-xs font-semibold text-slate-700 mb-1">
              Engineering Reviewer
            </label>
            <input
              id="intake-eng-reviewer"
              type="text"
              value={project.engineeringReviewer}
              onChange={(e) => onUpdateProject({ engineeringReviewer: e.target.value })}
              placeholder="Engineer who missed interviews"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-slate-900">
          02. Problem, Current Process & Measurable Targets
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="intake-problem" className="block text-xs font-semibold text-slate-700 mb-1">
              Problem Statement
            </label>
            <textarea
              id="intake-problem"
              rows={3}
              value={project.problemStatement}
              onChange={(e) => onUpdateProject({ problemStatement: e.target.value })}
              placeholder="What problem prompted this project and who feels it most?"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-current" className="block text-xs font-semibold text-slate-700 mb-1">
              Current Process
            </label>
            <textarea
              id="intake-current"
              rows={3}
              value={project.currentProcess}
              onChange={(e) => onUpdateProject({ currentProcess: e.target.value })}
              placeholder="How is the work performed today (spreadsheets, email, paper forms)?"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-outcome" className="block text-xs font-semibold text-slate-700 mb-1">
              Expected Outcome
            </label>
            <textarea
              id="intake-outcome"
              rows={3}
              value={project.expectedOutcome}
              onChange={(e) => onUpdateProject({ expectedOutcome: e.target.value })}
              placeholder="What change would make the first release worthwhile?"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-baseline" className="block text-xs font-semibold text-slate-700 mb-1">
              Baseline & Accepted Target
            </label>
            <textarea
              id="intake-baseline"
              rows={3}
              value={project.baselineAndTarget}
              onChange={(e) => onUpdateProject({ baselineAndTarget: e.target.value })}
              placeholder="Observable baseline today and numeric target for Release 1"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-slate-900">
          03. First-Release Scope, Exclusions & Operating Conditions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="intake-scope" className="block text-xs font-semibold text-slate-700 mb-1">
              First-Release Scope (In Scope)
            </label>
            <textarea
              id="intake-scope"
              rows={3}
              value={project.firstReleaseScope}
              onChange={(e) => onUpdateProject({ firstReleaseScope: e.target.value })}
              placeholder="Tasks someone must complete on launch day"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-exclusions" className="block text-xs font-semibold text-slate-700 mb-1">
              Exclusions & Deferred Items
            </label>
            <textarea
              id="intake-exclusions"
              rows={3}
              value={project.exclusions}
              onChange={(e) => onUpdateProject({ exclusions: e.target.value })}
              placeholder="Tasks, teams, or channels that can wait or stay outside the app"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-users" className="block text-xs font-semibold text-slate-700 mb-1">
              Expected User Groups & Locations
            </label>
            <input
              id="intake-users"
              type="text"
              value={project.userGroups}
              onChange={(e) => onUpdateProject({ userGroups: e.target.value })}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-budget" className="block text-xs font-semibold text-slate-700 mb-1">
              Budget, Dates & Known Dependencies
            </label>
            <input
              id="intake-budget"
              type="text"
              value={project.budgetAndTiming}
              onChange={(e) => onUpdateProject({ budgetAndTiming: e.target.value })}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-artifacts" className="block text-xs font-semibold text-slate-700 mb-1">
              Sample Forms, Reports, Screenshots & Policies
            </label>
            <textarea
              id="intake-artifacts"
              rows={2}
              value={project.sampleArtifacts}
              onChange={(e) => onUpdateProject({ sampleArtifacts: e.target.value })}
              placeholder="Redacted examples provided by the client"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="intake-operating" className="block text-xs font-semibold text-slate-700 mb-1">
              Devices, Volume, Speed & Recovery Targets
            </label>
            <textarea
              id="intake-operating"
              rows={2}
              value={project.operatingConstraints}
              onChange={(e) => onUpdateProject({ operatingConstraints: e.target.value })}
              placeholder="Browsers, offline constraints, peak load, p95 response targets, audit/recovery"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="intake-launch" className="block text-xs font-semibold text-slate-700 mb-1">
            Launch, Training & UAT Acceptance Arrangements
          </label>
          <textarea
            id="intake-launch"
            rows={2}
            value={project.launchAndTestingPlan}
            onChange={(e) => onUpdateProject({ launchAndTestingPlan: e.target.value })}
            placeholder="Who tests key workflows with realistic cases, and pre-launch checks"
            className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </section>
    </div>
  );
}
