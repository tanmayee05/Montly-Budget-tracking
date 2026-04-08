# Feature Specification: Personal Expense Tracker

**Feature Branch**: `001-expense-tracker`  
**Created**: 2026-03-28  
**Status**: Draft  
**Input**: User description: "I would like to build a Basic expense tracking app (add, view, delete expenses). Track personal expenses with amount, date, category, and description. Simple dashboard showing recent expenses and basic totals. Do not implement user auth, as this is just a personal tracker for myself."

## Clarifications

### Session 2026-03-30 (stack — no new clarify cycle)

- Q: What is the frontend delivery shape? → A: **Dual**: the **existing Next.js App Router** app at repo root **stays** (Server Actions + `/api/categories` unchanged). An **additional** **Vite + React + TypeScript** app under **`spa/`** (see [plan.md](./plan.md) and [tasks.md](./tasks.md) Phase 8) provides the same tracker behavior with **in-browser** validation (shared Zod from `src/server/validation`) and **react-router-dom** routes mirroring `/`, `/add`, `/expenses`, `/budget`, **without** modifying the original Next UI components.

### Session 2026-03-28

- Q: Where should expense records be persisted? → A: **Local-only** — on this device/browser (client-side persistence).
- Q: After an expense is saved, can the user edit fields in place or only delete and re-add? → A: **Edit in place** — user may change amount, date, category, or description after save.
- Q: How should “category” work when adding or editing? → A: **Presets plus custom** — user picks from app-defined defaults and/or enters custom text; one non-empty label stored.
- Q: How many expenses should the dashboard “recent” list show at once? → A: **20** — the **20** most recent expenses by date.
- Q: What minimum accessibility bar should v1 meet? → A: **Keyboard + focus + labels** — keyboard-operable primary flows, visible focus, accessible names for fields and actions.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Record a personal expense (Priority: P1)

As the sole user of the tracker, I want to add an expense with amount, date, category,
and description so that my spending is captured in one place.

**Why this priority**: Without recording expenses, the product delivers no value; this is
the minimum useful slice.

**Independent Test**: Add a single expense with all required fields and confirm it is
accepted and stored; no dashboard or delete flow is required to validate this story.

**Acceptance Scenarios**:

1. **Given** the add-expense flow is available, **When** I enter a valid amount, date,
   category, and description and submit, **Then** the expense is saved and I receive
   clear confirmation.
2. **Given** I am adding an expense, **When** I omit a required field or enter an
   invalid amount, **Then** I see a clear validation message and the expense is not
   saved until corrected.

---

### User Story 2 - Review recent activity and totals (Priority: P2)

As the user, I want a simple dashboard that shows my most recent expenses and basic
totals so I can understand spending at a glance.

**Why this priority**: Viewing and summarizing data turns raw entries into insight; it
builds on P1 but can be tested once at least one expense exists.

**Independent Test**: With sample expenses present, open the dashboard and verify recent
items appear in a sensible order and totals match the stored expenses shown.

**Acceptance Scenarios**:

1. **Given** at least one expense exists, **When** I open the dashboard, **Then** I see
   a list of up to the **20** most recent expenses by date (including amount, date,
   category, and description) and at least one aggregate total (e.g., sum of amounts) that
   matches **all** stored expenses, not only the visible list.
2. **Given** no expenses exist yet, **When** I open the dashboard, **Then** I see an
   empty state that explains there are no expenses yet and how to add one.

---

### User Story 3 - Correct an existing expense (Priority: P3)

As the user, I want to change the amount, date, category, or description of an expense I
already saved so small mistakes do not require delete-and-reentry.

**Why this priority**: Editing is faster than delete-and-add and keeps history coherent;
it builds on P1 and is testable once at least one expense exists.

**Independent Test**: Save an expense, open edit, change one or more fields with valid
values, save, and confirm the dashboard and totals reflect the updated values.

**Acceptance Scenarios**:

1. **Given** an expense exists, **When** I edit it and submit valid values for all
   required fields, **Then** the stored expense updates and the dashboard list and totals
   match the new values.
2. **Given** I am editing an expense, **When** I submit invalid values (e.g., non-positive
   amount), **Then** I see validation feedback and the expense is unchanged until fixed.
3. **Given** I am editing an expense, **When** I cancel or navigate away without saving,
   **Then** no change is applied to the stored expense.

---

### User Story 4 - Remove an expense (Priority: P4)

As the user, I want to delete an expense I no longer need so my records stay accurate.

**Why this priority**: Delete removes bad rows entirely; less frequent than edit but
needed for cleanup.

**Independent Test**: From the list or dashboard, delete one expense and confirm it no
longer appears and totals update accordingly.

**Acceptance Scenarios**:

1. **Given** an expense exists in the list, **When** I choose to delete it and confirm
   the action, **Then** the expense is removed and the dashboard totals and recent list
   reflect the removal.
2. **Given** I start deleting an expense, **When** I cancel or dismiss the confirmation,
   **Then** no expense is removed.

### Edge Cases

- Amount is zero, negative, or not a valid monetary value for the chosen currency rules.
- Date is missing or invalid (e.g., impossible calendar date).
- Category or description exceeds reasonable length limits.
- Category is blank or only whitespace when using custom text (must be rejected with
  validation feedback); preset selection alone satisfies category when chosen.
- More than **20** expenses stored: the dashboard list shows only the **20** most recent
  by date; **totals** still include **all** stored expenses. Browsing or exporting older
  rows beyond that window is **out of scope** for v1 unless added later.
