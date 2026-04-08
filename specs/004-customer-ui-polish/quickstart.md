# Quickstart: Customer UI polish (dev)

**Plan**: [plan.md](./plan.md)

## Prerequisites

- `npm run dev`
- Compare **before/after** screenshots optional

## Smoke checks

1. **First load**: Navigate to `/` — **loading** state shows **skeleton** resembling the
   dashboard (not a blank page or tiny spinner only).
2. **Hierarchy**: Page title, section titles, and helper text are **visually distinct**;
   currency figures use **tabular** alignment where appropriate.
3. **Light / dark**: Toggle system theme — **body text and metrics** remain readable;
   cards and borders don’t disappear.
4. **Mobile**: Narrow viewport (~375px) — **no horizontal scroll** on main content; primary
   buttons are **easy to tap**.
5. **Forms**: Tab through **Add expense** and **Category budgets** — **focus rings** visible
   on inputs and buttons.
6. **Empty states**: Clear expenses (or use fresh profile) — **empty** messages still read
   as intentional, not broken.
7. **Over budget / delete**: Over-budget banner and **delete confirm** dialog remain **clear
   and legible** after style changes.
8. **Category badges**: In **Recent expenses** and **By category** breakdown, category
   names appear as **consistent pills/badges** (readable in light and dark).
9. **Chart / spend mix**: With expenses this month, **Spend mix** shows a **segmented bar**
   plus a short legend; values match underlying category spend (no extra data sources).
10. **Micro-interactions**: Primary buttons show a subtle **press** feedback on pointer
    devices; enable **reduced motion** in OS settings — **skeleton pulse** and **press
    scale** should **not** interfere with usability.
11. **Sticky add form** (large screens): On a wide viewport, **Add expense** stays **sticky**
    while scrolling; content below is not permanently covered.
12. **Lint**: `npm run lint` passes.

```bash
npm run lint
npm run build
```
