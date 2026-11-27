
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
    const navigate = useNavigate();

    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        fullName: "",
        dob: "",
        contact: "",
        age: "",
        gender: "",
        accountType: ""
    });

    const loadAccount = async () => {
        const savedAccount = JSON.parse(localStorage.getItem("account"));

        if (!savedAccount || !savedAccount.accno) {
            navigate("/login");
            return;
        }

        try {
            const response = await api.get(
                `/admin/customer/${savedAccount.accno}`
            );

            setAccount(response.data);
            setForm({
                fullName: response.data.fullName || "",
                dob: response.data.dob || "",
                contact: response.data.contact || "",
                age: response.data.age || "",
                gender: response.data.gender || "",
                accountType: response.data.accountType || ""
            });
        } catch (err) {
            console.error("Account loading failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAccount();
    }, []);

    const logout = () => {
        localStorage.removeItem("account");
        navigate("/login");
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const updateProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.put(
                `/accounts/${account.id}`,
                {
                    ...account,
                    ...form,
                    age: Number(form.age)
                }
            );

            setAccount(response.data);
            setEditing(false);
            setMessage("Profile updated successfully!");

            await loadAccount();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="text-center mt-5">Loading dashboard...</div>;
    }

    if (!account) {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger">
                    Unable to load account details. Please log in again.
                </div>
                <button className="btn btn-primary" onClick={logout}>
                    Login Again
                </button>
            </div>
        );
    }

    return (
        <div className="container-fluid min-vh-100 py-4">
            <div className="container">

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="fw-bold mb-1">
                            Welcome, {account.fullName}
                        </h2>
                        <p className="text-muted mb-0">
                            Manage your account and transactions
                        </p>
                    </div>

                    <button className="btn btn-outline-danger" onClick={logout}>
                        Logout
                    </button>
                </div>

                {message && (
                    <div className="alert alert-success">{message}</div>
                )}

                {error && (
                    <div className="alert alert-danger">{error}</div>
                )}

                {/* Account Summary */}
                <div className="row g-4 mb-4">
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm p-4 h-100">
                            <p className="text-muted mb-2">Available Balance</p>
                            <h2 className="fw-bold text-success">
                                ₹{Number(account.balance || 0).toLocaleString("en-IN")}
                            </h2>
                            <small className="text-muted">
                                Current account balance
                            </small>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm p-4 h-100">
                            <p className="text-muted mb-2">Account Number</p>
                            <h4 className="fw-bold">{account.accno}</h4>
                            <small className="text-muted">
                                Your unique account number
                            </small>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm p-4 h-100">
                            <p className="text-muted mb-2">Account Status</p>
                            <h4 className={`fw-bold ${
                                account.accountStatus === "ACTIVE"
                                    ? "text-success"
                                    : "text-danger"
                            }`}>
                                {account.accountStatus}
                            </h4>
                            <small className="text-muted">
                                Current account status
                            </small>
                        </div>
                    </div>
                </div>

                {/* Banking Services */}
                <div className="card border-0 shadow-sm p-4 mb-4">
                    <h4 className="fw-bold mb-3">Banking Services</h4>

                    <div className="row g-3">
                        <div className="col-md-4">
                            <Link to="/deposit" className="btn btn-success w-100 py-3">
                                Deposit Money
                            </Link>
                        </div>

                        <div className="col-md-4">
                            <Link to="/withdraw" className="btn btn-warning w-100 py-3">
                                Withdraw Money
                            </Link>
                        </div>

                        <div className="col-md-4">
                            <Link to="/transactions" className="btn btn-primary w-100 py-3">
                                Transaction History
                            </Link>
                        </div>
                    </div>
                </div>

                {/* My Profile */}
                <div className="card border-0 shadow-sm p-4 mb-4">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                        <div>
                            <h4 className="fw-bold mb-1">My Profile</h4>
                            <p className="text-muted mb-0">
                                View and update your personal information
                            </p>
                        </div>

                        {!editing && (
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setMessage("");
                                    setError("");
                                    setEditing(true);
                                }}
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form onSubmit={updateProfile}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        className="form-control"
                                        name="fullName"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Date of Birth</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="dob"
                                        value={form.dob}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Contact</label>
                                    <input
                                        className="form-control"
                                        name="contact"
                                        value={form.contact}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Age</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        name="age"
                                        value={form.age}
                                        onChange={handleChange}
                                        min="18"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Gender</label>
                                    <select
                                        className="form-select"
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Account Type</label>
                                    <select
                                        className="form-select"
                                        name="accountType"
                                        value={form.accountType}
                                        onChange={handleChange}
                                    >
                                        <option value="SAVINGS">Savings</option>
                                        <option value="CURRENT">Current</option>
                                    </select>
                                </div>

                            </div>

                            <div className="mt-4 d-flex gap-2">
                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => {
                                        setEditing(false);
                                        setError("");
                                        setForm({
                                            fullName: account.fullName || "",
                                            dob: account.dob || "",
                                            contact: account.contact || "",
                                            age: account.age || "",
                                            gender: account.gender || "",
                                            accountType: account.accountType || ""
                                        });
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <strong>Full Name</strong>
                                <p>{account.fullName}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Email</strong>
                                <p>{account.email}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Contact</strong>
                                <p>{account.contact || "Not provided"}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Date of Birth</strong>
                                <p>{account.dob || "Not provided"}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Age</strong>
                                <p>{account.age || "Not provided"}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Gender</strong>
                                <p>{account.gender || "Not provided"}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Account Type</strong>
                                <p>{account.accountType}</p>
                            </div>

                            <div className="col-md-6 mb-3">
                                <strong>Account Number</strong>
                                <p>{account.accno}</p>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default Dashboard;
