# Implementation Plan: Personal Expense Tracker

**Branch**: `001-expense-tracker` | **Date**: 2026-03-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-expense-tracker/spec.md`

**Stack direction**: **Dual delivery** — (1) **Next.js App Router** at repo root remains the **primary** app: Route Handlers, Server Actions, `src/server/`, `app/`, unchanged by the SPA work. (2) **Optional** **`spa/`** subdirectory: **Vite** + **React** + **react-router-dom** + Tailwind 4, sharing **`localStorage`** and **Zod schemas** via imports from **`src/server/validation`** and **`src/server/constants`**, with **SPA-only** UI under **`spa/src/`** (see [tasks.md](./tasks.md) Phase 8). **Do not** remove Next or edit existing Next-era components unless a task explicitly allows it.

## Summary

Single-user expense tracker: add / list (20 most recent) / edit / delete with confirmation,
preset+custom categories, totals (sum + count), keyboard-accessible UI. **Next app**:
server-side validation via Server Actions; **`GET /api/categories`**; client
`localStorage`. **SPA**: client-side validation using the **same** Zod definitions;
presets via **static import** of `PRESET_CATEGORIES`; same storage key as
`src/components/expenses/storage.ts`. No authentication.

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Node.js per Next + Vite tooling  
**Primary Dependencies**: Next.js (App Router), React 19, Tailwind CSS 4, Zod; **in `spa/`**:
Vite, `@vitejs/plugin-react`, `react-router-dom`  
**Storage**: Browser **`localStorage`** (versioned key); no server DB  
**Testing**: `npm run lint`; optional Vitest later for pure validation  
**Target Platform**: Evergreen browsers  
**Project Type**: **Next.js web app (root)** + **optional Vite SPA (`spa/`)**  
**Performance Goals**: Instant local CRUD; dashboard list capped at 20 rows  
**Constraints**: No auth; FR-011; Phase 8 must not regress the Next app  
**Scale/Scope**: Single user; UI list cap 20; storage unbounded

## Constitution Check

- **Clean code**: Next layout unchanged; SPA code lives under **`spa/src/`** with small
  shared imports from **`src/server/validation`** (pure Zod) and **`storage.ts`**.
- **Modularity**: **`src/server/`** remains source of schemas and server actions; SPA adds
  **`spa/src/lib/*`** for client-side `{ success, fieldErrors }` wrappers only.
- **Next.js / App Router**: Unchanged for **`app/`** routes and metadata.
- **Server vs client**: Existing `'use client'` / Server Action split preserved for Next.
- **Types & security**: Strict TypeScript; no secrets in client bundle.

## Project Structure

### Documentation (this feature)

```text
specs/001-expense-tracker/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── expense.schema.json
│   └── categories-response.schema.json
└── spec.md
```

### Source Code (repository root)

```text
app/                            # Next.js App Router (unchanged by Phase 8)
├── layout.tsx
├── page.tsx
├── globals.css
├── api/categories/route.ts
└── …

src/
├── server/
│   ├── actions/expenses.ts     # Server Actions (Next)
│   ├── validation/expense.ts   # Zod — shared with SPA via import
│   └── constants/categories.ts # PRESET_CATEGORIES — shared with SPA
└── components/
    └── expenses/               # Next client components (unchanged by Phase 8)

spa/                            # Added in Phase 8 — separate package.json
├── package.json
├── vite.config.ts
├── index.html
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── SpaLayout.tsx / SpaNav.tsx
    └── lib/expenseClientValidate.ts
```

**Path alias**: Configure **`spa/vite.config.ts`** so **`@/*`** resolves to the **repo
root** (same as Next `tsconfig` paths), enabling `import … from "@/src/..."` from SPA code.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Dual stack | User asked for React SPA **without** removing Next | Single stack would require migration |

## Phase 0: Research (consolidated)

See [research.md](./research.md).

## Phase 1: Design (consolidated)

- **Data model**: [data-model.md](./data-model.md)
- **Contracts**: [contracts/](./contracts/)
- **Quickstart**: [quickstart.md](./quickstart.md) — append SPA run instructions when Phase 8 lands

## Implementation notes (for `/speckit.implement`)

**Next app (Phases 1–7)**: Unchanged from original design — Server Actions validate; client
writes `localStorage` after success; `/api/categories` serves presets.

**SPA (`spa/`, Phase 8)**:

1. **Validation**: Implement **`spa/src/lib/expenseClientValidate.ts`** using imports from
   **`src/server/validation/expense.ts`**; return the same serializable shapes as server
   actions.
2. **Presets**: Import **`PRESET_CATEGORIES`** from **`src/server/constants/categories.ts`**
   in SPA (no fetch required).
3. **UI**: Fork or add parallel components under **`spa/src/`**; **do not** edit
   **`AddExpenseForm.tsx`** / **`EditExpenseDialog.tsx`** used by Next.
4. **IDs**: **`crypto.randomUUID()`** for new expenses.
5. **Fonts**: Use CSS **`@import`** or **`@fontsource/*`** in **`spa/src/index.css`** (do
   not remove **`next/font`** usage in **`app/layout.tsx`**).
6. **Accessibility**: Match FR-011 in SPA styles and components.
