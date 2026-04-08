# Agent notes

This app is **Vite + React 19 + react-router-dom**, not Next.js. Entry: `src/main.tsx` → `src/App.tsx`.
Shared Zod schemas live under `src/server/validation/` (no `"use server"`). Client validation
helpers: `src/lib/expenseValidate.ts`, `src/lib/categoryBudgetValidate.ts`.
