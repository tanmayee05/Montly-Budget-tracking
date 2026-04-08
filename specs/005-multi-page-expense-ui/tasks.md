---

description: "Task list for 005-multi-page-expense-ui (four-route expense app)"
---

# Tasks: Multi-page expense experience

**Input**: Design documents from `specs/005-multi-page-expense-ui/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md)

**Tests**: Not requested in spec — verify with manual navigation across `/`, `/expenses`, `/add`, `/budget` and `npm run lint` / `npm run build`.

**Constraints**: Same `localStorage` keys and server action **behavior** as today ([spec.md](./spec.md) FR-008); **₹** only; **no** dashboard KPI strip, spend-mix chart, or budget **planner** on **`/expenses`** ([spec.md](./spec.md) FR-004).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallel-friendly when files do not conflict  
- **[Story]**: [US1]–[US4] match [spec.md](./spec.md) user stories (P1–P4)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Baseline before routing refactor.

- [x] T001 Run `npm run lint` at repository root and fix any blocking issues

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared navigation shell and reusable UI building blocks per [plan.md](./plan.md) before page-specific work.

**⚠️ CRITICAL**: Complete before wiring `/`, `/expenses`, `/add`, `/budget`.

- [x] T002 Add presentational `src/components/ui/Card.tsx` (surface wrapper: radius, border, padding, optional title slot) aligned with existing Tailwind patterns from `src/components/expenses/dashboard-ui.tsx`
- [x] T003 [P] Add `src/components/ui/Badge.tsx` wrapping or re-exporting category pill styling consistent with `CategoryBadge` in `src/components/expenses/dashboard-ui.tsx`
- [x] T004 [P] Add `src/components/ui/Button.tsx` with typed variants (primary / secondary / destructive) using the same class tokens as `primaryButtonClass` / `secondaryButtonClass` / `destructiveButtonClass` in `src/components/expenses/dashboard-ui.tsx`
- [x] T005 Implement `src/components/expenses/ExpenseListItem.tsx` for one expense row supporting at least **`compact`** (dashboard recent) and **`full`** (list with edit/delete actions) via props
- [x] T006 Implement `src/components/expenses/BudgetSummary.tsx` as the **compact KPI strip** only (spent, planned sum, remaining, over-budget message) using existing `src/components/expenses/budget-math.ts` and `formatInr` — **exclude** per-category breakdown charts from this component (those belong on **`/budget`**)
- [x] T007 Implement client `src/components/layout/AppNav.tsx` with `next/link` to `/`, `/expenses`, `/add`, and `/budget` plus accessible current-page indication ([spec.md](./spec.md) FR-010)
- [x] T008 Update `app/layout.tsx` to render `AppNav` and a consistent page shell (max-width, padding) around `{children}` without breaking existing fonts and `globals.css`

**Checkpoint**: Nav visible; primitives exist for pages.

---

## Phase 3: User Story 1 — Dashboard at a glance (Priority: P1) 🎯 MVP

**Goal**: **`/`** shows **recent expenses**, **monthly total ₹**, **budget summary** (remaining / overspend) — **no** full ledger, **no** add form, **no** budget editor ([spec.md](./spec.md) FR-002, FR-003).

**Independent Test**: Open `/` — only summary + bounded recent list; links may point to other routes.

### Implementation for User Story 1

- [x] T009 [US1] Implement client `src/components/expenses/pages/DashboardHome.tsx` composing `BudgetSummary`, monthly spend summary card, bounded recent list (`ExpenseListItem` in `compact`), and short **text links** to `/add`, `/expenses`, `/budget` — **do not** render `AddExpenseForm`, `CategoryBudgetPlanner`, `CategorySpendBreakdown`, or full `ExpenseRecentList` ledger
- [x] T010 [US1] Replace `app/page.tsx` to render `DashboardHome` (client) instead of `ExpenseApp` from `src/components/expenses/ExpenseApp.tsx`

**Checkpoint**: Home matches spec US1 acceptance scenarios.

---

## Phase 4: User Story 2 — Browse and manage all expenses (Priority: P2)

**Goal**: **`/expenses`** — full list, category filter, delete (and edit if kept) — **no** dashboard widgets ([spec.md](./spec.md) FR-004, FR-005).

**Independent Test**: Open `/expenses` — no `BudgetSummary`, no monthly KPI grid, no spend-mix chart, no budget planner on this page.

### Implementation for User Story 2

- [x] T011 [US2] Implement client `src/components/expenses/pages/ExpenseListPage.tsx` with category **filter** (all + union of preset and seen categories), date-sorted **full** list using `ExpenseListItem` in `full` mode, `DeleteConfirmDialog`, and `EditExpenseDialog` from `src/components/expenses/` — **omit** `ExpenseSummary`, `BudgetStatus`, `BudgetSummary`, `CategorySpendBreakdown`, and `CategoryBudgetPlanner`
- [x] T012 [US2] Add `app/expenses/page.tsx` rendering `ExpenseListPage`
- [x] T013 [P] [US2] Add `app/expenses/loading.tsx` with list-style skeleton consistent with [plan.md](./plan.md)

**Checkpoint**: List + filter + delete behave per US2; page stays widget-free.

---

## Phase 5: User Story 3 — Add an expense (Priority: P3)

**Goal**: **`/add`** focused form — amount, date, category, description; same validation as today ([spec.md](./spec.md) FR-006).

**Independent Test**: Submit valid expense → appears on `/expenses` and home recent area.

### Implementation for User Story 3

- [x] T014 [US3] Implement client `src/components/expenses/pages/AddExpensePage.tsx` hosting `AddExpenseForm` from `src/components/expenses/AddExpenseForm.tsx` in a full-width layout with clear success feedback and links to `/expenses` and `/`
- [x] T015 [US3] Add `app/add/page.tsx` rendering `AddExpensePage`

**Checkpoint**: Add flow isolated on `/add`.

---

## Phase 6: User Story 4 — Budget plan (Priority: P4)

**Goal**: **`/budget`** view and edit category plan in ₹; persistence unchanged ([spec.md](./spec.md) FR-007).

**Independent Test**: Save plan on `/budget` → `BudgetSummary` on `/` updates after navigation/refresh.

### Implementation for User Story 4

- [x] T016 [US4] Implement client `src/components/expenses/pages/BudgetPage.tsx` with `CategoryBudgetPlanner` and, for parity with prior single-page behavior, `CategorySpendBreakdown` **on this page only** (not on home or list), plus empty-plan guidance when needed
- [x] T017 [US4] Add `app/budget/page.tsx` rendering `BudgetPage`
- [x] T018 [P] [US4] Add `app/budget/loading.tsx` skeleton for planner card

**Checkpoint**: Budget editing only on `/budget`.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Remove dead code, optional server file split, loading UX, verification.

- [x] T019 Delete or trim `src/components/expenses/ExpenseApp.tsx` after no remaining imports; grep the repo for `ExpenseApp` and update any stale references
- [ ] T020 [P] Optional refactor: move Zod schemas / pure validation helpers from `src/server/actions/expenses.ts` into `src/server/expenses/schema.ts` (new) and re-import in the action file so **exported** `validateExpenseCreate` / `validateExpenseUpdate` signatures stay the same
- [ ] T021 [P] Optional refactor: same pattern for `src/server/actions/category-budgets.ts` into `src/server/budgets/schema.ts` (new) with unchanged `validateCategoryBudgetsSave` export
- [x] T022 Update `app/loading.tsx` to mirror **dashboard-only** content on `/` (recent + summary placeholders) per new home layout
- [x] T023 Add `specs/005-multi-page-expense-ui/quickstart.md` with route checklist (four URLs, filter, add, budget save, no widgets on list)
- [x] T024 Run `npm run lint` and `npm run build` at repository root; fix regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** → **Phase 2** → **US1** → **US2** → **US3** → **US4** → **Polish** (strict order recommended for first integration).
- **US2–US4** can start after Phase 2 **in parallel** if different developers own routes—but **US1 (T010)** should land first so `/` is no longer the monolith.

### User Story Dependencies

- **US1**: Needs T005–T008 (and preferably T002–T004 for consistency).  
- **US2**: Needs `ExpenseListItem`; independent of US3/US4 once storage helpers exist.  
- **US3**: Independent of US4; uses existing `AddExpenseForm`.  
- **US4**: Independent of US3; uses existing planner/breakdown components.

### Parallel Opportunities

- **Phase 2**: T003, T004, T006 parallel after T002 started (watch merge conflicts in `dashboard-ui.tsx` if editing).  
- **US2**: T013 parallel after T012.  
- **US4**: T018 parallel after T017.  
- **Polish**: T020, T021 parallel; T023 parallel with T022 before T024.

---

## Parallel Example: Phase 2

```bash
# After Card (T002) or in parallel if no file overlap:
# T003 — src/components/ui/Badge.tsx
# T004 — src/components/ui/Button.tsx
# T006 — src/components/expenses/BudgetSummary.tsx
# T007 — src/components/layout/AppNav.tsx
```

---

## Implementation Strategy

### MVP first (US1 only)

1. T001 → T002–T008  
2. T009–T010  
3. Smoke-test `/` and nav links (targets may 404 until later phases).

### Full delivery

1. Complete through US4 (T011–T018)  
2. Polish T019–T024

### Task counts

| Area | Tasks |
|------|-------|
| Setup | 1 |
| Foundational | 7 |
| US1 | 2 |
| US2 | 3 |
| US3 | 2 |
| US4 | 3 |
| Polish | 6 |
| **Total** | **24** |

---

## Notes

- Prefer **`"use client"`** on page shells that use hooks/`localStorage`; keep `app/*/page.tsx` thin.  
- Do **not** change keys in `src/components/expenses/storage.ts` or `category-budget-storage.ts` without an explicit migration spec.  
- Read `AGENTS.md` and `node_modules/next/dist/docs/` if App Router APIs are unclear.
