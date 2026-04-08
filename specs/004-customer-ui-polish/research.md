# Research: Customer-facing UI polish

**Feature**: `004-customer-ui-polish` | **Date**: 2026-03-28 (rev. 2)

## R1 — Accent and neutrals

**Decision**: Keep **zinc** as the neutral scale; use **emerald** for **primary** actions and positive progress; **amber** for over-budget; **red** for destructive actions and critical numeric emphasis (e.g. negative remaining).

**Rationale**: Aligns with a calm, modern fintech feel and works in light/dark.

**Alternatives considered**: Blue primary (generic SaaS); violet (strong brand commitment).

---

## R2 — Loading experience

**Decision**: **`app/loading.tsx`** skeleton mirrors the real dashboard: header, budget card placeholder, **chart/card** placeholder, form column, recent list—using `motion-safe:animate-pulse` and `motion-reduce:animate-none`.

**Rationale**: Reduces perceived load time and matches final layout.

---

## R3 — Component primitives

**Decision**: Continue centralizing repeated patterns in **`dashboard-ui.tsx`** (and small siblings in the same folder): **`DashboardCard`**, **`SectionTitle`**, form/button classes, plus new **`CategoryBadge`** and optional **`StatTile`** / bar subcomponents when the same markup repeats **≥2** times.

**Rationale**: Constitution favors modularity; badges and KPI tiles will repeat across breakdown and recent list.

**Alternatives considered**: Full design-system package — out of scope.

---

## R4 — Reduced motion

**Decision**: Use Tailwind **`motion-safe:`** / **`motion-reduce:`** on pulse, width transitions, and optional hover elevation; keep a **global** reduced-motion note in **`globals.css`** for scroll behavior.

**Rationale**: Matches spec edge cases and platform expectations.

---

## R5 — Charts (presentation only)

**Decision**: **No new persisted fields.** Charts display **derived** values already available from expenses + category store (e.g. `spentByCategoryThisMonth`, allocations, totals). Prefer:

1. **Enhanced horizontal bars** (progress + optional segment comparison) inside a dedicated presentational component used by **`CategorySpendBreakdown`**; or  
2. **Optional donut / arc** using **CSS `conic-gradient`** or **small inline SVG** with **visible legend** and **sr-only** summary for screen readers.

**Default**: Start with **(1)** for clarity and accessibility; add **(2)** only if it does not reduce clarity on small screens.

**Alternatives considered**: **recharts** / **Chart.js** — acceptable only if product explicitly wants richer interactions later; increases bundle and test surface for a static dashboard.

---

## R6 — Category badges

**Decision**: **`CategoryBadge`** — pill (`rounded-full`, `px-2.5 py-0.5`, `text-xs font-medium`), neutral zinc background in lists; optional **subtle emerald border** when row is “selected” or focused (if selection state exists later—today, use **focus-within** on row only).

**Rationale**: Improves scan of **Recent expenses** and aligns breakdown rows with the same language.

---

## R7 — Micro-interactions

**Decision**: **CSS-first**: `transition-colors duration-200`, `active:scale-[0.98]` on primary buttons (`motion-safe:`), row **hover** background `zinc-50` / `zinc-900/40`, **focus-visible** rings on all interactive elements. Avoid **layout-shifting** animations and **auto-playing** motion.

**Rationale**: Feels polished without affecting functionality or a11y.
