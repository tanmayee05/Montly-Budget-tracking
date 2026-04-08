---
description: "Task list for 009 receipts upload and library"
---

# Tasks: Receipts upload and library (009)

**Input**: `specs/009-receipts-upload-list/` (plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md) + **extension 2026-04-02**: optional receipt on **Add Expense** and **attach later** from expense list.  
**Prerequisites**: MariaDB running; repo `.env` with `DB_*`; `npm run dev` proxy to API :4000

**Tests**: Not requested in spec — no dedicated test tasks. Use `npm run lint`, `go build`, and [quickstart.md](./quickstart.md) for verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable (different files, no ordering dependency within the same checkpoint)
- **[USn]**: User story from [spec.md](./spec.md)

## Phase 1: Setup

**Purpose**: Align implementer with contracts and repo layout before code changes.

- [x] T001 Review [plan.md](./plan.md) and [contracts/receipts-list-item.schema.json](./contracts/receipts-list-item.schema.json) for JSON field names (`originalFilename`, `sizeBytes`, `createdAt`, etc.)

---

## Phase 2: Foundational (blocking)

**Purpose**: Database + read-only list API so the receipts resource exists before UI work.

**⚠️** No user-story UI work until **T004** completes (or equivalent list endpoint works).

- [x] T002 Add `receipts` table `CREATE TABLE IF NOT EXISTS` in `expense-api/internal/db/db.go` per [data-model.md](./data-model.md) (columns: `id`, `original_filename`, `content_type`, `size_bytes`, `body`, `created_at`)
- [x] T003 [P] Add Zod schemas for receipt metadata JSON in `src/server/validation/receipt.ts` (match contract; export types for client use)
- [x] T004 Implement `GET /api/receipts` in `expense-api/internal/handlers/receipts.go` (metadata only, `ORDER BY created_at DESC, id DESC`) and register handler + route in `expense-api/cmd/server/main.go`

**Checkpoint**: `curl http://127.0.0.1:4000/api/receipts` returns `[]` after migrate.

---

## Phase 3: User Story 1 — Open Receipts and see what is stored (P1) 🎯 MVP

**Goal**: Nav **Receipts** → `/receipts` page → list receipts (newest first) + empty state + **download** original file.

**Independent Test**: Seed one row (via POST after US2 or manual SQL); open `/receipts`; see row; download matches uploaded bytes; empty DB shows empty state.

- [x] T005 [P] [US1] Add `{ to: "/receipts", label: "Receipts" }` to `src/components/layout/AppNav.tsx`
- [x] T006 [P] [US1] Add `<Route path="/receipts" element={<ReceiptsPage />} />` in `src/App.tsx` and create `src/components/receipts/pages/ReceiptsPage.tsx` (`"use client"`)
- [x] T007 [US1] Add `loadReceipts()` in `src/components/receipts/receipts-api.ts` calling `GET /api/receipts` with Zod-safe parse using `src/server/validation/receipt.ts`
- [x] T008 [US1] Finish `ReceiptsPage.tsx`: loading/error states, list metadata, empty state copy per spec; reuse styles from `src/components/expenses/dashboard-ui.tsx` where appropriate
- [x] T009 [US1] Implement `GET /api/receipts/{id}/file` in `expense-api/internal/handlers/receipts.go` (raw bytes, `Content-Type`, safe `Content-Disposition` filename) and register route in `expense-api/cmd/server/main.go`
- [x] T010 [US1] Add `downloadReceipt(id)` (e.g. `fetch` + blob + `<a download>`) in `src/components/receipts/receipts-api.ts` and wire per-row **Download** on `ReceiptsPage.tsx`

**Checkpoint**: Without upload UI, list + download work if data exists (MVP visible with manual DB insert or after US2).

---

## Phase 4: User Story 2 — Upload a file from my device (P2)

**Goal**: Single-file multipart upload; success confirmation; new row at top after refresh; busy/progress feedback.

