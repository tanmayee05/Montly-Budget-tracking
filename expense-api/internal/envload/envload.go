package envload

import (
	"log"
	"os"
	"path/filepath"

	"github.com/joho/godotenv"
)

// LoadRootDotenv loads `.env` from cwd, then parent (repo root when running from expense-api/).
func LoadRootDotenv() {
	dirs := []string{".", ".."}
	for _, d := range dirs {
		p := filepath.Join(d, ".env")
		if st, err := os.Stat(p); err == nil && !st.IsDir() {
			if err := godotenv.Load(p); err != nil {
				log.Printf("[env] load %s: %v", p, err)
			}
			return
		}
	}
}
