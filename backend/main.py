import json
import subprocess
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import get_connection, init_database


app = FastAPI(title="Investment Portfolio API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


ALLOWED_ASSET_TYPES = ["Stock", "Bond", "Crypto"]

BASE_DIR = Path(__file__).resolve().parent.parent
CPP_CALCULATOR_PATH = BASE_DIR / "cpp" / "portfolio_calculator.exe"


class InvestmentCreate(BaseModel):
    name: str
    asset_type: str
    investment_amount: float
    current_value: float
    expected_return: float
    risk_level: str

    ticker: str | None = None
    dividend_yield: float | None = None

    coupon_rate: float | None = None
    maturity_year: int | None = None

    symbol: str | None = None
    blockchain: str | None = None


@app.on_event("startup")
def startup():
    init_database()


def get_asset_type_id(asset_type: str):
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id FROM asset_types WHERE name = ?",
            (asset_type,)
        ).fetchone()

    if row is None:
        return None

    return row["id"]


def get_investment_asset_type(investment_id: int):
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT asset_types.name AS asset_type
            FROM investments
            JOIN asset_types ON investments.asset_type_id = asset_types.id
            WHERE investments.id = ?
            """,
            (investment_id,)
        ).fetchone()

    if row is None:
        return None

    return row["asset_type"]


def analyze_portfolio_with_cpp(investments: list[dict]):
    if not CPP_CALCULATOR_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="C++ calculator executable was not found. Compile cpp/portfolio_calculator.cpp first."
        )

    try:
        process = subprocess.run(
            [str(CPP_CALCULATOR_PATH)],
            input=json.dumps(investments),
            text=True,
            capture_output=True,
            check=True
        )

        result = json.loads(process.stdout)

        return {
            "total_invested": round(result["total_invested"], 2),
            "total_current_value": round(result["total_current_value"], 2),
            "total_profit": round(result["total_profit"], 2),
            "profit_percent": round(result["profit_percent"], 2),
            "structure": result["structure"],
            "risk_summary": result["risk_summary"]
        }

    except subprocess.CalledProcessError as error:
        raise HTTPException(
            status_code=500,
            detail=f"C++ calculator execution error: {error.stderr}"
        )

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="C++ calculator returned invalid JSON."
        )


@app.get("/")
def home():
    return {
        "message": "Investment Portfolio API is working"
    }


@app.get("/investments")
def get_investments():
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT 
                investments.id,
                investments.name,
                asset_types.name AS asset_type,
                investments.investment_amount,
                investments.current_value,
                investments.expected_return,
                investments.risk_level,

                stocks.ticker,
                stocks.dividend_yield,

                bonds.coupon_rate,
                bonds.maturity_year,

                crypto_assets.symbol,
                crypto_assets.blockchain

            FROM investments
            JOIN asset_types 
                ON investments.asset_type_id = asset_types.id

            LEFT JOIN stocks 
                ON stocks.investment_id = investments.id

            LEFT JOIN bonds 
                ON bonds.investment_id = investments.id

            LEFT JOIN crypto_assets 
                ON crypto_assets.investment_id = investments.id

            ORDER BY investments.id DESC
            """
        ).fetchall()

    return [dict(row) for row in rows]


