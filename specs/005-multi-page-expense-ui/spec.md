# Feature Specification: Multi-page expense experience

**Feature Branch**: `005-multi-page-expense-ui`  
**Created**: 2026-03-28  
**Status**: Draft  
**Input**: User description: split the expense app into separate primary screens with dedicated addresses: dashboard home, full expense list with filters, dedicated add-expense flow, dedicated budget management; keep the same data rules and Indian Rupees; avoid cramming all widgets onto one screen.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dashboard at a glance (Priority: P1)

As someone tracking spending, I want a **home overview** so I can see **recent activity**, **how much I have spent this month in ₹**, and **whether I am within budget or overspending** without wading through the full ledger.

**Why this priority**: The dashboard is the default entry—it must answer “how am I doing?” immediately.

**Independent Test**: Open the home address; confirm only **summary-style** information plus **recent expenses** appear—no full ledger, no budget-editing form, and no add-expense form on this screen.

**Acceptance Scenarios**:

1. **Given** I open the home address, **When** the page loads, **Then** I see **recent expenses** (a bounded, readable slice, not the entire history).
2. **Given** expenses exist for the current month, **When** I view the home address, **Then** I see **total monthly spending in Indian Rupees (₹)** as a clear summary figure.
3. **Given** a monthly budget plan exists, **When** I view the home address, **Then** I see **budget remaining** and a clear **overspending indicator** when spending exceeds the planned total.
4. **Given** no budget plan is set yet, **When** I view the home address, **Then** I see an **understandable empty or guidance state** for budget (not a broken layout), still showing recent expenses and monthly spend if applicable.

---

### User Story 2 - Browse and manage all expenses (Priority: P2)

As a user, I want a **dedicated expense list** where I can see **all** (or paginated/filtered) entries, **filter by category**, and **delete** items—without dashboard summary cards cluttering this view.

**Why this priority**: Task-focused users need a clean workspace for review and cleanup.

**Independent Test**: Open the list address; confirm **full list behavior**, **category filtering**, and **delete** are available, and **dashboard-style summary widgets** (totals strip, budget KPI strip, spend-mix chart, etc.) are **not** shown on this page.

**Acceptance Scenarios**:

1. **Given** I open the list address, **When** I scroll the page, **Then** I see the **expense list** as the main content (not replaced by dashboard widgets).
2. **Given** multiple categories exist, **When** I choose a **category filter**, **Then** the list shows **only** expenses in that category (or an explicit empty state if none).
3. **Given** I select “all categories” (or clear the filter), **When** the list refreshes, **Then** I see expenses across categories again.
4. **Given** I choose **delete** on an expense, **When** I confirm if a confirmation is required, **Then** that expense is **removed** from stored data and the list updates.

---

### User Story 3 - Add an expense in a focused flow (Priority: P3)

As a user, I want a **dedicated add-expense screen** with **amount, date, category, and description** so I can enter a transaction without distraction.

**Why this priority**: Frequent action deserves a focused layout and clear fields.

**Independent Test**: Open the add address; complete fields and save; expense appears in storage and surfaces on list/dashboard as today.

**Acceptance Scenarios**:

1. **Given** I open the add address, **When** I view the form, **Then** I see fields for **amount (₹)**, **date**, **category**, and **description** (and any existing preset/custom category behavior the product already supports).
2. **Given** I submit valid data, **When** save succeeds, **Then** I get **clear success feedback** and can continue (e.g. stay or navigate—product default).
3. **Given** I submit invalid data, **When** validation fails, **Then** I see **field-level or actionable messages** consistent with current product behavior.

---

### User Story 4 - Plan and adjust the budget (Priority: P4)

As a user, I want a **dedicated budget screen** to **see my current monthly plan in ₹** and **update** category (or total) allocations the product already supports.

**Why this priority**: Budget setup is infrequent but must not compete with daily list/add flows.

**Independent Test**: Open the budget address; view current plan; change values and save; dashboard and math reflect the same rules as before.

**Acceptance Scenarios**:

1. **Given** I open the budget address, **When** the page loads, **Then** I see the **current budget plan** expressed in **₹** (aligned with existing category-budget model).
2. **Given** I edit planned amounts, **When** I save, **Then** the plan **persists** and other screens that depend on it stay consistent.
3. **Given** no plan is set, **When** I open the budget address, **Then** I see **guidance** to set a plan (not an error-only blank screen).

---

### Edge Cases

