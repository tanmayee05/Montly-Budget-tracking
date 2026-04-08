# specit_sample — INR expense tracker

Vite + React 19 + TypeScript + Tailwind CSS 4 + react-router-dom. **Expense and category-budget data are stored in MariaDB (or MySQL)** and accessed through a small **Express REST API** (`server/`). Vite proxies `/api` → `http://127.0.0.1:4000` during `npm run dev` and `npm run preview`.

## Prerequisites

- **Node.js** 20+  
- **MariaDB/MySQL** running and reachable  
- **`.env`** in the repo root (copy from `.env.example`) with `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `API_PORT`. **Never commit `.env`.**

The API creates the database and tables on startup if they are missing.

## Scripts

```bash
npm install
npm run dev          # Vite (3000) + API (4000) together
npm run dev:client   # Vite only
npm run dev:api      # API only (tsx watch)
npm run build
npm run preview      # static preview + same /api proxy
npm run lint
```

Open **http://localhost:3000** after `npm run dev`.

## Structure

- `server/` — Express app, MariaDB pool, REST routes  
- `src/main.tsx` — Vite entry  
- `src/App.tsx` — routes  
- `src/components/` — UI  
- `src/lib/` — client Zod validation  
- `src/server/validation/` & `src/server/constants/` — shared schemas / presets  

Feature notes: `specs/007-rest-mariadb/plan.md`. Smoke steps: `specs/001-expense-tracker/quickstart.md` (update mentally: data is via API/DB, not localStorage).
