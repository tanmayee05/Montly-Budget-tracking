# Data model: Receipts (009)

## Entity: Receipt

Logical receipt = one uploaded file row in MariaDB.

| Field | SQL column | Type | Notes |
|-------|------------|------|--------|
| `id` | `id` | `CHAR(36)` PK | UUID v4 string |
| `originalFilename` | `original_filename` | `VARCHAR(255)` NOT NULL | Display/source name; strip path segments on ingest |
| `contentType` | `content_type` | `VARCHAR(127)` NOT NULL | Stored MIME; must be allowlisted on write |
| `sizeBytes` | `size_bytes` | `BIGINT` NOT NULL | Byte length of `body` |
| `body` | `body` | `LONGBLOB` NOT NULL | Raw file bytes |
| `createdAt` | `created_at` | `DATETIME(3)` NOT NULL | UTC upload time; list sort key (DESC) |

**Relationships**: None in v1 (no FK to `expenses`).

**State**: Insert on successful upload; row removed on delete (hard delete).

## Validation rules

- **original_filename**: After path strip, length 1–255; reject empty; no NUL.
- **content_type**: Must be one of: `application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `image/gif`.
- **size_bytes**: `> 0` and `<= 10_485_760` (10 MiB).
- **body**: Length must equal `size_bytes`.

## DDL (reference)

```sql
CREATE TABLE IF NOT EXISTS receipts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  original_filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(127) NOT NULL,
  size_bytes BIGINT NOT NULL,
  body LONGBLOB NOT NULL,
  created_at DATETIME(3) NOT NULL
);
```

Optional index (list query):

```sql
CREATE INDEX idx_receipts_created_at ON receipts (created_at DESC);
```

(Implementation may use `DESC` index if MariaDB version supports; else index on `created_at`.)

## JSON projections (API)

- **List / create response**: All fields except **`body`** — see [contracts/receipts-list-item.schema.json](./contracts/receipts-list-item.schema.json).
- **Download**: Not JSON; raw bytes + headers.
