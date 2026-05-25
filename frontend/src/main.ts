const API_URL = "http://127.0.0.1:8000";

const ALLOWED_ASSET_TYPES = ["Stock", "Bond", "Crypto"] as const;
type AssetType = typeof ALLOWED_ASSET_TYPES[number];

type SortField =
    | "name"
    | "asset_type"
    | "investment_amount"
    | "current_value"
    | "expected_return"
    | "risk_level";

type SortDirection = "asc" | "desc";

interface Investment {
    id: number;
    name: string;
    asset_type: AssetType;
    investment_amount: number;
    current_value: number;
    expected_return: number;
    risk_level: string;

    ticker?: string | null;
    dividend_yield?: number | null;

    coupon_rate?: number | null;
    maturity_year?: number | null;

    symbol?: string | null;
    blockchain?: string | null;
}

interface PortfolioAnalysis {
    total_invested: number;
    total_current_value: number;
    total_profit: number;
    profit_percent: number;
    structure: {
        name: string;
        asset_type: AssetType;
        percent: number;
    }[];
    risk_summary: {
        LOW: number;
        MEDIUM: number;
        HIGH: number;
    };
}

const form = document.getElementById("investment-form") as HTMLFormElement;
const investmentList = document.getElementById("investment-list") as HTMLTableSectionElement;
const analyzeButton = document.getElementById("analyze-button") as HTMLButtonElement;
const analysisResult = document.getElementById("analysis-result") as HTMLDivElement;
const reportButton = document.getElementById("report-button") as HTMLButtonElement;
const reportResult = document.getElementById("report-result") as HTMLDivElement;

const assetTypeSelect = document.getElementById("asset_type") as HTMLSelectElement;

const stockFields = document.getElementById("stock-fields") as HTMLDivElement;
const bondFields = document.getElementById("bond-fields") as HTMLDivElement;
const cryptoFields = document.getElementById("crypto-fields") as HTMLDivElement;

const tickerInput = document.getElementById("ticker") as HTMLInputElement;
const dividendYieldInput = document.getElementById("dividend_yield") as HTMLInputElement;

const couponRateInput = document.getElementById("coupon_rate") as HTMLInputElement;
const maturityYearInput = document.getElementById("maturity_year") as HTMLInputElement;

const symbolInput = document.getElementById("symbol") as HTMLInputElement;
const blockchainInput = document.getElementById("blockchain") as HTMLInputElement;

let allInvestments: Investment[] = [];
let currentSortField: SortField = "name";
let currentSortDirection: SortDirection = "asc";

function isAllowedAssetType(value: string): value is AssetType {
    return ALLOWED_ASSET_TYPES.includes(value as AssetType);
}

function enableAssetTypeSelection(): void {
    assetTypeSelect.disabled = false;
}

function disableAssetTypeSelection(): void {
    assetTypeSelect.disabled = true;
}

function showFieldsByAssetType(assetType: AssetType): void {
    stockFields.classList.add("hidden");
    bondFields.classList.add("hidden");
    cryptoFields.classList.add("hidden");

    if (assetType === "Stock") {
        stockFields.classList.remove("hidden");
    }

    if (assetType === "Bond") {
        bondFields.classList.remove("hidden");
    }

    if (assetType === "Crypto") {
        cryptoFields.classList.remove("hidden");
    }
}

function clearSpecificFields(): void {
    tickerInput.value = "";
    dividendYieldInput.value = "";

    couponRateInput.value = "";
    maturityYearInput.value = "";

    symbolInput.value = "";
    blockchainInput.value = "";
}

function formatMoney(value: number): string {
    return `${value.toFixed(2)}`;
}

function formatPercent(value: number): string {
    return `${value.toFixed(2)}%`;
}

function getAdditionalInfo(investment: Investment): string {
    if (investment.asset_type === "Stock") {
        return `Тікер: ${investment.ticker ?? "-"}, дивіденди: ${investment.dividend_yield ?? 0}%`;
    }

    if (investment.asset_type === "Bond") {
        return `Купон: ${investment.coupon_rate ?? 0}%, погашення: ${investment.maturity_year ?? "-"}`;
    }

    if (investment.asset_type === "Crypto") {
        return `Символ: ${investment.symbol ?? "-"}, блокчейн: ${investment.blockchain ?? "-"}`;
    }

    return "-";
}