**Independent Test**: Upload PDF/PNG under 10 MB; appears in list; download matches.

- [x] T011 [US2] In `expense-api/cmd/server/main.go`, register `POST /api/receipts` inside a **chi Group** that applies **~11 MiB** request body limit **only** to this route (global `maxBytes(1<<20)` must not block 10 MB uploads per [research.md](./research.md))
- [x] T012 [US2] Implement `POST /api/receipts` in `expense-api/internal/handlers/receipts.go`: parse `multipart/form-data` field `file`, enforce allowlist (`application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `image/gif`) and **10 MB** max, UUID id, insert row, return **201** + metadata JSON
- [x] T013 [US2] Add `uploadReceipt(file: File)` in `src/components/receipts/receipts-api.ts` using `FormData` + `fetch`
- [x] T014 [US2] Add file `<input type="file" />` (single file), submit handler, busy/disabled state, success feedback, and list refresh on `ReceiptsPage.tsx`

**Checkpoint**: Full happy-path upload → list → download without manual SQL.

---

## Phase 5: User Story 3 — Understand failures and limits (P3)

**Goal**: Clear messages for oversize, wrong type, and save/network failures (spec acceptance scenarios).

**Independent Test**: Upload >10 MB, `.exe` or disallowed type, stop API and retry — user sees specific, actionable text (not generic-only).

- [x] T015 [US3] Map API **400** `fieldErrors` / `{ error }` and non-OK responses to on-page error strings in `src/components/receipts/pages/ReceiptsPage.tsx` for upload path (oversize vs bad type vs generic failure)

**Checkpoint**: Failure cases match spec **FR-006** / **FR-008** tone.

---

## Phase 6: User Story 4 — Remove a mistaken receipt (P3)

**Goal**: Delete with confirmation; row and bytes gone; **404** on subsequent download.

**Independent Test**: Delete confirm → row disappears; refresh still gone; download returns not-found handling in UI.

- [x] T016 [US4] Implement `DELETE /api/receipts/{id}` in `expense-api/internal/handlers/receipts.go` (**204** / **404**) and register in `expense-api/cmd/server/main.go`
- [x] T017 [US4] Add `deleteReceipt(id)` in `src/components/receipts/receipts-api.ts`
- [x] T018 [US4] Reuse `src/components/expenses/DeleteConfirmDialog.tsx` on `ReceiptsPage.tsx`: per-row delete, confirm/cancel, refresh list on success

**Checkpoint**: Spec **FR-010** and **SC-006** satisfied.

---

## Phase 7: Polish & cross-cutting

- [x] T019 [P] Run `npm run lint` from repo root and `go build -o NUL ./cmd/server` from `expense-api`
- [x] T020 Walk through [quickstart.md](./quickstart.md) (curl + browser) and fix any gaps

---

## Scope extension (2026-04-02)

**User request**: While **adding an expense**, offer an **optional** receipt upload; if the user skips it, they can **attach a receipt later** after the expense exists (e.g. from the expense list).

**Design assumptions baked into tasks** (mirror into [spec.md](./spec.md) / [data-model.md](./data-model.md) via clarify/plan when convenient):

- **At most one receipt per expense** (`receipts.expense_id` **UNIQUE**, nullable).
- **`expense_id` NULL** remains valid for receipts created only from **`/receipts`** (standalone).
- **v1**: Link via optional multipart field **`expenseId`** on **`POST /api/receipts`**; expenses expose optional **`receiptId`** on **`GET /api/expenses`**.

---

## Phase 8: Foundational — expense ↔ receipt linkage

**Purpose**: Schema + API support for optional `expenseId` on receipt upload and `receiptId` on expense rows.

**⚠️** Complete before **US5** / **US6** UI tasks.

- [ ] T021 Add nullable **`expense_id CHAR(36)`** on `receipts` with **UNIQUE** + **FK** to `expenses(id)` **`ON DELETE SET NULL`** in `expense-api/internal/db/db.go` migrate (idempotent for existing DBs — use conditional `ALTER` / migration guard pattern)
- [ ] T022 [P] Extend [contracts/receipts-list-item.schema.json](./contracts/receipts-list-item.schema.json) and `src/server/validation/receipt.ts` with optional **`expenseId`** (`uuid` or `null`)
- [ ] T023 Extend **`POST /api/receipts`** in `expense-api/internal/handlers/receipts.go`: read optional multipart field **`expenseId`**; verify expense row exists; return **409** with clear JSON if expense already has a receipt; include **`expenseId`** in **201** response
- [ ] T024 Extend **`GET /api/receipts`** `List` JSON in `receipts.go` to emit **`expenseId`** per row (null when standalone)
- [ ] T025 Extend **`GET /api/expenses`** `List` in `expense-api/internal/handlers/expenses.go`: **LEFT JOIN** `receipts` on `receipts.expense_id = expenses.id` and select optional **`receiptId`** (receipt PK) per expense; preserve current sort
- [ ] T026 [P] Extend **`expenseRecordSchema`** (and related types) in `src/server/validation/expense.ts` with optional **`receiptId`**: `z.string().uuid().nullable()` (or omit vs null — match Go JSON)

**Checkpoint**: `curl` POST receipt with `expenseId` binds; second POST for same expense → **409**; `GET /api/expenses` returns **`receiptId`** when present.

---

## Phase 9: User Story 5 — Optional receipt on Add Expense (P2)

**Goal**: Add Expense form includes **optional** file field; after successful save, upload receipt when a file was chosen.

**Independent Test**: Add expense + PDF → list shows expense with **`receiptId`**; add expense without file → no **`receiptId`**.

- [ ] T027 [US5] Update `src/components/receipts/receipts-api.ts`: **`uploadReceipt(file, opts?: { expenseId?: string })`** appends **`expenseId`** to **`FormData`** when set
- [ ] T028 [US5] Update `src/components/expenses/AddExpenseForm.tsx` and `src/components/expenses/pages/AddExpensePage.tsx` if needed: optional receipt **`input type="file"`** + helper copy; after **`appendExpense`**, if file present call **`uploadReceipt`**; clear file input on success
- [ ] T029 [US5] If expense saves but receipt upload fails: show **non-blocking** error (“Expense saved; receipt not attached — use **Attach receipt** on the list”) and do not roll back expense

**Checkpoint**: Optional attach on add works; failure path still leaves a valid expense.

---

## Phase 10: User Story 6 — Attach receipt after expense exists (P2)

**Goal**: Expenses **without** **`receiptId`** show an **Attach receipt** action; after upload, list refreshes and shows linked state (chip + download affordance).

**Independent Test**: Skip file on add → from **Expenses** page attach → **`receiptId`** populated; download still works.

- [ ] T030 [US6] Extend `src/components/expenses/ExpenseListItem.tsx` props/types for optional **`receiptId`**; when absent, render **Attach receipt** (hidden file input + button); when present, show **Receipt** indicator + **Download** (call `downloadReceipt` with metadata built from id or extend `downloadReceipt` in `receipts-api.ts` to accept receipt id + filename hint)
- [ ] T031 [US6] Update `src/components/expenses/pages/ExpenseListPage.tsx`: pass **`receiptId`** from loaded expenses into items; on successful **`uploadReceipt(file, { expenseId })`** call existing **`refresh()`**; reuse upload error messaging patterns from receipts/expenses
- [ ] T032 [US6] Optionally add the same **Attach receipt** affordance to `src/components/expenses/EditExpenseDialog.tsx` when **`receiptId`** is null

**Checkpoint**: Late attachment without revisiting Add page.

---

## Phase 11: Polish (linkage)

- [ ] T033 [P] Update `src/components/receipts/pages/ReceiptsPage.tsx` to show **linked expense** when **`expenseId`** is set (short label, e.g. last 8 of UUID or “Linked to expense”)
- [ ] T034 [P] Update [quickstart.md](./quickstart.md) with multipart **`expenseId`** example; run **`npm run lint`** and **`go build ./cmd/server`** from `expense-api`
- [ ] T035 Sync [spec.md](./spec.md), [data-model.md](./data-model.md), and [plan.md](./plan.md) with linkage rules (or schedule **`/speckit.clarify`** + plan delta)

---

## Dependencies & execution order

### Phase dependencies

| Phase | Depends on |
|-------|------------|
| 1 Setup | — |
| 2 Foundational | Phase 1 |
| 3 US1 | Phase 2 |
| 4 US2 | Phase 3 (page exists; upload extends it) |
| 5 US3 | Phase 4 (upload errors need upload UI) |
| 6 US4 | Phase 3 (list UI); best after Phase 4 for realistic data |
| 7 Polish | Phases 3–6 (or stop early for partial demo) |
| 8 Linkage | Phases 1–7 (current shipped code) |
| 9 US5 | Phase 8 |
| 10 US6 | Phase 8 (US5 optional first for shared client helpers) |
| 11 Polish linkage | Phases 9–10 |

### User story dependency graph

```text
(T001–T020 delivered)
Foundational (list API + DB)
    → US1 → US2 → US3; US4
    → Phase 8 (expense_id / receiptId API)
        → US5 optional file on Add Expense
        → US6 attach from expense list (+ optional Edit dialog)
        → Phase 11 polish + docs
```

### Parallel opportunities

- **T003** parallel with **T002** (different files).
- **T005** parallel with **T006** (AppNav vs App+new page file).
- **T019** / **T034** lint vs `go build` when run together.
- **T022** parallel with **T026**; **T033** parallel with **T034**.

### Parallel example (Phase 8)

```bash
Task T022 — contracts + receipt Zod
Task T026 — expense record Zod
```

---

## Implementation strategy

### MVP first (US1 only) — historical

1. Phases **2–3** (T002–T010).  
2. **Stop**: list + download demo.

### Full receipts v1 — historical

Phases **1–7** complete (**T001–T020** marked done).

### Extension: expense-linked receipts

1. Phase **8** (T021–T026) — schema + APIs.  
2. Phase **9** (T027–T029) — Add Expense optional file.  
3. Phase **10** (T030–T032) — list (and optional edit) attach.  
4. Phase **11** (T033–T035) — UX copy + quickstart + spec sync.

---

## Task summary

| Phase | Task IDs | Count | Status |
|-------|-----------|-------|--------|
| Setup | T001 | 1 | done |
| Foundational v1 | T002–T004 | 3 | done |
| US1 | T005–T010 | 6 | done |
| US2 | T011–T014 | 4 | done |
| US3 | T015 | 1 | done |
| US4 | T016–T018 | 3 | done |
| Polish v1 | T019–T020 | 2 | done |
| **8 Linkage** | **T021–T026** | **6** | **open** |
| **9 US5** | **T027–T029** | **3** | **open** |
| **10 US6** | **T030–T032** | **3** | **open** |
| **11 Polish** | **T033–T035** | **3** | **open** |
| **Total** | **T001–T035** | **35** | **15 open** |

**Extension user stories**: US5 = 3 tasks, US6 = 3 tasks (+ 6 foundation + 3 polish).

---

## Notes

- Go JSON uses **camelCase** (`expenseId`, `receiptId`) like existing payloads.  
- **409** on duplicate attach: user-safe `{ "error": "..." }`.  
- **ON DELETE SET NULL** on FK: deleting an expense **keeps** the receipt file as standalone (`expense_id` null); switch to **CASCADE** in T021 if product should delete the receipt with the expense.  
- If `ReceiptsPage.tsx` grows large, extract `ReceiptListItem` into `src/components/receipts/ReceiptListItem.tsx`.  
- Helm/Docker: same **`max_allowed_packet`** as v1.
