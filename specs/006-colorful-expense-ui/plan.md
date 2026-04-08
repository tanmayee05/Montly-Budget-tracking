# Implementation Plan: Colorful expressive expense UI

**Branch**: `006-colorful-expense-ui` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification — vibrant palette, emoji-enhanced KPIs and categories, gradients/shadows/radius, hover transitions, **consistent across four separate routes**; Next.js App Router; existing server actions + route handlers; `localStorage` unchanged; **₹ only**; **no functional or routing changes**.

## Summary

Apply a **unified visual theme** on top of the **existing multi-page layout** (`/`, `/expenses`, `/add`, `/budget`). Centralize **semantic colors**, **KPI emoji labels**, and **per-category display identity** (emoji + hue) in small shared modules, then upgrade **`dashboard-ui`**, **`AppNav`**, page shells under `src/components/expenses/pages/`, and list/budget presenters. **Do not** merge pages, change storage keys, or alter validation math—**presentation only**.

---

## Technical context

| Topic | Detail |
|--------|--------|
| **Language** | TypeScript (strict) |
| **Framework** | Next.js App Router (project version; follow in-repo Next docs) |
| **Styling** | Tailwind utility classes + optional `app/globals.css` for CSS variables / keyframes |
| **Data** | Same `localStorage` + existing server actions (`validateExpenseCreate`, etc.); no new APIs for this feature |
| **Auth** | None |
| **Testing** | Manual visual QA + `npm run lint` / `npm run build` (no new automated test mandate in spec) |

---

## UI architecture (multi-page, unchanged routes)

Keep **005** routing and composition:

| Route | Page component | Primary visual surfaces to theme |
|-------|----------------|----------------------------------|
| **`/`** | `app/page.tsx` → `DashboardHome` | Header, `BudgetSummary`, “Spending this month” card + **KPI tiles 💸💰✅⚠️**, recent list, empty states |
| **`/expenses`** | `app/expenses/page.tsx` → `ExpenseListPage` | Header, filter card, list card / rows, `EditExpenseDialog` / `DeleteConfirmDialog` |
| **`/add`** | `app/add/page.tsx` → `AddExpensePage` | Header, `AddExpenseForm` card, success line, inline links |
| **`/budget`** | `app/budget/page.tsx` → `BudgetPage` | Header, empty-plan dashed panel, `CategoryBudgetPlanner`, `CategorySpendBreakdown` |

**Shared chrome**: `app/layout.tsx` (page shell) + `src/components/layout/AppNav.tsx` — apply **gradient or tinted header bar**, **pill nav** with strong active state, same accent as buttons.

**Optional structural addition** (presentation-only): introduce **`src/components/expenses/theme/`** (or `src/lib/ui/category-display.ts`) for:

- `getCategoryDisplay(name: string)` → `{ emoji, tailwindClasses }` (see contracts)
- `KPI_ZONE_STYLES` constants for dashboard stat regions

This avoids scattering emoji strings and color class names across six files.

---

## Color palette (recommendations & application)

Use **Tailwind semantic groups**; tune for **light** and **dark** in pairs.

| Token role | Light suggestion | Dark suggestion | Apply where |
|------------|------------------|-----------------|-------------|
| **App canvas** | Soft cool tint `bg-slate-50` or subtle gradient `from-emerald-50/40 via-white to-violet-50/30` | `from-zinc-950 via-zinc-900 to-emerald-950/20` | `app/layout.tsx` outer wrapper |
| **Primary accent** | `emerald-500`–`600` (buttons, active nav, progress on-track) | `emerald-400`–`500` | `primaryButtonClass`, nav active pill, links |
| **Secondary accent** | `violet-500`/`indigo-500` borders or text for secondary actions | Lighter violet/indigo | Secondary buttons outline variant, optional card accents |
| **Surface / card** | `white/95` + `shadow-lg shadow-emerald-900/5` + `border-emerald-100/80` | `zinc-900/90` + `border-emerald-900/40` | `DashboardCard`, `DASHBOARD_CARD_*` |
| **KPI — spent 💸** | Cool rose/coral tint tile `bg-rose-50 border-rose-100` | `bg-rose-950/40 border-rose-800` | Dashboard “Spending this month” / expense-themed `StatTile` |
| **KPI — budget 💰** | Amber/gold tint `bg-amber-50 border-amber-100` | `bg-amber-950/40` | Planned total tile in `BudgetSummary` |
| **KPI — remaining ✅** | Mint/teal `bg-teal-50 border-teal-100` | `bg-teal-950/40` | Remaining tile when ≥ 0 |
| **KPI / banner — overspend ⚠️** | `amber-100` banner + `border-amber-300`; optional `red` only for **destructive** or **critical** numeric | Dark amber/red equivalents | `BudgetSummary` over state; do not replace readable text |
| **Destructive** | `red-600` (unchanged family, richer hover) | Same pattern | Delete confirm, row delete buttons |
| **Neutral chips** | `zinc-100` only as **fallback** for unmapped categories | `zinc-800` | Custom categories after hash pick |

