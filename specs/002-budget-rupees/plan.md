# Implementation Plan: Budget tracking & Rupee currency

**Branch**: `002-budget-rupees` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-budget-rupees/spec.md`

## Summary

Extend the personal expense tracker so **all amounts** use **Indian Rupee (INR)** labels and
formatting (no USD), and add a **single monthly budget** stored in **localStorage** with
**Server Action + Zod** validation. The **main dashboard** shows **spent this month** (local
calendar month), **budget**, **remaining = budget − spent** (negative when over), plus an
explicit **over budget** state. **No FX conversion** on legacy rows—same numbers, INR only.

**Status**: Design artifacts below match the **implemented** codebase; [tasks.md](./tasks.md)
tracks execution (typically complete for this feature).

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Node.js per Next.js  
**Primary Dependencies**: Next.js **16.2.x** (repo), React 19, Tailwind 4, **Zod** (import
`zod/v3` for schema APIs consistent with this repo)  
**Storage**: Browser **localStorage** — `expense-tracker:v1` (expenses array) +
`expense-monthly-budget:v1` (JSON `{ "amount": number }`); unset = missing/invalid key  
**Testing**: `npm run lint`; manual [quickstart.md](./quickstart.md)  
**Target Platform**: Evergreen browsers; **local date** for current-month boundaries  
**Project Type**: Next.js **App Router** web app (incremental on `001-expense-tracker`)  
**Performance Goals**: O(n) over expenses for monthly sum; acceptable for personal scale  
**Constraints**: No auth; device-local data; FR over-budget + negative remaining paired;
**no automatic currency conversion** (FR-009)  
**Scale/Scope**: Single user; one monthly cap; INR-only UI

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Clean code**: **`formatInr`**, **`budget-math`** (pure helpers), **`BudgetSection`** /
  **`BudgetStatus`**, **`budget-storage`** — focused modules under
  `src/components/expenses/` and `src/server/*`.
- **Modularity**: Zod + server actions in **`src/server/validation/`** and
  **`src/server/actions/`**; client storage helpers; composition in **`ExpenseApp`**.
- **Next.js / App Router**: Shell in **`app/page.tsx`**; consult `node_modules/next/dist/docs/`
  when APIs differ from training data. **Note**: Constitution text references “Next.js 15”;
  this repository ships **Next.js 16** — follow the installed major version and in-repo docs.
- **Server vs client**: **`'use client'`** on dashboard widgets using `localStorage` and
  actions; Server Actions for **validation only** (budget + expenses).
- **Types & security**: Strict TS; no secrets in client; budget non-sensitive but local-only.

**Post-design re-check**: Passing.

## Project Structure

### Documentation (this feature)

```text
specs/002-budget-rupees/
├── plan.md              # This file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   └── monthly-budget.schema.json
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md             # /speckit.tasks (not produced by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── page.tsx                    # Renders ExpenseApp
├── layout.tsx                  # Metadata (INR mentioned in description)
├── globals.css
├── loading.tsx
└── api/categories/route.ts     # Preset categories (unchanged)

src/
├── server/
│   ├── actions/
│   │   ├── expenses.ts         # validateExpenseCreate / Update
│   │   └── budget.ts           # validateMonthlyBudget
│   └── validation/
│       ├── expense.ts          # expense schemas + zodIssuesToFieldErrors
│       └── budget.ts           # monthlyBudgetSchema
└── components/
    └── expenses/
        ├── ExpenseApp.tsx      # Compose forms, budget, status, dialogs
        ├── ExpenseSummary.tsx
        ├── ExpenseRecentList.tsx
        ├── AddExpenseForm.tsx
        ├── EditExpenseDialog.tsx
        ├── DeleteConfirmDialog.tsx
        ├── storage.ts          # EXPENSE_STORAGE_KEY
        ├── budget-storage.ts   # BUDGET_STORAGE_KEY, load/save
        ├── format-inr.ts
        ├── budget-math.ts
        ├── BudgetSection.tsx
        ├── BudgetStatus.tsx
        ├── usePresetCategories.ts
        └── …
```

**Structure Decision**: Single Next.js app (`app/` + `src/`); feature code colocated under
`src/components/expenses` and `src/server` per constitution.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |

## Phase 0: Research

See [research.md](./research.md). All technical unknowns for this feature are resolved
(storage split key, local month boundary, INR formatting, server validation pattern).

## Phase 1: Design

- [data-model.md](./data-model.md) — Expense semantics, monthly budget persistence, derived
  fields, Zod alignment.
- [contracts/monthly-budget.schema.json](./contracts/monthly-budget.schema.json) — persisted
  budget JSON shape.
- [quickstart.md](./quickstart.md) — smoke validation steps.

## Phase 2: Implementation planning

Task breakdown lives in [tasks.md](./tasks.md) (from `/speckit.tasks`). Not regenerated by
this command.

## Implementation notes (for implement / maintain)

1. **INR**: Centralize **`formatInr`** — `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.
2. **Current month**: Match **`YYYY-MM`** of expense `date` to local **`YYYY-MM`** from `Date`.
3. **Over budget**: Show banner/text **and** negative **remaining** (spec clarifications).
4. **No budget**: `monthlyBudget === null` → neutral prompt in **BudgetStatus** (FR-006).
5. **Legacy data**: Do not mutate stored amounts; UI labels + formatter only.
6. **Hydration**: One-time `localStorage` read in `ExpenseApp` `useEffect` may require a
   targeted `eslint-disable-next-line` for `react-hooks/set-state-in-effect` (documented in
   code). **BudgetSection** syncs `initialAmount` via the same pattern.
