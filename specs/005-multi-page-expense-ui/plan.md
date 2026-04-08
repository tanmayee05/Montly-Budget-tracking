# Implementation Plan: Multi-page expense experience

**Branch**: `005-multi-page-expense-ui` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)

**Summary**: Restructure the expense product into **four App Router routes** (`/`, `/expenses`, `/add`, `/budget`) so each screen has a **single primary job**. Reuse **presentational building blocks** (card, badge, buttons, list row, budget summary). Keep **existing** `localStorage` keys, validation, server actions, and **₹** semantics—**routing and layout decomposition only** unless a small glue change is unavoidable.

## Technical context

- **Stack**: TypeScript, Next.js App Router (project version), React, Tailwind 4, Zod—unchanged.
- **Persistence**: Same expense and category-budget stores as today.
- **Auth**: None.

## Route & folder structure (under `app/`)

| Address | Purpose | Suggested tree |
|--------|---------|----------------|
| **`/`** | Dashboard: recent expenses + monthly total ₹ + budget remaining / overspend | `app/page.tsx` (or `app/(main)/page.tsx` if using a route group) |
| **`/expenses`** | Full list, category filter, delete (no dashboard widgets) | `app/expenses/page.tsx` |
| **`/add`** | Full-screen add form | `app/add/page.tsx` |
| **`/budget`** | View / edit category budget plan | `app/budget/page.tsx` |

**Shared chrome**: Optional `app/layout.tsx` updates plus a **small client nav** component (links to the four routes) used from a **layout segment** (e.g. `app/(dashboard)/layout.tsx`) so every page gets consistent header/nav without duplicating markup.

## Component architecture (presentation)

Extract or relocate reusable **presentational** pieces (no new business rules):

| Building block | Role |
|----------------|------|
| **Card** | Surface wrapper (radius, border, shadow, padding) |
| **Badge** | Category / status pill (can wrap existing `CategoryBadge` or rename in `src/components/ui/`) |
| **Button** | Primary / secondary / destructive variants (can re-export from `dashboard-ui` or `ui/button`) |
| **ExpenseListItem** | Single row: amount, date, category badge, description snippet, actions |
| **BudgetSummary** | Compact KPI strip: spent, planned total, remaining, over-budget callout (dashboard card only; **not** on `/expenses`) |

**Feature-specific pages** should compose these from thin route-level components under e.g. `src/components/expenses/pages/` or colocated `*.tsx` next to routes only if tiny—prefer **named files** per screen (`DashboardHome.tsx`, `ExpenseListPage.tsx`, etc.) imported by `app/*/page.tsx`.

## Server modules (`src/server/`)

- **Keep** existing validation schemas and **server actions** behavior.
- **Restructure only** for clarity if desired: e.g. `src/server/actions/expenses.ts`, `src/server/actions/category-budgets.ts` (already exist)—split helpers into `src/server/expenses/*` and `src/server/budgets/*` **without** changing function signatures seen by the client.
- **No** new persistence keys or API contracts unless a gap is found (then document as follow-up).

## Migration from current single-page UI

- **`ExpenseApp`**: Decompose into the four experiences; remove the monolithic composition from `/` once routes exist.
- **Dialogs**: Edit/delete may stay as modals from `/expenses` or move to dedicated routes in a later iteration—default: **keep** delete confirm + optional edit dialog on list for parity.
- **Loading**: Route-level `loading.tsx` per segment if beneficial.

## Constitution check

- Modular boundaries, accessible focus/labels, no secrets in client bundles—unchanged expectations.

## Phases

1. **Routes + nav** — four pages, shared layout, placeholder sections.  
2. **Dashboard** — wire `BudgetSummary`, recent list slice, monthly total.  
3. **`/expenses`** — full list, filter, delete; exclude dashboard widgets.  
4. **`/add`** — form only; redirect or toast on success (plan default: link back to list or home).  
5. **`/budget`** — planner UI only.  
6. **Polish** — extract Card/Button/Badge/ListItem/BudgetSummary; lint/build; update agent context.

## Next commands

- `/speckit.tasks` — task breakdown for 005.  
- `/speckit.implement` — execute tasks.