**Gradients**: Use **subtle** `bg-gradient-to-br from-X-50 to-Y-50` on **large cards** (dashboard summary, add form container)—avoid gradients behind small body text without sufficient contrast.

---

## Emoji usage (mandatory pairings: emoji + text)

| Location | Emoji | Label / a11y pattern |
|----------|-------|----------------------|
| Dashboard monthly spend section | 💸 | Visible title e.g. “Spending this month”; `aria-labelledby` unchanged but heading includes emoji as **decorative** with redundant text |
| Budget planned total | 💰 | “Planned” / “Budget (sum)” line in `BudgetSummary` |
| Remaining | ✅ | “Remaining” when non-negative; if negative, prefer ⚠️ or keep ✅ with red value (pick one consistently—recommend **⚠️ label** when remaining &lt; 0) |
| Over budget | ⚠️ | Banner + section title fragment |
| Category breakdown header | 📊 | `CategorySpendBreakdown` section title (optional) |
| Date hints | 📅 | Optional in form helper on `/add` only if not noisy |
| Save success | ✅ | Alongside “Expense saved.” in `AddExpenseForm` |
| Nav branding | 💰 or none | Optional small emoji in `AppNav` title “INR tracker”—keep one line height |

**Categories** (preset + common synonyms, case-insensitive match):

| Match (substring or exact) | Emoji | Suggested hue family (badge) |
|----------------------------|-------|------------------------------|
| food, dining, grocery | 🎉 | orange / amber pill |
| travel, transport, fuel | 🚗 | blue / sky pill |
| shop, shopping, retail | 🛍️ | pink / fuchsia pill |
| bill, utilities, rent | 🏠 | slate / cyan pill |
| health, medical | 💊 | green pill |
| entertainment, fun | 🎬 | violet pill |
| default / unknown | 📌 or omit | **Deterministic** hash → 1 of N Tailwind “soft” backgrounds (see `research.md`) |

Implement in **`getCategoryDisplay(normalizedName)`**; `CategoryBadge` accepts optional `emoji` prop or renders from helper.

---

## Component-level styling upgrades

### 1. `src/components/expenses/dashboard-ui.tsx` (hub)

- **`DASHBOARD_CARD_CLASS` / `DASHBOARD_CARD_DASHED_CLASS`**: Stronger radius (`rounded-3xl`), layered shadow, optional gradient wash; keep `motion-safe:hover` elevation.
- **`DashboardCard`**: Prop `variant?: 'default' | 'tint-emerald' | 'tint-violet'` for page-level variety without one-off classes.
- **`StatTile`**: Prop `variant?: 'spent' | 'budget' | 'remaining' | 'danger'` mapping to background/border tints; labels include emoji per table above.
- **`CategoryBadge`**: Extend beyond `neutral`/`emphasis`: `hue?: 'food' | 'travel' | ... | 'auto'` where `auto` calls `getCategoryDisplay`.
- **Buttons**: Richer `hover:` shadows, `hover:brightness-110`, keep `focus-visible:ring-*`; ensure **`motion-reduce`** disables `scale` (already partially via `motion-safe:active:scale`).
- **`BudgetProgressBar`**: Slightly taller on budget page, optional shimmer **disabled** for simplicity (spec: no new libs).

### 2. `src/components/layout/AppNav.tsx`

- Sticky bar: **gradient** or **glass** (`backdrop-blur`, semi-transparent bg).
- Links: **pill** shape; **active** = filled primary gradient; **inactive** = ghost with hover lift.
- Transitions: `transition-all duration-200` under `motion-safe:`.

### 3. Page shells (`pages/DashboardHome`, `ExpenseListPage`, `AddExpensePage`, `BudgetPage`)

- Unify **page header** block: eyebrow (INR), `h1` with gradient text **optional** (`bg-clip-text`)—if contrast fails in dark, use solid bright emerald instead.
- Section spacing unchanged logically; optional **icon/emoji** in `SectionTitle` via small wrapper component `SectionTitleWithIcon`.

### 4. `BudgetSummary.tsx`

- Split KPI strip into **visually distinct tiles** (not uniform gray): apply `StatTile` variants 💸/💰/✅.
- Over-budget: prominent **⚠️** banner (already amber)—intensify border + icon.

### 5. `ExpenseListItem.tsx`

- Row: hover `bg-gradient-to-r from-transparent to-emerald-50/30` (dark: `to-emerald-950/20`).
- Category: use **`CategoryBadge` + emoji** from helper.

### 6. `AddExpenseForm.tsx` / `CategoryBudgetPlanner.tsx` / `CategorySpendBreakdown.tsx` / dialogs

- Form groups: **rounded-xl** tinted panels (already partially)—align border colors to palette.
- Dialogs: **border + shadow** upgrade; titles may include subtle emoji for delete ⚠️.

### 7. `src/components/ui/*` (`Card`, `Button`, `Badge`)

- Align with `dashboard-ui` tokens **or** re-export from a single **`theme.ts`** string export to prevent drift.

---

## Component → enhancement mapping (checklist for implementers)

