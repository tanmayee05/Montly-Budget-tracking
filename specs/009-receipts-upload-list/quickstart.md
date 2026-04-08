# Quickstart: Receipts feature (009)

## Prerequisites

- Repo root `.env` with working `DB_*` (same as expenses).
- MariaDB **`max_allowed_packet`** large enough for **10 MB** uploads (e.g. **16M** or higher). Check with:

  ```sql
  SHOW VARIABLES LIKE 'max_allowed_packet';
  ```

## Local dev

1. From repo root: `npm run dev` (or run API and Vite separately).
2. Open `http://localhost:3000/receipts`.
3. Upload a small **PDF** or **PNG** under 10 MB.
4. Confirm the row appears at the **top** of the list.
5. Click **download** — open file and verify it matches the original (size / preview).
6. **Delete** with confirmation — row disappears; refresh persists empty state for that id.

## API smoke test (API running on :4000)

Replace `{id}` after create.

```bash
# List (metadata only)
curl -s http://127.0.0.1:4000/api/receipts | jq .

# Upload
curl -s -X POST http://127.0.0.1:4000/api/receipts -F "file=@./sample.pdf" | jq .

# Download to file
curl -s -D - "http://127.0.0.1:4000/api/receipts/{id}/file" -o downloaded.bin

# Delete
curl -s -o NUL -w "%%{http_code}" -X DELETE "http://127.0.0.1:4000/api/receipts/{id}"
```

Expect **201** on create, **200** + binary on download, **204** on delete, **404** on repeat delete or download.

## Docker / Helm

- No new services: same **app** image and **MariaDB** as today.
- If uploads fail with generic DB errors, increase **`max_allowed_packet`** in MariaDB server config for the deployment.

## Lint / build

```bash
npm run lint
cd expense-api && go build -o NUL ./cmd/server
```
