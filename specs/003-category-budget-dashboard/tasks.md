# Tasks: Category budgets & dashboard experience

**Input**: Design documents from `/specs/003-category-budget-dashboard/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [contracts/category-budget-store.schema.json](./contracts/category-budget-store.schema.json), [research.md](./research.md), [quickstart.md](./quickstart.md)

**Tests**: Not requested in spec — validate with [quickstart.md](./quickstart.md), `npm run lint`, and `npm run build`.

**Organization**: User stories **P1 → P2 → P3** from [spec.md](./spec.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable within phase (different files, no hard dependency on incomplete tasks)
- **[USn]**: User story label on story-phase tasks only

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm **002** baseline exists before refactoring budget storage and UI.

- [x] T001 Verify existing modules per [plan.md](./plan.md): `src/components/expenses/format-inr.ts`, `src/components/expenses/budget-math.ts`, `src/components/expenses/storage.ts`, and current `ExpenseApp.tsx` / `BudgetSection.tsx` / `BudgetStatus.tsx` so migration scope is clear

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: **Zod + server action**, **category budget localStorage** (+ **migration** from single monthly key), **pure math** for per-category spend — before planner/dashboard UI.

**⚠️ CRITICAL**: Complete before user story phases.

- [x] T002 Add `src/server/validation/category-budgets.ts` with Zod schemas aligned to [contracts/category-budget-store.schema.json](./contracts/category-budget-store.schema.json), including **duplicate `category`** rejection and **non-negative finite** amounts per [data-model.md](./data-model.md)
- [x] T003 Add `src/server/actions/category-budgets.ts` (`'use server'`) with `validateCategoryBudgetsSave(input: unknown)` returning serializable success / `fieldErrors` (mirror `src/server/actions/expenses.ts`)
- [x] T004 Add `src/components/expenses/category-budget-storage.ts` with `CATEGORY_BUDGET_STORAGE_KEY` (`expense-category-budget:v1`), `loadCategoryBudgetStore()`, `saveCategoryBudgetStore()`, safe parse, plus **migration** from legacy `expense-monthly-budget:v1` per [research.md](./research.md) (prefill **General** = old total until user saves; then remove legacy key)
- [x] T005 [P] Extend `src/components/expenses/budget-math.ts` with `spentByCategoryThisMonth(expenses)` and helpers for **total planned** from allocations and **overall spent this month** per [data-model.md](./data-model.md)

**Checkpoint**: Server validates full save payload; client can load/save/migrate category store; math helpers ready for UI.

---

## Phase 3: User Story 1 — Plan spending by category (Priority: P1) 🎯 MVP

**Goal**: Users set **INR** amounts per category; **headline monthly budget** = **sum** of allocations (FR-002); persist and validate.

**Independent Test**: Save multiple categories, refresh, sums match; invalid/duplicate rows rejected ([quickstart.md](./quickstart.md)).

### Implementation

- [x] T006 [US1] Create `src/components/expenses/CategoryBudgetPlanner.tsx` (`'use client'`) — build category list (**union** of presets from `usePresetCategories` and distinct categories from `loadExpenses()`), editable non-negative amounts, **Save** calling `validateCategoryBudgetsSave` then `saveCategoryBudgetStore`, field-level errors, accessible labels
- [x] T007 [US1] Update `src/components/expenses/ExpenseApp.tsx` to hold **category budget store** in state (load + `refresh` alongside expenses), render `CategoryBudgetPlanner`, run **migration path** on first hydrate per [research.md](./research.md)
- [x] T008 [US1] Remove use of `src/components/expenses/BudgetSection.tsx` and `loadMonthlyBudget` / `saveMonthlyBudget` from `src/components/expenses/budget-storage.ts` in `ExpenseApp.tsx` (replace with category flow only)

**Checkpoint**: US1 acceptance scenarios satisfied.

---

## Phase 4: User Story 2 — Dashboard-style overview (Priority: P2)

**Goal**: **Dashboard** layout with **metrics**, **per-category planned vs spent** (with optional **progress** cues), responsive **grid**, polished **cards** (FR-005, FR-006, FR-008, FR-010).

**Independent Test**: Within one screen, user spots monthly total, this-month spend, and category comparisons ([quickstart.md](./quickstart.md)).

### Implementation

- [x] T009 [US2] Refactor `src/components/expenses/BudgetStatus.tsx` to derive **monthly total** from **sum(allocations)** (not legacy single number), show **spent this month** (all categories), **remaining** / **over budget** consistent with **002** behavior when `totalPlanned > 0`
- [x] T010 [US2] Add per-category comparison UI — either inside `BudgetStatus.tsx` or new `src/components/expenses/CategorySpendBreakdown.tsx` — showing **planned**, **spent this month**, and a simple **progress** indicator (e.g. width-based bar) using `formatInr` and `budget-math.ts`
- [x] T011 [US2] Restructure `src/components/expenses/ExpenseApp.tsx` into a **dashboard** layout: responsive **grid** (`grid-cols-1` / `lg:grid-cols-12`), distinct **sections** (header, metrics, planner + add-expense column split, recent activity), card-style surfaces (`rounded-2xl`, borders, spacing) per [plan.md](./plan.md)
- [x] T012 [P] [US2] Adjust `src/components/expenses/AddExpenseForm.tsx` and `src/components/expenses/ExpenseRecentList.tsx` section wrappers / typography so they fit the dashboard **without** horizontal scroll on common mobile widths

**Checkpoint**: US2 acceptance scenarios satisfied.

---

## Phase 5: User Story 3 — Incomplete data UX (Priority: P3)

**Goal**: Clear **prompts** when no plan, no expenses this month, or **zero spend** in a category (FR-009, User Story 3).

**Independent Test**: Each incomplete scenario shows neutral guidance, not errors ([quickstart.md](./quickstart.md)).

### Implementation

- [x] T013 [US3] Implement **empty / unset** plan messaging when allocations empty or all zero — **do not** imply a ₹0 monthly cap; prompt to set category budgets in `CategoryBudgetPlanner.tsx` / surrounding `BudgetStatus.tsx`
- [x] T014 [US3] Ensure **no expenses this month** and **category with plan but ₹0 spent** still render stable rows (planned visible, spent zero) without broken layout in breakdown UI

**Checkpoint**: US3 acceptance scenarios satisfied.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Remove legacy budget stack, metadata, verification.

- [x] T015 Delete obsolete single-month budget implementation when no longer referenced: `src/components/expenses/BudgetSection.tsx`, `src/components/expenses/budget-storage.ts`, `src/server/validation/budget.ts`, `src/server/actions/budget.ts`, and update any remaining imports; remove or repurpose `contracts/monthly-budget.schema.json` only if unused (prefer leave **002** spec folder untouched — delete **code** imports only)
- [x] T016 [P] Update `app/layout.tsx` `metadata.title` or `description` to mention **dashboard** / **category budgets** if still generic
- [x] T017 Run `npm run lint` and `npm run build`; fix all issues under `app/` and `src/`
- [x] T018 Walk through `specs/003-category-budget-dashboard/quickstart.md` manually

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 → Phase 2 → Phases 3–5 → Phase 6

### User Story Dependencies

- **US1**: After Phase 2 (**T002–T004** for save path; **T005** for optional display math during planner dev).
- **US2**: After **US1** (needs real category store + planner); **T009–T011** touch `ExpenseApp` / `BudgetStatus` sequentially where same file.
- **US3**: After **US2** (breakdown UI must exist).

### Parallel Opportunities

- **Phase 2**: **T005** [P] alongside **T003**/**T004** once **T002** exports types (or after **T002** alone).
- **US2**: **T012** [P] after **T011** structure exists or in parallel if layout slots are stable.
- **Phase 6**: **T016** [P] while preparing **T017**.

---

## Parallel Example: Phase 2

```text
After T002 (schemas) lands:
- [x] T003 ... category-budgets.ts (actions)
- [x] T004 ... category-budget-storage.ts
- [x] T005 [P] ... budget-math.ts extensions
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1–2  
2. Phase 3 (US1) — category save + sum = monthly headline somewhere minimal  
3. **STOP** — verify persistence + validation  
4. Continue US2 → US3 → Polish

### Incremental Delivery

1. US1 → category allocations + migration  
2. US2 → dashboard layout + per-category visuals  
3. US3 → empty/zero states  
4. Polish → delete legacy monthly budget code + lint/build

### Task Summary

| Phase        | Task IDs   | Count |
|-------------|------------|-------|
| Setup       | T001       | 1     |
| Foundational| T002–T005  | 4     |
| US1         | T006–T008  | 3     |
| US2         | T009–T012  | 4     |
| US3         | T013–T014  | 2     |
| Polish      | T015–T018  | 4     |
| **Total**   |            | **18**|

---

## Notes

- **FR-002**: Never show a **monthly total** that ≠ sum of saved category amounts.  
- **Migration**: See [research.md](./research.md) — one-time **General** row from legacy key.  
- **T015**: If you must keep **002** spec contracts in repo, delete only **application** code paths that reference the old single-month budget.
