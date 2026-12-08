import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_PROJECTS } from './playbook-data';
import {
  calculateEvidenceTestability,
  calculateTopicCoverage,
  evaluateHandoffReadiness,
  generateSpecificationMarkdown,
  nextRevisionVersion,
  nextStableId,
} from './spec-metrics';

test('calculateTopicCoverage includes core topics plus triggered branches', () => {
  const meridian = structuredClone(DEMO_PROJECTS[0]);
  // Meridian has 9 core topics + 3 triggered branches = 12 total; 11 confirmed, 1 unanswered (branch-payments)
  const cov = calculateTopicCoverage(meridian);
  assert.equal(cov.total, 12);
  assert.equal(cov.resolved, 11);
  assert.equal(cov.percent, 92);

  // Marking branch-payments as Inapplicable without reason/confirmer must NOT count as resolved
  const payTopic = meridian.topics.find((t) => t.topicId === 'branch-payments')!;
  payTopic.status = 'Inapplicable';
  payTopic.reasonIfInapplicable = '';
  payTopic.confirmedBy = '';
  assert.equal(calculateTopicCoverage(meridian).resolved, 11);

  // Providing both reason and confirming person counts as resolved
  payTopic.reasonIfInapplicable = 'Client uses invoice billing only';
  payTopic.confirmedBy = 'David Chen';
  assert.equal(calculateTopicCoverage(meridian).resolved, 12);
  assert.equal(calculateTopicCoverage(meridian).percent, 100);
});

test('calculateEvidenceTestability requires both sourceRef and acceptanceCriteria on Confirmed Must items', () => {
  const meridian = structuredClone(DEMO_PROJECTS[0]);
  const initial = calculateEvidenceTestability(meridian);
  assert.equal(initial.totalConfirmedMust, 3);
  assert.equal(initial.passing, 3);
  assert.equal(initial.percent, 100);

  meridian.requirements[0].acceptanceCriteria = '   ';
  const afterClear = calculateEvidenceTestability(meridian);
  assert.equal(afterClear.passing, 2);
  assert.equal(afterClear.percent, 67);
});

test('evaluateHandoffReadiness detects open questions, missing approvals, and passes when resolved', () => {
  const meridian = structuredClone(DEMO_PROJECTS[0]);
  const initial = evaluateHandoffReadiness(meridian);
  assert.equal(initial.isReady, false);
  assert.ok(initial.blockers.some((b) => b.includes('Q-007')));
  assert.ok(initial.blockers.some((b) => b.includes('revision snapshot')));

  // Resolve Q-007 and add an approved revision
  meridian.followUps[0].status = 'Resolved';
  meridian.followUps[0].answer = '15 minutes hold; late deposits trigger automatic refund.';
  meridian.revisions.push({
    id: 'rev-1',
    version: 'v1.0',
    approverName: 'David Chen',
    approverRole: 'Operations Director',
    approvedDate: '2026-12-08',
    approvalEvidence: 'Signed recap email',
    deferrals: '',
    effectiveScope: 'Release 1',
    markdownSnapshot: '# Spec',
  });

  const ready = evaluateHandoffReadiness(meridian);
  assert.equal(ready.isReady, true);
  assert.equal(ready.blockers.length, 0);
});

test('nextStableId increments cleanly without collisions', () => {
  assert.equal(nextStableId('REQ', []), 'REQ-001');
  assert.equal(nextStableId('REQ', ['REQ-012', 'REQ-014']), 'REQ-015');
  assert.equal(nextStableId('INT', ['INT-01', 'INT-02'], 2), 'INT-03');
  assert.equal(nextStableId('Q', ['Q-007', 'A-002']), 'Q-008');
});

test('nextRevisionVersion increments minor revision from existing approvals', () => {
  assert.equal(nextRevisionVersion([]), 'v1.0');
  assert.equal(
    nextRevisionVersion([
      {
        id: '1',
        version: 'v1.0',
        approverName: 'David',
        approverRole: 'Ops',
        approvedDate: '2026-12-08',
        approvalEvidence: 'Email',
        deferrals: '',
        effectiveScope: '',
        markdownSnapshot: '',
      },
    ]),
    'v1.1',
  );
});

test('generateSpecificationMarkdown renders all 6 required specification sections', () => {
  const md = generateSpecificationMarkdown(DEMO_PROJECTS[0]);
  assert.match(md, /## 1\. Project and Scope/);
  assert.match(md, /## 2\. Users and Workflow/);
  assert.match(md, /## 3\. Requirements Register/);
  assert.match(md, /## 4\. Data, Artifacts, and Dependencies/);
  assert.match(md, /## 5\. Operating Requirements/);
  assert.match(md, /## 6\. Delivery, Open Decisions, and Approval/);
  assert.match(md, /REQ-012/);
  assert.match(md, /Q-007/);
});
