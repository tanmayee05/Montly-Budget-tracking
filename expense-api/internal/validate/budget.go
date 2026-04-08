package validate

import (
	"math"
	"strconv"
	"strings"
)

type Allocation struct {
	Category string  `json:"category"`
	Amount   float64 `json:"amount"`
}

type BudgetStore struct {
	Allocations []Allocation `json:"allocations"`
}

func ValidateBudgetStore(s BudgetStore) FieldErrors {
	fe := FieldErrors{}
	seen := make(map[string]struct{})
	for i, a := range s.Allocations {
		cat := strings.TrimSpace(a.Category)
		if cat == "" {
			fe.Add(allocPath(i, "category"), "Category is required")
		}
		if math.IsNaN(a.Amount) || math.IsInf(a.Amount, 0) {
			fe.Add(allocPath(i, "amount"), "Amount is required")
		} else if a.Amount < 0 {
			fe.Add(allocPath(i, "amount"), "Amount cannot be negative")
		}
		if cat != "" {
			if _, ok := seen[cat]; ok {
				fe.Add(allocPath(i, "category"), "Duplicate category in list")
			}
			seen[cat] = struct{}{}
		}
	}
	return fe
}

func allocPath(i int, field string) string {
	return "allocations." + strconv.Itoa(i) + "." + field
}
