
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Admin() {
    const [customers, setCustomers] = useState([]);
    const [total, setTotal] = useState(0);
    const [active, setActive] = useState(0);
    const [blocked, setBlocked] = useState(0);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [statusFilter, setStatusFilter] = useState("ALL");

    const loadCustomers = async () => {
        setLoading(true);

        try {
            const response = await api.get("/admin/dashboard");
            const data = Array.isArray(response.data) ? response.data : [];

            setCustomers(data);
            setTotal(data.length);
            setActive(data.filter(c => c.accountStatus === "ACTIVE").length);
            setBlocked(data.filter(c => c.accountStatus === "BLOCKED").length);
            setMessage("");
        } catch (error) {
            setMessage("Unable to load customers. Check the backend.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const updateStatus = async (id, status) => {
        setUpdatingId(id);
        setMessage("");

        try {
            await api.put(`/admin/customer/${id}/status?status=${status}`);
            setMessage(`Customer ${status.toLowerCase()} successfully.`);
            await loadCustomers();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to update customer status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const formatAmount = amount =>
        Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const filteredCustomers = useMemo(() => {
        const term = search.trim().toLowerCase();

        return customers.filter(customer => {
            const matchesStatus =
                statusFilter === "ALL" ||
                customer.accountStatus === statusFilter;

            const matchesSearch =
                !term ||
                String(customer.accno).includes(term) ||
                String(customer.fullName || "").toLowerCase().includes(term) ||
                String(customer.email || "").toLowerCase().includes(term);

            return matchesStatus && matchesSearch;
        });
    }, [customers, search, statusFilter]);

    const resetSearch = () => {
        setSearch("");
        setStatusFilter("ALL");
    };

    return (
        <div className="container-fluid min-vh-100 py-4"
            style={{ background: "#f3f6fb" }}>

            <div className="row g-4">

                <div className="col-lg-2">
                    <div className="bg-dark text-white rounded-4 p-4 h-100">

                        <h4 className="fw-bold mb-1">Bank Admin</h4>
                        <small className="text-white-50">Management Panel</small>

                        <hr className="border-secondary my-4" />

                        <p className="text-white-50 small">MAIN MENU</p>

                        <div className="p-3 rounded-3 mb-2"
                            style={{ background: "#34445b" }}>
                            ▦ Dashboard
                        </div>

                        <div className="p-3 rounded-3 mb-2">
                            ♙ Customers
                        </div>

                        <hr className="border-secondary my-4" />

                        <p className="text-white-50 small">NAVIGATION</p>

                        <Link to="/"
                            className="text-white text-decoration-none d-block p-3">
                            ← Home Page
                        </Link>

                        <Link to="/login"
                            className="text-white text-decoration-none d-block p-3">
                            Customer Login
                        </Link>

                        <div className="mt-5 pt-4">
                            <small className="text-white-50">
                                Online Banking System
                            </small>
                        </div>

                    </div>
                </div>

                <div className="col-lg-10">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <div>
                            <h2 className="fw-bold mb-1 text-dark">
                                Admin Dashboard
                            </h2>
                            <p className="text-muted mb-0">
                                Monitor and manage customer accounts
                            </p>
                        </div>

                        <button
                            className="btn btn-primary rounded-3 px-4"
                            onClick={loadCustomers}
                            disabled={loading}
                        >
                            {loading ? "Loading..." : "↻ Refresh"}
                        </button>
                    </div>

                    {message && (
                        <div className="alert alert-info alert-dismissible fade show rounded-3">
                            {message}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setMessage("")}
                            />
                        </div>
                    )}

                    <div className="row g-3 mb-4">

                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm rounded-4 p-4">
                                <p className="text-muted mb-2">Total Customers</p>
                                <h2 className="fw-bold text-primary">{total}</h2>
                                <small className="text-muted">Registered accounts</small>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm rounded-4 p-4">
                                <p className="text-muted mb-2">Active Customers</p>
                                <h2 className="fw-bold text-success">{active}</h2>
                                <small className="text-muted">Active accounts</small>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm rounded-4 p-4">
                                <p className="text-muted mb-2">Blocked Customers</p>
                                <h2 className="fw-bold text-danger">{blocked}</h2>
                                <small className="text-muted">Blocked accounts</small>
                            </div>
                        </div>

                    </div>

                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">

                        <div className="card-header bg-white border-0 p-4">
                            <h5 className="fw-bold mb-1">Customer Management</h5>
                            <p className="text-muted mb-0">
                                Search, view and manage customer accounts
                            </p>
                        </div>

                        <div className="card-body p-4">

                            <div className="row g-3 mb-4">

                                <div className="col-lg-8">
                                    <input
                                        type="text"
                                        className="form-control form-control-lg rounded-3"
                                        placeholder="Search by name, email or account number"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                </div>

                                <div className="col-lg-2">
                                    <select
                                        className="form-select form-select-lg rounded-3"
                                        value={statusFilter}
                                        onChange={e => setStatusFilter(e.target.value)}
                                    >
                                        <option value="ALL">All</option>
                                        <option value="ACTIVE">Active</option>
                                        <option value="BLOCKED">Blocked</option>
                                    </select>
                                </div>

                                <div className="col-lg-2">
                                    <button
                                        className="btn btn-outline-secondary btn-lg w-100"
                                        onClick={resetSearch}
                                    >
                                        Reset
                                    </button>
                                </div>

                            </div>

                            <div className="d-flex justify-content-between mb-3">
                                <span className="fw-semibold">Customer Records</span>
                                <span className="badge bg-primary rounded-pill">
                                    {filteredCustomers.length} Found
                                </span>
                            </div>

                            <div className="table-responsive">
                                <table className="table table-hover align-middle">

                                    <thead className="table-light">
                                        <tr>
                                            <th className="p-3">ID</th>
                                            <th className="p-3">Customer</th>
                                            <th className="p-3">Account Number</th>
                                            <th className="p-3">Email</th>
                                            <th className="p-3">Balance</th>
                                            <th className="p-3">Status</th>
                                            <th className="p-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="7" className="text-center p-5">
                                                    Loading customers...
                                                </td>
                                            </tr>
                                        ) : filteredCustomers.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center p-5 text-muted">
                                                    No customers found.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredCustomers.map(customer => (
                                                <tr key={customer.id}>
                                                    <td className="p-3">{customer.id}</td>

                                                    <td className="p-3">
                                                        <div className="fw-semibold">
                                                            {customer.fullName}
                                                        </div>
                                                        <small className="text-muted">
                                                            {customer.accountType || "Account"}
                                                        </small>
                                                    </td>

                                                    <td className="p-3">{customer.accno}</td>
                                                    <td className="p-3">{customer.email}</td>

                                                    <td className="p-3 fw-semibold">
                                                        ₹{formatAmount(customer.balance)}
                                                    </td>

                                                    <td className="p-3">
                                                        <span className={`badge rounded-pill px-3 py-2 ${
                                                            customer.accountStatus === "ACTIVE"
                                                                ? "bg-success"
                                                                : "bg-danger"
                                                        }`}>
                                                            {customer.accountStatus}
                                                        </span>
                                                    </td>

                                                    <td className="p-3">
                                                        <div className="d-flex flex-wrap gap-2">

                                                            <Link
                                                                to={`/admin/customer/${customer.accno}`}
                                                                className="btn btn-sm btn-outline-primary rounded-3"
                                                            >
                                                                View Details
                                                            </Link>

                                                            {customer.accountStatus === "ACTIVE" ? (
                                                                <button
                                                                    className="btn btn-sm btn-outline-danger rounded-3"
                                                                    disabled={updatingId === customer.id}
                                                                    onClick={() => updateStatus(customer.id, "BLOCKED")}
                                                                >
                                                                    {updatingId === customer.id ? "Please wait..." : "Block"}
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    className="btn btn-sm btn-outline-success rounded-3"
                                                                    disabled={updatingId === customer.id}
                                                                    onClick={() => updateStatus(customer.id, "ACTIVE")}
                                                                >
                                                                    {updatingId === customer.id ? "Please wait..." : "Activate"}
                                                                </button>
                                                            )}

                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>

                                </table>
                            </div>

                        </div>
                    </div>

                    <p className="text-muted text-center mt-4 small">
                        Online Banking Management System | Admin Panel
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Admin;
