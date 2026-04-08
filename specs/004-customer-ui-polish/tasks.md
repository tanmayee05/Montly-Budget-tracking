---

description: "Task list for 004-customer-ui-polish (modern dashboard UI — plan rev. 2)"
---

# Tasks: Customer-facing UI polish

**Input**: Design documents from `specs/004-customer-ui-polish/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Not requested in spec — validate with [quickstart.md](./quickstart.md), `npm run lint`, and `npm run build`.

**Constraints**: **No** new business behavior, **no** new `localStorage` keys or API shapes ([data-model.md](./data-model.md)); **INR (₹)** and App Router unchanged. Charts/badges use **existing** derived data only.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallel-friendly (different files, no hard ordering within the phase)
- **[Story]**: [US1], [US2], [US3] per [spec.md](./spec.md)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Clean baseline before UI work.

- [x] T001 Run `npm run lint` at repository root and fix any issues that block the polish pass

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared tokens and primitives so dashboard, charts, and badges stay consistent ([plan.md](./plan.md) palette, [research.md](./research.md) R1–R7).

**⚠️ CRITICAL**: Finish this phase before user-story tasks that import new primitives.

- [x] T002 Update `app/globals.css` with centralized CSS variables for canvas, surfaces, emerald primary, focus ring, and reduced-motion-friendly defaults per `specs/004-customer-ui-polish/plan.md` §Suggested color palette
- [x] T003 Extend `src/components/expenses/dashboard-ui.tsx` with presentational exports: `CategoryBadge`, `StatTile` (or `KpiStat`), and `BudgetProgressBar` / `SpendShareBar` (reusable bar 0–100%+ with semantic colors); keep existing card/button/form helpers aligned to the palette

**Checkpoint**: Primitives available for US1–US3.

---

## Phase 3: User Story 1 — First impression & clarity (Priority: P1) 🎯 MVP

**Goal**: Cohesive, minimal, scannable layout; KPI-style totals and budget; chart-like category view; readable contrast (spec US1, FR-001–FR-003).

**Independent Test**: New user names screen purpose and finds add-expense and budget areas without coaching (spec US1).

### Implementation for User Story 1

- [x] T004 [US1] Refine `src/components/expenses/ExpenseApp.tsx` layout: vertical rhythm (`gap-8`/`gap-10`), max-width padding, section landmarks, optional `lg:sticky` top alignment for the add-expense column **without** layout shift or obscuring content per `specs/004-customer-ui-polish/plan.md` §Layout structure
- [x] T005 [P] [US1] Rebuild `src/components/expenses/ExpenseSummary.tsx` using `StatTile` / `KpiStat` from `src/components/expenses/dashboard-ui.tsx` so count and sum ₹ read as hero metrics with tabular numerals and muted helpers
- [x] T006 [P] [US1] Rebuild `src/components/expenses/BudgetStatus.tsx` metric strip using shared KPI tiles and stronger on-track vs over-budget visuals; keep amber warning and red only for critical figures per plan
- [x] T007 [US1] Enhance `src/components/expenses/CategorySpendBreakdown.tsx` with `CategoryBadge` per row, shared `BudgetProgressBar`, and **one** primary chart-like block (horizontal bar set **or** CSS/SVG donut/arc) using **only** props-derived aggregates; include `sr-only` or visible legend text for accessibility — **no** new npm chart library unless explicitly approved later

**Checkpoint**: First glance shows hierarchy, KPIs, and category visualization; light/dark readable.

---

## Phase 4: User Story 2 — Polished interactions & states (Priority: P2)

**Goal**: Loading skeletons, forms, lists, dialogs, empty states feel finished; micro-interactions respect `prefers-reduced-motion` (spec US2, FR-004–FR-007, plan §Micro-interactions).

**Independent Test**: Add/save expense flow — controls, validation, empty/loading, confirmations feel smooth (spec US2).

### Implementation for User Story 2

- [x] T008 [US2] Update `app/loading.tsx` so skeletons mirror the live dashboard **including** a chart/breakdown placeholder; use `motion-safe:animate-pulse` and `motion-reduce:animate-none` per `specs/004-customer-ui-polish/research.md` R2/R4
- [x] T009 [P] [US2] Apply `motion-safe:` micro-interactions (e.g. `active:scale-[0.98]`, `transition-colors`) and polished field grouping in `src/components/expenses/AddExpenseForm.tsx` using `src/components/expenses/dashboard-ui.tsx` tokens/classes
- [x] T010 [P] [US2] Polish `src/components/expenses/CategoryBudgetPlanner.tsx` row spacing, input alignment, inline errors, and primary submit prominence with the same interaction patterns
- [x] T011 [P] [US2] Redesign `src/components/expenses/ExpenseRecentList.tsx` with `CategoryBadge`, row hover/focus backgrounds, keyboard-friendly focus rings, and compact action cluster; optionally extract `src/components/expenses/RecentExpenseRow.tsx` if it clarifies markup
- [x] T012 [P] [US2] Polish `src/components/expenses/EditExpenseDialog.tsx` modal shell, spacing, and control micro-interactions consistent with add form
- [x] T013 [US2] Polish `src/components/expenses/DeleteConfirmDialog.tsx` for explicit destructive hierarchy, legible consequence copy, and consistent secondary/destructive buttons from `src/components/expenses/dashboard-ui.tsx`

**Checkpoint**: Loading, empty, error, and destructive flows feel intentional; motion is optional and reduced-motion-safe.

---

## Phase 5: User Story 3 — Consistent character (Priority: P3)

**Goal**: One visual language across cards, typography, badges, bars, and dialogs (spec US3, FR-001–FR-002).

**Independent Test**: Moving between summary, planner, chart, form, and list — surfaces and type levels feel like one system (spec US3).

### Implementation for User Story 3

- [x] T014 [US3] Add optional `motion-safe:hover:shadow-md` (or equivalent) on dashboard cards **where** it does not harm clarity; ensure bar width transitions use `motion-safe:transition-[width]` and `motion-reduce:` fallbacks — implement via `src/components/expenses/dashboard-ui.tsx` and wire through `DashboardCard` / card class exports consumed under `src/components/expenses/`
- [x] T015 [P] [US3] Align section titles and helper text hierarchy across `src/components/expenses/BudgetStatus.tsx`, `src/components/expenses/ExpenseSummary.tsx`, and `src/components/expenses/CategorySpendBreakdown.tsx` using shared `SectionTitle` / helper classes from `src/components/expenses/dashboard-ui.tsx`
- [x] T016 [P] [US3] Cross-check `src/components/expenses/CategorySpendBreakdown.tsx` and `src/components/expenses/ExpenseRecentList.tsx` so `CategoryBadge` size/tone and progress bar colors match the same semantic rules (emerald on-track, amber over, red destructive contexts only)

**Checkpoint**: No mismatched radii, shadows, or ad-hoc badge styles between regions.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Shell metadata, developer smoke checklist, release verification.

- [x] T017 [P] Adjust `app/layout.tsx` metadata and root body classes if needed so title/description match the polished dashboard per `specs/004-customer-ui-polish/plan.md`
- [x] T018 Extend `specs/004-customer-ui-polish/quickstart.md` with smoke items for **category badges**, **chart/block** visibility, and **micro-interactions** under reduced-motion
- [x] T019 Run checks in `specs/004-customer-ui-polish/quickstart.md`, then `npm run lint` and `npm run build` at repository root; fix regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** → **Phase 2** → **Phases 3–5** (US1 → US2 → US3 recommended for one developer) → **Phase 6**.

### User Story Dependencies

- **US1**: Requires Phase 2. **T007** should follow **T003** (badges/bars available); **T004** can precede or overlap **T005–T006** but complete shell before sticky tweaks if risky.
- **US2**: Requires Phase 2; best after US1 so skeletons match final layout.
- **US3**: Requires shared primitives and main surfaces from US1–US2.

### Parallel Opportunities

- **US1**: **T005** and **T006** in parallel after **T004** started or complete.
- **US2**: **T009–T012** largely parallel; **T013** after or with **T012**.
- **US3**: **T015** and **T016** in parallel after **T014**.
- **Phase 6**: **T017** parallel **T018** before **T019**.

---

## Parallel Example: User Story 1

```bash
# After T003–T004:
# T005 — src/components/expenses/ExpenseSummary.tsx
# T006 — src/components/expenses/BudgetStatus.tsx
# Then T007 — CategorySpendBreakdown (depends on badges/bars from T003)
```

---

## Implementation Strategy

### MVP (US1 only)

1. T001 → T002 → T003  
2. T004–T007  
3. Quickstart hierarchy + chart visibility spot-check on `/`

### Full delivery

1. Foundation (T002–T003)  
2. US1 → US2 → US3  
3. Polish (T017–T019)

### Task counts

| Area | Tasks |
|------|-------|
| Setup | 1 |
| Foundational | 2 |
| US1 | 4 |
| US2 | 6 |
| US3 | 3 |
| Polish | 3 |
| **Total** | **19** |

---

## Notes

- **Do not** change `src/server/actions/*`, validation schemas, or storage keys — presentation only.  
- **Charts**: derive from existing expense + category store props; no new fetches.  
- Read `AGENTS.md` and `node_modules/next/dist/docs/` if App Router APIs change.
