package handlers

import (
	"database/sql"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"expense-api/internal/validate"

	"github.com/go-chi/chi/v5"
	"github.com/go-sql-driver/mysql"
	"github.com/google/uuid"
)

type Expenses struct {
	DB *sql.DB
}

func (h *Expenses) List(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.QueryContext(r.Context(),
		`SELECT e.id, e.amount, e.date, e.category, e.description, e.created_at, r.id
FROM expenses e
LEFT JOIN receipts r ON r.expense_id = e.id
ORDER BY e.date DESC, e.id DESC`)
	if err != nil {
		log.Printf("[expenses] list query: %v", err)
		http.Error(w, `{"error":"Internal server error"}`, http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var out []validate.ExpenseRecord
	for rows.Next() {
		var e validate.ExpenseRecord
		var created sql.NullString
		var rid sql.NullString
		var dateVal interface{}
		var amountVal interface{}
		if err := rows.Scan(&e.ID, &amountVal, &dateVal, &e.Category, &e.Description, &created, &rid); err != nil {
			continue
		}
		e.Amount = scanAmount(amountVal)
		e.Date = formatDate(dateVal)
		if created.Valid && created.String != "" {
			c := created.String
			e.CreatedAt = &c
		}
		if rid.Valid && rid.String != "" {
			r := rid.String
			e.ReceiptID = &r
		}
		if v := validate.ValidateExpenseRecord(e); v.Empty() {
			out = append(out, e)
		}
	}
	writeJSON(w, http.StatusOK, out)
}

func scanAmount(v interface{}) float64 {
	switch t := v.(type) {
	case float64:
		return t
	case []byte:
		f, _ := strconv.ParseFloat(string(t), 64)
		return f
	case string:
		f, _ := strconv.ParseFloat(t, 64)
		return f
	default:
		return 0
	}
}

func formatDate(v interface{}) string {
	switch t := v.(type) {
	case time.Time:
		return t.UTC().Format("2006-01-02")
	case []byte:
		return string(t)
	case string:
		if len(t) >= 10 {
			return t[:10]
		}
		return t
	default:
		return ""
	}
}

func (h *Expenses) Create(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Amount      float64  `json:"amount"`
		Date        string   `json:"date"`
		Category    string   `json:"category"`
		Description string   `json:"description"`
		ID          *string  `json:"id"`
		CreatedAt   *string  `json:"createdAt"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, `{"error":"Invalid JSON"}`, http.StatusBadRequest)
		return
	}
	_, fe := validate.ValidateExpenseCreate(body.Amount, body.Date, body.Category, body.Description, body.ID, body.CreatedAt)
	if !fe.Empty() {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": fe})
		return
	}
	id := uuid.NewString()
	if body.ID != nil && strings.TrimSpace(*body.ID) != "" {
		id = strings.TrimSpace(*body.ID)
	}
	now := time.Now().UTC().Format(time.RFC3339Nano)
	created := now
	if body.CreatedAt != nil && strings.TrimSpace(*body.CreatedAt) != "" {
		created = strings.TrimSpace(*body.CreatedAt)
	}
	rec := validate.ExpenseRecord{
		ID: id, Amount: body.Amount, Date: body.Date, Category: body.Category, Description: body.Description,
		CreatedAt: &created,
	}
	if v := validate.ValidateExpenseRecord(rec); !v.Empty() {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": v})
		return
	}
	_, err := h.DB.ExecContext(r.Context(),
		`INSERT INTO expenses (id, amount, date, category, description, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
		rec.ID, rec.Amount, rec.Date, rec.Category, rec.Description, created,
	)
	if err != nil {
		var me *mysql.MySQLError
		if errors.As(err, &me) && me.Number == 1062 {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "Expense id already exists"})
			return
		}
		panic(err)
	}
	writeJSON(w, http.StatusCreated, rec)
}

func (h *Expenses) Patch(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var body struct {
		Amount      float64 `json:"amount"`
		Date        string  `json:"date"`
		Category    string  `json:"category"`
		Description string  `json:"description"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, `{"error":"Invalid JSON"}`, http.StatusBadRequest)
		return
	}
	if fe := validate.ValidateExpenseUpdate(id, body.Amount, body.Date, body.Category, body.Description); !fe.Empty() {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": fe})
		return
	}
	var created sql.NullString
	err := h.DB.QueryRowContext(r.Context(), `SELECT created_at FROM expenses WHERE id = ? LIMIT 1`, id).Scan(&created)
	if errors.Is(err, sql.ErrNoRows) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "Not found"})
		return
	}
	if err != nil {
		panic(err)
	}
	var createdPtr *string
	var createdArg any
	if created.Valid {
		createdPtr = &created.String
		createdArg = created.String
	} else {
		createdArg = nil
	}
	_, err = h.DB.ExecContext(r.Context(),
		`UPDATE expenses SET amount = ?, date = ?, category = ?, description = ?, created_at = ? WHERE id = ?`,
		body.Amount, body.Date, body.Category, body.Description, createdArg, id,
	)
	if err != nil {
		panic(err)
	}
	var rid sql.NullString
	_ = h.DB.QueryRowContext(r.Context(),
		`SELECT id FROM receipts WHERE expense_id = ? LIMIT 1`, id,
	).Scan(&rid)
	var receiptPtr *string
	if rid.Valid && rid.String != "" {
		r := rid.String
		receiptPtr = &r
	}
	rec := validate.ExpenseRecord{
		ID: id, Amount: body.Amount, Date: body.Date, Category: body.Category, Description: body.Description,
		CreatedAt: createdPtr, ReceiptID: receiptPtr,
	}
	writeJSON(w, http.StatusOK, rec)
}

func (h *Expenses) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	res, err := h.DB.ExecContext(r.Context(), `DELETE FROM expenses WHERE id = ?`, id)
	if err != nil {
		panic(err)
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "Not found"})
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
