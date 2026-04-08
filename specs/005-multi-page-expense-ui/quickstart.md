# Quickstart: Multi-page expense UI (005)

Manual smoke checklist after implementation.

## Routes

1. **`/`** — Dashboard: budget summary (or empty prompt), spending this month, recent expenses (bounded), text links to Add / Expenses / Budget. No full ledger, add form, planner, or category breakdown chart.
2. **`/expenses`** — Full list, category filter (all + presets ∪ used categories), edit/delete. No `BudgetSummary`, monthly KPI grid, spend-mix, or `CategoryBudgetPlanner`.
3. **`/add`** — `AddExpenseForm` only; save shows inline success; links to list and home.
4. **`/budget`** — `CategoryBudgetPlanner` + `CategorySpendBreakdown`; empty-plan guidance when no meaningful plan.

## Flows

- Add an expense on **`/add`** → confirm it appears on **`/expenses`** and in home recent (if within cap / sort).
- Filter **`/expenses`** by category → list updates; “All categories” shows everything.
- Save category budgets on **`/budget`** → navigate to **`/`** → `BudgetSummary` reflects planned / spent / remaining.
- Use nav on every page; current route is visually indicated.

## Verify

- Amounts and copy use **₹ / INR** only.
- `npm run lint` and `npm run build` pass at repo root.

## Optional refactors (tasks T020–T021)

Not required for feature delivery: server action schema file splits remain optional per `tasks.md`.