- **No expenses**: List and recent areas show **helpful empty states**; totals show **zero** where appropriate.
- **Filter matches nothing**: User sees an **explicit “no results”** state, not an empty chrome.
- **Very long descriptions / many categories**: List remains **usable** (readable truncation or wrapping without breaking layout).
- **Concurrent edits in another tab**: Last write wins per existing storage behavior (no new sync requirement).
- **Navigation**: User can reach **list, add, budget, and home** from global navigation or equivalent without dead ends.

## Requirements *(mandatory)*

### Constitution & implementation *(mandatory when feature touches app code)*

- Delivery MUST comply with `.specify/memory/constitution.md` (clean modular presentation logic, sensible component boundaries, accessibility expectations, and security rules for client-facing work). If the spec cannot meet a rule, call it out explicitly for plan/design resolution.

### Functional Requirements

- **FR-001**: The product MUST expose **four distinct primary experiences** at these **addresses**: **`/`** (dashboard home), **`/expenses`** (full list), **`/add`** (add expense), and **`/budget`** (budget plan).
- **FR-002**: The **home (dashboard)** experience MUST show **recent expenses**, **total monthly spending in ₹**, and **budget remaining** with an **overspending indicator** when applicable, using **summary-style** presentation only.
- **FR-003**: The **home (dashboard)** experience MUST **NOT** include the **full expense ledger**, the **add-expense form**, or the **budget editing** form as primary inline content (shortcuts/links to those areas are allowed).
- **FR-004**: The **expense list** experience MUST show the **full list** (with the product’s existing approach to ordering, e.g. by date) and MUST **NOT** include **dashboard summary widgets** (e.g. monthly KPI strip, spend-mix chart, budget planner panel) as part of that page’s main content.
- **FR-005**: The **expense list** experience MUST support **filtering by category** and **deleting** expenses, with **clear affordances** for both.
- **FR-006**: The **add expense** experience MUST be a **focused screen** collecting **amount**, **date**, **category**, and **description**, preserving existing validation and currency rules (**₹**, no conversion).
- **FR-007**: The **budget** experience MUST allow **viewing** the current plan in **₹** and **saving updates** using the **same budget model** the product already uses (e.g. category allocations summing to a monthly total)—no new business rules unless a gap is discovered and documented as follow-up.
- **FR-008**: **Persistence** MUST remain **browser-local** as today (same storage keys and record shapes unless a separate migration feature is specified); **no authentication** is required.
- **FR-009**: **Visual consistency**: Recurring patterns (**cards**, **badges/labels for categories**, **primary/secondary/destructive actions**, **list rows**, **budget summary presentation**) MUST appear **cohesive** across the four experiences when the same concept is shown (implementation details such as file names are left to planning).
- **FR-010**: **Navigation** MUST make it obvious how to move between **home**, **list**, **add**, and **budget** on common phone and desktop widths.

### Key Entities

- **Expense entry**: Amount in ₹, date, category, description, identity for edit/delete—unchanged meaning.
- **Monthly budget plan**: Category allocations (and derived monthly total)—unchanged meaning.
- **Dashboard summary**: Derived figures (month spend, remaining, overspend flag)—presentation only on home.
- **Filter selection**: Selected category (or “all”) driving which expenses appear on the list screen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: **At least 90%** of participants in a quick navigation test open the **correct** primary experience for **add expense**, **see all expenses**, and **change budget** within **one try** each (short task script, no coaching).
- **SC-002**: **At least 85%** of participants report that the **home** screen feels **less cluttered** than a single-page version that mixed list, add, and budget (preference or Likert after short exposure).
- **SC-003**: **Zero** critical usability failures in a basic check: **contrast** and **tap targets** for primary actions on **home, list, add, budget** on a **375px-wide** viewport.
- **SC-004**: After adding an expense on the **add** screen, **100%** of trial runs show the new entry in the **list** and **recent** areas within the same session (functional parity with current behavior).

## Assumptions

- **Currency and locale**: Amounts remain **Indian Rupees (₹)** with existing formatting conventions.
- **Category source**: Preset categories and custom categories behave as they do today; filtering applies to **stored category** values.
- **“Recent” on dashboard**: A **bounded** number of latest expenses by date (specific cap is an implementation detail; default: same order of magnitude as today’s “recent” slice).
- **Edit expense**: If the product already supports **edit** from the list, that behavior continues; the spec does not require a separate “edit” address unless planning chooses one.
- **No new analytics**: No new reporting period, export, or multi-user sync in this feature.
