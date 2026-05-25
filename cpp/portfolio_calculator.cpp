#include <iostream>
#include <string>
#include <vector>
#include <sstream>
#include <iomanip>

using namespace std;

struct Investment {
    string name;
    string assetType;
    double investmentAmount;
    double currentValue;
    double expectedReturn;
    string riskLevel;
};

string getJsonValue(const string& object, const string& key) {
    string pattern = "\"" + key + "\":";
    size_t pos = object.find(pattern);

    if (pos == string::npos) {
        return "";
    }

    pos += pattern.length();

    while (pos < object.length() && (object[pos] == ' ' || object[pos] == '"')) {
        pos++;
    }

    size_t end = pos;

    if (object[pos - 1] == '"') {
        while (end < object.length() && object[end] != '"') {
            end++;
        }
    } else {
        while (end < object.length() && object[end] != ',' && object[end] != '}') {
            end++;
        }
    }

    return object.substr(pos, end - pos);
}

vector<Investment> parseInvestments(const string& input) {
    vector<Investment> investments;
    size_t pos = 0;

    while ((pos = input.find("{", pos)) != string::npos) {
        size_t end = input.find("}", pos);

        if (end == string::npos) {
            break;
        }

        string object = input.substr(pos, end - pos + 1);

        Investment investment;
        investment.name = getJsonValue(object, "name");
        investment.assetType = getJsonValue(object, "asset_type");
        investment.investmentAmount = stod(getJsonValue(object, "investment_amount"));
        investment.currentValue = stod(getJsonValue(object, "current_value"));
        investment.expectedReturn = stod(getJsonValue(object, "expected_return"));
        investment.riskLevel = getJsonValue(object, "risk_level");

        investments.push_back(investment);
        pos = end + 1;
    }

    return investments;
}

double calculateTotalInvested(const vector<Investment>& investments) {
    double total = 0;

    for (const Investment& investment : investments) {
        total += investment.investmentAmount;
    }

    return total;
}

double calculateTotalCurrentValue(const vector<Investment>& investments) {
    double total = 0;

    for (const Investment& investment : investments) {
        total += investment.currentValue;
    }

    return total;
}

double calculateTotalProfit(const vector<Investment>& investments) {
    return calculateTotalCurrentValue(investments) - calculateTotalInvested(investments);
}

double calculateProfitPercent(const vector<Investment>& investments) {
    double totalInvested = calculateTotalInvested(investments);

    if (totalInvested == 0) {
        return 0;
    }

    return (calculateTotalProfit(investments) / totalInvested) * 100;
}

int countRisk(const vector<Investment>& investments, const string& riskLevel) {
    int count = 0;

    for (const Investment& investment : investments) {
        if (investment.riskLevel == riskLevel) {
            count++;
        }
    }

    return count;
}

double calculateAssetPercent(const Investment& investment, double totalValue) {
    if (totalValue == 0) {
        return 0;
    }

    return (investment.currentValue / totalValue) * 100;
}

int main() {
    string input;
    string line;

    while (getline(cin, line)) {
        input += line;
    }

    vector<Investment> investments = parseInvestments(input);

    double totalInvested = calculateTotalInvested(investments);
    double totalCurrentValue = calculateTotalCurrentValue(investments);
    double totalProfit = calculateTotalProfit(investments);
    double profitPercent = calculateProfitPercent(investments);

    cout << fixed << setprecision(2);

    cout << "{";
    cout << "\"total_invested\":" << totalInvested << ",";
    cout << "\"total_current_value\":" << totalCurrentValue << ",";
    cout << "\"total_profit\":" << totalProfit << ",";
    cout << "\"profit_percent\":" << profitPercent << ",";

    cout << "\"structure\":[";
    for (size_t i = 0; i < investments.size(); i++) {
        cout << "{";
        cout << "\"name\":\"" << investments[i].name << "\",";
        cout << "\"asset_type\":\"" << investments[i].assetType << "\",";
        cout << "\"percent\":" << calculateAssetPercent(investments[i], totalCurrentValue);
        cout << "}";

        if (i + 1 < investments.size()) {
            cout << ",";
        }
    }
    cout << "],";

    cout << "\"risk_summary\":{";
    cout << "\"LOW\":" << countRisk(investments, "LOW") << ",";
    cout << "\"MEDIUM\":" << countRisk(investments, "MEDIUM") << ",";
    cout << "\"HIGH\":" << countRisk(investments, "HIGH");
    cout << "}";

    cout << "}";

    return 0;
}