# Research: Receipts upload and library (009)

## 1. Storing file bytes in MariaDB vs filesystem

**Decision**: Store **metadata + `LONGBLOB`** in table `receipts` (same database as expenses).

**Rationale**: Matches spec assumption (“bytes and metadata together in the primary database”); single backup/restore story; no shared volume requirement for Docker/Kubernetes v1; scale is single-user / modest file count.

**Alternatives considered**:

- **Filesystem + DB metadata**: Better for very large files and CDN; adds volume mounts, path security, and backup coordination — rejected for v1 scope.
- **S3-compatible object store**: Strong for production scale; explicit “out of scope unless approved” per spec.

## 2. HTTP upload shape and size limits

**Decision**: **`POST /api/receipts`** with **`multipart/form-data`**, single field **`file`**. Server enforces **10 MB** max; **allowlisted** `Content-Type`: `application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `image/gif`.

**Rationale**: Browser-native `FormData` + `fetch`; one file per spec; easy to validate before insert.

**Alternatives considered**:

- **Base64 JSON**: Larger on wire and awkward for big binaries — rejected.
- **Chunked resumable upload**: Overkill for v1.

## 3. Chi / global `maxBytes` conflict

**Decision**: Keep global router limit for existing JSON APIs; attach **stricter per-route** limit only to receipt upload (e.g. `11 << 20` bytes) via middleware on `POST /api/receipts` **before** `ParseMultipartForm`.

**Rationale**: `expense-api/cmd/server/main.go` uses `maxBytes(1 << 20)` globally — receipts would fail without an exception path.

**Alternatives considered**:

- Raise global limit — risks large JSON bodies on other routes — rejected.

## 4. Download response headers

**Decision**: `GET /api/receipts/{id}/file` returns stored bytes, `Content-Type` from DB, `Content-Disposition: attachment` with a **sanitized ASCII filename**; if original name is unsafe, fall back to `receipt-{id}.{ext}`.

**Rationale**: Prevents path injection and broken headers; matches spec “sensible filename” and security assumptions.

**Alternatives considered**:

- `inline` disposition for preview — out of scope (no preview in v1).

## 5. List ordering

**Decision**: `ORDER BY created_at DESC, id DESC` for stable tie-breaking.

**Rationale**: Matches clarification “newest stored first.”

## 6. MariaDB `max_allowed_packet`

**Decision**: Document that deployment must allow **≥ 12 MB** packet for 10 MB uploads plus overhead; default MariaDB often 16M+ — verify in [quickstart.md](./quickstart.md).

**Rationale**: Insufficient packet causes opaque insert failures.