function getRiskWeight(risk: string): number {
    if (risk === "LOW") {
        return 1;
    }

    if (risk === "MEDIUM") {
        return 2;
    }

    if (risk === "HIGH") {
        return 3;
    }

    return 0;
}

function sortInvestments(investments: Investment[]): Investment[] {
    const sorted = [...investments];

    sorted.sort((a, b) => {
        let result = 0;

        if (currentSortField === "name") {
            result = a.name.localeCompare(b.name);
        }

        if (currentSortField === "asset_type") {
            result = a.asset_type.localeCompare(b.asset_type);
        }

        if (currentSortField === "investment_amount") {
            result = a.investment_amount - b.investment_amount;
        }

        if (currentSortField === "current_value") {
            result = a.current_value - b.current_value;
        }

        if (currentSortField === "expected_return") {
            result = a.expected_return - b.expected_return;
        }

        if (currentSortField === "risk_level") {
            result = getRiskWeight(a.risk_level) - getRiskWeight(b.risk_level);
        }

        return currentSortDirection === "asc" ? result : -result;
    });

    return sorted;
}

function renderInvestments(): void {
    const investments = sortInvestments(allInvestments);

    investmentList.innerHTML = "";

    investments.forEach((investment, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${investment.name}</td>
            <td>${investment.asset_type}</td>
            <td>${investment.investment_amount}</td>
            <td>${investment.current_value}</td>
            <td>${investment.expected_return}%</td>
            <td>${investment.risk_level}</td>
            <td>${getAdditionalInfo(investment)}</td>
            <td>
                <button class="edit-button" data-id="${investment.id}">
                    Редагувати
                </button>
                <button class="delete-button" data-id="${investment.id}">
                    Видалити
                </button>
            </td>
        `;

        investmentList.appendChild(row);
    });

    document.querySelectorAll(".delete-button").forEach((button) => {
        button.addEventListener("click", async () => {
            const id = (button as HTMLButtonElement).dataset.id;

            if (!id) {
                return;
            }

            await fetch(`${API_URL}/investments/${id}`, {
                method: "DELETE"
            });

            form.reset();
            clearSpecificFields();
            delete form.dataset.editId;
            enableAssetTypeSelection();
            showFieldsByAssetType("Stock");

            await loadInvestments();
        });
    });

    document.querySelectorAll(".edit-button").forEach((button) => {
        button.addEventListener("click", async () => {
            const id = Number((button as HTMLButtonElement).dataset.id);
            const investment = allInvestments.find((item) => item.id === id);

            if (!investment) {
                return;
            }

            (document.getElementById("name") as HTMLInputElement).value = investment.name;

            assetTypeSelect.value = investment.asset_type;
            disableAssetTypeSelection();
            showFieldsByAssetType(investment.asset_type);

            (document.getElementById("investment_amount") as HTMLInputElement).value = String(investment.investment_amount);
            (document.getElementById("current_value") as HTMLInputElement).value = String(investment.current_value);
            (document.getElementById("expected_return") as HTMLInputElement).value = String(investment.expected_return);
            (document.getElementById("risk_level") as HTMLSelectElement).value = investment.risk_level;

            clearSpecificFields();

            if (investment.asset_type === "Stock") {
                tickerInput.value = investment.ticker ?? "";
                dividendYieldInput.value = investment.dividend_yield !== null && investment.dividend_yield !== undefined
                    ? String(investment.dividend_yield)
                    : "";
            }

            if (investment.asset_type === "Bond") {
                couponRateInput.value = investment.coupon_rate !== null && investment.coupon_rate !== undefined
                    ? String(investment.coupon_rate)
                    : "";
                maturityYearInput.value = investment.maturity_year !== null && investment.maturity_year !== undefined
                    ? String(investment.maturity_year)
                    : "";
            }

            if (investment.asset_type === "Crypto") {
                symbolInput.value = investment.symbol ?? "";
                blockchainInput.value = investment.blockchain ?? "";
            }

            form.dataset.editId = String(id);
        });
    });
}

async function loadInvestments(): Promise<void> {
    const response = await fetch(`${API_URL}/investments`);
    allInvestments = await response.json();

    renderInvestments();
}

function calculateStructureByAssetType(investments: Investment[]): { type: AssetType; value: number; percent: number }[] {
    const totals: Record<AssetType, number> = {
        Stock: 0,
        Bond: 0,
        Crypto: 0
    };

    investments.forEach((investment) => {
        totals[investment.asset_type] += investment.current_value;
    });

    const totalValue = investments.reduce((sum, investment) => sum + investment.current_value, 0);

    if (totalValue === 0) {
        return [];
    }

    return ALLOWED_ASSET_TYPES.map((type) => ({
        type,
        value: totals[type],
        percent: (totals[type] / totalValue) * 100
    })).filter((item) => item.value > 0);
}

function generateReportHtml(investments: Investment[], analysis: PortfolioAnalysis): string {
    const reportDate = new Date().toLocaleString("uk-UA");
    const sortedInvestments = [...investments].sort((a, b) => a.asset_type.localeCompare(b.asset_type));
    const typeStructure = calculateStructureByAssetType(investments);

    const rowsHtml = sortedInvestments.map((investment, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${investment.name}</td>
            <td>${investment.asset_type}</td>
            <td>${formatMoney(investment.investment_amount)}</td>
            <td>${formatMoney(investment.current_value)}</td>
            <td>${formatPercent(investment.expected_return)}</td>
            <td>${investment.risk_level}</td>
            <td>${getAdditionalInfo(investment)}</td>
        </tr>
    `).join("");

    const visualizationHtml = typeStructure.map((item) => `
        <div class="visual-row">
            <div class="visual-label">${item.type}</div>
            <div class="visual-bar-wrapper">
                <div class="visual-bar" style="width: ${item.percent.toFixed(2)}%;"></div>
            </div>
            <div class="visual-percent">${item.percent.toFixed(2)}%</div>
        </div>
    `).join("");

    return `
        <div class="report-document">
            <div class="report-header">
                <h3>Звіт інвестиційного портфеля</h3>
                <p><b>Дата формування:</b> ${reportDate}</p>
                <p><b>Кількість активів:</b> ${investments.length}</p>
            </div>

            <div class="report-summary">
                <div class="summary-card">
                    <span>Загальна сума інвестицій</span>
                    <strong>${formatMoney(analysis.total_invested)}</strong>
                </div>

                <div class="summary-card">
                    <span>Поточна вартість портфеля</span>
                    <strong>${formatMoney(analysis.total_current_value)}</strong>
                </div>

                <div class="summary-card">
                    <span>Прибуток / збиток</span>
                    <strong>${formatMoney(analysis.total_profit)}</strong>
                </div>

                <div class="summary-card">
                    <span>Дохідність</span>
                    <strong>${formatPercent(analysis.profit_percent)}</strong>
                </div>
            </div>

            <div class="report-section">
                <h4>Візуалізація структури портфеля за типами активів</h4>

                <div class="visualization-list">
                    ${visualizationHtml}
                </div>
            </div>

            <div class="report-section">
                <h4>Розподіл активів за рівнем ризику</h4>

                <div class="report-summary">
                    <div class="summary-card">
                        <span>LOW</span>
                        <strong>${analysis.risk_summary.LOW}</strong>
                    </div>

                    <div class="summary-card">
                        <span>MEDIUM</span>
                        <strong>${analysis.risk_summary.MEDIUM}</strong>
                    </div>

                    <div class="summary-card">
                        <span>HIGH</span>
                        <strong>${analysis.risk_summary.HIGH}</strong>
                    </div>
                </div>
            </div>

            <div class="report-section">
                <h4>Перелік активів портфеля</h4>

                <table class="report-table">
                    <thead>
                        <tr>
                            <th>№</th>
                            <th>Назва</th>
                            <th>Тип</th>
                            <th>Інвестовано</th>
                            <th>Поточна вартість</th>
                            <th>Очікувана дохідність</th>
                            <th>Ризик</th>
                            <th>Додаткова інформація</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>

            <div class="report-note">
                Звіт сформовано автоматично на основі даних, збережених в інформаційній базі інвестиційного портфеля.
            </div>
        </div>
    `;
}

assetTypeSelect.addEventListener("change", () => {
    const assetType = assetTypeSelect.value;

    if (!isAllowedAssetType(assetType)) {
        return;
    }

    clearSpecificFields();
    showFieldsByAssetType(assetType);
});

document.querySelectorAll(".sortable").forEach((header) => {
    header.addEventListener("click", () => {
        const sortField = (header as HTMLElement).dataset.sort as SortField;

        if (!sortField) {
            return;
        }

        if (currentSortField === sortField) {
            currentSortDirection = currentSortDirection === "asc" ? "desc" : "asc";
        } else {
            currentSortField = sortField;
            currentSortDirection = "asc";
        }

        renderInvestments();
    });
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const assetTypeValue = assetTypeSelect.value;

    if (!isAllowedAssetType(assetTypeValue)) {
        alert("Дозволені тільки такі типи активів: акція, облігація, криптовалюта.");
        return;
    }

    const investment = {
        name: (document.getElementById("name") as HTMLInputElement).value,
        asset_type: assetTypeValue,
        investment_amount: Number((document.getElementById("investment_amount") as HTMLInputElement).value),
        current_value: Number((document.getElementById("current_value") as HTMLInputElement).value),
        expected_return: Number((document.getElementById("expected_return") as HTMLInputElement).value),
        risk_level: (document.getElementById("risk_level") as HTMLSelectElement).value,

        ticker: assetTypeValue === "Stock" ? tickerInput.value : null,
        dividend_yield: assetTypeValue === "Stock" ? Number(dividendYieldInput.value || 0) : null,

        coupon_rate: assetTypeValue === "Bond" ? Number(couponRateInput.value || 0) : null,
        maturity_year: assetTypeValue === "Bond" ? Number(maturityYearInput.value || 0) : null,

        symbol: assetTypeValue === "Crypto" ? symbolInput.value : null,
        blockchain: assetTypeValue === "Crypto" ? blockchainInput.value : null
    };

    const editId = form.dataset.editId;

    if (editId) {
        await fetch(`${API_URL}/investments/${editId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(investment)
        });

        delete form.dataset.editId;
    } else {
        await fetch(`${API_URL}/investments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(investment)
        });
    }

    form.reset();
    clearSpecificFields();
    enableAssetTypeSelection();
    showFieldsByAssetType("Stock");

    await loadInvestments();
});

