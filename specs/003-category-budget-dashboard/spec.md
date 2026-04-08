# Feature Specification: Category budgets & dashboard experience

**Feature Branch**: `003-category-budget-dashboard`  
**Created**: 2026-03-28  
**Status**: Draft  
**Input**: User description: "implement the category budget and the sum of the categories budget is the montly budget and also change the ui that should be more attractive like create the Dashboard . the ui should be more attractive to the customers"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Plan spending by category (Priority: P1)

As someone tracking personal expenses, I want to set **how much I intend to spend this
month in each category** (for example food, travel, subscriptions) so my plan matches how
I actually categorize spending.

**Why this priority**: Category budgets are the core new behavior; without them, the
“sum equals monthly budget” rule has nothing to attach to.

**Independent Test**: Define amounts for several categories, reload or return later, and
confirm each category budget and the **overall monthly figure** still match what was
saved.

**Acceptance Scenarios**:

1. **Given** I use named categories for my expenses, **When** I open the budget planning
   area, **Then** I can enter a planned amount (in **Indian Rupees**) for each category,
   including **zero** for categories I do not want to fund this month.
2. **Given** I have entered category amounts, **When** I view the overall monthly budget
   summary, **Then** the **monthly budget** shown is exactly the **sum** of all category
   budget amounts I have defined (categories left at zero contribute zero).
3. **Given** I enter invalid values (**negative**, non-finite, or non-numeric) for a
   category, **When** I try to save, **Then** the product blocks save and explains what
   is wrong.
4. **Given** I change one category’s budget, **When** I save successfully, **Then** the
   overall monthly budget figure **updates** to reflect the new sum.

---

### User Story 2 - Dashboard-style overview (Priority: P2)

As a user, I want the main screen to feel like a **clear dashboard**—not a long form—so I
can grasp **totals, budget, and category status** quickly and the product feels polished
and trustworthy.

**Why this priority**: The request explicitly asks for a more attractive, customer-facing
layout; this story delivers visible value even after category budgets exist.

**Independent Test**: Without reading help text, a new user can identify (within one
screen) overall monthly budget, spending this month, and where category budgets sit
relative to actual spend.

**Acceptance Scenarios**:

1. **Given** I open the app, **When** I scan the main view, **Then** I see a **dashboard**
   layout with **distinct sections** (for example summary at a glance, budgets, recent
   activity) with clear headings and readable spacing—not one undifferentiated column of
   controls.
2. **Given** I have category budgets and expenses this month, **When** I view the
   dashboard, **Then** I can see **per-category** how much I **planned** versus how much
   I **spent** this calendar month, in a way that is easy to compare (for example grouped
   by category with both numbers or progress cues).
3. **Given** I use the product on a typical phone or desktop width, **When** I use the
   dashboard, **Then** content **does not feel cramped**: primary actions remain tappable
   or clickable with comfortable targets, and text remains readable.
4. **Given** dark or light display preferences, **When** I use the dashboard, **Then**
   contrast and hierarchy remain clear (headings vs body, important numbers stand out).

---

### User Story 3 - Stay oriented when data is incomplete (Priority: P3)

As a user, I want helpful guidance when I have **expenses but no category budgets yet**,
or **budgets but no spending in a category**, so I am not confused by empty or zero
states.

**Why this priority**: Reduces support burden and makes onboarding into category budgeting
smoother.

**Independent Test**: Each incomplete state shows a short, neutral message and a suggested
next step (not an error dump).

**Acceptance Scenarios**:

1. **Given** I have recorded expenses but have not set any category budgets, **When** I
   view the dashboard budget area, **Then** I see a **clear prompt** to set category
   budgets and the overall monthly total is not presented as if it were already defined.
2. **Given** I have set category budgets but have **no expenses** this month, **When** I
   view comparisons, **Then** spending shows as zero where appropriate and the UI does not
   imply an error.
3. **Given** I have a category with a budget but **no spending** this month in that
   category, **When** I view that category, **Then** I can still see the planned amount
   and zero spend without broken layout.

---

### Edge Cases

- **Sum is zero**: If all category budgets are zero or none are set, the product treats
  the monthly budget as **not meaningfully set** and follows the empty-state behavior in
  User Story 3 rather than showing a misleading cap.
- **Categories only in expenses**: If I spent in a category I never added to the budget
  planner, that category still appears in **spending** views; for **budget** comparisons,
  missing planned amounts are treated as **zero** unless I add a plan for that category.
