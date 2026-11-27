
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import api from "../services/api";

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchTransactions = async () => {
            const account = JSON.parse(localStorage.getItem("account") || "null");

            if (!account || !account.accno) {
                navigate("/login");
                return;
            }

            try {
                const response = await api.get(
                    `/accounts/transactions/${account.accno}`
                );

                if (Array.isArray(response.data)) {
                    setTransactions(response.data);
                } else {
                    setTransactions([]);
                    setMessage(
                        response.data?.message ||
                        "Unable to read transaction list."
                    );
                }
            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load transaction history."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, [navigate]);

    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const filteredTransactions = useMemo(() => {
        return transactions.filter((t) => {
            const matchesSearch = String(t.tid)
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesType =
                typeFilter === "ALL" || t.traType === typeFilter;

            const transactionDate = new Date(t.traDate);
            const validDate = !Number.isNaN(transactionDate.getTime());

            const matchesFromDate =
                !fromDate ||
                (validDate && transactionDate >= new Date(fromDate + "T00:00:00"));

            const matchesToDate =
                !toDate ||
                (validDate && transactionDate <= new Date(toDate + "T23:59:59"));

            return (
                matchesSearch &&
                matchesType &&
                matchesFromDate &&
                matchesToDate
            );
        });
    }, [transactions, search, typeFilter, fromDate, toDate]);

    const totalDeposits = filteredTransactions
        .filter(t => t.traType === "DEPOSIT")
        .reduce((sum, t) => sum + Number(t.traAmount || 0), 0);

    const totalWithdrawals = filteredTransactions
        .filter(t => t.traType === "WITHDRAW")
        .reduce((sum, t) => sum + Number(t.traAmount || 0), 0);

    const clearFilters = () => {
        setSearch("");
        setTypeFilter("ALL");
        setFromDate("");
        setToDate("");
    };

    const downloadPDF = () => {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("ONLINE BANKING", 105, 20, { align: "center" });

        doc.setFontSize(13);
        doc.text("TRANSACTION HISTORY", 105, 30, { align: "center" });

        doc.setFontSize(10);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 42);

        let y = 55;

        doc.setFont(undefined, "bold");
        doc.text("ID", 15, y);
        doc.text("TYPE", 40, y);
        doc.text("AMOUNT (INR)", 85, y);
        doc.text("DATE", 145, y);

        doc.line(15, y + 3, 195, y + 3);
        y += 12;

        doc.setFont(undefined, "normal");

        filteredTransactions.forEach((t) => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }

            const dateText = String(t.traDate || "").substring(0, 18);

            doc.text(String(t.tid), 15, y);
            doc.text(String(t.traType), 40, y);
            doc.text(formatAmount(t.traAmount), 85, y);
            doc.text(dateText, 145, y);

            y += 9;
        });

        if (filteredTransactions.length === 0) {
            doc.text("No transactions found.", 15, y);
            y += 10;
        }

        y += 8;

        if (y > 265) {
            doc.addPage();
            y = 20;
        }

        doc.setFont(undefined, "bold");
        doc.text(`Total Deposits: INR ${formatAmount(totalDeposits)}`, 15, y);
        doc.text(`Total Withdrawals: INR ${formatAmount(totalWithdrawals)}`, 15, y + 9);

        doc.save("Transaction_History.pdf");
    };

    return (
        <div
            className="container-fluid min-vh-100 py-5"
            style={{ background: "linear-gradient(135deg, #eaf1ff, #f8faff)" }}
        >
            <div className="container">

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="fw-bold mb-1">Transaction History</h2>
                        <p className="text-muted mb-0">
                            Search, filter and download your account activity
                        </p>
                    </div>

                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => navigate("/dashboard")}
                    >
                        ← Dashboard
                    </button>
                </div>

                <div className="row g-4 mb-4">
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                            <p className="text-muted mb-2">Total Deposits</p>
                            <h3 className="fw-bold text-success">
                                ₹{formatAmount(totalDeposits)}
                            </h3>
                        </div>
                    </div>

                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                            <p className="text-muted mb-2">Total Withdrawals</p>
                            <h3 className="fw-bold text-danger">
                                ₹{formatAmount(totalWithdrawals)}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div className="card-body p-4">

                        <h5 className="fw-bold mb-3">Filter Transactions</h5>

                        <div className="row g-3">

                            <div className="col-md-3">
                                <label className="form-label">Search Transaction ID</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter transaction ID"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Transaction Type</label>
                                <select
                                    className="form-select"
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                >
                                    <option value="ALL">All Transactions</option>
                                    <option value="DEPOSIT">Deposit</option>
                                    <option value="WITHDRAW">Withdrawal</option>
                                </select>
                            </div>

                            <div className="col-md-2">
                                <label className="form-label">From Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={fromDate}
                                    max={toDate || undefined}
                                    onChange={(e) => setFromDate(e.target.value)}
                                />
                            </div>

                            <div className="col-md-2">
                                <label className="form-label">To Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={toDate}
                                    min={fromDate || undefined}
                                    onChange={(e) => setToDate(e.target.value)}
                                />
                            </div>

                            <div className="col-md-2 d-flex align-items-end">
                                <button
                                    className="btn btn-outline-danger w-100"
                                    onClick={clearFilters}
                                >
                                    Clear Filters
                                </button>
                            </div>

                        </div>

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
                            <small className="text-muted">
                                Showing {filteredTransactions.length} of {transactions.length} transactions
                            </small>

                            <button
                                className="btn btn-success"
                                onClick={downloadPDF}
                                disabled={loading || filteredTransactions.length === 0}
                            >
                                Download PDF
                            </button>
                        </div>

                    </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                    <div className="card-header bg-white p-4">
                        <h5 className="fw-bold mb-0">All Transactions</h5>
                    </div>

                    <div className="card-body p-0">

                        {loading ? (
                            <div className="text-center p-5">
                                Loading transactions...
                            </div>
                        ) : message ? (
                            <div className="alert alert-warning m-4">
                                {message}
                            </div>
                        ) : filteredTransactions.length === 0 ? (
                            <div className="text-center p-5">
                                <h5 className="text-muted">
                                    No matching transactions found
                                </h5>
                                <p className="text-muted mb-0">
                                    Try changing or clearing your filters.
                                </p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th className="p-3">Transaction ID</th>
                                            <th className="p-3">Transaction Type</th>
                                            <th className="p-3">Amount</th>
                                            <th className="p-3">Date</th>
                                            <th className="p-3">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredTransactions.map(transaction => (
                                            <tr key={transaction.tid}>
                                                <td className="p-3 fw-semibold">
                                                    #{transaction.tid}
                                                </td>

                                                <td className="p-3">
                                                    <span className={`badge ${
                                                        transaction.traType === "DEPOSIT"
                                                            ? "bg-success"
                                                            : "bg-danger"
                                                    }`}>
                                                        {transaction.traType}
                                                    </span>
                                                </td>

                                                <td className={`p-3 fw-bold ${
                                                    transaction.traType === "DEPOSIT"
                                                        ? "text-success"
                                                        : "text-danger"
                                                }`}>
                                                    {transaction.traType === "DEPOSIT" ? "+" : "-"}
                                                    ₹{formatAmount(transaction.traAmount)}
                                                </td>

                                                <td className="p-3">
                                                    {transaction.traDate}
                                                </td>

                                                <td className="p-3">
                                                    <span className="badge bg-success">
                                                        Recorded
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </div>

                    <div className="card-footer bg-white p-3 text-muted">
                        Showing {filteredTransactions.length} transactions
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Transactions;
