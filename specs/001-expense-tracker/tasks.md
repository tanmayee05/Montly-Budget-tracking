# Tasks: Personal Expense Tracker

**Input**: Design documents from `/specs/001-expense-tracker/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [research.md](./research.md), [quickstart.md](./quickstart.md)

**Tests**: Not requested in spec — no automated test tasks. Validate with [quickstart.md](./quickstart.md) and `npm run lint`.

**Organization**: Phases follow user story priorities P1–P4 from spec.md. **Phase 8** is an **additive** React (Vite) SPA alongside the existing Next.js app — it MUST NOT change behavior of Phases 1–7.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no ordering dependency within the same phase)
- **[Story]**: User story label on story-phase tasks only

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dependencies and preset data module.

- [x] T001 Add **zod** to the project (`npm install zod`) and verify `package.json` includes it
- [x] T002 [P] Create `src/server/constants/categories.ts` exporting `PRESET_CATEGORIES` string array per [data-model.md](./data-model.md)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Server validation, route handler, layout metadata, client storage helpers — **required before any user story UI**.

**⚠️ CRITICAL**: No user story work until this phase completes.

- [x] T003 Implement Zod schemas and inferred types in `src/server/validation/expense.ts` for **create** (amount, date, category, description) and **update** (id + same fields), aligned with [contracts/expense.schema.json](./contracts/expense.schema.json)
- [x] T004 Implement `validateExpenseCreate` and `validateExpenseUpdate` server actions in `src/server/actions/expenses.ts` (`'use server'`), returning serializable `{ success, data | fieldErrors }` shapes
- [x] T005 Implement `GET` handler in `app/api/categories/route.ts` returning JSON `{ presets }` from `src/server/constants/categories.ts` per [contracts/categories-response.schema.json](./contracts/categories-response.schema.json)
- [x] T006 Update `app/layout.tsx` `metadata` (title and description) for the Personal Expense Tracker
- [x] T007 Add `src/components/expenses/storage.ts` with `loadExpenses`, `saveExpenses`, `appendExpense`, `updateExpense`, `removeExpense` using a versioned `localStorage` key (e.g. `expense-tracker:v1`) and safe JSON parsing
- [x] T008 [P] Add `src/components/expenses/usePresetCategories.ts` (`'use client'`) to fetch `/api/categories` and expose `{ presets, error, loading }` for forms

**Checkpoint**: Server validates payloads; presets API works; client can read/write expense array in `localStorage`.

---

## Phase 3: User Story 1 — Record a personal expense (Priority: P1) 🎯 MVP

**Goal**: User can add an expense with amount, date, category (preset and/or custom), description; validation errors shown; success persists locally.

**Independent Test**: Submit one valid expense without using dashboard totals/list beyond optional confirmation; refresh browser — expense still in `localStorage`.

### Implementation

- [x] T009 [US1] Create `src/components/expenses/AddExpenseForm.tsx` (`'use client'`) with labeled fields, preset selector + custom category input, submit calling `validateExpenseCreate` then `appendExpense` with `crypto.randomUUID()` for `id`
- [x] T010 [US1] Create `src/components/expenses/ExpenseApp.tsx` (`'use client'`) mounting `AddExpenseForm`, reloading from `loadExpenses` after successful add, surfacing success/error messages (FR-011: keyboard, focus, labels)
- [x] T011 [US1] Replace `app/page.tsx` to render the tracker (e.g. import `ExpenseApp` as the main content) and remove template boilerplate

**Checkpoint**: MVP add flow works end-to-end per US1.

---

## Phase 4: User Story 2 — Review recent activity and totals (Priority: P2)

**Goal**: Dashboard shows up to **20** most recent expenses by date, empty state when none, **sum** and **count** over **all** stored expenses.

**Independent Test**: Seed multiple expenses (including >20 if possible); verify list length cap and totals match full set.

### Implementation

- [x] T012 [US2] Add `src/components/expenses/ExpenseSummary.tsx` (`'use client'`) computing **sum** and **count** from the full expense array passed as props
- [x] T013 [US2] Add `src/components/expenses/ExpenseRecentList.tsx` (`'use client'`) sorting by `date` descending, displaying top **20** rows with amount/date/category/description, plus empty-state copy per spec
- [x] T014 [US2] Extend `src/components/expenses/ExpenseApp.tsx` to compose `ExpenseSummary` and `ExpenseRecentList` from shared state loaded via `loadExpenses`

**Checkpoint**: US2 acceptance scenarios satisfied.

---

## Phase 5: User Story 3 — Correct an existing expense (Priority: P3)

**Goal**: User can edit amount, date, category, description; cancel without save; validation matches create rules.

**Independent Test**: Edit one field, save, refresh — change persisted; invalid submit leaves row unchanged.

### Implementation

- [x] T015 [US3] Add `src/components/expenses/EditExpenseDialog.tsx` (`'use client'`) with cancel + save, calling `validateExpenseUpdate` then `updateExpense` in `storage.ts`
- [x] T016 [US3] Extend `src/components/expenses/ExpenseRecentList.tsx` (or `ExpenseApp.tsx` if cleaner) with an **Edit** affordance per row opening `EditExpenseDialog` with the selected expense; refresh list/summary after save

**Checkpoint**: US3 acceptance scenarios satisfied.

---

## Phase 6: User Story 4 — Remove an expense (Priority: P4)

**Goal**: Delete with confirmation; cancel leaves data; list and totals stay consistent.

**Independent Test**: Delete confirmed row disappears and totals decrease; cancel does nothing.

### Implementation

- [x] T017 [US4] Add `src/components/expenses/DeleteConfirmDialog.tsx` (`'use client'`) with confirm/cancel, focus management and keyboard support (FR-011)
- [x] T018 [US4] Extend `src/components/expenses/ExpenseRecentList.tsx` (or `ExpenseApp.tsx`) with **Delete** affordance opening `DeleteConfirmDialog` and calling `removeExpense` on confirm

**Checkpoint**: US4 acceptance scenarios satisfied.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Constitution alignment, lint, manual validation.

- [x] T019 [P] Refine `app/globals.css` (e.g. `focus-visible` outlines) if default Tailwind styling is insufficient for FR-011
- [x] T020 [P] Add thin `app/loading.tsx` for the home route if desired per Next.js App Router patterns
- [x] T021 Run `npm run lint` and fix issues in all new/changed files under `app/` and `src/`
- [x] T022 Execute manual smoke steps in `specs/001-expense-tracker/quickstart.md` (add, list, totals, edit, delete, refresh, keyboard pass)

---

## Phase 8: Add parallel React (Vite) SPA *(non-breaking)*

**Purpose**: Ship a **second** runnable UI — **Vite + React + TypeScript** under a dedicated **`spa/`** directory — that mirrors the expense tracker behavior per [spec.md](./spec.md) clarifications (React SPA track). **Constraints**: **Do not** edit existing files from Phases 1–7 unless a task explicitly allows a minimal exception; **do not** remove or disable Next.js; root **`npm run dev`** MUST keep starting the **existing** Next app.

**Independent Test**: With Next app untouched (`npm run dev` still works), `cd spa && npm run dev` shows the SPA; same `localStorage` key as `storage.ts` so data can be shared when both apps use the same browser origin (note port differences — document in quickstart).

### Implementation

- [x] T023 Create **`spa/`** at repo root with its own **`package.json`**, **Vite**, **`@vitejs/plugin-react`**, and **TypeScript**; **`spa`** is self-contained — **do not** replace root **`package.json`** `dev`/`build` scripts used by Next
- [x] T024 [P] Add **`spa/vite.config.ts`** with **`resolve.alias`** so imports like **`@/*`** resolve to the **repository root** (same as Next), enabling reuse of **`src/server/validation/expense.ts`**, **`src/server/constants/categories.ts`**, and **`src/components/expenses/storage.ts`** from **`spa`** without moving those files
- [x] T025 [P] Add **Tailwind CSS 4** (or match repo version) and **`spa/src/index.css`** for SPA global + **focus-visible** styling; **do not** delete or rewrite **`app/globals.css`**
- [x] T026 Install **`react-router-dom`** in **`spa/`**; add **`spa/src/main.tsx`** and **`spa/src/App.tsx`** with **`BrowserRouter`** and routes **`/`**, **`/add`**, **`/expenses`**, **`/budget`** equivalent to current **`app/*/page.tsx`** behavior
- [x] T027 Add **`spa`-only** chrome (e.g. **`spa/src/SpaLayout.tsx`**, **`spa/src/SpaNav.tsx`**) using **`react-router-dom`** **`Link`** — **do not** modify **`src/components/layout/AppNav.tsx`** or **`app/layout.tsx`**
- [x] T028 Add **`spa/src/lib/expenseClientValidate.ts`** (or similar) exporting create/update validators that return the same **`{ success, data | fieldErrors }`** shape as server actions, implemented with **Zod** by **importing schemas/types from** **`src/server/validation/expense.ts`** (no duplication of schema rules)
- [x] T029 Add **`spa`-only** UI modules under **`spa/src/`** (forked/copied components as needed) for add / dashboard / list / budget flows, wired to **`expenseClientValidate`**, **`storage.ts`**, and **static presets** from **`src/server/constants/categories.ts`** — **do not** change **`AddExpenseForm.tsx`**, **`EditExpenseDialog.tsx`**, or other **`src/components/expenses/*`** originals used by Next
- [x] T030 Verify **`usePresetCategories`**-equivalent behavior in SPA using **imported** **`PRESET_CATEGORIES`** (no **`fetch('/api/categories')`** required for SPA); **do not** edit **`usePresetCategories.ts`**
- [x] T031 Append a short subsection to **`specs/001-expense-tracker/quickstart.md`**: how to run **Next** vs **`spa`** (ports, same storage key caveat)
- [x] T032 Run **`npm run lint`** at repo root (Next unchanged) and add **`spa`** lint script if needed; fix issues **only** under **`spa/`** and quickstart unless a root config must list **`spa/`** in ignores

**Checkpoint**: Next app behavior unchanged; SPA runs from **`spa/`** and satisfies the same functional stories for local-only use.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** → **Phase 2** → **Phases 3–6** (user stories) → **Phase 7** → **Phase 8** (optional additive SPA)
- **Phase 2** blocks all user stories
- **Phase 8** runs **after** Phase 7 is complete; **no** Phase 8 task may regress Phases 1–7

### User Story Dependencies

- **US1**: After Phase 2 only.
- **US2**: After Phase 2; practically extends `ExpenseApp.tsx` built in US1 (same shell).
- **US3**: After US2 (needs list row affordances) or parallel if using isolated fixtures — **recommended sequence US1 → US2 → US3**.
- **US4**: After US2 (same as US3).

### Parallel Opportunities

- **Phase 1**: T002 [P] can run alongside T001 once repo is writable.
- **Phase 2**: T008 [P] after T005 (`/api/categories` exists).
- **Phase 7**: T019 and T020 [P] in parallel.
- **US2**: T012 and T013 [P] can be implemented in parallel before T014 integrates them.
- **Phase 8**: T024 and T025 [P] after T023.

---

## Parallel Example: User Story 2

```text
# Implement summary and list components separately, then wire:
- [x] T012 [US2] ... ExpenseSummary.tsx
- [x] T013 [US2] ... ExpenseRecentList.tsx
# Then:
- [x] T014 [US2] ... ExpenseApp.tsx integration
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Complete Phase 1–2  
2. Complete Phase 3 (US1)  
3. **STOP**: Verify add + persistence independently  
4. Continue to US2 when ready

### Incremental Delivery

1. US1 → validate MVP  
2. US2 → dashboard + totals + empty state  
3. US3 → edit dialog  
4. US4 → delete confirmation  
5. Phase 7 → polish + lint + quickstart  
6. Phase 8 → optional Vite SPA alongside Next

### Task Summary

| Phase        | Task IDs   | Count |
|-------------|------------|-------|
| Setup       | T001–T002  | 2     |
| Foundational| T003–T008  | 6     |
| US1         | T009–T011  | 3     |
| US2         | T012–T014  | 3     |
| US3         | T015–T016  | 2     |
| US4         | T017–T018  | 2     |
| Polish      | T019–T022  | 4     |
| SPA (add)   | T023–T032  | 10    |
| **Total**   |            | **32**|

---

## Notes

- Do not store expense payloads on the server; only validate and return results per [plan.md](./plan.md).
- Re-read `AGENTS.md` and `node_modules/next/dist/docs/` when Next.js APIs differ from expectations.
- **Phase 8**: Prefer **new files under `spa/`** and **imports** into existing pure modules (`validation`, `constants`, `storage`) over editing shared React components used by Next.
- Commit after each task or logical group.
