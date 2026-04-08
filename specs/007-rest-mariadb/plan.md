# Plan: REST API + MariaDB storage

**Branch**: ad-hoc (no full spec cycle)  
**Date**: 2026-03-30

## Goal

Replace browser **localStorage** as the source of truth with **MariaDB**, exposed via a small **Express** REST API under `/api/*`. The Vite dev server **proxies** `/api` to the API process (default port **4000**).

## Stack

- **API**: Express 4, `mysql2`, `cors`, `dotenv`, `express-async-errors`, `tsx` (dev/runtime).
- **DB**: MariaDB / MySQL protocol — tables `expenses`, `category_budget_allocations`.
- **Client**: Existing React components call `fetch("/api/...")`; validation still uses shared Zod in `src/server/validation/*` and `src/lib/*`.

## Configuration

- **Environment**: `.env` (not committed) — `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `API_PORT`.
- **Bootstrap**: `server/db.ts` creates the database (if missing) and tables on startup.

## REST surface

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/health` | Liveness |
| GET | `/api/expenses` | List expenses |
| POST | `/api/expenses` | Create expense (full record + client UUID) |
| PATCH | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/category-budget` | Load `{ allocations }` |
| PUT | `/api/category-budget` | Replace all allocations (transaction) |

## Security note

Database passwords MUST live only in `.env`. Rotate any credential that was ever pasted into chat or committed.
