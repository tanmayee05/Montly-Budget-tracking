# Research: Colorful expressive expense UI (006)

## R1 — Centralize category color + emoji

**Decision**: Implement **`getCategoryDisplay(normalizedCategory: string)`** returning `{ emoji: string; badgeTone: BadgeTone }` with (1) ordered **substring/preset table** (case-insensitive), (2) **deterministic fallback** for unknown names.

**Rationale**: Spec requires stable appearance per category string across views and sessions; a single function avoids drift between list and dashboard.

**Alternatives considered**:

- Random color per render — **rejected** (unstable).
- Only manual map — **rejected** (custom categories unbounded).

**Fallback algorithm**: Hash category string to index `0..(PALETTE.length-1)` where `PALETTE` is an array of Tailwind-safe **soft** badge class bundles (e.g. sky/rose/violet/cyan) defined once in code.

---

## R2 — Tailwind-only vs CSS variables

**Decision**: **Tailwind utilities first**; add **`app/globals.css`** variables only if gradient stops or shadows repeat many times (e.g. `--card-shadow`, `--accent-from`).

**Rationale**: Project already uses Tailwind 4-style utilities in `dashboard-ui`; fewer layers to maintain.

**Alternatives considered**:

- Full design-token CSS layer — **deferred** unless duplication becomes painful.

---

## R3 — KPI layout: four zones vs one card

**Decision**: Keep **`BudgetSummary`** as one section but use **distinct `StatTile` variants** (background/border) so 💸/💰/✅ read as separate “zones.” Add **⚠️** banner when over budget (existing logic).

**Rationale**: Matches FR-005 without forcing four separate DOM regions if the spec’s “zones” are interpretable as visually distinct tiles.

**Alternatives considered**:

- Four separate cards — **optional polish** if testers still confuse metrics in five-second test.

---

## R4 — Motion and `prefers-reduced-motion`

**Decision**: Prefix **transform/transition** on interactive elements with Tailwind **`motion-safe:`**; use **`motion-reduce:transition-none`** where a transition is purely decorative.

**Rationale**: Aligns with spec P4 and existing `dashboard-ui` patterns (`BUTTON_MOTION`, `BudgetProgressBar`).

---

## R5 — Emoji and accessibility

**Decision**: Emoji sit **inside visible headings** next to text; do not rely on emoji alone. For screen readers, treat as decorative in implementation guidance: ensure **heading text** includes the same meaning (“Spending this month”) without requiring emoji interpretation.

**Rationale**: Spec edge case: screen readers — emoji augment, not replace.

---

## R6 — Contrast

**Decision**: Validate **WCAG AA** for text on tinted tiles (large numerals OK; small labels must meet 4.5:1 where possible). If a gradient background hurts contrast, **drop gradient** on that node and keep solid tint.

**Rationale**: FR-010 explicit.
