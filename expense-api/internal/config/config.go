package config

import (
	"fmt"
	"os"
	"strconv"
)

// Config holds server and DB settings (parity with former Node server).
type Config struct {
	DBHost                 string
	DBPort                 int
	DBUser                 string
	DBPassword             string
	DBName                 string
	DBSkipCreateDatabase   bool
	Port                   int
	ListenHost             string
	Production             bool
	DistDir                string
}

func Load() (*Config, error) {
	pwd, set := os.LookupEnv("DB_PASSWORD")
	if !set {
		return nil, fmt.Errorf("DB_PASSWORD is not set")
	}

	port := 4000
	if p := os.Getenv("PORT"); p != "" {
		if v, err := strconv.Atoi(p); err == nil {
			port = v
		}
	} else if p := os.Getenv("HTTP_PORT"); p != "" {
		if v, err := strconv.Atoi(p); err == nil {
			port = v
		}
	} else if os.Getenv("NODE_ENV") == "production" {
		port = 8080
	} else if p := os.Getenv("API_PORT"); p != "" {
		if v, err := strconv.Atoi(p); err == nil {
			port = v
		}
	}

	dbPort := 3306
	if p := os.Getenv("DB_PORT"); p != "" {
		if v, err := strconv.Atoi(p); err == nil {
			dbPort = v
		}
	}

	host := os.Getenv("LISTEN_HOST")
	if host == "" {
		host = "0.0.0.0"
	}

	skipCreate := os.Getenv("DB_SKIP_CREATE_DATABASE") == "true"

	return &Config{
		DBHost:               getenv("DB_HOST", "127.0.0.1"),
		DBPort:               dbPort,
		DBUser:               getenv("DB_USER", "root"),
		DBPassword:           pwd,
		DBName:               getenv("DB_NAME", "expense_tracker"),
		DBSkipCreateDatabase: skipCreate,
		Port:                 port,
		ListenHost:           host,
		Production:           os.Getenv("NODE_ENV") == "production",
		DistDir:              os.Getenv("DIST_DIR"),
	}, nil
}

func getenv(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}
