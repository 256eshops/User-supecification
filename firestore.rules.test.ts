import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules enforces rules_version 2 and default-deny catch-all', () => {
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}[\s\S]*allow read, write:\s*if false;/);
});

test('firestore.rules validates all blueprint collections and Master Gate', () => {
  const requiredCollections = [
    '/users/{userId}',
    '/projects/{projectId}',
    '/topics/{topicId}',
    '/interviews/{interviewId}',
    '/workflows/{workflowId}',
    '/accessRules/{ruleId}',
    '/requirements/{reqId}',
    '/followUps/{followUpId}',
    '/revisions/{revisionId}',
    '/changes/{changeId}',
  ];
  for (const col of requiredCollections) {
    assert.ok(rules.includes(col), `Missing rule block for ${col}`);
  }
  assert.match(rules, /function isProjectOwner\(projectId\)/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /match \/revisions\/\{revisionId\}[\s\S]*allow update:\s*if false;\s*allow delete:\s*if false;/);
});
