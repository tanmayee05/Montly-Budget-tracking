# Tasks: Budget tracking & Rupee currency

**Input**: Design documents from `/specs/002-budget-rupees/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [contracts/monthly-budget.schema.json](./contracts/monthly-budget.schema.json), [research.md](./research.md), [quickstart.md](./quickstart.md)

**Tests**: Not requested in spec — validate with [quickstart.md](./quickstart.md) and `npm run lint`.

**Organization**: User stories **P1 → P2 → P3** from [spec.md](./spec.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable within phase (different files, no hard ordering dependency)
- **[USn]**: User story label on story-phase tasks only

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm baseline; no new npm packages required per [plan.md](./plan.md).

- [x] T001 Confirm `zod/v3` usage matches existing `src/server/validation/expense.ts` and Next **16.x** / React **19** in `package.json` align with [plan.md](./plan.md) Technical Context

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared **INR formatting**, **budget math**, **Zod + server action**, **localStorage** for monthly budget — **before** story-specific UI.

**⚠️ CRITICAL**: Complete before user story phases.

- [x] T002 [P] Add `src/components/expenses/format-inr.ts` exporting `formatInr(amount: number)` using `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` per [research.md](./research.md)
- [x] T003 [P] Add `src/components/expenses/budget-math.ts` with pure helpers: expense `date` (`YYYY-MM-DD`) in **local** current calendar month, `sumSpentThisMonth(expenses)`, and `computeRemaining(budgetAmount, spent)` (may be negative) per [data-model.md](./data-model.md)
- [x] T004 Add `src/server/validation/budget.ts` with Zod schema aligned to [contracts/monthly-budget.schema.json](./contracts/monthly-budget.schema.json) and exported inferred types
- [x] T005 Add `src/server/actions/budget.ts` (`'use server'`) with `validateMonthlyBudget(input: unknown)` returning serializable success / `fieldErrors` (mirror `src/server/actions/expenses.ts`)
- [x] T006 Add `src/components/expenses/budget-storage.ts` with `BUDGET_STORAGE_KEY` `expense-monthly-budget:v1` per [plan.md](./plan.md), `loadMonthlyBudget(): number | null`, `saveMonthlyBudget(amount: number)` with safe JSON parse and validation against stored shape

**Checkpoint**: Server validates budget; client can read/write monthly budget key; INR and month math helpers available.

---

## Phase 3: User Story 1 — Use Indian Rupees everywhere (Priority: P1) 🎯 MVP

**Goal**: Remove USD presentation; all monetary UI uses **INR** / Rupees copy and `formatInr`.

**Independent Test**: Scan UI — no “USD” labels; amounts use Indian Rupee formatting (see [quickstart.md](./quickstart.md)).

### Implementation

- [x] T007 [US1] Update `src/components/expenses/ExpenseSummary.tsx` to use `formatInr` and INR copy (remove `currency: "USD"` / “Sum (USD)” style strings)
- [x] T008 [P] [US1] Update `src/components/expenses/ExpenseRecentList.tsx` to format row amounts with `formatInr` and ensure no USD wording
- [x] T009 [P] [US1] Update `src/components/expenses/AddExpenseForm.tsx` labels/helper text so the amount field clearly indicates **Indian Rupees (INR)**
- [x] T010 [P] [US1] Update `src/components/expenses/EditExpenseDialog.tsx` labels for **INR** consistency
- [x] T011 [US1] Update `src/components/expenses/ExpenseApp.tsx` delete-confirm message formatting to use `formatInr` instead of USD `Intl.NumberFormat` if still present

**Checkpoint**: US1 acceptance scenarios satisfied (legacy numeric values unchanged per FR-009).

---

## Phase 4: User Story 2 — Set a monthly spending budget (Priority: P2)

**Goal**: **Budget** section on **main dashboard** to set/update a **positive** monthly cap; persist to `localStorage`; validation errors surfaced.

**Independent Test**: Save budget, refresh browser, value still present; invalid input rejected (see [quickstart.md](./quickstart.md)).

### Implementation

- [x] T012 [US2] Create `src/components/expenses/BudgetSection.tsx` (`'use client'`) with labeled INR input, submit calling `validateMonthlyBudget` then `saveMonthlyBudget`, success/error feedback, keyboard-accessible controls (FR-011 / spec accessibility)
- [x] T013 [US2] Extend `src/components/expenses/ExpenseApp.tsx` to load `loadMonthlyBudget()` from `src/components/expenses/budget-storage.ts` after mount (with existing expense hydrate pattern), pass `initialAmount` / `onSaved` to `BudgetSection`, and re-render when budget saves

**Checkpoint**: US2 acceptance scenarios satisfied.

---

## Phase 5: User Story 3 — See spending vs budget this month (Priority: P3)

**Goal**: Show **spent this month**, **budget**, **remaining = budget − spent** (negative allowed), **over budget** state, and **empty** state when no budget (FR-006).

**Independent Test**: Manual sums vs UI for current-month expenses; over-budget and no-budget states (see [quickstart.md](./quickstart.md)).

### Implementation

- [x] T014 [US3] Create `src/components/expenses/BudgetStatus.tsx` (`'use client'`) accepting `expenses` and `monthlyBudget: number | null`, using `budget-math.ts` and `formatInr`; **over budget** banner/text plus **negative remaining** when `spent > budget`; neutral **prompt** when budget is unset
- [x] T015 [US3] Extend `src/components/expenses/ExpenseApp.tsx` to render `BudgetStatus` with current expenses and loaded budget; unified `refresh()` reloads expenses **and** budget; ensure updates after expense add/edit/delete **and** budget save

**Checkpoint**: US3 acceptance scenarios satisfied (clarifications: negative remaining + over-budget label together).

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Metadata, lint, hydration patterns per [plan.md](./plan.md) Implementation notes.

- [x] T016 [P] Update `app/layout.tsx` `metadata.description` to mention **Indian Rupees (INR)** where appropriate
- [x] T017 Run `npm run lint` and fix issues in touched files under `app/` and `src/` (including targeted `eslint-disable-next-line react-hooks/set-state-in-effect` only where documented for one-time `localStorage` hydrate in `ExpenseApp.tsx` / `BudgetSection.tsx`)
- [x] T018 Walk through `specs/002-budget-rupees/quickstart.md` smoke checklist manually

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 → Phase 2 → Phases 3–5 → Phase 6

### User Story Dependencies

- **US1**: After Phase 2 (**T002** `formatInr` required).
- **US2**: After Phase 2 (**T005–T006**).
- **US3**: After **US2** (budget loadable) and Phase 2 (**T003**, **T002**); **T015** assumes **T012–T014**.

### Parallel Opportunities

- **Phase 2**: **T002** ∥ **T003**; **T006** after **T004** (shared schema types).
- **US1**: **T008**, **T009**, **T010** [P] after **T002** exists.
- **Phase 6**: **T016** [P] alongside prep for **T017**.

---

## Parallel Example: User Story 1

```text
After T002 (formatInr) lands:
- [x] T008 [P] [US1] ... ExpenseRecentList.tsx
- [x] T009 [P] [US1] ... AddExpenseForm.tsx
- [x] T010 [P] [US1] ... EditExpenseDialog.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1–2 (at least **T002** before UI)  
2. Phase 3 (US1)  
3. **STOP** — verify INR-only UI  
4. Continue US2 → US3

### Incremental Delivery

1. US1 → INR consistency  
2. US2 → budget persistence  
3. US3 → comparison + over-budget UX  
4. Polish → lint + quickstart

### Task Summary

| Phase        | Task IDs   | Count |
|-------------|------------|-------|
| Setup       | T001       | 1     |
| Foundational| T002–T006  | 5     |
| US1         | T007–T011  | 5     |
| US2         | T012–T013  | 2     |
| US3         | T014–T015  | 2     |
| Polish      | T016–T018  | 3     |
| **Total**   |            | **18**|

---

## Notes

- Do **not** run currency **conversion** on stored expense amounts (FR-009).  
- Re-read [spec.md](./spec.md) **Clarifications** for **negative remaining** + **over budget**.  
- [plan.md](./plan.md): Next **16** + `zod/v3` — consult `node_modules/next/dist/docs/` when APIs differ from training data.