analyzeButton.addEventListener("click", async () => {
    const response = await fetch(`${API_URL}/portfolio/analysis`);
    const analysis: PortfolioAnalysis = await response.json();

    analysisResult.innerHTML = `
        <p><b>Загальна сума інвестицій:</b> ${formatMoney(analysis.total_invested)}</p>
        <p><b>Поточна вартість портфеля:</b> ${formatMoney(analysis.total_current_value)}</p>
        <p><b>Прибуток / збиток:</b> ${formatMoney(analysis.total_profit)}</p>
        <p><b>Дохідність:</b> ${formatPercent(analysis.profit_percent)}</p>

        <h3>Структура портфеля</h3>
        <ul>
            ${analysis.structure.map((item) => `
                <li>${item.name} (${item.asset_type}) — ${formatPercent(item.percent)}</li>
            `).join("")}
        </ul>

        <h3>Ризики</h3>
        <p>LOW: ${analysis.risk_summary.LOW}</p>
        <p>MEDIUM: ${analysis.risk_summary.MEDIUM}</p>
        <p>HIGH: ${analysis.risk_summary.HIGH}</p>
    `;
});

reportButton.addEventListener("click", async () => {
    const response = await fetch(`${API_URL}/portfolio/analysis`);
    const analysis: PortfolioAnalysis = await response.json();

    reportResult.innerHTML = generateReportHtml(allInvestments, analysis);
});

showFieldsByAssetType("Stock");
loadInvestments();