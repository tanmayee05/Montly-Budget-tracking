package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"expense-api/internal/config"
	"expense-api/internal/db"
	"expense-api/internal/envload"
	"expense-api/internal/handlers"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/rs/cors"
)

const maxBody = 1 << 20

// Multipart overhead + 10 MiB file (receipt uploads only).
const receiptUploadMaxBody = (11 << 20) + (512 << 10)

func main() {
	envload.LoadRootDotenv()
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("[config] %v", err)
	}

	database, err := db.Connect(context.Background(), cfg)
	if err != nil {
		log.Fatalf("[db] %v", err)
	}
	defer database.Close()

	distDir := resolveDistDir(cfg.DistDir)

	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(recoverJSON)

	c := cors.New(cors.Options{
		AllowOriginFunc:  func(string) bool { return true },
		AllowCredentials: true,
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"},
		AllowedHeaders:   []string{"*"},
	})
	r.Use(c.Handler)

	ex := &handlers.Expenses{DB: database}
	cb := &handlers.CategoryBudget{DB: database}
	rc := &handlers.Receipts{DB: database}

	r.Route("/api", func(r chi.Router) {
		r.Get("/health", handlers.Health)
		r.Head("/health", handlers.Health)

		r.Group(func(r chi.Router) {
			r.Use(maxBytes(maxBody))
			r.Get("/expenses", ex.List)
			r.Post("/expenses", ex.Create)
			r.Patch("/expenses/{id}", ex.Patch)
			r.Delete("/expenses/{id}", ex.Delete)
			r.Get("/category-budget", cb.Get)
			r.Put("/category-budget", cb.Put)
			r.Get("/receipts", rc.List)
			r.Get("/receipts/{id}/file", rc.File)
			r.Delete("/receipts/{id}", rc.Delete)
		})

		r.With(maxBytes(receiptUploadMaxBody)).Post("/receipts", rc.Create)
	})

	if cfg.Production && distDir != "" {
		if _, err := os.Stat(filepath.Join(distDir, "index.html")); err == nil {
			r.NotFound(spaHandler(distDir))
		}
	}

	addr := fmt.Sprintf("%s:%d", cfg.ListenHost, cfg.Port)
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		log.Fatalf("listen %s: %v — port %d may already be in use (stop the other process or set API_PORT)", addr, err, cfg.Port)
	}
	log.Printf("Server listening on http://%s", ln.Addr())
	if err := http.Serve(ln, r); err != nil {
		log.Fatal(err)
	}
}

func resolveDistDir(explicit string) string {
	if explicit != "" {
		return explicit
	}
	wd, _ := os.Getwd()
	candidates := []string{
		filepath.Join(wd, "dist"),
		filepath.Join(wd, "..", "dist"),
	}
	for _, d := range candidates {
		if _, err := os.Stat(filepath.Join(d, "index.html")); err == nil {
			abs, _ := filepath.Abs(d)
			return abs
		}
	}
	return ""
}

func spaHandler(distRoot string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			http.NotFound(w, r)
			return
		}
		if strings.HasPrefix(r.URL.Path, "/api") {
			http.NotFound(w, r)
			return
		}
		p := filepath.Join(distRoot, filepath.Clean("/"+strings.TrimPrefix(r.URL.Path, "/")))
		if !strings.HasPrefix(p, filepath.Clean(distRoot)) {
			http.NotFound(w, r)
			return
		}
		if fi, err := os.Stat(p); err == nil && !fi.IsDir() {
			http.ServeFile(w, r, p)
			return
		}
		http.ServeFile(w, r, filepath.Join(distRoot, "index.html"))
	}
}

func maxBytes(n int64) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			r.Body = http.MaxBytesReader(w, r.Body, n)
			next.ServeHTTP(w, r)
		})
	}
}

func recoverJSON(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if rec := recover(); rec != nil {
				log.Printf("panic: %v", rec)
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusInternalServerError)
				_, _ = w.Write([]byte(`{"error":"Internal server error"}`))
			}
		}()
		next.ServeHTTP(w, r)
	})
}
