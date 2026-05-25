import sqlite3
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "database" / "portfolio.db"
SEED_PATH = BASE_DIR / "database" / "seed.sql"


with sqlite3.connect(DB_PATH) as connection:
    connection.execute("PRAGMA foreign_keys = ON")

    with open(SEED_PATH, "r", encoding="utf-8") as file:
        connection.executescript(file.read())

    connection.commit()

print("Database was filled with test data successfully.")