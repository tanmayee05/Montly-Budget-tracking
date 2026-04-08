# Quickstart: Category budgets & dashboard (dev)

**Plan**: [plan.md](./plan.md)

## Prerequisites

- `npm run dev`
- DevTools → Application → Local Storage (optional)

## Smoke checks

1. **Dashboard layout**: Main page shows **clear sections** (metrics, category area, add
   expense, recent list)—not one flat stack without hierarchy.
2. **Category budgets**: Set non-negative amounts for at least **three** categories → **Save**
   → headline **monthly budget** equals **sum** of those amounts.
3. **Persistence**: Refresh browser — allocations and sum unchanged.
4. **Per category**: For the current month, **spent per category** matches manual sum of
   expenses in that category; **planned** shows stored amount or **0** if not planned.
5. **Overall over/under**: When total spent this month **exceeds** total planned, see **over
   budget** treatment and **negative overall remaining** (consistent with 002 behavior).
6. **Empty / unset**: No allocations (or all zero) → **prompt** to set budgets; no fake “₹0
   monthly cap” messaging.
7. **Migration** (optional): With only legacy `expense-monthly-budget:v1` set, first visit
   offers **General** = old total; save writes new key and clears legacy.
8. **Lint**: `npm run lint` passes.

## Lint

```bash
npm run lint
```
