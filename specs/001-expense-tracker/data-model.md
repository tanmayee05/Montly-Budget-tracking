# Data Model: Personal Expense Tracker

**Spec**: [spec.md](./spec.md) | **Date**: 2026-03-28

## Entity: Expense

| Field           | Type / format        | Rules |
|-----------------|----------------------|-------|
| `id`            | string (UUID)        | Required; stable; set client-side at create |
| `amount`        | number               | Required; **> 0**; finite; single currency (display via `Intl`) |
| `date`          | ISO 8601 date string | Required; valid calendar date (`YYYY-MM-DD`) |
| `category`      | string               | Required; trimmed; non-empty; preset and/or custom per FR-001 |
| `description`   | string               | Required unless spec relaxed—**spec requires description**; trim; max length TBD in impl (recommend ≤500 chars) |
| `createdAt`     | ISO 8601 datetime    | Optional audit; can mirror `date` at create if not specified |

**Relationships**: None (flat list).

**Storage shape**: JSON array `Expense[]` under a single `localStorage` key (versioned
name, e.g. `expense-tracker:v1`).

**Lifecycle**

1. **Create** — Client generates `id`, calls Server Action to validate payload; on
   success, append to array and `localStorage.setItem`.
2. **Read** — Client `getItem`, parse JSON, sort by `date` descending for display.
3. **Update** — Find by `id`, replace object after Server Action validation success.
4. **Delete** — Remove by `id` after user confirms in UI.

**Uniqueness**: `id` unique within the stored array; last-write-wins if duplicates ever
occur (edge case: manual storage tampering).

## Preset categories

Defined in `src/server/constants/categories.ts` (example set for planning):

- Food
- Transport
- Utilities
- Entertainment
- Shopping
- Health
- Other

Custom categories: any non-empty trimmed string not restricted to this list.

## Validation mapping (FR / SC)

| Requirement | Enforcement |
|-------------|---------------|
| FR-002 positive amount | Zod `.positive()` |
| FR-003 date | Zod `string` + date parse / regex + `Date` validity check |
| FR-001 category | Zod `.min(1)` after trim; optional refine against presets for “picked” UX is UI-only |
| FR-007 update | Same schema as create + required `id` |
