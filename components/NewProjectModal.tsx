'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { ProjectBundle } from '@/lib/types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (bundle: ProjectBundle) => void;
}

export function NewProjectModal({ isOpen, onClose, onCreate }: NewProjectModalProps) {
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Project title is required.');
      return;
    }

    const id = `proj-${Date.now().toString(36)}`;
    const newBundle: ProjectBundle = {
      project: {
        id,
        title: title.trim(),
        organization: organization.trim(),
        clientContact: clientContact.trim(),
        stage: 'Discovery',
        activeRevision: 'v0.1-draft',
        triggeredBranches: [],
        problemStatement: problemStatement.trim(),
        currentProcess: '',
        expectedOutcome: '',
        baselineAndTarget: '',
        firstReleaseScope: '',
        exclusions: '',
        userGroups: '',
        processOwner: clientContact.trim(),
        clientApprover: '',
        engineeringReviewer: '',
        budgetAndTiming: '',
        sampleArtifacts: '',
        operatingConstraints: '',
        launchAndTestingPlan: '',
        handoffReviewer: '',
        handoffDate: '',
        handoffStatus: 'Pending',
        handoffGaps: '',
        handoffTechDecisions: '',
        handoffChecklistDone: [],
        pilotDaysToApproval: 0,
        pilotInterviewerHours: 0,
        pilotBlockingGapsCount: 0,
        pilotNotes: '',
        updatedAtIso: new Date().toISOString(),
      },
      topics: [],
      interviews: [],
      workflows: [],
      accessRules: [],
      requirements: [],
      followUps: [],
      revisions: [],
      changes: [],
    };

    onCreate(newBundle);
    setTitle('');
    setOrganization('');
    setClientContact('');
    setProblemStatement('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
    >
      <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-5 shadow-lg">
        <div className="flex items-center justify-between gap-4">
          <h2 id="new-project-modal-title" className="font-display text-lg font-semibold text-slate-900">
            Create New Specification Project
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new project modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-proj-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Project Title *
            </label>
            <input
              id="new-proj-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Clinic Appointment Intake Portal"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-proj-org" className="block text-xs font-semibold text-slate-700 mb-1">
                Client Organisation
              </label>
              <input
                id="new-proj-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Westside Health"
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label htmlFor="new-proj-contact" className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Client Contact
              </label>
              <input
                id="new-proj-contact"
                type="text"
                value={clientContact}
                onChange={(e) => setClientContact(e.target.value)}
                placeholder="e.g. Dr. Maya Lin"
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-proj-problem" className="block text-xs font-semibold text-slate-700 mb-1">
              Initial Problem Summary
            </label>
            <textarea
              id="new-proj-problem"
              rows={3}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="What work needs to improve, and who feels the pain most today?"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
