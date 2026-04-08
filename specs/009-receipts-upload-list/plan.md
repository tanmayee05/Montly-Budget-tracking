# Implementation Plan: Receipts upload and library

**Branch**: `009-receipts-upload-list` | **Date**: 2026-04-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification — Receipts nav, dedicated page, **one file per upload**, **MariaDB** persistence, **list** (newest stored first), **download** original, **delete** with confirmation; v1 **no** in-browser preview, **no** batch multi-file.

## Summary

Add a **Receipts** area to the existing **Vite + React Router** client and **Go (chi) + MariaDB** API: new `receipts` table storing **metadata + BLOB** per file; REST endpoints for **list**, **multipart upload**, **binary download**, and **delete**; client page with upload control, list, download links, and delete confirm dialog. Align validation and UX with current **expense** patterns (`/api/*`, Zod in `src/server/validation/`, dashboard card styling).

## Technical Context

| Item | Value |
|------|--------|
| **Language / version** | TypeScript 5.x (strict), **Go 1.22+** |
| **Client** | React 19, react-router-dom, Tailwind 4, `fetch` to `/api/*` (Vite proxy → :4000) |
| **Server** | `expense-api`: chi, `database/sql`, `go-sql-driver/mysql`, existing CORS/recover/middleware |
| **Storage** | MariaDB — new table `receipts` with `LONGBLOB` payload |
| **Testing** | `npm run lint`, `npm test`; Go: `go test ./...` where packages exist; manual [quickstart.md](./quickstart.md) |
| **Target** | Local dev + Docker/Helm same single binary (no new container) |
| **Performance** | List endpoint returns **metadata only**; downloads stream/serve BLOB; cap upload **10 MB** |
| **Constraints** | Global `maxBytes` on router today is **1 MiB** — receipt routes MUST use a **higher per-route limit** (~11 MiB) for `POST /api/receipts` only |

## Constitution Check

*GATE: Mapped to repo reality (see `AGENTS.md`); Next.js sections in constitution do **not** apply.*

- **Clean code / modularity**: New Go handler package or file (`receipts.go`), client `pages/ReceiptsPage.tsx` + thin `receipts-storage.ts` (or similar) mirroring `storage.ts` patterns.
- **Client boundaries**: Receipts page is a **client component** (`"use client"`) like other pages — needs `fetch`, file input, dialogs.
- **Types & security**: Shared Zod schemas for JSON list/response; **never** expose raw DB errors; sanitize **Content-Disposition** filename; validate **Content-Type** allowlist server-side; IDs are UUIDs (same as expenses).

**Complexity Tracking**: None required.

## Scope

| In scope (v1) | Out of scope |
|---------------|--------------|
| Nav **Receipts** + route `/receipts` | In-browser PDF/image preview |
| `GET/POST /api/receipts`, `GET/DELETE /api/receipts/{id}/…` | Batch multi-file upload |
| Multipart upload, list metadata, download bytes, delete | Link receipt ↔ expense row |
| Allowlist: PDF + common images; max **10 MB** | Virus scanning, object storage offload |
| Newest-first list by `created_at` | Multi-tenant / per-user auth |

## Design Overview

### API (REST)

- **`GET /api/receipts`** — JSON array of metadata: `id`, `originalFilename`, `contentType`, `sizeBytes`, `createdAt` (ISO 8601). Order: `created_at DESC`.
- **`POST /api/receipts`** — `multipart/form-data`, field **`file`** (single). **201** + metadata JSON on success; **400** with `fieldErrors` or `{ "error": "..." }` for type/size; **413** if middleware rejects size.
- **`GET /api/receipts/{id}/file`** — Raw file bytes, `Content-Type` from stored value, `Content-Disposition: attachment; filename="..."` with **ASCII-safe** fallback filename.
- **`DELETE /api/receipts/{id}`** — **204** on success; **404** if missing.

Exact JSON field naming: match [contracts/receipts-list-item.schema.json](./contracts/receipts-list-item.schema.json).

### Database

See [data-model.md](./data-model.md). Migration: `CREATE TABLE IF NOT EXISTS receipts` in `expense-api/internal/db/db.go` `migrate()` alongside existing tables.

### Client

- **`App.tsx`**: `<Route path="/receipts" element={<ReceiptsPage />} />`
- **`AppNav.tsx`**: add `{ to: "/receipts", label: "Receipts", end: false }`
- **`ReceiptsPage`**: upload (`<input type="file" />` + submit), loading/error states, list with download button (link or `fetch`+blob), delete with **reuse `DeleteConfirmDialog`** pattern from expenses
- **`src/server/validation/receipt.ts`** (or `receipts.ts`): Zod schemas for list items + create response (parity with Go)

### Server implementation notes

- Parse multipart with `r.ParseMultipartForm(maxMemory)` capped ~11MB; read `file` header for name/type/size.
- **UUID** new id (`google/uuid`); `created_at` UTC.
- **Filename** for Content-Disposition: derive from `original_filename` with path stripped; replace non-ASCII or unsafe chars with `_` or use `filename*` UTF-8 per RFC 5987 if time permits (plan: ASCII-safe minimum).
- **List** query: `SELECT id, original_filename, content_type, size_bytes, created_at FROM receipts ORDER BY created_at DESC, id DESC` (no `body`).

## Project Structure

### Documentation (this feature)

```text
specs/009-receipts-upload-list/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── receipts-list-item.schema.json
├── spec.md
├── checklists/
└── tasks.md              # from /speckit.tasks (not created by plan)
```

### Source (expected touchpoints)

```text
expense-api/
├── cmd/server/main.go              # register routes, receipt upload maxBytes middleware
├── internal/db/db.go               # migrate receipts table
├── internal/handlers/receipts.go   # new (or split list/upload/download/delete)
└── internal/validate/              # optional receipt validation helpers

src/
├── App.tsx
├── components/layout/AppNav.tsx
├── components/expenses/            # reuse DeleteConfirmDialog, dashboard-ui
├── components/receipts/            # new: ReceiptsPage.tsx, receipts-api.ts
└── server/validation/receipt.ts    # new Zod schemas
```

**Structure decision**: Single repo, **frontend + API** as today; no new npm package.

## Risks & mitigations

| Risk | Mitigation |
|------|------------|
| **1 MiB default body limit** breaks 10 MB upload | Route-group or single-route middleware **before** handler with `http.MaxBytesReader` / chi limit **only** on `POST /api/receipts` |
| **Large BLOB** memory spike | Use streaming read from multipart to DB `Exec` with `[]byte` bounded by max size check **before** full read if possible; for v1, reading into memory up to 10MB is acceptable per spec |
| **MIME spoofing** | Trust client `Content-Type` lightly; validate extension + magic bytes for PDF/JPEG/PNG optional in v1 — **minimum**: allowlist declared MIME + size |
| **Helm / Docker** | No chart change required if same image; ensure MariaDB `max_allowed_packet` ≥ **12M** in prod (document in quickstart) |

## Success Criteria (implementation)

- `npm run dev` + MariaDB: upload → list → download byte-identical → delete → 404 download.
- `npm run lint` clean; `go build ./...` from `expense-api` succeeds.
- Matches spec **FR-001–FR-010** and clarifications (download, delete, single file, newest first).

## Phase Mapping

- **Phase 0** — [research.md](./research.md): BLOB vs filesystem, multipart limits, Content-Disposition safety.
- **Phase 1** — [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md); agent context updated.

---

_Post-design constitution check: boundaries and security items above remain satisfied; no unjustified violations._
