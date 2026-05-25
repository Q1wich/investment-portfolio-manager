from enum import Enum


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class AssetType(str, Enum):
    STOCK = "Stock"
    BOND = "Bond"
    CRYPTO = "Crypto"


class Investment:
    def __init__(
        self,
        investment_id: int | None,
        name: str,
        asset_type: AssetType,
        investment_amount: float,
        current_value: float,
        expected_return: float,
        risk_level: RiskLevel
    ):
        self.investment_id = investment_id
        self.name = name
        self.asset_type = asset_type
        self.investment_amount = investment_amount
        self.current_value = current_value
        self.expected_return = expected_return
        self.risk_level = risk_level

    def calculate_profit(self) -> float:
        return self.current_value - self.investment_amount

    def calculate_profit_percent(self) -> float:
        if self.investment_amount == 0:
            return 0

        return (self.calculate_profit() / self.investment_amount) * 100


class Stock(Investment):
    def __init__(
        self,
        investment_id: int | None,
        name: str,
        investment_amount: float,
        current_value: float,
        expected_return: float,
        risk_level: RiskLevel,
        ticker: str,
        dividend_yield: float
    ):
        super().__init__(
            investment_id,
            name,
            AssetType.STOCK,
            investment_amount,
            current_value,
            expected_return,
            risk_level
        )

        self.ticker = ticker
        self.dividend_yield = dividend_yield


class Bond(Investment):
    def __init__(
        self,
        investment_id: int | None,
        name: str,
        investment_amount: float,
        current_value: float,
        expected_return: float,
        risk_level: RiskLevel,
        coupon_rate: float,
        maturity_year: int
    ):
        super().__init__(
            investment_id,
            name,
            AssetType.BOND,
            investment_amount,
            current_value,
            expected_return,
            risk_level
        )

        self.coupon_rate = coupon_rate
        self.maturity_year = maturity_year


class CryptoAsset(Investment):
    def __init__(
        self,
        investment_id: int | None,
        name: str,
        investment_amount: float,
        current_value: float,
        expected_return: float,
        risk_level: RiskLevel,
        symbol: str,
        blockchain: str
    ):
        super().__init__(
            investment_id,
            name,
            AssetType.CRYPTO,
            investment_amount,
            current_value,
            expected_return,
            risk_level
        )

        self.symbol = symbol
        self.blockchain = blockchain


class Portfolio:
    def __init__(self):
        self.investments: list[Investment] = []

    def add_investment(self, investment: Investment):
        self.investments.append(investment)

    def get_total_invested(self) -> float:
        return sum(item.investment_amount for item in self.investments)

    def get_total_current_value(self) -> float:
        return sum(item.current_value for item in self.investments)

    def get_total_profit(self) -> float:
        return self.get_total_current_value() - self.get_total_invested()

    def get_profit_percent(self) -> float:
        total_invested = self.get_total_invested()

        if total_invested == 0:
            return 0

        return (self.get_total_profit() / total_invested) * 100

    def get_average_expected_return(self) -> float:
        if len(self.investments) == 0:
            return 0

        return sum(item.expected_return for item in self.investments) / len(self.investments)