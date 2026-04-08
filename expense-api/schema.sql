-- Optional manual DDL; the Go server also runs CREATE TABLE IF NOT EXISTS on startup.
CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

CREATE TABLE IF NOT EXISTS expenses (
  id CHAR(36) NOT NULL PRIMARY KEY,
  amount DECIMAL(14, 2) NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  created_at VARCHAR(64) NULL
);

CREATE TABLE IF NOT EXISTS category_budget_allocations (
  category VARCHAR(100) NOT NULL PRIMARY KEY,
  amount DECIMAL(14, 2) NOT NULL
);
