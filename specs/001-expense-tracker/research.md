# Research: Personal Expense Tracker

**Feature**: `001-expense-tracker` | **Date**: 2026-03-28

## R1 — localStorage vs Server Actions (apparent conflict)

**Decision**: Use **Server Actions for validation only**; **localStorage for persistence**
on the client after successful validation.

**Rationale**: `localStorage` is unavailable on the server. Server Actions still add value:
shared Zod schemas, consistent error shapes, and alignment with the requested stack.
Route Handlers are not used to store expenses.

**Alternatives considered**

- **Server-only DB** — Rejected: contradicts clarified spec and user direction.
- **Client-only validation** — Rejected: user explicitly requested Server Actions and
  `src/server` logic.

## R2 — Route Handler purpose

**Decision**: **`GET /api/categories`** returns JSON preset list sourced from
`src/server/constants/categories.ts`.

**Rationale**: Satisfies “use Route Handlers,” keeps presets in one server-owned module,
and allows future SSR/fetch alignment without duplicating strings in the client.

**Alternatives considered**

- **Static import of presets in client only** — Simpler but skips Route Handler usage.
- **POST /api/validate** mirroring actions** — Redundant if Server Actions already
  validate.

## R3 — Next.js version vs constitution wording

**Decision**: Implement against the **installed** `next` version in `package.json` and
**`AGENTS.md` / `node_modules/next/dist/docs/`** as the source of truth.

**Rationale**: Repository ships Next 16.x today; framework rules in the constitution
still apply (App Router, boundaries, TypeScript).

**Alternatives considered**

- **Pin or downgrade to Next 15** — Deferred unless product owner standardizes versions.

## R4 — Validation library

**Decision**: **Zod** for schemas in `src/server/validation/expense.ts`.

**Rationale**: Type-safe parsing, good DX with TypeScript, easy reuse from Server Actions.

**Alternatives considered**

- **Manual guards** — More error-prone for dates and amounts.
- **Valibot** — Fine, but Zod is the most common default in Next ecosystems.
