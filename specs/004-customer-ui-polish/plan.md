# Implementation Plan: Customer-facing UI polish

**Branch**: `004-customer-ui-polish` | **Date**: 2026-03-28 (rev. 2) | **Spec**: [spec.md](./spec.md)

**Input**: Modern, attractive, user-friendly UI for the expense dashboard—**presentation and UX only** (no new business rules, no auth, **localStorage** and **INR (₹)** unchanged).

## Summary

Evolve the app toward a **clean, minimal, modern** interface: stronger **spacing and typographic hierarchy**, **polished** buttons/cards/inputs, a **cohesive color system**, a **clearer dashboard** (totals + budget state at a glance), **category badges**, **chart-like visuals** built from **existing aggregates** (no new saved fields), a **tidier recent-expense layout**, and **subtle micro-interactions** (CSS-first, `prefers-reduced-motion` safe).

**Hard constraints**

- **Next.js App Router** only; same routes and data flow as today.
- **No authentication**; **no** new APIs or **localStorage** keys/shapes—only how data is shown.
- **Currency**: Indian Rupees (₹); keep existing formatting helpers and semantics.
- **No functionality change**: same actions (add/edit/delete expense, save category budgets); validation and server actions unchanged.

## Goals (what “better UI” means here)

| Area | Direction |
|------|-----------|
| **Layout** | Minimal chrome, generous whitespace, single-column mobile → structured grid on `lg`, clear section boundaries without clutter. |
| **Typography** | Obvious levels: page title → section title → body → helper; **tabular numerals** for all money. |
| **Controls** | Primary/secondary/destructive styles; consistent height, radius, focus rings; disabled/loading visually distinct. |
| **Color** | Neutral base + one primary accent + semantic warning (over-budget) + destructive red—used predictably everywhere. |
| **Dashboard** | **Totals** read as KPI-style tiles; **budget** shows planned vs spent vs remaining with strong status cues (on-track vs over). |
| **Categories** | **Badges/pills** for category names in lists (and optionally in breakdown rows) for scannability. |
| **Charts** | Lightweight **visualizations** of data already computed (e.g. share of spend by category, progress vs plan)—prefer **CSS / minimal SVG** in client components; **no new persistence**. |
| **Recent expenses** | Card or grouped list with clear rows, badges, optional row hover/focus, consistent actions. |
| **Motion** | Short transitions (`transition-colors`, `transform`, opacity); **no** motion that blocks tasks; respect **reduced motion**. |

## Visual style / theme

- **Overall**: **Clean, modern “product” UI**—inspired by calm fintech dashboards (Notion-linear meets banking app clarity), not playful illustration-heavy marketing sites.
- **Surfaces**: Soft cards on a slightly tinted page background; light **border** + **soft shadow** (or shadow only on hover where appropriate).
- **Corners**: Consistent **large radius** on cards (`rounded-2xl` family); slightly smaller on inputs/buttons.
- **Density**: Default to **comfortable** spacing; avoid cramming secondary text next to primary numbers without hierarchy.

## Suggested color palette

| Role | Light | Dark | Notes |
|------|-------|------|--------|
| **Page / canvas** | `zinc-50` → `zinc-100` gradient or flat | `zinc-950` / near-black | Keeps content cards legible. |
| **Card surface** | `white` / `white/90` with border | `zinc-950/90` with border | Subtle **backdrop-blur** optional on supported browsers. |
| **Text primary** | `zinc-900` | `zinc-50` | Body and titles. |
| **Text muted** | `zinc-600` / `zinc-500` | `zinc-400` / `zinc-500` | Helpers, metadata. |
| **Primary accent** | **Emerald** `600` (buttons, positive progress, links) | **Emerald** `500`–`400` | “On track / save / growth”. |
| **Warning** | **Amber** (over-budget banners, bars over 100%) | Same family | Not interchangeable with primary. |
| **Destructive** | **Red** `600` (confirm, delete) | Red `500`–`400` | Only for dangerous actions/errors. |
| **Focus ring** | Emerald-tinted ring + offset | Same, offset matches dark surfaces | Meets keyboard and contrast expectations. |

