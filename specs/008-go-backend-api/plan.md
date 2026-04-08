# Plan: Go backend API (replace Node/Express)

## Goal

Replace the TypeScript/Express API (`server/`) with a **Go** service that preserves:

- Same **REST paths**, **status codes**, and **JSON shapes** (`fieldErrors` on 400, expense/category-budget payloads).
- Same **MariaDB schema** and env vars (`DB_*`, `PORT`, `NODE_ENV=production` for static + SPA).
- **Vite** dev proxy still targets **port 4000**; production image serves **`dist/`** from the Go binary.

## Scope

| In scope | Out of scope |
|----------|----------------|
| `GET/POST /api/expenses`, `PATCH/DELETE /api/expenses/:id` | Rewriting the React app |
| `GET/PUT /api/category-budget`, `GET /api/health` | OpenAPI code gen from TS |
| DB bootstrap + migrations (CREATE TABLE IF NOT EXISTS) | gRPC / GraphQL |

## Stack

- **Go 1.22+**, `database/sql` + `github.com/go-sql-driver/mysql`
- **chi** for routing, **rs/cors** for CORS, **joho/godotenv** for optional repo-root `.env`
- **google/uuid** for generated expense ids

## Layout

- `expense-api/` — Go module (`cmd/server`, `internal/db`, `internal/handlers`, `internal/validate`)
- Remove runtime use of `server/*.ts`; keep `src/server/validation/*` for **client-side** Zod only.

## Docker / Compose / Helm

- **Dockerfile**: build Vite `dist` (Node stage) + compile Go binary (Alpine), runtime image runs single binary, `COPY dist`.
- **docker-compose** `app` service: image build unchanged path; **no** `npm start`.
- **Helm**: unchanged; same container port **8080**.

## Risks

- **Validation messages** may differ slightly from Zod; keep rules equivalent (amount &gt; 0, date `YYYY-MM-DD`, lengths, duplicate categories).

## Success criteria

- `npm run dev` (Vite + `go run`) works against local MariaDB.
- `docker compose up --build` and existing **Helm** flow still produce a working UI + API.
