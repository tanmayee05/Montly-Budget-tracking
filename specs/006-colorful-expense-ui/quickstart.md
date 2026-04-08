# Quickstart: Colorful expressive UI (006)

Manual verification after implementation. **No** route or behavior changes expected—only visuals.

## Before you start

- Complete multi-page app (**005**) on branch `main` or merged state.
- Implement **006** per [plan.md](./plan.md).

## Checks

1. **Four routes** — Visit `/`, `/expenses`, `/add`, `/budget`. Confirm **same** accent color family, card radius, and nav style on each.
2. **Dashboard KPIs** — With a real plan and under budget: identify **spent** (💸 tint), **budget** (💰 tint), **remaining** (✅ tint). Over budget: **⚠️** banner visible.
3. **Categories** — Add expenses with Food, Travel, Shopping (or synonyms); badges show **emoji + label** consistently on home recent list and full list.
4. **Custom category** — New name gets **stable** color/emoji across refresh (hash fallback).
5. **Motion** — Hover buttons and list rows: subtle feedback. Enable OS **Reduce motion**: no jarring continuous animation; focus rings still visible.
6. **Currency** — All amounts still **₹ / INR** only.
7. **Build** — `npm run lint` and `npm run build` pass.

## Regression guard

- `localStorage` keys unchanged; add/edit/delete/budget save still work.
- **No** dashboard widgets on `/expenses`; **no** merged pages.