- **Renaming or custom categories**: Category names match what I use on expenses (including
  custom labels); budget rows use the **same names** so I do not maintain two parallel
  lists.
- **Month rollover**: “This month” for spending uses the **local calendar month**; budget
  amounts are **monthly plans**—behavior at month boundaries should be consistent with the
  existing product (same month rules as today unless planning defines otherwise).

## Requirements *(mandatory)*

### Constitution & implementation *(mandatory when feature touches app code)*

- Delivery MUST comply with `.specify/memory/constitution.md` (clean modular code,
  current Next.js App Router practices for this repository, server/client boundaries,
  TypeScript, and security rules). If the spec cannot meet a rule, call it out explicitly
  for plan/design resolution.

### Functional Requirements

- **FR-001**: The product MUST let users define a **non-negative** (zero or positive)
  planned amount per **expense category** (preset or custom) used in the app, denominated
  in **Indian Rupees**, with **negative** or non-finite values rejected before
  persistence.
- **FR-002**: The **monthly budget** figure shown to the user MUST always equal the
  **sum** of all defined category budget amounts for the current plan (no separate
  conflicting “monthly total” that can disagree with that sum).
- **FR-003**: The product MUST **persist** category budget data so that closing and
  reopening the app restores the same per-category amounts and the same derived monthly
  total.
- **FR-004**: The dashboard MUST present **overall** indicators for the **current
  calendar month**: total spending, derived monthly budget (when set), and **remaining or
  over-budget** status at the overall level when a non-zero monthly plan exists.
- **FR-005**: The dashboard MUST present **per-category** visibility of **planned amount
  for the month** and **amount spent this month** in that category, when those categories
  are relevant to the user’s data.
- **FR-006**: The main experience MUST be organized as a **dashboard** with **clear
  visual hierarchy** (sections, grouping, and emphasis on key numbers) rather than a
  single unstructured stack of forms.
- **FR-007**: Interactive controls (buttons, primary fields) MUST meet **accessible** sizing
  and labeling expectations (visible labels, focus order, error text associated with
  fields) consistent with the existing product’s accessibility bar.
- **FR-008**: The product MUST remain usable on **common phone and desktop** viewport
  widths without horizontal scrolling for primary dashboard content.
- **FR-009**: When no category budgets are set (or all are zero), the product MUST use the
  **empty / prompt** behavior from User Story 3 instead of implying a zero-rupee cap is a
  user’s intentional full-month plan.
- **FR-010**: Styling choices MUST support **light and dark** presentation modes if the
  product already offers them, preserving contrast for text and key metrics.

### Key Entities

- **Category budget**: A category name (aligned with expense categories) and a planned
  monthly amount in INR; many category budgets together define the user’s monthly plan.
- **Derived monthly budget**: Not a separate user-editable field; it is the sum of
  category budget amounts for the active plan.
- **Monthly spending (category)**: Sum of expense amounts in a given category whose
  expense dates fall in the **local** current calendar month (same semantics as the
  existing monthly spend concept).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In usability sessions or structured walkthroughs, **at least 80%** of
  participants correctly state the **monthly budget total** and **one category’s
  planned vs spent** within **30 seconds** of opening the dashboard (after minimal
  onboarding).
- **SC-002**: **90%** of test users complete **setting three category budgets** and saving
  in **under 3 minutes** on first attempt without help documentation.
- **SC-003**: **100%** of saved category budget configurations reload identically after a
  full browser refresh in acceptance testing (no drift between sum and displayed monthly
  budget).
- **SC-004**: Subjective rating: **at least 70%** of sampled users rate the new main
  screen as **clearer or more appealing** than the prior layout in a simple before/after
  preference check.

## Assumptions

- **Currency**: Amounts remain **INR** as in the current product; no new currencies or
  automatic conversion.
- **Single user / device**: Same as today—data stays on the device; no multi-user sync.
- **Category source**: Category names for budgeting align with **expense categories**
  (presets plus custom labels users already enter on expenses).
- **Prior single monthly budget**: Users may have an existing **single** monthly cap from
  an earlier version; planning may define a one-time **migration or onboarding** path (for
  example prompting to split that amount across categories). This spec does not mandate a
  specific migration algorithm.
- **“Attractive” UI**: Interpreted as **clear hierarchy, spacing, grouping, and readable
  metrics**—not a requirement for a specific brand, illustration set, or third-party
  design system.
- **Month definition**: “This month” for spending matches **local calendar month** rules
  already used for monthly spend vs budget in the product.