Palette is **guidance**—implement with Tailwind tokens / CSS variables in [`app/globals.css`](../../app/globals.css) so tweaks stay centralized.

## Layout structure (dashboard)

Recommended **information order** (already close to current `ExpenseApp`—refine visually, not reorder logic unless it improves scan):

1. **Hero / header** — Product context + short value line (INR, local-only).
2. **Budget strip / card** — “This month”: spent, planned sum, remaining; **over-budget** state visually dominant but not chaotic.
3. **Main grid (`lg`)**  
   - **Left (wider)**: Category budgets planner + **chart/breakdown** block (see below).  
   - **Right (narrower)**: Add expense form as a **sticky-friendly** column on large screens if layout allows without layout shift issues.
4. **Recent expenses** — Full-width section below; table-like or **rich list** with badges and clear actions.
5. **Dialogs** — Same modal pattern; aligned padding, title, destructive emphasis.

Use **consistent horizontal padding** (`px-4` mobile, max-width container centered) and **vertical rhythm** (`gap-8` / `gap-10` between major sections).

## Components to redesign (existing files)

Touch **presentation only** in:

| Component | Redesign focus |
|-----------|----------------|
| [`ExpenseApp.tsx`](../../src/components/expenses/ExpenseApp.tsx) | Section spacing, grid balance, optional sticky aside, landmarks/labels for regions. |
| [`BudgetStatus.tsx`](../../src/components/expenses/BudgetStatus.tsx) | KPI-style metrics, stronger on/off track visuals, clearer connection to category breakdown. |
| [`ExpenseSummary.tsx`](../../src/components/expenses/ExpenseSummary.tsx) | Totals as **tiles** or stat row; emphasize sum and count hierarchy. |
| [`CategorySpendBreakdown.tsx`](../../src/components/expenses/CategorySpendBreakdown.tsx) | **Chart-like** bars, optional **donut/arc** summary using **derived** percentages; category **badges**. |
| [`CategoryBudgetPlanner.tsx`](../../src/components/expenses/CategoryBudgetPlanner.tsx) | Input groups, row layout, inline validation alignment, primary CTA prominence. |
| [`AddExpenseForm.tsx`](../../src/components/expenses/AddExpenseForm.tsx) | Field grouping, labels, hint text hierarchy, primary button. |
| [`ExpenseRecentList.tsx`](../../src/components/expenses/ExpenseRecentList.tsx) | Row layout, **badges**, hover/focus row state, action button cluster. |
| [`EditExpenseDialog.tsx`](../../src/components/expenses/EditExpenseDialog.tsx) / [`DeleteConfirmDialog.tsx`](../../src/components/expenses/DeleteConfirmDialog.tsx) | Modal shell, spacing, button hierarchy, destructive clarity. |
| [`dashboard-ui.tsx`](../../src/components/expenses/dashboard-ui.tsx) | Extend shared primitives (cards, titles, buttons, **badges**) as patterns repeat. |
| [`app/globals.css`](../../app/globals.css) | Tokens, base typography, motion defaults. |
| [`app/loading.tsx`](../../app/loading.tsx) | Skeletons that mirror final dashboard + chart placeholders. |
| [`app/layout.tsx`](../../app/layout.tsx) | Metadata and root **text/background** defaults if needed. |

## New / extracted presentational components (recommended)

Add **only** presentational building blocks (props in = render out; data still from parents):

| Component | Responsibility |
|-----------|----------------|
| **`CategoryBadge`** | Pill label for category string; optional `size` / `tone` (neutral vs emphasis). |
| **`StatTile` or `KpiStat`** | Label + big **tabular** value + optional delta/subtext (for totals / budget metrics). |
| **`SpendShareBar` / `BudgetProgressBar`** | Reusable bar (0–100%+) with semantic colors; used in breakdown and optionally budget header. |
| **`CategorySpendChart` (optional)** | Composes rows or a compact **horizontal bar chart** / **segmented bar** from existing `spentByCategory` + plan data—**no new fetches**. |
| **`RecentExpenseRow`** (optional) | Single row UI for list to keep `ExpenseRecentList` readable. |