@app.post("/investments")
def create_investment(investment: InvestmentCreate):
    if investment.asset_type not in ALLOWED_ASSET_TYPES:
        return {
            "error": "Allowed asset types are only Stock, Bond and Crypto"
        }

    asset_type_id = get_asset_type_id(investment.asset_type)

    if asset_type_id is None:
        return {
            "error": "Unknown asset type"
        }

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO investments (
                name,
                asset_type_id,
                investment_amount,
                current_value,
                expected_return,
                risk_level
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                investment.name,
                asset_type_id,
                investment.investment_amount,
                investment.current_value,
                investment.expected_return,
                investment.risk_level
            )
        )

        investment_id = cursor.lastrowid

        if investment.asset_type == "Stock":
            connection.execute(
                """
                INSERT INTO stocks (
                    investment_id,
                    ticker,
                    dividend_yield
                )
                VALUES (?, ?, ?)
                """,
                (
                    investment_id,
                    investment.ticker,
                    investment.dividend_yield or 0
                )
            )

        elif investment.asset_type == "Bond":
            connection.execute(
                """
                INSERT INTO bonds (
                    investment_id,
                    coupon_rate,
                    maturity_year
                )
                VALUES (?, ?, ?)
                """,
                (
                    investment_id,
                    investment.coupon_rate or 0,
                    investment.maturity_year or 0
                )
            )

        elif investment.asset_type == "Crypto":
            connection.execute(
                """
                INSERT INTO crypto_assets (
                    investment_id,
                    symbol,
                    blockchain
                )
                VALUES (?, ?, ?)
                """,
                (
                    investment_id,
                    investment.symbol,
                    investment.blockchain
                )
            )

        connection.commit()

    return {
        "id": investment_id,
        "message": "Investment was created successfully"
    }


@app.put("/investments/{investment_id}")
def update_investment(investment_id: int, investment: InvestmentCreate):
    if investment.asset_type not in ALLOWED_ASSET_TYPES:
        return {
            "error": "Allowed asset types are only Stock, Bond and Crypto"
        }

    current_asset_type = get_investment_asset_type(investment_id)

    if current_asset_type is None:
        return {
            "error": "Investment not found"
        }

    if current_asset_type != investment.asset_type:
        return {
            "error": "Asset type cannot be changed during editing"
        }

    asset_type_id = get_asset_type_id(investment.asset_type)

    if asset_type_id is None:
        return {
            "error": "Unknown asset type"
        }

    with get_connection() as connection:
        connection.execute(
            """
            UPDATE investments
            SET name = ?,
                asset_type_id = ?,
                investment_amount = ?,
                current_value = ?,
                expected_return = ?,
                risk_level = ?
            WHERE id = ?
            """,
            (
                investment.name,
                asset_type_id,
                investment.investment_amount,
                investment.current_value,
                investment.expected_return,
                investment.risk_level,
                investment_id
            )
        )

        connection.execute(
            "DELETE FROM stocks WHERE investment_id = ?",
            (investment_id,)
        )
        connection.execute(
            "DELETE FROM bonds WHERE investment_id = ?",
            (investment_id,)
        )
        connection.execute(
            "DELETE FROM crypto_assets WHERE investment_id = ?",
            (investment_id,)
        )

        if investment.asset_type == "Stock":
            connection.execute(
                """
                INSERT INTO stocks (
                    investment_id,
                    ticker,
                    dividend_yield
                )
                VALUES (?, ?, ?)
                """,
                (
                    investment_id,
                    investment.ticker,
                    investment.dividend_yield or 0
                )
            )

        elif investment.asset_type == "Bond":
            connection.execute(
                """
                INSERT INTO bonds (
                    investment_id,
                    coupon_rate,
                    maturity_year
                )
                VALUES (?, ?, ?)
                """,
                (
                    investment_id,
                    investment.coupon_rate or 0,
                    investment.maturity_year or 0
                )
            )

        elif investment.asset_type == "Crypto":
            connection.execute(
                """
                INSERT INTO crypto_assets (
                    investment_id,
                    symbol,
                    blockchain
                )
                VALUES (?, ?, ?)
                """,
                (
                    investment_id,
                    investment.symbol,
                    investment.blockchain
                )
            )

        connection.commit()

    return {
        "message": "Investment was updated successfully"
    }


@app.delete("/investments/{investment_id}")
def delete_investment(investment_id: int):
    with get_connection() as connection:
        connection.execute(
            "DELETE FROM investments WHERE id = ?",
            (investment_id,)
        )

        connection.commit()

    return {
        "message": "Investment was deleted successfully"
    }


@app.get("/portfolio/analysis")
def analyze_portfolio():
    investments = get_investments()
    return analyze_portfolio_with_cpp(investments)


@app.get("/portfolio/report")
def generate_report():
    investments = get_investments()
    analysis = analyze_portfolio()

    return {
        "title": "Investment Portfolio Report",
        "items": investments,
        "summary": analysis
    }