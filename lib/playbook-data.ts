import type {
  BranchTopicDefinition,
  CoreTopicDefinition,
  HandoffCheckDefinition,
  ProjectBundle,
} from './types';

export const INTERVIEW_PACING = [
  { minutes: '0–10 min', focus: 'Problem & goal', prompt: 'What problem prompted this project, and what change makes release 1 worthwhile?' },
  { minutes: '10–35 min', focus: 'Walk through a real case', prompt: 'Think of the last time this work was done. Who started it, what did they do first, and what happened next?' },
  { minutes: '35–50 min', focus: 'Rules & exceptions', prompt: 'What happens if information is missing, rejected, edited simultaneously, or cancelled partway through?' },
  { minutes: '50–60 min', focus: 'Read-back & follow-ups', prompt: 'Read back decisions reached and assign an owner and due date to every open question.' },
] as const;

export const OPENING_QUESTION =
  'Think of the last time this work was done. Who started it, what did they do first, and what happened next?';

export const READBACK_QUESTION =
  'I have the request going to the supervisor once it is submitted. If the supervisor sends it back, who can edit it and where should it go next?';

export const CORE_TOPICS: CoreTopicDefinition[] = [
  {
    id: 'core-problem',
    index: 1,
    title: 'Problem and success',
    questions: [
      'What problem prompted this project? Who feels it most, and what do they do today?',
      'What change would make the first release worthwhile? How do you measure it today, and what target would you accept?',
    ],
    capture: 'Current process, pain point, observable baseline, intended outcome, and verifying person.',
  },
  {
    id: 'core-boundaries',
    index: 2,
    title: 'First release and boundaries',
    questions: [
      'Which tasks must someone be able to complete on launch day?',
      'Which tasks, teams, locations, or channels can wait? What work will people continue to do outside the application?',
    ],
    capture: 'In-scope tasks, exclusions, later requests, expected users/locations, budget or date constraints, and approver.',
  },
  {
    id: 'core-users',
    index: 3,
    title: 'Users, access, and ownership',
    questions: [
      'Who starts, performs, approves, or audits the work?',
      'For each role, what records can they see, create, change, approve, delete, or export? What happens when someone transfers or leaves?',
    ],
    capture: 'Roles, access by action and record group, account lifecycle, delegation, and access decision owner.',
  },
  {
    id: 'core-journeys',
    index: 4,
    title: 'Main journeys and exception paths',
    questions: [
      'Show me a recent case. What starts it, what information must be present, who does each step, and what signals completion?',
      'What happens if information is missing, rejected, edited by two people at once, or cancelled partway through?',
    ],
    capture: 'Trigger, starting conditions, actors, steps, state changes, successful outcome, exception outcomes, and recovery steps.',
  },
  {
    id: 'core-rules',
    index: 5,
    title: 'Business rules and outputs',
    questions: [
      'How do you decide what is valid, who qualifies, which price applies, or who needs to approve it?',
      'Which notices, receipts, reports, or exports do people use? What decision does each one support?',
    ],
    capture: 'Rule owner, calculations and thresholds, exceptions, report fields/filters, recipients, timing, and samples.',
  },
  {
    id: 'core-data',
    index: 6,
    title: 'Data, records, and migration',
    questions: [
      'What records do you create or use? Which details are required, where do they come from, and who can correct them?',
      'Which existing records should move into the new system? How will staff recognise duplicates or verify import accuracy?',
    ],
    capture: 'Record types and relationships, required fields, ownership, sensitive fields, retention/deletion, and migration scope.',
  },
  {
    id: 'core-interfaces',
    index: 7,
    title: 'Interfaces and dependencies',
    questions: [
      'Which outside systems or services must exchange information with the application? Who owns each relationship?',
      'When should they send or receive information? What must staff see or do if a service is delayed, unavailable, or conflicts?',
    ],
    capture: 'System owner, data and direction, timing, success evidence, failure handling, and unresolved access dependencies.',
  },
  {
    id: 'core-devices',
    index: 8,
    title: 'Devices, performance, and continuity',
    questions: [
      'Where will people use the application? Which devices, languages, accessibility needs, or internet conditions matter?',
      'How many people or records should it handle at busy times, and how long could the organisation manage without it?',
      'If data is lost or an account is misused, what must staff be able to restore or investigate?',
    ],
    capture: 'Usage conditions, expected volume, speed/availability targets, offline tasks, audit needs, recovery targets, and tester.',
  },
  {
    id: 'core-launch',
    index: 9,
    title: 'Launch, support, and acceptance',
    questions: [
      'Who will test the key workflows using realistic cases? What result would they accept for each one?',
      'What must happen before launch, including training, data checks, and support? Who decides whether it is ready?',
    ],
    capture: 'Release sequence, launch dependencies, test scenarios and owners, training, support contacts, and approval authority.',
  },
];

