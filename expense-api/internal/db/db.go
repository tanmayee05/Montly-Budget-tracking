package db

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"expense-api/internal/config"

	"github.com/go-sql-driver/mysql"
)

func Connect(ctx context.Context, cfg *config.Config) (*sql.DB, error) {
	if !cfg.DBSkipCreateDatabase {
		if err := ensureDatabase(ctx, cfg); err != nil {
			return nil, err
		}
	}

	mc := mysql.NewConfig()
	mc.User = cfg.DBUser
	mc.Passwd = cfg.DBPassword
	mc.Net = "tcp"
	mc.Addr = fmt.Sprintf("%s:%d", cfg.DBHost, cfg.DBPort)
	mc.DBName = cfg.DBName
	mc.ParseTime = true

	connector, err := mysql.NewConnector(mc)
	if err != nil {
		return nil, err
	}
	database := sql.OpenDB(connector)
	database.SetMaxOpenConns(10)
	database.SetMaxIdleConns(5)

	if err := migrate(ctx, database); err != nil {
		_ = database.Close()
		return nil, err
	}

	return database, nil
}

func ensureDatabase(ctx context.Context, cfg *config.Config) error {
	mc := mysql.NewConfig()
	mc.User = cfg.DBUser
	mc.Passwd = cfg.DBPassword
	mc.Net = "tcp"
	mc.Addr = fmt.Sprintf("%s:%d", cfg.DBHost, cfg.DBPort)
	connector, err := mysql.NewConnector(mc)
	if err != nil {
		return err
	}
	root := sql.OpenDB(connector)
	defer root.Close()

	_, err = root.ExecContext(ctx, "CREATE DATABASE IF NOT EXISTS `"+cfg.DBName+"`")
	return err
}

func migrate(ctx context.Context, db *sql.DB) error {
	_, err := db.ExecContext(ctx, `
CREATE TABLE IF NOT EXISTS expenses (
  id CHAR(36) NOT NULL PRIMARY KEY,
  amount DECIMAL(14, 2) NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  created_at VARCHAR(64) NULL
)`)
	if err != nil {
		return err
	}
	_, err = db.ExecContext(ctx, `
CREATE TABLE IF NOT EXISTS category_budget_allocations (
  category VARCHAR(100) NOT NULL PRIMARY KEY,
  amount DECIMAL(14, 2) NOT NULL
)`)
	if err != nil {
		return err
	}
	_, err = db.ExecContext(ctx, `
CREATE TABLE IF NOT EXISTS receipts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  original_filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(127) NOT NULL,
  size_bytes BIGINT NOT NULL,
  body LONGBLOB NOT NULL,
  created_at DATETIME(3) NOT NULL,
  expense_id CHAR(36) NULL,
  UNIQUE KEY idx_receipts_expense_id (expense_id),
  CONSTRAINT fk_receipts_expense FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE SET NULL
)`)
	if err != nil {
		return err
	}
	return migrateReceiptExpenseLink(ctx, db)
}

// migrateReceiptExpenseLink upgrades existing installs that predate expense_id on receipts.
func migrateReceiptExpenseLink(ctx context.Context, db *sql.DB) error {
	if _, err := db.ExecContext(ctx, "ALTER TABLE receipts ADD COLUMN expense_id CHAR(36) NULL"); err != nil {
		var me *mysql.MySQLError
		if !errors.As(err, &me) || me.Number != 1060 {
			return err
		}
	}
	if _, err := db.ExecContext(ctx, "CREATE UNIQUE INDEX idx_receipts_expense_id ON receipts (expense_id)"); err != nil {
		var me *mysql.MySQLError
		if !errors.As(err, &me) || me.Number != 1061 {
			return err
		}
	}
	if _, err := db.ExecContext(ctx, "ALTER TABLE receipts ADD CONSTRAINT fk_receipts_expense FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE SET NULL"); err != nil {
		var me *mysql.MySQLError
		if !errors.As(err, &me) || me.Number != 1826 {
			return err
		}
	}
	return nil
}
