---

description: "Task list for 006-colorful-expense-ui (vibrant theme, emoji KPIs, category identity)"
---

# Tasks: Colorful expressive expense UI

**Input**: Design documents from `specs/006-colorful-expense-ui/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md)

**Tests**: Not requested in spec — verify with manual steps in [quickstart.md](./quickstart.md) plus `npm run lint` / `npm run build`.

**Constraints**: **Presentation only**; four routes stay separate; `localStorage` keys and server action **behavior** unchanged; **₹** only; no new animation libraries.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallel-friendly when files do not conflict  
- **[Story]**: [US1]–[US4] match [spec.md](./spec.md) user stories (P1–P4)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Baseline before theme work.

- [x] T001 Run `npm run lint` at repository root and fix any blocking issues in files you will touch

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared **category display** helper and **dashboard-ui** token upgrades so KPI and chrome work can reuse one system.

**⚠️ CRITICAL**: Complete before user-story phases (or US1 cannot ship tinted `StatTile`s consistently).

- [x] T002 Implement `src/components/expenses/theme/category-display.ts` exporting `getCategoryDisplay(normalizedCategory: string)` (preset substring table + deterministic hash fallback for Tailwind-safe badge bundles) aligned with `specs/006-colorful-expense-ui/contracts/ui-theme.json` and [data-model.md](./data-model.md)
- [x] T003 Update `src/components/expenses/dashboard-ui.tsx`: strengthen `DASHBOARD_CARD_CLASS` / `DASHBOARD_CARD_DASHED_CLASS` (radius, shadow, optional subtle gradients per [plan.md](./plan.md)); extend `DashboardCard` with optional **`variant`** prop; add `StatTile` **`variant`** (`spent` | `budget` | `remaining` | `danger`) with emoji + text labels (💸 💰 ✅ ⚠️); enrich `primaryButtonClass` / `secondaryButtonClass` / `destructiveButtonClass` hover/focus states — **do not** wire `CategoryBadge` to `getCategoryDisplay` yet (that is US3)

**Checkpoint**: Theme helper exists; cards/stats/buttons ready for `BudgetSummary` and pages.

---

## Phase 3: User Story 1 — Recognize money status at a glance (Priority: P1) 🎯 MVP

**Goal**: Dashboard KPI zones are **color-distinct** with emoji + text; empty states are **colorful**, not flat gray slabs ([spec.md](./spec.md) US1).

**Independent Test**: With under-budget and over-budget sample data, a reviewer names spent / planned / remaining / overspend within seconds using layout and color; no plan → dashed/empty UI still inviting.

### Implementation for User Story 1

- [x] T004 [US1] Refactor `src/components/expenses/BudgetSummary.tsx` to use tinted `StatTile` variants for Spent (💸), Budget sum (💰), Remaining (✅ or ⚠️ when negative per plan), and intensify over-budget ⚠️ banner/section styling when `over` is true; refresh empty-state card styling when plan is unset
- [x] T005 [US1] Update `src/components/expenses/pages/DashboardHome.tsx` so the “Spending this month” block uses 💸 in the title/label and `StatTile` **`spent`** variant; align section cards and recent-list empty copy with the new palette (no new business logic)

**Checkpoint**: `/` alone satisfies US1 visual acceptance.

---

## Phase 4: User Story 2 — Consistent lively experience (Priority: P2)

**Goal**: Same accent, radius, and card language across **all four** routes ([spec.md](./spec.md) US2).

**Independent Test**: Navigate `/`, `/expenses`, `/add`, `/budget` — nav, headers, and primary surfaces feel one product; links and chrome match [plan.md](./plan.md) palette.

### Implementation for User Story 2

- [x] T006 [US2] Update `app/layout.tsx` outer shell (canvas gradient or cool tint behind `AppNav` + main column) per plan without changing route structure or children wiring
- [x] T007 [US2] Restyle `src/components/layout/AppNav.tsx` with glass/gradient bar, pill links, strong active state, optional small brand emoji on “INR tracker”, `motion-safe:` transitions
- [x] T008 [P] [US2] Unify page header rhythm (eyebrow, `h1`, helper text colors) in `src/components/expenses/pages/ExpenseListPage.tsx` and `src/components/expenses/pages/AddExpensePage.tsx`
- [x] T009 [P] [US2] Unify page header rhythm in `src/components/expenses/pages/BudgetPage.tsx` and adjust any remaining header copy on `src/components/expenses/pages/DashboardHome.tsx` to match US2 chrome
- [x] T010 [P] [US2] Align `src/components/ui/Card.tsx`, `src/components/ui/Button.tsx`, and `src/components/ui/Badge.tsx` with shared tokens from `src/components/expenses/dashboard-ui.tsx` (re-export or duplicate class strings intentionally kept in sync per plan)

**Checkpoint**: All four URLs share visual vocabulary.

---

## Phase 5: User Story 3 — Categories memorable and scannable (Priority: P3)

**Goal**: Category labels show **stable** emoji + hue from mapping + hash fallback everywhere lists/breakdowns show categories ([spec.md](./spec.md) US3).

**Independent Test**: Food / Travel / Shopping and a custom category appear on home recent + full list + budget breakdown with consistent badge treatment; refresh does not change custom category color.

### Implementation for User Story 3

- [x] T011 [US3] Extend `CategoryBadge` in `src/components/expenses/dashboard-ui.tsx` to support display driven by `getCategoryDisplay` from `src/components/expenses/theme/category-display.ts` (e.g. optional `categoryName` prop or `hue="auto"`) while preserving readable contrast in light/dark
- [x] T012 [US3] Update `src/components/expenses/ExpenseListItem.tsx` to render category with emoji + pill from T011 and add row hover / `focus-within` treatments per [plan.md](./plan.md)
- [x] T013 [US3] Update `src/components/expenses/CategorySpendBreakdown.tsx` row/category presentation to use the same badge identity; optionally add 📊 to section title copy
- [x] T014 [US3] Tint `src/components/expenses/CategoryBudgetPlanner.tsx` rows/panels and borders to match the global palette
- [x] T015 [US3] Refresh `src/components/expenses/AddExpenseForm.tsx` field-group surfaces and success feedback line to include ✅ and palette-aligned panels
- [x] T016 [US3] Upgrade modal chrome in `src/components/expenses/EditExpenseDialog.tsx` and `src/components/expenses/DeleteConfirmDialog.tsx` (shadows/borders); add ⚠️ to delete dialog title or message per plan

**Checkpoint**: Category appearance consistent across dashboard list, expense list, planner, breakdown.

---

## Phase 6: User Story 4 — Motion and micro-interactions (Priority: P4)

**Goal**: Subtle hover/transition feedback; **prefers-reduced-motion** respected ([spec.md](./spec.md) US4).

**Independent Test**: With reduced motion on, focus rings and pressed states remain clear; no reliance on continuous motion for understanding state.

### Implementation for User Story 4

- [x] T017 [US4] Audit and complete `motion-safe:` / `motion-reduce:` coverage in `src/components/expenses/dashboard-ui.tsx` for card elevation, button transforms, and any new transitions
- [x] T018 [US4] Audit `src/components/layout/AppNav.tsx` and `src/components/expenses/ExpenseListItem.tsx` for motion tokens; ensure list/card hovers degrade gracefully under `motion-reduce`

**Checkpoint**: Motion story satisfied without new dependencies.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Loading UI alignment, manual validation, build health.

- [x] T019 [P] Restyle skeleton placeholders in `app/loading.tsx`, `app/expenses/loading.tsx`, and `app/budget/loading.tsx` to use the new theme tints (pulse blocks remain, colors updated)
- [ ] T020 Run through manual checks in `specs/006-colorful-expense-ui/quickstart.md` (four routes, KPIs, categories, reduced motion, ₹)
- [x] T021 Run `npm run lint` and `npm run build` at repository root; fix regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** → **Phase 2** → **US1** → **US2** → **US3** → **US4** → **Polish** (recommended sequential order for one implementer).
- **US2** technically could start after Phase 2 in parallel with US1 if **T003** is done and workers coordinate on `dashboard-ui` — default plan: **US1 before US2** so dashboard KPIs validate tokens first.

### User Story Dependencies

- **US1**: Needs T002–T003.  
- **US2**: Needs T003 (shared components); best after US1 to avoid churn on `DashboardHome` header twice.  
- **US3**: Needs T002 + T003; **T011** must follow T003.  
- **US4**: Needs interactive surfaces from US2–US3; run last.

### Parallel Opportunities

- **US2**: T008 and T009 [P] touch different page files — can run together after T006–T007.  
- **US2**: T010 [P] is separate `src/components/ui/*` files — parallel with T008–T009 once `dashboard-ui` stable.  
- **US3**: T013 and T014 [P] if careful (both budget-related — sequential safer: T014 after T013). *Keep T013 → T014 sequential to avoid merge pain.*  
- **Polish**: T019 [P] three loading files in parallel.

---

## Parallel Example: User Story 2 (after T006–T007)

```text
T008 — ExpenseListPage.tsx + AddExpensePage.tsx headers
T009 — BudgetPage.tsx + DashboardHome.tsx header tweaks
T010 — src/components/ui/Card.tsx, Button.tsx, Badge.tsx
```

---

## Implementation Strategy

### MVP first (US1 only)

1. T001 → T002 → T003  
2. T004 → T005  
3. Smoke-test `/` only.

### Full delivery

1. Complete through US4 (T004–T018)  
2. T019–T021

### Task counts

| Area | Tasks |
|------|-------|
| Setup | 1 |
| Foundational | 2 |
| US1 | 2 |
| US2 | 5 |
| US3 | 6 |
| US4 | 2 |
| Polish | 3 |
| **Total** | **21** |

---

## Notes

- Do **not** edit `src/server/actions/*`, `src/components/expenses/storage.ts`, or `category-budget-storage.ts` except for accidental formatting — **no logic changes**.  
- If `StatTile` API changes, grep for all `StatTile` usages and update in the same task as T003 or immediately after.  
- Prefer importing `getCategoryDisplay` from `src/components/expenses/theme/category-display.ts` rather than duplicating emoji tables.
