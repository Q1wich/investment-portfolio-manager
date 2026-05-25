PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS asset_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS investments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    asset_type_id INTEGER NOT NULL,
    investment_amount REAL NOT NULL,
    current_value REAL NOT NULL,
    expected_return REAL NOT NULL,
    risk_level TEXT NOT NULL,

    FOREIGN KEY (asset_type_id) REFERENCES asset_types(id)
);

CREATE TABLE IF NOT EXISTS stocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    investment_id INTEGER NOT NULL UNIQUE,
    ticker TEXT NOT NULL,
    dividend_yield REAL DEFAULT 0,

    FOREIGN KEY (investment_id) REFERENCES investments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bonds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    investment_id INTEGER NOT NULL UNIQUE,
    coupon_rate REAL NOT NULL,
    maturity_year INTEGER NOT NULL,

    FOREIGN KEY (investment_id) REFERENCES investments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS crypto_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    investment_id INTEGER NOT NULL UNIQUE,
    symbol TEXT NOT NULL,
    blockchain TEXT,

    FOREIGN KEY (investment_id) REFERENCES investments(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO asset_types (name) VALUES
('Stock'),
('Bond'),
('Crypto');