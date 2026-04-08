# Feature Specification: Colorful expressive expense UI

**Feature Branch**: `006-colorful-expense-ui`  
**Created**: 2026-03-28  
**Status**: Draft  
**Input**: User description: "Update the implementation plan to make the UI more colorful, expressive, and visually attractive" — vibrant palette, colorful cards/badges/buttons, contextual emojis, color-coded dashboard KPIs, per-category color and emoji, gradients/shadows/rounded corners, transitions and hovers, consistency across Dashboard, Expenses, Add, and Budget views; separate pages unchanged; App Router and browser-local persistence unchanged; business rules and ₹-only currency unchanged.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recognize money status at a glance (Priority: P1)

When someone opens the dashboard, they see clearly separated, color-coded areas for how much they have spent this month, how much they planned, what is left, and—when applicable—that they are overspending. Each area uses a short label, optional emoji, and distinct color treatment so meaning is obvious without reading long paragraphs.

**Why this priority**: Financial clarity is the product’s core value; stronger visual encoding reduces errors and speeds scanning.

**Independent Test**: Open the dashboard with sample data representing under-budget and over-budget months; a reviewer can correctly name which zone is “spent,” “planned,” “remaining,” and “overspend” within a few seconds using only visual cues.

**Acceptance Scenarios**:

1. **Given** a user has a meaningful monthly plan and is under budget, **When** they view the dashboard, **Then** they see visually distinct treatments for total expenses (💸), monthly budget (💰), and remaining balance (✅), with harmonious bright-but-balanced colors.
2. **Given** a user is over budget, **When** they view the dashboard, **Then** overspending (⚠️) is visually prominent (e.g., warning-toned section or banner) without hiding other KPIs.
3. **Given** a user has no meaningful plan yet, **When** they view the dashboard, **Then** empty or prompt states remain friendly and colorful—not dull gray slabs—and still orient them to set a plan on the budget view.

---

### User Story 2 - Consistent lively experience across all main views (Priority: P2)

A user moves between Dashboard, all expenses, add expense, and budget views and recognizes the same visual language: navigation, cards, buttons, badges, typography rhythm, and accent colors feel like one product—not four different themes.

**Why this priority**: Consistency builds trust and reduces cognitive load when switching tasks.

**Independent Test**: Navigate all four views in one session; checklist review confirms shared palette, shared card/badge/button treatments, and shared emoji usage rules (no view reverting to a plain monochrome shell).

**Acceptance Scenarios**:

1. **Given** a user is on any of the four main views, **When** they compare chrome (navigation, page headers, primary actions), **Then** accent colors, corner radius, and shadow depth follow the same guidelines.
2. **Given** a user completes add → list → home, **When** they observe list rows and dashboard recent rows, **Then** category presentation (badge color + emoji when mapped) follows the same rules on both surfaces.

---

### User Story 3 - Categories feel memorable and scannable (Priority: P3)

Each expense category is easy to spot in lists, filters, and breakdowns through a stable pairing of color and emoji for well-known categories (e.g., food, travel, shopping), with a predictable fallback for custom or unknown names.

**Why this priority**: Categories are repeated everywhere; unique identity speeds scanning and makes the app feel crafted.

**Independent Test**: Create expenses in several preset and custom categories; in list and budget breakdown, each row’s category label shows consistent emoji+color rules per mapping table; custom categories get a default accent, not a random color per session.

**Acceptance Scenarios**:

1. **Given** categories such as Food, Travel, Shopping (or their localized equivalents in data), **When** they appear anywhere category labels show, **Then** they use the agreed emoji and hue family from the mapping (e.g., 🎉 Food, 🚗 Travel, 🛍️ Shopping — exact mapping fixed at implementation planning time).
2. **Given** a user-defined category not in the table, **When** it appears, **Then** it still receives a distinct but consistent visual treatment derived deterministically from the name (or a single neutral “custom” style), without breaking contrast for text.

---

### User Story 4 - Delightful motion without harming access (Priority: P4)

Interactive elements respond with short, smooth transitions and hover feedback on cards, buttons, and list rows. Users who prefer reduced motion receive an equivalent experience without distracting animation.

**Why this priority**: Motion reinforces interactivity but must remain optional and respectful.

**Independent Test**: Toggle the platform “reduce motion” setting (or equivalent); verify hover/focus states remain visible while non-essential transitions are suppressed or simplified.

**Acceptance Scenarios**:

1. **Given** reduced motion is off, **When** a user hovers primary buttons and tappable cards, **Then** subtle scale, shadow, or color shifts occur within a brief duration (per style guidelines).
2. **Given** reduced motion is on, **When** the same interactions occur, **Then** essential focus/pressed states remain clear and no requirement forces continuous or large movement.

---

### Edge Cases

- **Many categories**: Mapping table covers common presets; overflow categories must not produce illegible text or clashing adjacent colors in dense lists.
- **Very long category or description strings**: Emoji and badges truncate or wrap without breaking layout; touch targets stay usable on small widths.
- **Dark appearance / light appearance**: Palette and shadows have defined counterparts so contrast stays readable in both.
- **Screen readers**: Emoji augment labels; they do not replace required visible text or accessible names for KPI regions and actions.

