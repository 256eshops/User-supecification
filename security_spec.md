# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner-Isolated Projects**: Every project document at `/projects/{projectId}` has an immutable `ownerId` matching `request.auth.uid` at creation, and only verified users (`request.auth.token.email_verified == true`) may read, list, create, update, or delete their own projects.
2. **Master Gate Subcollections**: Every subcollection under `/projects/{projectId}` (`topics`, `interviews`, `workflows`, `accessRules`, `requirements`, `followUps`, `revisions`, `changes`) verifies parent project ownership via `get(/databases/$(database)/documents/projects/$(projectId)).data.ownerId == request.auth.uid`, ensuring immediate revocation if a project is deleted or transferred.
3. **Immutable Approved Revisions**: Once an approved specification snapshot is created in `/projects/{projectId}/revisions/{revisionId}`, it cannot be updated or deleted (`allow update, delete: if false;`), preserving exact audit evidence.
4. **PII Isolation**: User emails are stored strictly inside `/users/{userId}` where only `request.auth.uid == userId` may read or write.
5. **Temporal & Structural Integrity**: All `createdAt` fields must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on both creation and update. All string fields enforce explicit `.size()` upper bounds, and bounded arrays (`triggeredBranches <= 7`, `handoffChecklistDone <= 6`) validate element types.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated List**: `list(/projects)` with `auth == null`.
2. **Unverified Email Write**: `create(/projects/p1, { ownerId: uid, ... })` with `auth.token.email_verified == false`.
3. **Identity Spoofing on Create**: `create(/projects/p1, { ownerId: "victim-uid", ... })` as `attacker-uid`.
4. **Shadow / Ghost Field Injection**: `create(/projects/p1, { ownerId: uid, ..., isAdmin: true })`.
5. **Path ID Poisoning**: `create(/projects/invalid$id_with_spaces, ...)` failing `isValidId()`.
6. **Cross-Tenant Subcollection Read**: `get(/projects/victim-proj/requirements/req1)` as `attacker-uid`.
7. **Orphaned Subcollection Create**: `create(/projects/nonexistent/requirements/req1, ...)` where parent project does not exist.
8. **Immutable Owner Mutation**: `update(/projects/p1, { ownerId: "other-uid", updatedAt: serverTimestamp() })`.
9. **Client Timestamp Forgery**: `create(/projects/p1, { ..., createdAt: "2020-01-01T00:00:00Z" })`.
10. **Approved Revision Tampering**: `update(/projects/p1/revisions/rev1, { approverName: "Fake" })` or `delete(/projects/p1/revisions/rev1)`.
11. **Oversized String / Denial-of-Wallet**: `create(/projects/p1/requirements/r1, { ..., statement: "<5000 chars>" })`.
12. **Blanket List Scraping**: `list(/projects)` without scoping `where('ownerId', '==', auth.uid)`.
