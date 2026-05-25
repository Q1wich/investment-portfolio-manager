PRAGMA foreign_keys = ON;

DELETE FROM stocks;
DELETE FROM bonds;
DELETE FROM crypto_assets;
DELETE FROM investments;
DELETE FROM sqlite_sequence WHERE name IN ('investments', 'stocks', 'bonds', 'crypto_assets');

INSERT OR IGNORE INTO asset_types (name) VALUES
('Stock'),
('Bond'),
('Crypto');

INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Apple Inc.',
    (SELECT id FROM asset_types WHERE name = 'Stock'),
    1000, 1300, 12, 'MEDIUM'
);

INSERT INTO stocks (investment_id, ticker, dividend_yield)
VALUES (last_insert_rowid(), 'AAPL', 0.5);


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Microsoft Corp.',
    (SELECT id FROM asset_types WHERE name = 'Stock'),
    1500, 1700, 10, 'LOW'
);

INSERT INTO stocks (investment_id, ticker, dividend_yield)
VALUES (last_insert_rowid(), 'MSFT', 0.8);


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Tesla Inc.',
    (SELECT id FROM asset_types WHERE name = 'Stock'),
    800, 950, 18, 'HIGH'
);

INSERT INTO stocks (investment_id, ticker, dividend_yield)
VALUES (last_insert_rowid(), 'TSLA', 0);


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'US Treasury Bond',
    (SELECT id FROM asset_types WHERE name = 'Bond'),
    2000, 2100, 5, 'LOW'
);

INSERT INTO bonds (investment_id, coupon_rate, maturity_year)
VALUES (last_insert_rowid(), 4.5, 2030);


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Corporate Bond A',
    (SELECT id FROM asset_types WHERE name = 'Bond'),
    1200, 1260, 6, 'MEDIUM'
);

INSERT INTO bonds (investment_id, coupon_rate, maturity_year)
VALUES (last_insert_rowid(), 5.2, 2028);


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Government Bond UA',
    (SELECT id FROM asset_types WHERE name = 'Bond'),
    900, 940, 7, 'LOW'
);

INSERT INTO bonds (investment_id, coupon_rate, maturity_year)
VALUES (last_insert_rowid(), 6.8, 2027);


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Bitcoin',
    (SELECT id FROM asset_types WHERE name = 'Crypto'),
    700, 1100, 25, 'HIGH'
);

INSERT INTO crypto_assets (investment_id, symbol, blockchain)
VALUES (last_insert_rowid(), 'BTC', 'Bitcoin');


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Ethereum',
    (SELECT id FROM asset_types WHERE name = 'Crypto'),
    600, 720, 20, 'HIGH'
);

INSERT INTO crypto_assets (investment_id, symbol, blockchain)
VALUES (last_insert_rowid(), 'ETH', 'Ethereum');


INSERT INTO investments (
    name, asset_type_id, investment_amount, current_value, expected_return, risk_level
)
VALUES (
    'Solana',
    (SELECT id FROM asset_types WHERE name = 'Crypto'),
    400, 360, 22, 'HIGH'
);

INSERT INTO crypto_assets (investment_id, symbol, blockchain)
VALUES (last_insert_rowid(), 'SOL', 'Solana');