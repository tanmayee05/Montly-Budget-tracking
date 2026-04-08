# Feature Specification: Budget tracking & Rupee currency

**Feature Branch**: `002-budget-rupees`  
**Created**: 2026-03-28  
**Status**: Draft  
**Input**: User description: "please add the budget tracking to this app and also i change currency from \"USD\" to \"RUPEES\" ."

## Clarifications

### Session 2026-03-28

- Q: When spending this month is above the monthly budget, how should “remaining” be
  shown? → A: **Negative remaining** — **remaining** = budget − spent (can be **negative**);
  plus a clear **over budget** label or message (Option B).
- Q: How should expenses saved under the prior USD-labelled build behave after switching
  to Rupees? → A: **Same numbers, INR labels** — keep stored **numeric amounts**; display
  and math treat them as **INR** with **no** automatic currency conversion (Option A).
- Q: Where should the user set and change the monthly budget? → A: **Main dashboard** —
  a **Budget** section on the **same page** as spend comparison and totals (Option A).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Use Indian Rupees everywhere (Priority: P1)

As the user of the personal expense tracker, I want every amount I enter and every total I
see shown in **Indian Rupees** so the app matches how I think about money, not US dollars.

**Why this priority**: Currency is foundational; wrong or mixed units undermine trust in
budgets and totals.

**Independent Test**: Open any expense and summary screen; confirm no reference to USD or
dollar symbols where amounts appear, and amounts use Rupee-appropriate formatting.

**Acceptance Scenarios**:

1. **Given** I am adding or editing an expense, **When** I view amount fields and labels,
   **Then** the product clearly indicates amounts are in **Indian Rupees (INR)** and does
   not present **USD** as the default currency.
2. **Given** I view dashboard totals, recent list amounts, and budget figures, **When** I
   read the interface, **Then** all monetary values are shown consistently in **Rupees**
   with understandable grouping/labels for my locale where applicable.
3. **Given** I had expenses saved **before** the app showed Rupees, **When** I open those
   entries after the change, **Then** the **numeric amounts are unchanged** and are shown
   as **INR** with **no** automatic exchange-rate conversion.

---

### User Story 2 - Set a monthly spending budget (Priority: P2)

As the user, I want to set (and later change) a **monthly** spending limit in Rupees so I
have a target to stay within.

**Why this priority**: A budget cap must exist before comparisons against spending are
meaningful.

**Independent Test**: Save a budget value, refresh or return later, and confirm the same
value is shown for editing; invalid values are rejected with clear messages.

**Acceptance Scenarios**:

1. **Given** I have not set a budget yet, **When** I enter a **positive** monthly budget
   in Rupees in the **main dashboard Budget** section and save, **Then** the budget is
   stored and I see confirmation or clear persisted state.
2. **Given** a budget exists, **When** I use the **Budget** section on the **main
   dashboard**, **Then** I see the current budget and can update it to another valid
   positive amount.
3. **Given** I enter zero, negative, or non-numeric budget values, **When** I try to save,
   **Then** the budget is not saved and I see validation feedback.

---

### User Story 3 - See spending vs budget this month (Priority: P3)

As the user, I want the dashboard to show how my **current calendar month** spending
compares to my monthly budget—remaining headroom or an **over budget** indication—so I
can adjust behavior in time.

**Why this priority**: Insight turns the budget from a static number into actionable
guidance.

**Independent Test**: With a known budget and several expenses dated in the current month,
manually sum those expenses and confirm the product’s “spent this month,” “remaining,”
and over/under state match.

**Acceptance Scenarios**:

1. **Given** a monthly budget is set and I have expenses whose **dates** fall in the
   **current calendar month**, **When** I open the dashboard, **Then** I see **spent this
   month** (sum of those expense amounts), my **budget**, and **remaining** equal to
   **budget minus spent** (when under budget, remaining is **zero or positive**; when
   over budget, remaining is **negative** — per Clarifications).
2. **Given** spent this month **exceeds** the budget, **When** I view the dashboard,
   **Then** I see a clear **over budget** indication **and** the **negative remaining**
   (deficit) is visible so the overspend amount is obvious without extra calculation.
3. **Given** no budget has been set, **When** I view the dashboard, **Then** I see an
   **empty or prompt state** for budget comparison (not misleading zeros implying a
   zero-rupee cap).

### Edge Cases

- Month rollover: on the first day of a new calendar month, “spent this month” uses only
  expenses dated in that new month; the **same stored monthly budget figure** still
  applies unless the user changes it (no automatic rollover of unused budget in v1).
- Expenses dated **outside** the current month do not count toward **this month’s** spend
  total for budget comparison.
- Very large amounts: budget and sums remain correct within normal numeric expectations;
  overflow or display truncation is handled gracefully with clear messaging if limits
  exist.
- User clears local storage: budget and expenses may both be lost together (consistent
  with existing personal-tracker assumptions).
