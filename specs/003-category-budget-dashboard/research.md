# Research: Category budgets & dashboard experience

**Feature**: `003-category-budget-dashboard` | **Date**: 2026-03-28

## R1 — Persisted shape for category budgets

**Decision**: **`localStorage` key** `expense-category-budget:v1` storing JSON:

```json
{
  "allocations": [
    { "category": "Food", "amount": 12000 },
    { "category": "Travel", "amount": 8000 }
  ]
}
```

Each `category` is a non-empty string; each `amount` is a **non-negative** finite number.
**Duplicate category names** are rejected on save (normalize to unique keys).

**Rationale**: Array form maps cleanly to ordered UI lists, Zod `.superRefine` for duplicate
detection, and JSON Schema. Matches spec FR-001/FR-003.

**Alternatives considered**

- **Flat `Record<string, number>`** — simpler JSON but weaker ordering and trickier schema
  for “array of pairs” in contracts; still viable in implementation.
- **Embed in expense blob** — would rewrite large JSON on every expense edit.

## R2 — Migration from single monthly budget (002)

**Decision**: On first load, if **`expense-category-budget:v1`** is missing/invalid **and**
`expense-monthly-budget:v1` parses to a positive amount, **initialize the planner** with one
allocation: category **`General`**, amount = former monthly total. User must **Save** to write
the new key; after successful save, **remove** the legacy key to avoid dual sources.

**Rationale**: Preserves user intent without silent data loss; aligns with spec assumption
that planning may define migration; “General” is understandable if they had no per-category
mental model yet.

**Alternatives considered**

- **Equal split across all known categories** — arbitrary; can misrepresent intent.
- **Keep both keys forever** — violates FR-002 mental model (two totals).

## R3 — Dashboard layout approach

**Decision**: **Single page** refactor of `ExpenseApp`: **(1)** header + short subtitle,
**(2)** **metrics row** (derived monthly total, spent this month, remaining / over),
**(3)** **two-column on large screens**: left **category budget + spend** panel, right **add
expense**; **(4)** full-width **recent expenses**; consistent **card** styling and `gap-6`.

**Rationale**: Meets FR-006 without new routes; responsive collapse to one column on small
viewports (FR-008).

**Alternatives considered**

- **Separate `/dashboard` route** — extra navigation; spec implies main experience.
- **Heavy charting library** — out of scope; Tailwind-based bars optional later.

## R4 — Validation surface

**Decision**: Server action **`validateCategoryBudgetsSave`** accepting the full payload
(`{ allocations: [...] }`), returning `{ success, data }` or `{ success: false, fieldErrors }`
mirroring `validateMonthlyBudget` / expenses.

**Rationale**: Constitution alignment; single round-trip validation before `localStorage` write.

**Alternatives considered**

- **Per-row client-only validation** — faster but inconsistent with repo patterns.