**Charting strategy**: Default to **no new npm chart library**—use **div/SVG/CSS** (e.g. flex-based bars, `conic-gradient` donut, or simple SVG arc) so bundle size and behavior stay predictable. If a library is introduced later, it must be **read-only** over props derived in existing components (out of scope unless explicitly approved).

## How dashboards & category budgets should *look*

- **Totals**: Two–three **StatTiles** (count, sum ₹, optional short helper). Numbers are the hero; helpers are smaller and muted.
- **Budget header**: When a plan exists, show **three aligned metrics** (spent / budget / remaining) with **consistent iconography or labels**; over-budget uses **amber panel** + short explanation; remaining negative uses **red** number only, not whole-card red.
- **Category breakdown**: Each category row: **badge** + name, **spent / planned** in tabular figures, **bar** showing utilization (capped visually at 100% with optional “overflow” styling for over-plan).
- **Category budget form**: Each row: label + **single** amount field; errors **next to the row**; submit is **one** clear primary action at bottom.
- **Charts**: At most **one primary** chart block per view (e.g. “Spend mix this month” or “Plan vs actual” bar set)—derived from the same data already shown in text, to reinforce understanding—not new analytics.

## Micro-interactions & animation

- **Buttons**: `active:scale-[0.98]` or subtle brightness change; `transition-colors duration-200`.
- **Cards**: Optional `hover:shadow-md` on desktop only where it isn’t distracting; **no** hover-dependent information.
- **List rows**: Light background change on **hover** and visible **focus** ring for keyboard.
- **Bars**: **Width** transition on data change (`motion-safe:transition-[width]`), disabled under `motion-reduce`.
- **Dialogs**: Backdrop + panel already present; optional short opacity transition if implementable without layout jank.

All of the above must **degrade** cleanly with **`prefers-reduced-motion: reduce`**.

## Technical context

**Language/Version**: TypeScript 5.x, Next.js **16.2.x**, React 19  
**Primary dependencies**: Tailwind CSS **4**, `next/font` (Geist)  
**Storage / API**: **Unchanged** — see [data-model.md](./data-model.md)  
**Testing**: `npm run lint`, `npm run build`, manual pass + [quickstart.md](./quickstart.md) (update checklist when UI deltas land)  
**Project type**: App Router — `app/` + `src/components/expenses/` (+ optional `src/components/ui/` only if shared outside expenses)

## Constitution check

- **Modularity**: Presentational components only; **no** budget/expense math inside CSS.
- **Accessibility**: Contrast, labels, focus, dialog titles; charts need **text alternatives** (existing figures + `sr-only` where needed).
- **Next.js**: Follow `AGENTS.md` and `node_modules/next/dist/docs/` for App Router boundaries.

## Project structure

### Documentation

```text
specs/004-customer-ui-polish/
├── plan.md          ← this file
├── research.md      ← palette, motion, chart/badge decisions
├── data-model.md
├── quickstart.md
├── tasks.md         ← regenerate via /speckit.tasks after plan changes
└── spec.md
```

### Source touchpoints (summary)

```text
app/globals.css, app/layout.tsx, app/loading.tsx
src/components/expenses/
  ExpenseApp.tsx, BudgetStatus.tsx, ExpenseSummary.tsx,
  CategorySpendBreakdown.tsx, CategoryBudgetPlanner.tsx,
  AddExpenseForm.tsx, ExpenseRecentList.tsx,
  EditExpenseDialog.tsx, DeleteConfirmDialog.tsx,
  dashboard-ui.tsx
  (+ optional: CategoryBadge.tsx, chart/row helpers)
```

## Phases

- **Phase 0 — Research**: [research.md](./research.md) (palette, charts, badges, motion).
- **Phase 1 — Design**: [data-model.md](./data-model.md) (still no schema changes); extend **quickstart** with badge/chart/motion checks when implementing.
- **Phase 2 — Tasks**: Run **`/speckit.tasks`** to refresh **`tasks.md`** so work items match this plan (badges, chart block, micro-interactions).

## Out of scope

- Auth, sync, multi-user, new APIs, new **localStorage** keys, currency conversion, exporting data, or changing validation rules.
- Heavy third-party charting unless explicitly added later as a separate decision.