export const BRANCH_TOPICS: BranchTopicDefinition[] = [
  {
    id: 'branch-payments',
    triggerLabel: 'Payments or subscriptions',
    questions: [
      'When can the system confirm a payment?',
      'What should happen on a pending, failed, duplicated, or late payment? Who handles refunds and mismatches?',
    ],
  },
  {
    id: 'branch-bookings',
    triggerLabel: 'Bookings or limited stock',
    questions: [
      'When is a resource reserved and released?',
      'If two people want it at once, which request takes priority? Can staff override that rule?',
    ],
  },
  {
    id: 'branch-approvals',
    triggerLabel: 'Approvals or multiple branches',
    questions: [
      'Who approves in each branch?',
      'When can approval be delegated or escalated? Which roles may see records across branches?',
    ],
  },
  {
    id: 'branch-imports',
    triggerLabel: 'Imported records',
    questions: [
      'Which source is authoritative if records conflict?',
      'Which fields need cleaning, and how will someone reconcile counts and sample records after transfer?',
    ],
  },
  {
    id: 'branch-offline',
    triggerLabel: 'Limited connectivity',
    questions: [
      'Which steps should work offline?',
      'What happens when the same record changes on two devices before they reconnect?',
    ],
  },
  {
    id: 'branch-confidential',
    triggerLabel: 'Confidential data',
    questions: [
      'Who needs each sensitive field for their work?',
      'What can be exported, how long should records be retained, and who owns the decision?',
    ],
  },
  {
    id: 'branch-notifications',
    triggerLabel: 'Notifications and external services',
    questions: [
      'What should be sent, to whom, and when?',
      'How will staff know delivery failed or a reply is late? What will they do next?',
    ],
  },
];

export const HANDOFF_CHECKLIST: HandoffCheckDefinition[] = [
  {
    id: 'hc-roles',
    discoveryInput: 'Roles, actions, record ownership, and visibility',
    supportsInDesign: 'Access and permission model, account lifecycle, and audit expectations.',
  },
  {
    id: 'hc-workflows',
    discoveryInput: 'Workflow steps, states, rules, and failure paths',
    supportsInDesign: 'Screen and service responsibilities, state transitions, and error handling.',
  },
  {
    id: 'hc-records',
    discoveryInput: 'Records, relationships, volumes, and migration needs',
    supportsInDesign: 'Data model, storage estimates, migration plan, and controls for record quality.',
  },
  {
    id: 'hc-external',
    discoveryInput: 'External services, data boundaries, and failure handling',
    supportsInDesign: 'Integration contracts, retry and reconciliation behaviour, and issue ownership.',
  },
  {
    id: 'hc-usage',
    discoveryInput: 'Measurable usage, accessibility, and recovery targets',
    supportsInDesign: 'Platform choices, capacity planning, operational design, and verification.',
  },
  {
    id: 'hc-requirements',
    discoveryInput: 'Requirements, priorities, and acceptance criteria',
    supportsInDesign: 'Delivery estimates, implementation sequence, and a test plan linked to requirements.',
  },
];