## Requirements *(mandatory)*

### Constitution & implementation *(mandatory when feature touches app code)*

- Delivery MUST comply with `.specify/memory/constitution.md` (clean modular structure, App Router conventions, server/client boundaries, TypeScript, security). Visual work SHOULD favor shared tokens or shared style helpers so colors and radii are not copy-pasted inconsistently across views.
- Routing MUST remain split across the existing four main views (no merging pages). Persistence and validation behavior MUST remain unchanged aside from presentation.
- Currency presentation MUST remain Indian Rupees (₹ / INR wording consistent with current product rules).

### Functional Requirements

- **FR-001**: The product MUST apply a documented **bright but balanced** color system (primary accent, secondary accents, semantic success/warning/danger neutrals) used on all four main views.
- **FR-002**: **Cards** (summary blocks, form containers, list containers) MUST use rounded corners, layered or soft shadows, and MAY use light gradients or gradient borders where they improve depth without hurting readability.
- **FR-003**: **Buttons** (primary, secondary, destructive) MUST use the new palette and clearly distinct hover/active/focus-visible states consistent across views.
- **FR-004**: **Badges and category labels** MUST use pill or chip styling with hues tied to category identity rules (mapped or deterministic fallback).
- **FR-005**: The **dashboard** MUST present at least four semantically color-coded zones or cards aligned to: total expenses 💸, monthly budget 💰, remaining balance ✅, and overspending ⚠️ (overspend treatment appears only when relevant).
- **FR-006**: **Emojis** MUST be used in KPI headings or labels and in mapped categories as specified in the emoji mapping; they MUST be paired with text labels (not emoji-only meaning).
- **FR-007**: **Lists** (full expense list and dashboard recent list) MUST share row/badge styling logic so category appearance is consistent.
- **FR-008**: **Navigation** between views MUST adopt the same accent and active-state styling as the rest of the chrome.
- **FR-009**: **Motion**: non-essential hover/enter transitions MUST be subtle and short; behavior MUST respect the user’s reduced-motion preference.
- **FR-010**: **Accessibility**: text/contrast MUST remain readable on colored backgrounds; focus indicators MUST remain visible on new button and link styles.

### Visual style guidelines *(for plan/tasks — stakeholder-facing)*

| Element | Direction |
|--------|-----------|
| **Palette** | Primary: vibrant teal/emerald family; supporting: sapphire or violet for secondary actions; warm amber/coral for warnings; clear red only for destructive or critical overspend emphasis; off-white / deep slate neutrals for surfaces. |
| **Surfaces** | Cards: large radius, soft shadow, optional top or corner gradient wash; avoid flat gray-only panels as the default. |
| **Typography** | Keep hierarchy clear: strong page titles, muted helper text; use color for emphasis, not long colored paragraphs. |
| **Emoji** | KPI set: 💸 expenses, 💰 budget, ✅ remaining, ⚠️ overspend, 📊 breakdowns, 📅 dates where helpful; category table maintained alongside presets (extendable in plan). |
| **Density** | Mobile-first: touch-friendly padding; animations never block input. |

### Surface inventory *(logical areas to style — no page merge)*

| View | Areas to enhance |
|------|------------------|
| **Dashboard** | Header, nav link strip, budget summary strip, monthly spend card, recent list, empty states |
| **Expenses** | Header, filter control, list header, full rows (amount/date/category/actions), dialogs chrome |
| **Add** | Header, form card, field groups, submit feedback |
| **Budget** | Header, empty-plan guidance, planner table/rows, per-category breakdown / progress visuals |

### Key Entities

- **Category display identity**: The combination of display name, optional emoji, and color family assigned for UI; stable for a given category string within a session and across views.
- **KPI semantic region**: One of: total spent (month), planned total, remaining, overspend warning — each with mandated visual and optional emoji treatment on the dashboard.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a moderated **five-second test** with realistic data, at least **4 of 5** participants correctly identify which dashboard region corresponds to spent, planned, remaining, and (when shown) overspend, using layout and color (emoji optional to the tester).
- **SC-002**: A **consistency audit checklist** covering the four main views passes with **100%** of items for shared palette, shared button/badge rules, and shared card radius/shadow vocabulary (executed during QA / design review).
- **SC-003**: With **reduced motion** enabled at the OS/browser level, no view relies on continuous animation for essential feedback; all primary tasks (add expense, filter list, save budget) remain completable without perceiving missing state.
- **SC-004**: **Subjective rating**: in a short internal or pilot survey (≥3 participants), **≥80%** rate the app as “more visually appealing” than the pre-change baseline while **100%** still report they understand amounts in ₹.

## Assumptions

- Dark and light appearances are both in scope with paired tokens.
- Existing category preset names align closely enough to the sample emoji table that mapping is straightforward; minor naming differences are normalized in planning (e.g., case-insensitive match).
- No change to server actions, storage keys, or expense/budget validation rules—presentation only.
- Illustrations, custom icon packs, and new third-party animation libraries are **out of scope** unless later approved; CSS-level gradients and transitions are sufficient.

## Out of scope

- Merging or removing separate routes/views.
- Changing currency away from ₹ or adding multi-currency.
- Altering business rules for budget math, filters, or validation.