- Concurrent edits from a single user on one device (last action wins is acceptable).
- User clears browser storage or cookies: all locally persisted expenses are lost with no
  in-app recovery in v1.

## Requirements *(mandatory)*

### Constitution & implementation *(mandatory when feature touches app code)*

- Delivery MUST comply with `.specify/memory/constitution.md` **and**
  [plan.md](./plan.md)**: **Principles I, II, and V** apply in full everywhere. **Principles
  III–IV** apply to the **Next.js** **`app/`** tree and existing Server Actions. The
  optional **`spa/`** Vite app follows **plan.md** for client-only UI (shared Zod imports,
  `localStorage`, no server-side expense storage). TypeScript strict mode and security
  rules remain mandatory.

### Functional Requirements

- **FR-001**: The system MUST allow the user to create an expense with **amount**,
  **date**, **category**, and **description**; all four are required unless
  validation rules below define otherwise. **Category** MUST be set using **preset
  categories** defined in the product **and/or** **custom text** entered by the user,
  yielding exactly one **non-empty** stored category label per expense.
- **FR-002**: The system MUST validate amount as a positive monetary value using a single
  currency context for the whole tracker (no multi-currency conversion in scope).
- **FR-003**: The system MUST validate date so only real calendar dates are accepted;
  default entry date MAY be “today” when adding an expense.
- **FR-004**: The system MUST persist expenses **locally on the user’s device** (e.g.,
  browser storage) so they remain available after closing and reopening the app **in the
  same browser profile on the same device** under normal use. Cross-device and
  cross-browser sync is **out of scope**. Loss of data from clearing site storage,
  switching browsers, or device reset is an accepted risk for v1; **import/export backup
  is out of scope** unless added in a later revision.
- **FR-005**: The system MUST provide a dashboard view that lists the **up to 20** most
  recent expenses by **date** (most recent first) and shows each listed expense’s amount,
  date, category, and description.
- **FR-006**: The dashboard MUST show **basic totals**, including at minimum the **sum
  of amounts** for all stored expenses and the **count** of expenses.
- **FR-007**: The system MUST allow the user to **update** an existing expense’s
  **amount**, **date**, **category**, and **description**; the same validation rules as
  creation (FR-001 category rules, FR-002, FR-003) apply. The user MUST be able to cancel
  an edit without persisting changes.
- **FR-008**: The system MUST allow the user to delete an expense with a confirmation
  step before permanent removal.
- **FR-009**: After any **add**, **update**, or **delete**, the dashboard totals and
  recent list MUST stay consistent with stored data.
- **FR-010**: User authentication and multi-user accounts are **out of scope**; the
  experience assumes a single personal user with no login.
- **FR-011**: For **add**, **dashboard**, **edit**, **delete**, and **confirmation**
  interactions, the UI MUST be **usable with keyboard only** (logical focus order,
  standard keys to activate controls). **Keyboard focus** MUST be **visibly**
  distinguishable. Form fields and buttons MUST have **accessible names** (visible
  labels and/or correctly associated programmatic names).

### Key Entities *(include if feature involves data)*

- **Expense**: One spending record for the personal tracker. Attributes: monetary
  **amount**, **date** of the spend, **category** (non-empty label from **preset** and/or
  **custom** entry per Clarifications), **description** (free text), and a stable
  internal identity so it can be listed, **updated**, and deleted.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can add a complete valid expense in under 2 minutes on first use
  (including reading field labels).
- **SC-002**: After adding expenses, the dashboard’s displayed total sum matches the sum
  of the amounts of all stored expenses within the same session (manual spot-check with
  up to 20 entries).
- **SC-003**: At least 90% of attempted adds succeed when inputs follow on-screen
  guidance (measured in usability testing or scripted happy-path checks).
- **SC-004**: Deleting an expense removes it from both the recent list and the
  aggregate total within one refresh or navigation cycle of the dashboard.
- **SC-005**: After editing an expense’s amount, the dashboard’s displayed total sum
  updates to match all stored expenses within one refresh or navigation cycle.
- **SC-006**: When more than **20** expenses exist, the dashboard shows **20** list rows
  (the most recent by date) and the displayed **total sum** still equals the sum of
  **all** stored expense amounts (spot-check with manual totals).
- **SC-007**: Using **keyboard only** (no pointing device), a tester can complete: add one
  valid expense, open the dashboard and identify totals, open edit and save a change, and
  delete an expense with confirmation—without traps that prevent moving focus away.

## Assumptions

- Single currency for all amounts; locale-appropriate formatting is acceptable but no
  exchange rates.
- **Category** UX is **presets plus custom** (per Clarifications): the product ships a
  small **preset** list (exact labels for planning); users MAY also enter **custom**
  text. Managing or renaming presets after launch is **out of scope** for v1 unless
  specified later.
- “Personal tracker for myself” implies no login, no roles, and no shared workspaces;
  data protection expectations are those of a typical single-user app with **local data**,
  not enterprise compliance.
- **Recent list cap** is **20** expenses (per Clarifications): the dashboard shows the
  **20** most recent by date; **totals** always include **all** stored expenses. Date-range
  or category **filters** are **out of scope** for v1 unless added later.
- **Persistence model**: Primary store is **client-local** (per Clarifications). Core
  add/view/**edit**/delete flows SHOULD remain usable **without network** after the app
  shell is available (exact offline behavior is for planning, but server round-trips are
  not required to retain data across sessions on the same device/browser).
- **Accessibility**: v1 follows **keyboard + visible focus + accessible names** (per
  Clarifications and FR-011). A formal **WCAG 2.2 conformance audit or claim** is **out of
  scope** for v1 unless added later.
