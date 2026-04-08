# Data Model: Category budgets & dashboard experience

**Spec**: [spec.md](./spec.md) | **Date**: 2026-03-28

## Expense (existing)

Unchanged: `id`, `amount` (INR), `date` (`YYYY-MM-DD`), `category`, `description`, optional
`createdAt`.

## Category budget store (new)

**Key**: `expense-category-budget:v1`

| Field | Type | Rules |
|-------|------|--------|
| `allocations` | array of `{ category, amount }` | Required; may be **empty** → “no plan” (FR-009) |
| `category` | string | Trimmed, **min length 1**, must be **unique** within array |
| `amount` | number | **≥ 0**, finite |

**Derived (not stored)**

- **`totalPlanned`**: `sum(allocations[].amount)` — this is the **monthly budget** shown in
  the UI (FR-002).
- **`spentThisMonthByCategory`**: from expenses — sum of `amount` per `category` where
  `date` is in **local** current month (same rule as 002).
- **`totalSpentThisMonth`**: sum of all expenses in current month (all categories).
- **`remainingOverall`**: `totalPlanned - totalSpentThisMonth` when `totalPlanned > 0`; may
  be negative (over budget).
- **`isOverBudgetOverall`**: `totalSpentThisMonth > totalPlanned` when `totalPlanned > 0`.

**Per-category display**

- For each category in the **union** (planner categories ∪ categories appearing in expenses
  this month ∪ presets): show **planned** = allocation amount or **0** if not in store; show
  **spent** = `spentThisMonthByCategory[cat] ?? 0`.

## Legacy monthly budget (002)

**Key**: `expense-monthly-budget:v1` — `{ "amount": number }` positive.

**Migration**: See [research.md](./research.md). After successful migration save, remove legacy
key.

## Validation (Zod)

- Wrapper: `z.object({ allocations: z.array(allocationRowSchema) }).superRefine` for **no
  duplicate `category`** (case-sensitive or normalized—pick one in code; document in
  implement).

## State transitions

1. **Unset** — no valid new store or empty allocations / all zeros → empty-state UX.
2. **Set** — user saves valid allocations → persist new key; optional migration cleanup.
3. **Update** — same as set; overwrites full document.
