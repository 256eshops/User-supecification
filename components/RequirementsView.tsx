'use client';

import { useState } from 'react';
import { Plus, Search, Trash2, Wand2 } from 'lucide-react';
import { calculateEvidenceTestability, nextStableId } from '@/lib/spec-metrics';
import type {
  ProjectBundle,
  RequirementPriority,
  RequirementRecord,
  RequirementStatus,
} from '@/lib/types';

interface RequirementsViewProps {
  bundle: ProjectBundle;
  onAddRequirement: (req: RequirementRecord) => void;
  onUpdateRequirement: (req: RequirementRecord) => void;
  onDeleteRequirement: (id: string) => void;
}

export function RequirementsView({
  bundle,
  onAddRequirement,
  onUpdateRequirement,
  onDeleteRequirement,
}: RequirementsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | RequirementPriority>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequirementStatus>('ALL');

  const [showDraftAssist, setShowDraftAssist] = useState(false);
  const [rawNotes, setRawNotes] = useState('');
  const [draftSourceRef, setDraftSourceRef] = useState('INT-02, note ');
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftError, setDraftError] = useState('');

  // New requirement form state
  const [title, setTitle] = useState('');
  const [linkedWorkflowCode, setLinkedWorkflowCode] = useState(
    bundle.workflows[0]?.code ?? 'WF-01',
  );
  const [statement, setStatement] = useState('');
  const [priority, setPriority] = useState<RequirementPriority>('Must');
  const [status, setStatus] = useState<RequirementStatus>('Draft');
  const [sourceRef, setSourceRef] = useState('');
  const [confirmingPerson, setConfirmingPerson] = useState('');
  const [acceptanceCriteria, setAcceptanceCriteria] = useState('');
  const [exceptionNotes, setExceptionNotes] = useState('');
  const [formError, setFormError] = useState('');

  const testability = calculateEvidenceTestability(bundle);

  const filtered = bundle.requirements.filter((req) => {
    if (priorityFilter !== 'ALL' && req.priority !== priorityFilter) return false;
    if (statusFilter !== 'ALL' && req.status !== statusFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        req.code.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.statement.toLowerCase().includes(q) ||
        req.sourceRef.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !statement.trim()) {
      setFormError('Requirement title and behaviour statement are required.');
      return;
    }
    const code = nextStableId(
      'REQ',
      bundle.requirements.map((r) => r.code),
      3,
    );
    onAddRequirement({
      id: `req-${Date.now().toString(36)}`,
      code,
      title: title.trim(),
      linkedWorkflowCode: linkedWorkflowCode.trim(),
      statement: statement.trim(),
      priority,
      releaseTarget: priority === 'Later' ? 'Phase 2' : 'Release 1',
      status,
      sourceRef: sourceRef.trim(),
      sourceDate: new Date().toISOString().slice(0, 10),
      confirmingPerson: confirmingPerson.trim(),
      acceptanceCriteria: acceptanceCriteria.trim(),
      exceptionNotes: exceptionNotes.trim(),
      linkedFollowUpCode: '',
    });
    setTitle('');
    setStatement('');
    setSourceRef('');
    setConfirmingPerson('');
    setAcceptanceCriteria('');
    setExceptionNotes('');
    setFormError('');
  };

  const handleDraftWithGemini = async () => {
    setDraftError('');
    if (rawNotes.trim().length < 10) {
      setDraftError('Paste at least a short sentence of interview notes first.');
      return;
    }
    setIsDrafting(true);
    try {
      const res = await fetch('/api/draft-requirement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: rawNotes,
          workflowContext: bundle.workflows.map((w) => `${w.code}: ${w.name}`).join('; '),
          sourceRef: draftSourceRef,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDraftError(data.error || 'Unable to generate draft.');
        return;
      }
      const d = data.draft;
      setTitle(d.title || '');
      setStatement(d.statement || '');
      setPriority(d.priority || 'Should');
      setStatus('Draft'); // Playbook Section 8: always treat assisted drafts as Draft for human confirmation
      setSourceRef(draftSourceRef.trim());
      setAcceptanceCriteria(d.acceptanceCriteria || '');
      setExceptionNotes(d.exceptionNotes || '');
      setShowDraftAssist(false);
    } catch {
      setDraftError('Network error while drafting requirement.');
    } finally {
      setIsDrafting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight text-balance">
            Requirements Register
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Write one testable behaviour or quality target per stable ID. Every confirmed first-release Must item requires a source reference and Given/When/Then criteria.
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-xs text-slate-500">Evidence & Testability</div>
            <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
              {testability.passing}/{testability.totalConfirmedMust} ({testability.percent}%)
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowDraftAssist((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            Draft from Notes
          </button>
        </div>
      </div>

      {/* Optional Gemini Assisted Drafting Drawer */}
      {showDraftAssist && (
        <section className="bg-white border border-blue-200 rounded-lg p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900">
              Assisted Requirement Drafting (Creates Draft for Review)
            </h2>
            <p className="text-xs text-slate-600">
              Paste raw client meeting notes below to pre-fill a structured Given/When/Then requirement. Suggested items always start as Draft until verified against the source.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label htmlFor="ai-raw-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                Raw Interview Notes
              </label>
              <textarea
                id="ai-raw-notes"
                rows={3}
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
                placeholder="e.g. Studio manager said if a client cancels more than 48h before session, refund full deposit; within 48h, hold deposit as credit."
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="ai-source-ref" className="block text-xs font-semibold text-slate-700 mb-1">
                  Source Citation
                </label>
                <input
                  id="ai-source-ref"
                  type="text"
                  value={draftSourceRef}
                  onChange={(e) => setDraftSourceRef(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <button
                type="button"
                disabled={isDrafting}
                onClick={handleDraftWithGemini}
                className="w-full px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-60"
              >
                {isDrafting ? 'Drafting...' : 'Generate Draft Fields'}
              </button>
            </div>
          </div>
          {draftError && <p className="text-xs text-red-600">{draftError}</p>}
        </section>
      )}

      {/* Add New Requirement Form */}
      <form
        onSubmit={handleAddSubmit}
        className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-slate-900">
          Add Requirement
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label htmlFor="req-new-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Requirement Title *
            </label>
            <input
              id="req-new-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="e.g. Refund deposit on 48-hour cancellation"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="req-new-wf" className="block text-xs font-semibold text-slate-700 mb-1">
              Workflow
            </label>
            <input
              id="req-new-wf"
              type="text"
              value={linkedWorkflowCode}
              onChange={(e) => setLinkedWorkflowCode(e.target.value)}
              placeholder="WF-01"
              className="w-full text-sm font-mono border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="req-new-prio" className="block text-xs font-semibold text-slate-700 mb-1">
              Priority
            </label>
            <select
              id="req-new-prio"
              value={priority}
              onChange={(e) => setPriority(e.target.value as RequirementPriority)}
              className="w-full text-sm border border-slate-300 rounded-md px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Must">Must</option>
              <option value="Should">Should</option>
              <option value="Later">Later</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label htmlFor="req-new-status" className="block text-xs font-semibold text-slate-700 mb-1">
              Confirmation Status
            </label>
            <select
              id="req-new-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as RequirementStatus)}
              className="w-full text-sm border border-slate-300 rounded-md px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Draft">Draft</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Needs decision">Needs decision</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="req-new-stmt" className="block text-xs font-semibold text-slate-700 mb-1">
              Behaviour or Quality Statement *
            </label>
            <textarea
              id="req-new-stmt"
              rows={2}
              value={statement}
              onChange={(e) => {
                setStatement(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Actor, condition/event, and expected system result"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="req-new-ac" className="block text-xs font-semibold text-slate-700 mb-1">
              Observable Acceptance Criteria (Given / When / Then)
            </label>
            <textarea
              id="req-new-ac"
              rows={2}
              value={acceptanceCriteria}
              onChange={(e) => setAcceptanceCriteria(e.target.value)}
              placeholder="Given..., when..., then..."
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label htmlFor="req-new-src" className="block text-xs font-semibold text-slate-700 mb-1">
              Source Reference
            </label>
            <input
              id="req-new-src"
              type="text"
              value={sourceRef}
              onChange={(e) => setSourceRef(e.target.value)}
              placeholder="e.g. INT-02, note 4"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="req-new-conf" className="block text-xs font-semibold text-slate-700 mb-1">
              Confirming Person
            </label>
            <input
              id="req-new-conf"
              type="text"
              value={confirmingPerson}
              onChange={(e) => setConfirmingPerson(e.target.value)}
              placeholder="e.g. Hannah Reid"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="req-new-exc" className="block text-xs font-semibold text-slate-700 mb-1">
              Exception Handling
            </label>
            <input
              id="req-new-exc"
              type="text"
              value={exceptionNotes}
              onChange={(e) => setExceptionNotes(e.target.value)}
              placeholder="What happens if input fails or times out?"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Save Req
            </button>
          </div>
        </div>
        {formError && <p className="text-xs text-red-600">{formError}</p>}
      </form>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search requirements"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, title, statement, or source..."
            className="w-full text-sm bg-white border border-slate-300 rounded-md pl-9 pr-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-md">
            {(['ALL', 'Must', 'Should', 'Later'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  priorityFilter === p
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p === 'ALL' ? 'All Priorities' : p}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by confirmation status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | RequirementStatus)}
            className="text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Draft">Draft</option>
            <option value="Needs decision">Needs decision</option>
          </select>
        </div>
      </div>

      {/* Requirements List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
          No requirements match the current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const missingEvidence =
              req.priority === 'Must' &&
              req.status === 'Confirmed' &&
              (!req.sourceRef.trim() || !req.acceptanceCriteria.trim());

            return (
              <article
                key={req.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums font-semibold text-blue-700">
                        {req.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-800">{req.priority}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          req.status === 'Confirmed'
                            ? 'text-emerald-700'
                            : req.status === 'Needs decision'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {req.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{req.linkedWorkflowCode || 'General'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Source: {req.sourceRef || 'Unattributed'}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {req.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Priority for ${req.code}`}
                      value={req.priority}
                      onChange={(e) =>
                        onUpdateRequirement({
                          ...req,
                          priority: e.target.value as RequirementPriority,
                        })
                      }
                      className="text-xs font-medium border border-slate-300 rounded-md px-2 py-1 bg-white"
                    >
                      <option value="Must">Must</option>
                      <option value="Should">Should</option>
                      <option value="Later">Later</option>
                    </select>
                    <select
                      aria-label={`Status for ${req.code}`}
                      value={req.status}
                      onChange={(e) =>
                        onUpdateRequirement({
                          ...req,
                          status: e.target.value as RequirementStatus,
                        })
                      }
                      className="text-xs font-medium border border-slate-300 rounded-md px-2 py-1 bg-white"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Needs decision">Needs decision</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteRequirement(req.id)}
                      aria-label={`Delete ${req.code}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {missingEvidence && (
                  <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-1.5">
                    Confirmed Must item requires both a Source Reference and Given/When/Then acceptance criteria.
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Behaviour Statement
                    </label>
                    <textarea
                      rows={3}
                      value={req.statement}
                      onChange={(e) =>
                        onUpdateRequirement({ ...req, statement: e.target.value })
                      }
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Acceptance Criteria (Given / When / Then)
                    </label>
                    <textarea
                      rows={3}
                      value={req.acceptanceCriteria}
                      onChange={(e) =>
                        onUpdateRequirement({ ...req, acceptanceCriteria: e.target.value })
                      }
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Source Reference
                    </label>
                    <input
                      type="text"
                      value={req.sourceRef}
                      onChange={(e) =>
                        onUpdateRequirement({ ...req, sourceRef: e.target.value })
                      }
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirming Person
                    </label>
                    <input
                      type="text"
                      value={req.confirmingPerson}
                      onChange={(e) =>
                        onUpdateRequirement({ ...req, confirmingPerson: e.target.value })
                      }
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Exception / Edge-Case Criteria
                    </label>
                    <input
                      type="text"
                      value={req.exceptionNotes}
                      onChange={(e) =>
                        onUpdateRequirement({ ...req, exceptionNotes: e.target.value })
                      }
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
