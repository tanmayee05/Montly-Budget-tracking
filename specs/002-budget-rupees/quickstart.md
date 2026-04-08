# Quickstart: Budget & INR (dev)

**Plan**: [plan.md](./plan.md)

## Prerequisites

- App from `001-expense-tracker` running (`npm run dev`)
- Browser devtools → Application → Local Storage (optional inspection)

## Smoke checks

1. **INR**: Open dashboard — all amounts and labels use **Rupees / INR**; **no “USD”** in
   UI for money.
2. **Budget**: In **Budget** section on the **main dashboard**, set e.g. `30000` → save →
   refresh — value still there.
3. **This month**: Add expenses dated **this month** — **Spent this month** equals their sum;
   **Remaining** = budget − spent.
4. **Over budget**: Add enough this-month expenses to exceed budget — see **over budget**
   state and **negative** remaining.
5. **No budget**: Clear budget key (or use UI if clear exists) — comparison area shows
   **prompt/empty**, not a fake ₹0 budget.
6. **Legacy**: If old data exists from USD-labelled build — amounts **unchanged numerically**,
   display INR.

## Lint

```bash
npm run lint
```