export const DEMO_PROJECTS: ProjectBundle[] = [
  {
    project: {
      id: 'proj-meridian-studio',
      title: 'Meridian Studio Booking Portal',
      organization: 'Meridian Audio & Rehearsal Ltd',
      clientContact: 'Hannah Reid (Studio Manager)',
      stage: 'Client Review',
      activeRevision: 'v0.9-draft',
      triggeredBranches: ['branch-payments', 'branch-bookings', 'branch-notifications'],
      problemStatement:
        'Booking requests arrive via email and phone, causing double-booked rooms and 3–4 hours per day of manual deposit chasing.',
      currentProcess:
        'Clients email preferred dates; reception checks a shared spreadsheet, emails a payment link manually, and marks the room provisionally held until finance confirms the bank transfer.',
      expectedOutcome:
        'Clients check real-time availability, reserve a studio slot with a verified deposit, and receive an automatic confirmation receipt.',
      baselineAndTarget:
        'Baseline: ~4 double bookings/month and 24h average confirmation time. Target: 0 double bookings on confirmed slots; 95% of availability searches under 2s at peak load.',
      firstReleaseScope:
        'Public availability search, session reservation hold, online deposit payment confirmation, automated email receipt, and reception booking management.',
      exclusions:
        'Recurring monthly retainers, equipment-only rentals without a room, and multi-studio loyalty discounts (deferred to Phase 2).',
      userGroups: 'External clients, Receptionists, Studio Manager, Finance Reviewer.',
      processOwner: 'Hannah Reid (Studio Manager)',
      clientApprover: 'David Chen (Operations Director)',
      engineeringReviewer: 'Marcus Vance (Senior Systems Engineer)',
      budgetAndTiming: 'First release pilot target: 6 weeks; launch ahead of autumn recording bookings.',
      sampleArtifacts: 'Redacted booking spreadsheet (2026-10), Stripe deposit receipt email sample, studio room tariff sheet.',
      operatingConstraints:
        'Desktop web for reception (1280px+), responsive mobile web for external clients. Peak concurrency: ~40 active searches/min on Monday mornings. Availability search must respond within 2 seconds in 95 of 100 searches.',
      launchAndTestingPlan:
        'Hannah Reid and one receptionist will run 10 realistic booking, pending-payment, and cancellation test scenarios in staging before David Chen approves v1.0.',
      handoffReviewer: 'Marcus Vance',
      handoffDate: '2026-12-06',
      handoffStatus: 'Follow-up required',
      handoffGaps: 'Hold expiry window and late-arriving deposit behaviour (Q-007) still need studio manager decision before finalising state expiry job.',
      handoffTechDecisions: 'Idempotent payment webhook handler + optimistic locking on slot hold table (Owner: Marcus Vance).',
      handoffChecklistDone: ['hc-roles', 'hc-records', 'hc-usage', 'hc-requirements'],
      pilotDaysToApproval: 5,
      pilotInterviewerHours: 4.5,
      pilotBlockingGapsCount: 1,
      pilotNotes: 'Guided branch prompts surfaced the pending-payment vs. late-deposit conflict during INT-02 before design began.',
      updatedAtIso: '2026-12-07T16:30:00Z',
    },
    topics: [
      {
        id: 't-1',
        topicId: 'core-problem',
        status: 'Confirmed',
        answer: 'Double-booked rooms and manual deposit reconciliation cost reception 3–4 hours daily.',
        sourceRef: 'INT-01, note 1',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-2',
        topicId: 'core-boundaries',
        status: 'Confirmed',
        answer: 'Release 1 covers single-room bookings and deposit confirmation. Retainers and gear-only rentals wait for Phase 2.',
        sourceRef: 'INT-01, note 3',
        reasonIfInapplicable: '',
        confirmedBy: 'David Chen',
      },
      {
        id: 't-3',
        topicId: 'core-users',
        status: 'Confirmed',
        answer: 'Clients create bookings; Reception manages schedules and exceptions; Studio Manager overrides holds; Finance reconciles payouts.',
        sourceRef: 'INT-01, note 5',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-4',
        topicId: 'core-journeys',
        status: 'Confirmed',
        answer: 'Client picks room and slot -> enters contact details -> receives hold -> completes deposit -> receives confirmed receipt.',
        sourceRef: 'INT-02, note 2',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-5',
        topicId: 'core-rules',
        status: 'Confirmed',
        answer: '25% deposit required to confirm any booking. Weekend tariff adds 15% surcharge.',
        sourceRef: 'INT-02, note 4',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-6',
        topicId: 'core-data',
        status: 'Confirmed',
        answer: 'Bookings, Rooms, Clients, PaymentTransactions. No historical spreadsheet import needed; start fresh from launch date.',
        sourceRef: 'INT-02, note 6',
        reasonIfInapplicable: '',
        confirmedBy: 'David Chen',
      },
      {
        id: 't-7',
        topicId: 'core-interfaces',
        status: 'Confirmed',
        answer: 'Stripe Checkout for deposit collection + transactional email provider for booking receipts.',
        sourceRef: 'INT-02, note 7',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-8',
        topicId: 'core-devices',
        status: 'Confirmed',
        answer: 'Availability search returns results within 2s in 95 of 100 searches at peak Monday morning load.',
        sourceRef: 'INT-02, note 9',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-9',
        topicId: 'core-launch',
        status: 'Confirmed',
        answer: 'Staging UAT with 10 real scenarios owned by Hannah Reid; final sign-off by David Chen.',
        sourceRef: 'INT-02, note 10',
        reasonIfInapplicable: '',
        confirmedBy: 'David Chen',
      },
      {
        id: 't-b-pay',
        topicId: 'branch-payments',
        status: 'Unanswered',
        answer: 'Deposit confirmation flow agreed, but late-arriving payment after hold expiry is still open (Q-007).',
        sourceRef: 'INT-02, note 4',
        reasonIfInapplicable: '',
        confirmedBy: '',
      },
      {
        id: 't-b-book',
        topicId: 'branch-bookings',
        status: 'Confirmed',
        answer: 'First user to initiate checkout receives an active hold; Studio Manager can override or release expired holds.',
        sourceRef: 'INT-02, note 5',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
      {
        id: 't-b-notif',
        topicId: 'branch-notifications',
        status: 'Confirmed',
        answer: 'Receipt sent on Confirmed status; failed email delivery surfaces in reception daily exception queue.',
        sourceRef: 'INT-02, note 8',
        reasonIfInapplicable: '',
        confirmedBy: 'Hannah Reid',
      },
    ],
    interviews: [
      {
        id: 'int-1',
        code: 'INT-01',
        date: '2026-12-01',
        participants: 'Hannah Reid (Studio Manager), David Chen (Ops Director), Alex Patel (Interviewer)',
        workflowDiscussed: 'WF-01 Opening intake, roles, and first-release boundaries',
        evidenceReviewed: '2026-10 studio booking spreadsheet (redacted), Room tariff PDF',
        confirmedFacts: '25% deposit policy; Phase 1 excludes recurring retainers; David Chen is final scope approver.',
        questionsConflicts: 'Need clarity on whether reception can manually extend unpaid holds for corporate clients.',
        correctionsNext: 'Schedule INT-02 with finance/reception to trace a payment exception end-to-end.',
      },
      {
        id: 'int-2',
        code: 'INT-02',
        date: '2026-12-04',
        participants: 'Hannah Reid (Studio Manager), Priya Nair (Reception Lead), Alex Patel (Interviewer)',
        workflowDiscussed: 'WF-01 Reserve and pay for a session (including pending & failed deposit cases)',
        evidenceReviewed: 'Stripe webhook sample payload, client deposit receipt email',
        confirmedFacts: 'Verified deposit moves booking to Confirmed and dispatches receipt; search latency target < 2s at p95.',
        questionsConflicts: 'Q-007 open: How long does an unpaid hold last before release, and what happens if payment arrives late?',
        correctionsNext: 'Hannah to confirm hold expiry minutes by 2026-12-10 before v1.0 approval.',
      },
    ],
    workflows: [
      {
        id: 'wf-1',
        code: 'WF-01',
        name: 'Reserve and pay for a studio session',
        owner: 'Hannah Reid (Studio Manager)',
        trigger: 'Client selects an available room and time slot and submits booking details.',
        actorsAndSystems: 'Client, Receptionist, Studio Manager, Booking Web App, Payment Provider (Stripe), Email Service.',
        steps:
          '1. Client searches room availability by date and duration.\n2. System places an active reservation hold and redirects to deposit checkout.\n3. Payment provider processes the 25% deposit.\n4. On verified deposit webhook, system sets status to Confirmed and dispatches receipt.',
        statuses: 'Available -> Awaiting payment (Active Hold) -> Confirmed | Expired | Cancelled',
        failurePaths:
          'Payment provider reports Pending; payment fails/declined; hold expires before payment settles; two clients select the same slot concurrently.',
        recovery:
          'If Pending, keep Awaiting payment and show pending notice to client. On concurrency conflict, reject second lock with immediate alternative slot suggestions. See Q-007 for late-payment recovery.',
        outcome: 'Booking status is Confirmed, slot is locked from other searches, and receipt email delivery is logged.',
      },
    ],
    accessRules: [
      {
        id: 'acc-1',
        role: 'Client',
        recordArea: 'Own Reservations & Receipts',
        allowedActions: 'Search availability, create reservation, view own booking, cancel within policy',
        conditions: 'Cannot view other clients or studio tariff overrides.',
      },
      {
        id: 'acc-2',
        role: 'Receptionist',
        recordArea: 'All Bookings & Client Contacts',
        allowedActions: 'View, create, reschedule, resend receipt, view payment status',
        conditions: 'Cannot issue refunds or delete financial transaction records.',
      },
      {
        id: 'acc-3',
        role: 'Studio Manager',
        recordArea: 'Bookings, Holds & Room Tariffs',
        allowedActions: 'All reception actions plus override holds, approve refunds, edit room rates',
        conditions: 'All manual overrides write an immutable audit entry.',
      },
    ],
    requirements: [
      {
        id: 'req-1',
        code: 'REQ-012',
        title: 'Confirm booking on verified deposit',
        linkedWorkflowCode: 'WF-01',
        statement:
          'When the payment provider confirms the correct deposit for an active reservation, the system confirms the booking and sends the customer a receipt.',
        priority: 'Must',
        releaseTarget: 'Release 1',
        status: 'Confirmed',
        sourceRef: 'INT-02, note 4',
        sourceDate: '2026-12-04',
        confirmingPerson: 'Hannah Reid (Studio Manager)',
        acceptanceCriteria:
          'Given a pending reservation with an active hold, when the expected deposit is confirmed for that reservation, then its status changes to Confirmed and the customer receives a receipt.',
        exceptionNotes:
          'Given the provider reports Pending, the reservation stays Awaiting payment and the customer sees that payment is pending.',
        linkedFollowUpCode: 'Q-007',
      },
      {
        id: 'req-2',
        code: 'REQ-013',
        title: 'Prevent concurrent double booking on slot hold',
        linkedWorkflowCode: 'WF-01',
        statement:
          'When two clients attempt to reserve the same room and overlapping time window simultaneously, the system grants an active hold only to the first request committed and notifies the second user.',
        priority: 'Must',
        releaseTarget: 'Release 1',
        status: 'Confirmed',
        sourceRef: 'INT-02, note 5',
        sourceDate: '2026-12-04',
        confirmingPerson: 'Hannah Reid (Studio Manager)',
        acceptanceCriteria:
          'Given two concurrent reservation requests for Room A on 14:00–17:00, when the first request acquires the active hold, then the second request is rejected with a slot-unavailable message and no duplicate reservation is created.',
        exceptionNotes: 'Staff with Studio Manager role may manually override or release an expired hold.',
        linkedFollowUpCode: '',
      },
      {
        id: 'req-3',
        code: 'REQ-014',
        title: 'Availability search response time target',
        linkedWorkflowCode: 'WF-01',
        statement:
          'The availability search returns matching open room slots within 2 seconds in 95 of 100 searches under agreed peak Monday load (40 searches/minute).',
        priority: 'Must',
        releaseTarget: 'Release 1',
        status: 'Confirmed',
        sourceRef: 'INT-02, note 9',
        sourceDate: '2026-12-04',
        confirmingPerson: 'Hannah Reid (Studio Manager)',
        acceptanceCriteria:
          'Given peak simulated load of 40 concurrent availability queries per minute on desktop and mobile browsers, when 100 consecutive searches run, then at least 95 complete in <= 2000ms.',
        exceptionNotes: 'If search exceeds 5 seconds due to database timeout, display a retry prompt rather than partial availability.',
        linkedFollowUpCode: '',
      },
    ],
    followUps: [
      {
        id: 'fu-1',
        code: 'Q-007',
        kind: 'Question',
        linkedCode: 'REQ-012',
        question: 'How long does an unpaid hold last, and what should staff do if money arrives after expiry?',
        owner: 'Hannah Reid (Studio Manager)',
        targetDate: '2026-12-10',
        status: 'Open',
        answer: '',
        evidence: '',
      },
      {
        id: 'fu-2',
        code: 'A-002',
        kind: 'Assumption',
        linkedCode: 'WF-01',
        question: 'Reception will handle manual partial refunds directly inside the Stripe dashboard for Release 1.',
        owner: 'David Chen (Operations Director)',
        targetDate: '2026-12-08',
        status: 'Resolved',
        answer: 'Confirmed: Release 1 does not require automated refund initiation inside the portal.',
        evidence: 'INT-01, note 6 (David Chen)',
      },
    ],
    revisions: [],
    changes: [],
  },
  {
    project: {
      id: 'proj-northgate-field',
      title: 'Northgate Field Maintenance Intake',
      organization: 'Northgate Facilities Group',
      clientContact: 'Claire Brooks (Operations Lead)',
      stage: 'Discovery',
      activeRevision: 'v0.3-draft',
      triggeredBranches: ['branch-approvals', 'branch-offline', 'branch-imports'],
      problemStatement:
        'Field technicians write inspection issues on paper slips and transcribe them at the depot, losing photos and delaying urgent work orders.',
      currentProcess:
        'Technicians carry paper clipboards, photograph faults on personal phones, and email the dispatcher at shift end.',
      expectedOutcome:
        'Technicians log faults on tablets directly at the site—even in basement plant rooms without signal—and sync to dispatch automatically.',
      baselineAndTarget:
        'Baseline: 18% of paper work orders require callback clarification. Target: < 3% missing-detail callbacks and same-shift dispatch sync.',
      firstReleaseScope:
        'Mobile tablet fault intake, offline queue sync, supervisor approval for jobs > £500, and legacy asset list import.',
      exclusions:
        'Automated parts purchasing and subcontractor invoicing (Phase 2).',
      userGroups: 'Field Technicians, Depot Dispatchers, Branch Supervisors.',
      processOwner: 'Claire Brooks (Operations Lead)',
      clientApprover: 'Claire Brooks (Operations Lead)',
      engineeringReviewer: 'Unassigned',
      budgetAndTiming: 'Pilot discovery underway (Week 1).',
      sampleArtifacts: 'Paper inspection checklist v4, legacy Excel asset register (4,200 rows).',
      operatingConstraints: 'Rugged Android tablets used offline in plant rooms; sync when returning to 4G/depot Wi-Fi.',
      launchAndTestingPlan: 'Field trial with 4 technicians in North Depot.',
      handoffReviewer: '',
      handoffDate: '',
      handoffStatus: 'Pending',
      handoffGaps: '',
      handoffTechDecisions: '',
      handoffChecklistDone: [],
      pilotDaysToApproval: 0,
      pilotInterviewerHours: 1.5,
      pilotBlockingGapsCount: 0,
      pilotNotes: 'Second pilot case testing offline sync + multi-branch approval branches.',
      updatedAtIso: '2026-12-05T11:00:00Z',
    },
    topics: [
      {
        id: 'nt-1',
        topicId: 'core-problem',
        status: 'Confirmed',
        answer: 'Paper forms delay urgent repairs and separate fault photos from asset IDs.',
        sourceRef: 'INT-01, note 2',
        reasonIfInapplicable: '',
        confirmedBy: 'Claire Brooks',
      },
      {
        id: 'nt-2',
        topicId: 'core-boundaries',
        status: 'Confirmed',
        answer: 'Release 1 covers fault intake, offline queue, and supervisor sign-off over £500.',
        sourceRef: 'INT-01, note 4',
        reasonIfInapplicable: '',
        confirmedBy: 'Claire Brooks',
      },
    ],
    interviews: [
      {
        id: 'nint-1',
        code: 'INT-01',
        date: '2026-12-05',
        participants: 'Claire Brooks (Operations Lead), Samira Ali (Senior Tech), Alex Patel (Interviewer)',
        workflowDiscussed: 'WF-01 Log site inspection fault offline',
        evidenceReviewed: 'Paper fault slip v4, Excel asset export',
        confirmedFacts: 'Jobs over £500 require branch supervisor approval before parts dispatch.',
        questionsConflicts: 'Unclear how duplicate edits on the same asset offline should merge.',
        correctionsNext: 'Interview North Depot supervisor on escalation rules.',
      },
    ],
    workflows: [
      {
        id: 'nwf-1',
        code: 'WF-01',
        name: 'Log site inspection fault offline',
        owner: 'Samira Ali (Senior Tech)',
        trigger: 'Technician discovers equipment fault during scheduled site check.',
        actorsAndSystems: 'Field Technician, Branch Supervisor, Tablet App, Asset Register.',
        steps:
          '1. Technician scans or searches asset ID.\n2. Captures severity, notes, and photo locally.\n3. App queues record offline and syncs when connectivity returns.\n4. Jobs estimated > £500 route to Branch Supervisor approval.',
        statuses: 'Queued Offline -> Synced -> Pending Approval -> Dispatched',
        failurePaths: 'Asset ID missing from local cache; sync conflict on same work order.',
        recovery: 'Allow temporary unlinked asset note flagged for dispatcher reconciliation.',
        outcome: 'Work order visible to depot dispatcher with attached photo and asset reference.',
      },
    ],
    accessRules: [
      {
        id: 'nacc-1',
        role: 'Field Technician',
        recordArea: 'Assigned Inspections & Faults',
        allowedActions: 'Create fault, attach photo, edit queued offline drafts',
        conditions: 'Cannot approve jobs over £500 or delete submitted work orders.',
      },
    ],
    requirements: [
      {
        id: 'nreq-1',
        code: 'REQ-001',
        title: 'Queue fault intake while offline',
        linkedWorkflowCode: 'WF-01',
        statement:
          'When a technician submits a fault record without network connectivity, the app saves the payload and photos locally and uploads them automatically once connectivity resumes.',
        priority: 'Must',
        releaseTarget: 'Release 1',
        status: 'Draft',
        sourceRef: 'INT-01, note 3',
        sourceDate: '2026-12-05',
        confirmingPerson: 'Claire Brooks',
        acceptanceCriteria:
          'Given the tablet is in airplane mode, when the technician submits a fault with 2 photos, then it appears in the Outbox queue and syncs automatically within 30 seconds of reconnecting.',
        exceptionNotes: 'If upload fails after 3 retries, surface an explicit retry banner on the Outbox row.',
        linkedFollowUpCode: 'Q-001',
      },
    ],
    followUps: [
      {
        id: 'nfu-1',
        code: 'Q-001',
        kind: 'Question',
        linkedCode: 'REQ-001',
        question: 'If two technicians edit the same existing work order offline, should last-write-wins apply or should the dispatcher resolve a conflict?',
        owner: 'Claire Brooks (Operations Lead)',
        targetDate: '2026-12-12',
        status: 'Open',
        answer: '',
        evidence: '',
      },
    ],
    revisions: [],
    changes: [],
  },
];
