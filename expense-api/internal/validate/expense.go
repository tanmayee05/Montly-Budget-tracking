package validate

import (
	"math"
	"regexp"
	"strings"
	"time"

	"github.com/google/uuid"
)

var dateRe = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)

func validCalendarDate(s string) bool {
	if !dateRe.MatchString(s) {
		return false
	}
	t, err := time.ParseInLocation("2006-01-02", s, time.UTC)
	if err != nil {
		return false
	}
	y, m, d := t.Date()
	return s == time.Date(y, m, d, 0, 0, 0, 0, time.UTC).Format("2006-01-02")
}

// ExpenseCreateInput is validated POST body (before id/createdAt fill).
type ExpenseCreateInput struct {
	Amount      float64
	Date        string
	Category    string
	Description string
	ID          *string
	CreatedAt   *string
}

func ValidateExpenseCreate(amount float64, date, category, description string, id, createdAt *string) (ExpenseCreateInput, FieldErrors) {
	fe := FieldErrors{}
	if math.IsNaN(amount) || math.IsInf(amount, 0) {
		fe.Add("amount", "Amount is required")
	} else if amount <= 0 {
		fe.Add("amount", "Amount must be greater than zero")
	}
	date = strings.TrimSpace(date)
	if date == "" {
		fe.Add("date", "Date is required")
	} else if !dateRe.MatchString(date) {
		fe.Add("date", "Use YYYY-MM-DD format")
	} else if !validCalendarDate(date) {
		fe.Add("date", "Invalid calendar date")
	}
	category = strings.TrimSpace(category)
	if category == "" {
		fe.Add("category", "Category is required")
	} else if len(category) > 100 {
		fe.Add("category", "Category is too long")
	}
	description = strings.TrimSpace(description)
	if description == "" {
		fe.Add("description", "Description is required")
	} else if len(description) > 500 {
		fe.Add("description", "Description is too long (max 500 characters)")
	}
	if id != nil && strings.TrimSpace(*id) != "" {
		if _, err := uuid.Parse(strings.TrimSpace(*id)); err != nil {
			fe.Add("id", "Invalid expense id")
		}
	}
	out := ExpenseCreateInput{
		Amount: amount, Date: date, Category: category, Description: description,
		ID: id, CreatedAt: createdAt,
	}
	return out, fe
}

// ExpenseRecord is a full stored expense (response shape).
type ExpenseRecord struct {
	ID          string  `json:"id"`
	Amount      float64 `json:"amount"`
	Date        string  `json:"date"`
	Category    string  `json:"category"`
	Description string  `json:"description"`
	CreatedAt   *string `json:"createdAt,omitempty"`
	ReceiptID   *string `json:"receiptId,omitempty"`
}

func ValidateExpenseRecord(e ExpenseRecord) FieldErrors {
	fe := FieldErrors{}
	if _, err := uuid.Parse(e.ID); err != nil {
		fe.Add("id", "Invalid expense id")
	}
	if math.IsNaN(e.Amount) || math.IsInf(e.Amount, 0) || e.Amount <= 0 {
		fe.Add("amount", "Amount must be greater than zero")
	}
	if e.Date == "" || !dateRe.MatchString(e.Date) || !validCalendarDate(e.Date) {
		fe.Add("date", "Invalid calendar date")
	}
	if strings.TrimSpace(e.Category) == "" || len(e.Category) > 100 {
		fe.Add("category", "Category is required")
	}
	if strings.TrimSpace(e.Description) == "" || len(e.Description) > 500 {
		fe.Add("description", "Description is required")
	}
	if e.ReceiptID != nil {
		rid := strings.TrimSpace(*e.ReceiptID)
		if rid != "" {
			if _, err := uuid.Parse(rid); err != nil {
				fe.Add("receiptId", "Invalid receipt id")
			}
		}
	}
	return fe
}

func ValidateExpenseUpdate(id string, amount float64, date, category, description string) FieldErrors {
	fe := FieldErrors{}
	if _, err := uuid.Parse(strings.TrimSpace(id)); err != nil {
		fe.Add("id", "Invalid expense id")
	}
	_, fe2 := ValidateExpenseCreate(amount, date, category, description, nil, nil)
	for k, msgs := range fe2 {
		for _, m := range msgs {
			fe.Add(k, m)
		}
	}
	return fe
}
