package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"expense-api/internal/validate"
)

type CategoryBudget struct {
	DB *sql.DB
}

func (h *CategoryBudget) Get(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.QueryContext(r.Context(),
		`SELECT category, amount FROM category_budget_allocations ORDER BY category`)
	if err != nil {
		panic(err)
	}
	defer rows.Close()
	var allocations []validate.Allocation
	for rows.Next() {
		var a validate.Allocation
		var av any
		if err := rows.Scan(&a.Category, &av); err != nil {
			continue
		}
		a.Amount = scanAmount(av)
		allocations = append(allocations, a)
	}
	writeJSON(w, http.StatusOK, validate.BudgetStore{Allocations: allocations})
}

func (h *CategoryBudget) Put(w http.ResponseWriter, r *http.Request) {
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	var store validate.BudgetStore
	if err := dec.Decode(&store); err != nil {
		http.Error(w, `{"error":"Invalid JSON"}`, http.StatusBadRequest)
		return
	}
	if fe := validate.ValidateBudgetStore(store); !fe.Empty() {
		writeJSON(w, http.StatusBadRequest, map[string]any{"fieldErrors": fe})
		return
	}
	tx, err := h.DB.BeginTx(r.Context(), nil)
	if err != nil {
		panic(err)
	}
	defer func() { _ = tx.Rollback() }()
	if _, err := tx.ExecContext(r.Context(), `DELETE FROM category_budget_allocations`); err != nil {
		panic(err)
	}
	for _, row := range store.Allocations {
		if _, err := tx.ExecContext(r.Context(),
			`INSERT INTO category_budget_allocations (category, amount) VALUES (?, ?)`,
			row.Category, row.Amount); err != nil {
			panic(err)
		}
	}
	if err := tx.Commit(); err != nil {
		panic(err)
	}
	writeJSON(w, http.StatusOK, store)
}
