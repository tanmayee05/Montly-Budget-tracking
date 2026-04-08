# Data Model: Budget tracking & Rupee currency

**Spec**: [spec.md](./spec.md) | **Date**: 2026-03-28

## Expense (existing)

Unchanged shape: `id`, `amount` (number, positive), `date` (`YYYY-MM-DD`), `category`,
`description`, optional `createdAt`.

**Semantics after this feature**: **`amount` is denominated in INR** for display and math.
No migration of numeric values for legacy USD-labelled rows (FR-009).

## Monthly budget (new)

| Field | Type | Rules |
|-------|------|--------|
| `amount` | number | Required when budget is “set”; MUST be **> 0** and **finite** |
| _(storage)_ | missing / null | Interpret as **no budget** (FR-006 empty state) |

**Persistence**: JSON object in `localStorage` under a versioned key, e.g.
`expense-monthly-budget:v1`:

```json
{ "amount": 25000 }
```

Or key absent / empty → **unset**.

**Lifecycle**

1. **Set / update** — User submits valid amount in **BudgetSection** → server action
   validates → client writes JSON to `localStorage`.
2. **Read** — Dashboard loads budget + expenses; compute spent this month from expenses.
3. **Clear** — Optional v1: not required by spec; if implemented later, define explicitly.

## Derived (not stored)

- **`spentThisMonth`**: Sum of `expense.amount` where `expense.date` is in the **local**
  current calendar month.
- **`remaining`**: `budget.amount - spentThisMonth` (may be **negative**).
- **`isOverBudget`**: `spentThisMonth > budget.amount` when budget is set.

## Validation (Zod)

- Budget: `z.object({ amount: z.number().positive().finite() })` for the persisted shape,
  or validate bare `number` in an action—either aligns with contract.
