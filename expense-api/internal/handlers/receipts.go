package handlers

import (
	"database/sql"
	"errors"
	"fmt"
	"io"
	"net/http"
	"path/filepath"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/go-sql-driver/mysql"
	"github.com/google/uuid"
)

const (
	maxReceiptFileBytes     = 10 * 1024 * 1024
	receiptMultipartMaxMem  = 1 << 20 // 1 MiB held in memory; rest on disk temp
)

var allowedReceiptContentTypes = map[string]struct{}{
	"application/pdf": {},
	"image/jpeg":      {},
	"image/png":       {},
	"image/webp":      {},
	"image/gif":       {},
}

type Receipts struct {
	DB *sql.DB
}

type receiptMetadata struct {
	ID               string  `json:"id"`
	OriginalFilename string  `json:"originalFilename"`
	ContentType      string  `json:"contentType"`
	SizeBytes        int64   `json:"sizeBytes"`
	CreatedAt        string  `json:"createdAt"`
	ExpenseID        *string `json:"expenseId,omitempty"`
}

func (h *Receipts) List(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.QueryContext(r.Context(),
		`SELECT id, original_filename, content_type, size_bytes, created_at, expense_id FROM receipts ORDER BY created_at DESC, id DESC`)
	if err != nil {
		http.Error(w, `{"error":"Internal server error"}`, http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var out []receiptMetadata
	for rows.Next() {
		var m receiptMetadata
		var created time.Time
		var exID sql.NullString
		if err := rows.Scan(&m.ID, &m.OriginalFilename, &m.ContentType, &m.SizeBytes, &created, &exID); err != nil {
			continue
		}
		m.CreatedAt = created.UTC().Format(time.RFC3339Nano)
		if exID.Valid && exID.String != "" {
			x := exID.String
			m.ExpenseID = &x
		}
		out = append(out, m)
	}
	if out == nil {
		out = []receiptMetadata{}
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *Receipts) Create(w http.ResponseWriter, r *http.Request) {
	if err := r.ParseMultipartForm(receiptMultipartMaxMem); err != nil {
		if isMaxBytesError(err) {
			writeJSON(w, http.StatusRequestEntityTooLarge, map[string]string{"error": "File is too large (max 10 MB)"})
			return
		}
		http.Error(w, `{"error":"Invalid multipart form"}`, http.StatusBadRequest)
		return
	}
	defer func() { _ = r.MultipartForm.RemoveAll() }()

	file, header, err := r.FormFile("file")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": map[string][]string{"file": {"Choose a file to upload"}}})
		return
	}
	defer file.Close()

	body, err := io.ReadAll(http.MaxBytesReader(w, file, maxReceiptFileBytes+1))
	if err != nil {
		if isMaxBytesError(err) {
			writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": map[string][]string{"file": {"File is too large (max 10 MB)"}}})
			return
		}
		http.Error(w, `{"error":"Could not read file"}`, http.StatusBadRequest)
		return
	}
	if len(body) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": map[string][]string{"file": {"File is empty"}}})
		return
	}
	if int64(len(body)) > maxReceiptFileBytes {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": map[string][]string{"file": {"File is too large (max 10 MB)"}}})
		return
	}

	ctype := normalizeContentType(header.Header.Get("Content-Type"))
	if _, ok := allowedReceiptContentTypes[ctype]; !ok {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File type is not supported. Use PDF or a common image type (JPEG, PNG, WebP, GIF)."})
		return
	}

	origName := strings.TrimSpace(filepath.Base(header.Filename))
	if origName == "" || origName == "." {
		origName = "receipt"
	}
	if len(origName) > 255 {
		origName = truncateRunes(origName, 255)
	}

	expenseIDRaw := strings.TrimSpace(r.FormValue("expenseId"))
	var expenseIDPtr *string
	if expenseIDRaw != "" {
		eid, err := uuid.Parse(expenseIDRaw)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": map[string][]string{"expenseId": {"Invalid expense id"}}})
			return
		}
		s := eid.String()
		var dummy string
		err = h.DB.QueryRowContext(r.Context(), `SELECT id FROM expenses WHERE id = ? LIMIT 1`, s).Scan(&dummy)
		if errors.Is(err, sql.ErrNoRows) {
			writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": map[string][]string{"expenseId": {"Expense not found"}}})
			return
		}
		if err != nil {
			http.Error(w, `{"error":"Internal server error"}`, http.StatusInternalServerError)
			return
		}
		var existing string
		err = h.DB.QueryRowContext(r.Context(), `SELECT id FROM receipts WHERE expense_id = ? LIMIT 1`, s).Scan(&existing)
		if err == nil {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "This expense already has a receipt attached"})
			return
		}
		if !errors.Is(err, sql.ErrNoRows) {
			http.Error(w, `{"error":"Internal server error"}`, http.StatusInternalServerError)
			return
		}
		expenseIDPtr = &s
	}

	id := uuid.NewString()
	now := time.Now().UTC()

	var exArg any
	if expenseIDPtr != nil {
		exArg = *expenseIDPtr
	} else {
		exArg = nil
	}

	_, err = h.DB.ExecContext(r.Context(),
		`INSERT INTO receipts (id, original_filename, content_type, size_bytes, body, created_at, expense_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
		id, origName, ctype, int64(len(body)), body, now, exArg,
	)
	if err != nil {
		var me *mysql.MySQLError
		if errors.As(err, &me) && me.Number == 1062 {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "This expense already has a receipt attached"})
			return
		}
		http.Error(w, `{"error":"Could not save receipt"}`, http.StatusInternalServerError)
		return
	}

	meta := receiptMetadata{
		ID:               id,
		OriginalFilename: origName,
		ContentType:      ctype,
		SizeBytes:        int64(len(body)),
		CreatedAt:        now.Format(time.RFC3339Nano),
		ExpenseID:        expenseIDPtr,
	}
	writeJSON(w, http.StatusCreated, meta)
}

func (h *Receipts) File(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		http.NotFound(w, r)
		return
	}
	var orig string
	var ctype string
	var body []byte
	err := h.DB.QueryRowContext(r.Context(),
		`SELECT original_filename, content_type, body FROM receipts WHERE id = ? LIMIT 1`, id,
	).Scan(&orig, &ctype, &body)
	if err == sql.ErrNoRows {
		http.NotFound(w, r)
		return
	}
	if err != nil {
		http.Error(w, `{"error":"Internal server error"}`, http.StatusInternalServerError)
		return
	}

	fname := safeContentDispositionFilename(orig)
	w.Header().Set("Content-Type", ctype)
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, fname))
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(body)
}

func (h *Receipts) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		http.NotFound(w, r)
		return
	}
	res, err := h.DB.ExecContext(r.Context(), `DELETE FROM receipts WHERE id = ?`, id)
	if err != nil {
		http.Error(w, `{"error":"Internal server error"}`, http.StatusInternalServerError)
		return
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		http.NotFound(w, r)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func normalizeContentType(s string) string {
	s = strings.TrimSpace(strings.Split(s, ";")[0])
	return strings.ToLower(s)
}

func safeContentDispositionFilename(name string) string {
	base := filepath.Base(strings.TrimSpace(name))
	if base == "" || base == "." {
		base = "receipt"
	}
	var b strings.Builder
	for _, r := range base {
		if r >= 32 && r < 127 && r != '"' && r != '\\' && r != '/' {
			b.WriteRune(r)
		} else {
			b.WriteRune('_')
		}
	}
	s := strings.TrimSpace(b.String())
	if s == "" {
		return "receipt"
	}
	if len(s) > 200 {
		s = s[:200]
	}
	return s
}

func truncateRunes(s string, max int) string {
	if max <= 0 {
		return ""
	}
	if utf8.RuneCountInString(s) <= max {
		return s
	}
	var b strings.Builder
	n := 0
	for _, r := range s {
		if n >= max {
			break
		}
		b.WriteRune(r)
		n++
	}
	return b.String()
}

func isMaxBytesError(err error) bool {
	var e *http.MaxBytesError
	return errors.As(err, &e)
}
