# Research: Budget tracking & Rupee currency

**Feature**: `002-budget-rupees` | **Date**: 2026-03-28

## R1 — Where to store monthly budget

**Decision**: **Separate `localStorage` key** (e.g. `expense-monthly-budget:v1`) holding
JSON `{ "amount": number }` or `null` / missing = unset.

**Rationale**: Avoids migrating the existing expense array schema and keeps reads/writes
small and explicit. Matches device-local persistence from spec FR-008.

**Alternatives considered**

- **Single merged settings blob** with expenses — fewer keys but requires migration and
  larger writes on every expense change.
- **Server persistence** — out of scope for personal local tracker.

## R2 — “Current month” boundary

**Decision**: Compare expense **`date` string** (`YYYY-MM-DD`) **year and month** to the
**browser local** current year/month (from `Date` getters).

**Rationale**: Matches spec “user’s local date context” and avoids parsing midnight UTC
incorrectly for local users.

**Alternatives considered**

- **UTC month** — can misclassify expenses near timezone boundaries for typical users.

## R3 — INR presentation

**Decision**: **`Intl.NumberFormat`** with **`currency: 'INR'`** and locale **`en-IN`**
(default choice; switch to `hi-IN` only if product owner prefers).

**Rationale**: Standard, accessible, consistent rupee symbol/grouping without hardcoding
strings.

**Alternatives considered**

- Manual `₹` prefix — error-prone for grouping/locale.

## R4 — Server action for budget

**Decision**: **`validateMonthlyBudget`** server action mirroring expense validation
pattern (Zod in `src/server`, callable from client forms).

**Rationale**: Satisfies constitution/server validation discipline; budget still saved only
on client after success.

**Alternatives considered**

- **Client-only Zod** — faster but diverges from established pattern in this repo.

## R5 — Next.js major version vs constitution text

**Decision**: Treat **Next.js 16.x** (as in `package.json`) as authoritative for this repo;
follow **`node_modules/next/dist/docs/`** and `AGENTS.md` when behavior differs from older
Next.js.

**Rationale**: Constitution template references Next.js 15; the installed framework is newer.
Planning and implementation align with the **running** version to avoid mismatched APIs.

**Alternatives considered**

- **Downgrade to Next 15** — rejected; unnecessary churn versus updating plan/agent context
  to reflect Next 16.
