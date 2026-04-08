# Tasks: 008-go-backend-api

## 1. Module skeleton

- [x] Add `expense-api/go.mod`, `expense-api/cmd/server/main.go` entrypoint
- [x] `internal/config` — env (same vars as Node: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SKIP_CREATE_DATABASE`, `PORT`, `LISTEN_HOST`, `NODE_ENV`)
- [x] `internal/envload` — optional `.env` from cwd or parent (parity with optional root `.env`)

## 2. Database

- [x] `internal/db` — connect pool, `CREATE DATABASE IF NOT EXISTS` when `DB_SKIP_CREATE_DATABASE` is not `true`
- [x] `CREATE TABLE IF NOT EXISTS` for `expenses` and `category_budget_allocations` (match existing DDL)

## 3. Validation

- [x] `internal/validate` — expense create/update/record, category-budget store (duplicate category, amounts, strings)
- [x] Map validation failures to `{ "fieldErrors": { "path": ["msg"] } }`

## 4. HTTP handlers

- [x] Expenses: GET list, POST (optional `id`/`createdAt`), PATCH by `:id`, DELETE by `:id` (409 on dup id)
- [x] Category budget: GET, PUT (transaction replace-all)
- [x] `GET /api/health` → `{ "ok": true }`
- [x] Panic/recover → 500 `{ "error": "Internal server error" }`

## 5. Server wiring

- [x] chi router, JSON body limit ~1MB, CORS (dev origins + prod `origin: true` behavior)
- [x] Production: static `dist/`, SPA fallback for non-API GET

## 6. Repo integration

- [x] `package.json`: `dev:api` → `go run ./expense-api/cmd/server` (from repo root with `cwd` or script)
- [x] **Dockerfile**: Node build + Go build, CMD runs Go binary
- [x] **docker-compose**: no change to env contract
- [x] Remove Node **`server/`** API sources (Express) to avoid duplicate backends
- [x] `.dockerignore` / eslint ignore `expense-api` if needed

## 7. Verify

- [x] Manual: `npm run dev` + CRUD expenses + category budget
- [x] `go test ./...` or `go vet` under `expense-api`
