# Tasks: REST API + MariaDB

**Prerequisites**: [plan.md](./plan.md)

## Done

- [x] T001 Add Express + mysql2 + cors + dotenv + tsx + concurrently; scripts `dev`, `dev:api`, `dev:client`
- [x] T002 Implement `server/db.ts` (pool, create DB + tables)
- [x] T003 Implement REST routes for expenses and category budget; reuse Zod from `src/server/validation/*`
- [x] T004 Vite `server.proxy` + `preview.proxy` for `/api` → `API_PORT`
- [x] T005 Replace `storage.ts` and `category-budget-storage.ts` with `fetch` client
- [x] T006 Update React pages/forms for async load/save + basic error UI
- [x] T007 Document `.env.example`, fix `.gitignore` for `.env` vs `.env.example`
- [x] T008 Add `server/schema.sql` reference DDL
