
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import api from "../services/api";

function Deposit() {
    const navigate = useNavigate();
    const account = JSON.parse(localStorage.getItem("account") || "null");

    const [amount, setAmount] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [receipt, setReceipt] = useState(null);

    if (!account) {
        navigate("/login");
        return null;
    }

    const handleDeposit = async (e) => {
        e.preventDefault();

        const depositAmount = Number(amount);

        if (!Number.isFinite(depositAmount) || depositAmount <= 0) {
            setMessage("Please enter a valid amount.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");
            setReceipt(null);

            const response = await api.post(
                `/accounts/deposit?accno=${account.accno}&amount=${depositAmount}`
            );

            const returnedBalance = Number(response.data?.balance);
            const previousBalance = Number(account.balance || 0);

            const newBalance = Number.isFinite(returnedBalance)
                ? returnedBalance
                : previousBalance + depositAmount;

            const newReceipt = {
                receiptNo: "DEP-" + Date.now(),
                transactionType: "DEPOSIT",
                amount: depositAmount,
                accountNumber: account.accno,
                customerName: account.fullName || "Customer",
                balance: newBalance,
                date: new Date().toLocaleString()
            };

            setReceipt(newReceipt);
            setMessage("Deposit completed successfully!");
            setAmount("");

            localStorage.setItem("account", JSON.stringify({
                ...account,
                balance: newBalance
            }));

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Deposit failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const printReceipt = () => window.print();

    const downloadPDF = () => {
        const doc = new jsPDF();

        doc.setFontSize(20);
        doc.text("ONLINE BANKING", 105, 25, { align: "center" });

        doc.setFontSize(14);
        doc.text("DEPOSIT TRANSACTION RECEIPT", 105, 38, {
            align: "center"
        });

        doc.setFontSize(11);
        doc.text("Transaction Status: SUCCESSFUL", 20, 55);
        doc.text(`Receipt Number: ${receipt.receiptNo}`, 20, 70);
        doc.text(`Customer Name: ${receipt.customerName}`, 20, 82);
        doc.text(`Account Number: ${receipt.accountNumber}`, 20, 94);
        doc.text(`Transaction Type: ${receipt.transactionType}`, 20, 106);
        doc.text(`Amount Deposited: INR ${receipt.amount.toFixed(2)}`, 20, 118);
        doc.text(`Date & Time: ${receipt.date}`, 20, 130);
        doc.text(`Available Balance: INR ${receipt.balance.toFixed(2)}`, 20, 142);

        doc.line(20, 153, 190, 153);
        doc.text("Computer-generated demo receipt.", 105, 165, {
            align: "center"
        });

        doc.save(`${receipt.receiptNo}.pdf`);
    };

    return (
        <div className="container py-5">

            <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    #transaction-receipt,
                    #transaction-receipt * { visibility: visible !important; }
                    #transaction-receipt {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        background: white !important;
                        color: black !important;
                        box-shadow: none !important;
                    }
                    .no-print { display: none !important; }
                }
            `}</style>

            {!receipt && (
                <div className="row justify-content-center">
                    <div className="col-md-6 col-lg-5">
                        <div className="card shadow border-0 rounded-4">
                            <div className="card-body p-4">

                                <h2 className="text-center fw-bold mb-2">
                                    Deposit Money
                                </h2>

                                <p className="text-center text-muted mb-4">
                                    Add money to your account
                                </p>

                                <div className="alert alert-light border">
                                    <strong>Account Number:</strong>
                                    <br />
                                    {account.accno}
                                </div>

                                {message && (
                                    <div className="alert alert-danger">
                                        {message}
                                    </div>
                                )}

                                <form onSubmit={handleDeposit}>
                                    <label className="form-label fw-semibold">
                                        Deposit Amount (INR)
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control mb-4"
                                        placeholder="Enter amount"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        min="1"
                                        step="0.01"
                                        required
                                    />

                                    <button
                                        type="submit"
                                        className="btn btn-success w-100 py-2"
                                        disabled={loading}
                                    >
                                        {loading ? "Processing..." : "Confirm Deposit"}
                                    </button>
                                </form>

                                <button
                                    className="btn btn-outline-secondary w-100 mt-3"
                                    onClick={() => navigate("/dashboard")}
                                >
                                    Back to Dashboard
                                </button>

                            </div>
                        </div>
                    </div>
                </div>
            )}

            {receipt && (
                <div className="row justify-content-center">
                    <div className="col-md-7">

                        <div id="transaction-receipt"
                            className="card shadow border rounded-3">
                            <div className="card-body p-4">

                                <div className="text-center border-bottom pb-3 mb-3">
                                    <h2 className="fw-bold">ONLINE BANKING</h2>
                                    <p>Transaction Receipt</p>
                                    <span className="badge bg-success">
                                        SUCCESSFUL
                                    </span>
                                </div>

                                <h4 className="text-center text-success fw-bold mb-4">
                                    Deposit Successful
                                </h4>

                                <div className="text-center mb-4">
                                    <small>Amount Deposited</small>
                                    <h1 className="fw-bold text-success">
                                        INR {receipt.amount.toLocaleString("en-IN", {
                                            minimumFractionDigits: 2
                                        })}
                                    </h1>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between py-2">
                                    <span>Receipt Number</span>
                                    <strong>{receipt.receiptNo}</strong>
                                </div>

                                <div className="d-flex justify-content-between py-2">
                                    <span>Customer Name</span>
                                    <strong>{receipt.customerName}</strong>
                                </div>

                                <div className="d-flex justify-content-between py-2">
                                    <span>Account Number</span>
                                    <strong>{receipt.accountNumber}</strong>
                                </div>

                                <div className="d-flex justify-content-between py-2">
                                    <span>Transaction Type</span>
                                    <strong>{receipt.transactionType}</strong>
                                </div>

                                <div className="d-flex justify-content-between py-2">
                                    <span>Date & Time</span>
                                    <strong>{receipt.date}</strong>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between py-2">
                                    <strong>Available Balance</strong>
                                    <strong className="text-success">
                                        INR {receipt.balance.toLocaleString("en-IN", {
                                            minimumFractionDigits: 2
                                        })}
                                    </strong>
                                </div>

                                <p className="text-center text-muted mt-4 mb-0">
                                    Computer-generated demo receipt.
                                </p>
                            </div>
                        </div>

                        <div className="d-flex gap-2 mt-3 no-print">
                            <button className="btn btn-primary flex-fill"
                                onClick={printReceipt}>
                                Print Receipt
                            </button>

                            <button className="btn btn-success flex-fill"
                                onClick={downloadPDF}>
                                Download PDF
                            </button>

                            <button className="btn btn-outline-secondary flex-fill"
                                onClick={() => navigate("/dashboard")}>
                                Dashboard
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}

export default Deposit;
