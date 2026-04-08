# Implementation Plan: Category budgets & dashboard experience

**Branch**: `003-category-budget-dashboard` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-category-budget-dashboard/spec.md`

## Summary

Replace the **single** monthly budget (`expense-monthly-budget:v1`) with **per-category**
planned amounts in INR. The **headline monthly budget** is always the **sum** of those
amounts (FR-002). Persist a versioned **localStorage** document; validate with **Zod +
Server Actions** (same pattern as expenses / current budget). **Redesign the main view** into
a **dashboard**: distinct regions for **at-a-glance metrics**, **category plan vs spent this
month**, **add expense**, and **recent activity**—improved hierarchy, spacing, and optional
progress cues using existing Tailwind + light/dark tokens.

**Depends on**: Implemented **002-budget-rupees** (INR helpers, local month math, `ExpenseApp`
composition).

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Node.js per Next.js  
**Primary Dependencies**: Next.js **16.2.x**, React 19, Tailwind 4, Zod (`zod/v3` imports)  
**Storage**: `localStorage` — keep `expense-tracker:v1` for expenses; **new key**
`expense-category-budget:v1` (see [data-model.md](./data-model.md)); **retire**
`expense-monthly-budget:v1` after **migration** (see [research.md](./research.md))  
**Testing**: `npm run lint`; manual [quickstart.md](./quickstart.md)  
**Target Platform**: Evergreen browsers; **local calendar month** for “this month” spend  
**Project Type**: Next.js App Router web app  
**Performance Goals**: O(n) over expenses for per-category monthly sums; small budget list  
**Constraints**: No auth; no FX conversion; accessible controls (FR-007); sum must match
displayed monthly total (SC-003)  
**Scale/Scope**: Single user; tens of categories max; dashboard layout on one primary page

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Clean code**: **`category-budget-storage`**, **`budget-math`** extensions,
  **`CategoryBudgetPlanner`**, **`CategorySpendBreakdown`**, **`BudgetStatus`** — focused
  modules under `src/components/expenses/` and `src/server/*`.
- **Modularity**: Zod schemas + server actions under `src/server/validation/` and
  `src/server/actions/`; client persistence module mirrors **002** pattern.
- **Next.js**: App Router shell unchanged (`app/page.tsx` → `ExpenseApp`); consult
  `node_modules/next/dist/docs/` as needed. Repo runs **Next 16** (constitution text may say
  15—follow installed version).
- **Server vs client**: `'use client'` for planner, dashboard widgets, `localStorage`;
  Server Actions for **validation only** on save payloads.
- **Types & security**: Strict TS; no secrets on client.

**Post-design re-check**: Passing.

## Project Structure

### Documentation (this feature)

```text
specs/003-category-budget-dashboard/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── category-budget-store.schema.json
├── checklists/
│   └── requirements.md
└── spec.md
```

### Source Code (repository root) — implemented layout

```text
src/
├── server/
│   ├── actions/category-budgets.ts
│   └── validation/category-budgets.ts
└── components/expenses/
    ├── category-budget-storage.ts
    ├── CategoryBudgetPlanner.tsx
    ├── CategorySpendBreakdown.tsx
    ├── BudgetStatus.tsx
    ├── ExpenseApp.tsx
    └── …
```

**Structure Decision**: Same **001/002** layout; feature refactors budget persistence +
**ExpenseApp** presentation.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| **Two storage keys during transition** | Legacy `expense-monthly-budget:v1` may exist on user devices | Immediate delete would lose user data without migration UX |

## Phase 0: Research

See [research.md](./research.md).

## Phase 1: Design

- [data-model.md](./data-model.md)
- [contracts/category-budget-store.schema.json](./contracts/category-budget-store.schema.json)
- [quickstart.md](./quickstart.md)

## Phase 2: Tasks

See [tasks.md](./tasks.md).

## Implementation notes

1. **Category universe**: Union of **preset categories** and **distinct `category`** from
   `loadExpenses()`.
2. **Derived monthly total**: `totalPlanned = sum(allocations.amount)`.
3. **Migration**: Legacy monthly key → **General** row until user saves; then remove legacy
   key.