| Component / file | Color | Emoji | Motion / other |
|------------------|-------|-------|----------------|
| `app/layout.tsx` | Canvas gradient / tint | — | — |
| `AppNav.tsx` | Primary + nav chrome | Optional brand | Hover / active pill |
| `dashboard-ui` `DashboardCard` | Shadows, borders, variants | — | Hover shadow |
| `dashboard-ui` `StatTile` | Per-KPI tints | In label string | — |
| `dashboard-ui` `CategoryBadge` | Per-category hue | From mapping | — |
| `dashboard-ui` buttons | Primary / secondary / destructive | — | scale + hover (motion-safe) |
| `BudgetSummary.tsx` | KPI tiles + over banner | 💰 ✅ ⚠️ | — |
| `DashboardHome.tsx` | Section cards | 💸 in monthly card; links unchanged | — |
| `ExpenseListPage.tsx` | Filter + list cards | — | Row hover via list item |
| `ExpenseListItem.tsx` | Row hover; badge | Category | — |
| `AddExpensePage.tsx` / `AddExpenseForm.tsx` | Form panels | ✅ on success | — |
| `BudgetPage.tsx` | Empty state dashed card | 📊 optional | — |
| `CategoryBudgetPlanner.tsx` | Row backgrounds | — | Focus rings |
| `CategorySpendBreakdown.tsx` | Bars + rows | 📊 | Bar width transition (existing) |
| `EditExpenseDialog` / `DeleteConfirmDialog` | Modal chrome | ⚠️ delete | — |

---

## Animation & micro-interactions

| Interaction | Behavior | Accessibility |
|-------------|----------|----------------|
| **Primary button hover** | `brightness` or deeper bg + `shadow-md` | Keep `focus-visible:ring-2` |
| **Secondary button hover** | Border color shift + bg tint | Same |
| **Card hover** (desktop) | `shadow-md` / `translate-y-px` optional | Prefer shadow over movement; **`lg:`** only to reduce mobile jank |
| **Nav pill** | Background + text color 200ms | `aria-current` unchanged |
| **List row** | Background fade 150–200ms | Keyboard focus: `focus-within:` ring |
| **Progress bars** | Width transition `duration-200` | Already `motion-safe:` — keep |
| **Reduced motion** | Prefix transforms with `motion-safe:`; use `motion-reduce:transition-none` where needed | OS `prefers-reduced-motion` |

---

## Server / data boundaries

- **No changes** to `src/server/actions/*.ts` behavior.
- **Route handlers** (`app/api/categories` or similar): unchanged; category **strings** from API still drive **client-side** display mapping only.

---

## Constitution check

| Principle | Status |
|-----------|--------|
| Clean / modular | New theme helpers in one folder; avoid copy-paste emoji in every page |
| App Router | Only `layout.tsx` / global CSS touched at route shell—no new server/client boundary violations |
| Server vs client | Theme helpers must be **pure** and importable from client components; no secrets |
| Types / security | Typed `CategoryDisplay` result; no env exposure |

**Gates**: PASS — no justified violations.

---

## Project structure (documentation)

```text
specs/006-colorful-expense-ui/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-theme.json
└── tasks.md          # from /speckit.tasks
```

### Source code (expected touch set)

```text
app/
├── layout.tsx                 # canvas / shell tint
├── globals.css                # optional CSS variables
src/components/
├── layout/AppNav.tsx
├── expenses/
│   ├── dashboard-ui.tsx       # cards, StatTile, CategoryBadge, buttons, bars
│   ├── BudgetSummary.tsx
│   ├── ExpenseListItem.tsx
│   ├── AddExpenseForm.tsx
│   ├── CategoryBudgetPlanner.tsx
│   ├── CategorySpendBreakdown.tsx
│   ├── EditExpenseDialog.tsx
│   ├── DeleteConfirmDialog.tsx
│   ├── pages/*.tsx            # headers / optional SectionTitle wrappers
│   └── theme/                 # NEW (optional): category-display.ts, kpi-styles.ts
└── components/ui/             # align Card/Button/Badge with tokens
```

**Structure decision**: Prefer **`src/components/expenses/theme/`** for display-only helpers used by `dashboard-ui` and pages; keeps UI kit co-located with expense domain.

---

## Phases (implementation order)

1. **Foundation** — `contracts/ui-theme.json` + `theme/category-display.ts` + optional CSS variables in `globals.css`.
2. **Design tokens in code** — Update `dashboard-ui` card/button/badge/stat variants; ensure dark mode pairs.
3. **Chrome** — `AppNav` + `layout` canvas.
4. **Dashboard** — `BudgetSummary` + `DashboardHome` KPI emoji/tints.
5. **Lists** — `ExpenseListItem` + `ExpenseListPage` surfaces.
6. **Add / Budget** — `AddExpenseForm`, `BudgetPage`, planner, breakdown, dialogs.
7. **Polish** — `app/*/loading.tsx` skeleton colors aligned; `npm run lint` / `npm run build`; quickstart manual pass.

---

## Complexity tracking

None required.

---

## Next commands

- **`/speckit.tasks`** — Break into concrete tasks (file-level).
- **`/speckit.implement`** — Execute after tasks exist.
