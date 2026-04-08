# Quickstart: Personal Expense Tracker (dev)

**Plan**: [plan.md](./plan.md)

## Prerequisites

- Node.js 20+  
- MariaDB/MySQL (see `specs/007-rest-mariadb/plan.md`)  
- `.env` from `.env.example` at repo root (**do not commit**)

## Run locally

```bash
npm install
npm run dev
```

- UI: **http://localhost:3000**  
- REST API: **http://127.0.0.1:4000** (Vite proxies `/api` to this in dev)

## Smoke test (manual)

1. Add an expense with valid amount, date, category (preset or custom), description.
2. Confirm it appears in the recent list and totals update.
3. Edit the expense; confirm list + sum update.
4. Delete with confirmation; confirm removal and totals.
5. Refresh the page; data should still be present (loaded from MariaDB).
6. Keyboard-only pass (SC-007): tab through add → dashboard → edit → delete without mouse.

## Preset categories

Defined in `src/server/constants/categories.ts` (no HTTP presets endpoint).

## Persistence

- Expenses and category budgets are stored in **MariaDB** via `/api/expenses` and `/api/category-budget`.

## Lint

```bash
npm run lint
```

## Production build

```bash
npm run build
npm run preview
```

Run the API separately (`npm run start:api` or your process manager) and ensure the UI can reach it (same host with proxy, or set `VITE_API_URL` if you add that to the client later).
