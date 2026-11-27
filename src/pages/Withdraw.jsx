
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import api from "../services/api";

function Withdraw() {
    const [amount, setAmount] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [receipt, setReceipt] = useState(null);

    const navigate = useNavigate();
    const account = JSON.parse(localStorage.getItem("account") || "null");

    const handleWithdraw = async (e) => {
        e.preventDefault();

        const withdrawAmount = Number(amount);

        if (!account || !account.accno) {
            navigate("/login");
            return;
        }

        if (!Number.isFinite(withdrawAmount) || withdrawAmount <= 0) {
            setMessage("Please enter a valid withdrawal amount.");
            return;
        }

        setMessage("");
        setReceipt(null);
        setLoading(true);

        try {
            const response = await api.post(
                `/accounts/withdraw?accno=${account.accno}&amount=${withdrawAmount}`
            );

            const returnedBalance = Number(response.data?.balance);
            const newBalance = Number.isFinite(returnedBalance)
                ? returnedBalance
                : Number(account.balance || 0) - withdrawAmount;

            const newReceipt = {
                receiptNo: "WDR-" + Date.now(),
                transactionType: "WITHDRAWAL",
                amount: withdrawAmount,
                accountNumber: account.accno,
                customerName: account.fullName || "Customer",
                balance: newBalance,
                date: new Date().toLocaleString()
            };

            setReceipt(newReceipt);
            setMessage("Withdrawal successful!");

            localStorage.setItem("account", JSON.stringify({
                ...account,
                balance: newBalance
            }));

            setAmount("");

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Withdrawal failed!"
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
        doc.text("WITHDRAWAL TRANSACTION RECEIPT", 105, 38, {
            align: "center"
        });

        doc.setFontSize(11);
        doc.text("Transaction Status: SUCCESSFUL", 20, 55);
        doc.text(`Receipt Number: ${receipt.receiptNo}`, 20, 70);
        doc.text(`Customer Name: ${receipt.customerName}`, 20, 82);
        doc.text(`Account Number: ${receipt.accountNumber}`, 20, 94);
        doc.text(`Transaction Type: ${receipt.transactionType}`, 20, 106);
        doc.text(`Amount Withdrawn: INR ${receipt.amount.toFixed(2)}`, 20, 118);
        doc.text(`Date & Time: ${receipt.date}`, 20, 130);
        doc.text(`Remaining Balance: INR ${receipt.balance.toFixed(2)}`, 20, 142);

        doc.line(20, 153, 190, 153);
        doc.text("Computer-generated demo receipt.", 105, 165, {
            align: "center"
        });

        doc.save(`${receipt.receiptNo}.pdf`);
    };

    return (
        <div className="container-fluid min-vh-100 py-5"
            style={{ background: "linear-gradient(135deg, #eaf1ff, #f8faff)" }}>

            <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    #withdraw-receipt,
                    #withdraw-receipt * { visibility: visible !important; }
                    #withdraw-receipt {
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

            <div className="container">

                {!receipt && (
                    <div className="card border-0 shadow-lg rounded-4 mx-auto overflow-hidden"
                        style={{ maxWidth: "520px" }}>

                        <div className="p-4 text-white text-center"
                            style={{
                                background: "linear-gradient(135deg, #b02a37, #e05260)"
                            }}>
                            <div className="fs-1 mb-2">−</div>
                            <h2 className="fw-bold mb-1">Withdraw Money</h2>
                            <p className="mb-0 text-white-50">
                                Withdraw money from your account
                            </p>
                        </div>

                        <div className="card-body p-4 p-md-5">

                            <div className="bg-light rounded-3 p-3 mb-4">
                                <small className="text-muted">Account Number</small>
                                <h5 className="fw-bold mb-0">
                                    {account?.accno || "Not available"}
                                </h5>
                            </div>

                            {message && (
                                <div className="alert alert-danger">{message}</div>
                            )}

                            <form onSubmit={handleWithdraw}>
                                <label className="form-label fw-semibold">
                                    Withdrawal Amount
                                </label>

                                <div className="input-group input-group-lg mb-3">
                                    <span className="input-group-text">INR</span>
                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="0.00"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        min="0.01"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <small className="text-muted d-block mb-4">
                                    Withdrawals are subject to your available balance.
                                </small>

                                <button type="submit"
                                    className="btn btn-danger btn-lg w-100 fw-semibold"
                                    disabled={loading}>
                                    {loading ? "Processing..." : "Confirm Withdrawal"}
                                </button>
                            </form>

                            <button className="btn btn-outline-secondary w-100 mt-3"
                                onClick={() => navigate("/dashboard")}>
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                )}

                {receipt && (
                    <div className="row justify-content-center">
                        <div className="col-md-7">

                            <div id="withdraw-receipt"
                                className="card shadow border rounded-3">
                                <div className="card-body p-4">

                                    <div className="text-center border-bottom pb-3 mb-3">
                                        <h2 className="fw-bold">ONLINE BANKING</h2>
                                        <p>Transaction Receipt</p>
                                        <span className="badge bg-success">
                                            SUCCESSFUL
                                        </span>
                                    </div>

                                    <h4 className="text-center text-danger fw-bold mb-4">
                                        Withdrawal Successful
                                    </h4>

                                    <div className="text-center mb-4">
                                        <small>Amount Withdrawn</small>
                                        <h1 className="fw-bold text-danger">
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
                                        <strong>Remaining Balance</strong>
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
        </div>
    );
}

export default Withdraw;
