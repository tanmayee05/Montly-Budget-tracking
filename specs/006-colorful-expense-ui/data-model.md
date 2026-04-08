# Data model (presentation layer): 006 colorful UI

This feature does **not** change persisted expense or budget entities. Below are **display-only** conceptual entities introduced for theming.

## Entity: `CategoryDisplayIdentity`

| Field | Description |
|-------|-------------|
| `sourceKey` | Normalized category string from expense or planner (trimmed; case preserved for display, lowercased for lookup) |
| `emoji` | Unicode emoji or empty if intentionally omitted |
| `badgeVariant` | Token naming a Tailwind class bundle (e.g. `food`, `travel`, `hash-3`) |
| `stable` | Boolean — true when from preset table; false when from hash fallback |

**Rules**:

- Same `sourceKey` → same `emoji` and `badgeVariant` for the lifetime of the app version (deterministic).
- Does not alter stored `Expense.category` or API category strings.

## Entity: `KpiSemanticZone`

Logical zones on the dashboard (may map to `StatTile` instances):

| Zone id | Meaning | Default emoji | Typical semantic color role |
|---------|---------|---------------|-----------------------------|
| `spent_month` | Sum spent this calendar month | 💸 | Cool / expense (rose-coral family) |
| `planned_total` | Sum of category allocations | 💰 | Warm / plan (amber-gold) |
| `remaining` | Planned − spent | ✅ (or ⚠️ if negative) | Cool success (teal-mint) or warning |
| `overspend` | User is over planned total | ⚠️ | Warning banner (amber; critical text may use red for values only) |

**Validation**: Zones derive from existing `budget-math` outputs; no new calculations.

## Relationships

- **Many expenses** → each row uses **one** `CategoryDisplayIdentity` derived from `Expense.category`.
- **Budget planner rows** → each row uses **one** `CategoryDisplayIdentity` for the category name column / badges.
- **KpiSemanticZone** → bound to **dashboard** and **`BudgetSummary`** only (not on `/expenses` per 005 constraints).
