
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

function CustomerDetails() {
    const { accno } = useParams();

    const [customer, setCustomer] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const loadDetails = async () => {
            setLoading(true);
            setMessage("");

            try {
                const customerResponse = await api.get(
                    `/admin/customer/${accno}`
                );

                setCustomer(customerResponse.data);

                try {
                    const transactionResponse = await api.get(
                        `/accounts/transactions/${accno}`
                    );

                    setTransactions(
                        Array.isArray(transactionResponse.data)
                            ? transactionResponse.data
                            : []
                    );
                } catch {
                    setTransactions([]);
                    setMessage("Customer loaded, but transaction history could not be loaded.");
                }
            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load customer details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDetails();
    }, [accno]);

    const formatAmount = amount =>
        Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" />
                <p className="mt-3">Loading customer details...</p>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="container py-5 text-center">
                <div className="alert alert-danger">
                    {message || "Customer not found."}
                </div>
                <Link to="/admin" className="btn btn-primary">
                    Back to Admin Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="container py-4">

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1">Customer Details</h2>
                    <p className="text-muted mb-0">
                        Account information and transaction history
                    </p>
                </div>

                <Link to="/admin" className="btn btn-outline-primary">
                    ← Back to Dashboard
                </Link>
            </div>

            {message && (
                <div className="alert alert-warning">
                    {message}
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-header bg-white border-0 p-4">
                    <h5 className="fw-bold mb-0">Personal Information</h5>
                </div>

                <div className="card-body p-4">
                    <div className="row g-4">

                        <div className="col-md-6">
                            <small className="text-muted">Customer Name</small>
                            <h6 className="fw-bold mt-1">
                                {customer.fullName || "Not available"}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Customer ID</small>
                            <h6 className="fw-bold mt-1">{customer.id}</h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Email Address</small>
                            <h6 className="fw-bold mt-1">
                                {customer.email || "Not available"}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Contact Number</small>
                            <h6 className="fw-bold mt-1">
                                {customer.contact || "Not available"}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Account Number</small>
                            <h6 className="fw-bold mt-1">{customer.accno}</h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Account Type</small>
                            <h6 className="fw-bold mt-1">
                                {customer.accountType || "Not available"}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Account Balance</small>
                            <h4 className="fw-bold text-success mt-1">
                                ₹{formatAmount(customer.balance)}
                            </h4>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Account Status</small>
                            <div className="mt-2">
                                <span className={`badge rounded-pill px-3 py-2 ${
                                    customer.accountStatus === "ACTIVE"
                                        ? "bg-success"
                                        : "bg-danger"
                                }`}>
                                    {customer.accountStatus}
                                </span>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">

                <div className="card-header bg-white border-0 p-4">
                    <h5 className="fw-bold mb-1">Transaction History</h5>
                    <p className="text-muted mb-0">
                        All recorded account transactions
                    </p>
                </div>

                <div className="card-body p-4">

                    <div className="table-responsive">
                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th className="p-3">Transaction ID</th>
                                    <th className="p-3">Type</th>
                                    <th className="p-3">Amount</th>
                                    <th className="p-3">Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {transactions.length === 0 ? (
                                    <tr>
                                        <td colSpan="4"
                                            className="text-center text-muted p-5">
                                            No transactions found.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map(transaction => (
                                        <tr key={transaction.tid}>
                                            <td className="p-3">
                                                {transaction.tid}
                                            </td>

                                            <td className="p-3">
                                                <span className={`badge ${
                                                    transaction.traType === "DEPOSIT"
                                                        ? "bg-success"
                                                        : "bg-warning text-dark"
                                                }`}>
                                                    {transaction.traType}
                                                </span>
                                            </td>

                                            <td className="p-3 fw-semibold">
                                                ₹{formatAmount(transaction.traAmount)}
                                            </td>

                                            <td className="p-3">
                                                {transaction.traDate || "Not available"}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>

                        </table>
                    </div>

                </div>
            </div>

        </div>
    );
}

export default CustomerDetails;