- **Over budget**: **Remaining** MUST reflect **budget − spent** even when that value is
  **negative**; the UI MUST still pair it with an explicit **over budget** state (not only
  a negative number with no label).
- **Legacy expense rows**: Amounts stored under an earlier **USD-labelled** UI MUST **not**
  be auto-converted; they keep the **same number** and are presented as **INR** until the
  user edits them.

## Requirements *(mandatory)*

### Constitution & implementation *(mandatory when feature touches app code)*

- Delivery MUST comply with `.specify/memory/constitution.md` (clean modular code,
  Next.js 15 App Router practices, server/client boundaries, TypeScript, and security
  rules). If the spec cannot meet a rule, call it out explicitly for plan/design
  resolution.

### Functional Requirements

- **FR-001**: The product MUST use **Indian Rupees** as the **only** currency for user
  entry, labels, and displayed totals (no dual-currency or USD-as-default presentation
  for this tracker).
- **FR-002**: The user MUST be able to **set**, **view**, and **update** a single
  **monthly budget** amount expressed in Rupees; values MUST be **positive** finite
  numbers. Budget controls MUST live on the **main dashboard** in a dedicated **Budget**
  section (same page as spend-vs-budget and expense summaries), not on a **separate**
  settings-only screen in v1.
- **FR-003**: The dashboard MUST compute **spent this month** as the **sum of expense
  amounts** whose **expense date** lies in the **current calendar month** (user’s local
  date context).
- **FR-004**: When a budget is set, the dashboard MUST show **budget**, **spent this
  month**, and **remaining**, where **remaining** is **exactly budget minus spent** for the
  current calendar month (may be **negative** when over budget; see Clarifications).
- **FR-005**: When **spent this month** is **greater than** the budget, the UI MUST show
  an explicit **over budget** state **and** show **remaining** as a **negative** value
  (deficit) in Rupees so overspend is unambiguous.
- **FR-006**: When **no** monthly budget is set, the UI MUST **not** imply a zero-rupee
  budget; show guidance to set a budget or a neutral empty state.
- **FR-007**: Existing expense behaviors (add, list, edit, delete, recent list cap,
  presets, accessibility expectations from the prior spec) remain in scope and MUST
  stay consistent with Rupee amounts and new budget fields.
- **FR-008**: User authentication remains **out of scope**; budget and currency preferences
  follow the same **device-local** persistence model as the existing tracker unless
  superseded in planning.
- **FR-009**: For expense rows **persisted before** this currency change, the product MUST
  **preserve** stored **numeric amount values** and MUST **not** apply automatic **foreign
  exchange** or conversion; amounts MUST be **shown and summed as INR** using those same
  numbers (users MAY edit individual expenses if they want different values).

### Key Entities *(include if feature involves data)*

- **Monthly budget**: A single positive monetary value in **Indian Rupees** representing
  the user’s spending cap for a calendar month; stored with the app’s existing local
  persistence approach.
- **Expense** _(existing)_: Unchanged logical fields; **amount** values are interpreted as
  **INR** for display and budget math. Rows created under a prior **USD** label keep the
  **same numeric amount** (no automatic conversion — per Clarifications).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can set or update a valid monthly budget in under **90 seconds** on
  first attempt (including reading labels).
- **SC-002**: For a fixed set of **up to 10** expenses dated in the current month, the
  dashboard’s **spent this month** matches the manual sum of those amounts in **100%** of
  spot checks.
- **SC-003**: **100%** of audited screens that show money show **Rupees / INR** (or
  equivalent user-facing Rupee convention) and show **no “USD”** or US-dollar default
  labeling for amounts.
- **SC-004**: When spent exceeds budget, **100%** of testers recognize the **over
  budget** state without instructions (short qualitative usability check).
- **SC-005**: For a known budget and **spent this month**, the displayed **remaining**
  equals **budget − spent** in **100%** of checks (including **negative** remaining when
  over budget).

## Assumptions

- **INR**: “Rupees” means **Indian Rupee (INR)**; formatting follows common India locale
  conventions (exact symbol and grouping left to design).
- **One monthly cap**: A **single** total monthly budget—not per-category budgets—in v1.
- **Remaining when over** (per Clarifications): **Remaining** is always **budget − spent**;
  when over budget it is **negative**, shown together with an explicit **over budget**
  indicator (not a negative number alone without context).
- **No rollover**: Unused budget from a past month does **not** automatically increase
  the next month’s cap.
- **Depends on**: Existing personal expense tracker features remain available; this spec
  **extends** that product rather than replacing it.
- **Legacy amounts** (per Clarifications): Previously saved expenses use **unchanged**
  numeric amounts, **re-labelled** as **INR**; **no** built-in FX conversion—users adjust
  entries manually if needed.
- **Budget placement** (per Clarifications): Set/view/update monthly budget on the **primary
  dashboard** alongside comparison widgets—no separate budget **settings page** required
  for v1.
