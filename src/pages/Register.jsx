
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Register() {
    const [form, setForm] = useState({
        fullName: "",
        dob: "",
        email: "",
        passwordHash: "",
        contact: "",
        age: "",
        gender: "",
        accountType: "SAVINGS"
    });

    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setSuccess(false);
        setLoading(true);

        try {
            const response = await api.post("/accounts/register", {
                ...form,
                age: Number(form.age)
            });

            setSuccess(true);
            setMessage(
                "Account created successfully! Your Account Number: " +
                response.data.accno
            );

            setForm({
                fullName: "",
                dob: "",
                email: "",
                passwordHash: "",
                contact: "",
                age: "",
                gender: "",
                accountType: "SAVINGS"
            });

        } catch (error) {
            const data = error.response?.data;

            setMessage(
                data?.message ||
                (data && typeof data === "object"
                    ? Object.values(data).join(", ")
                    : "Registration failed!")
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="container-fluid min-vh-100 py-5"
            style={{
                background: "linear-gradient(135deg, #eaf1ff, #f8faff)"
            }}
        >
            <div className="container">
                <div
                    className="row shadow-lg rounded-4 overflow-hidden bg-white mx-auto"
                    style={{ maxWidth: "1050px" }}
                >
                    <div
                        className="col-lg-4 d-none d-lg-flex flex-column justify-content-center text-white p-5"
                        style={{
                            background: "linear-gradient(145deg, #102b55, #1765a8)"
                        }}
                    >
                        <h1 className="fw-bold mb-3">
                            Open Your Account
                        </h1>

                        <p className="text-white-50">
                            Start managing your banking activities through
                            our Online Banking System.
                        </p>

                        <hr className="border-light" />

                        <h5>Simple Banking Services</h5>
                        <p className="text-white-50">
                            Create an account, check your balance and view
                            your transaction history.
                        </p>
                    </div>

                    <div className="col-lg-8 p-4 p-md-5">
                        <div className="text-center mb-4">
                            <h2 className="fw-bold">
                                Create Bank Account
                            </h2>
                            <p className="text-muted">
                                Enter your details to register
                            </p>
                        </div>

                        {message && (
                            <div className={`alert ${success ? "alert-success" : "alert-danger"}`}>
                                {message}

                                {success && (
                                    <div className="mt-2">
                                        <Link to="/login" className="fw-bold">
                                            Go to Login
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="row">

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Full Name
                                    </label>
                                    <input
                                        className="form-control"
                                        name="fullName"
                                        placeholder="Enter full name"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Date of Birth
                                    </label>
                                    <input
                                        className="form-control"
                                        type="date"
                                        name="dob"
                                        value={form.dob}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Email Address
                                    </label>
                                    <input
                                        className="form-control"
                                        type="email"
                                        name="email"
                                        placeholder="Enter email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Contact Number
                                    </label>
                                    <input
                                        className="form-control"
                                        type="tel"
                                        name="contact"
                                        placeholder="Enter contact number"
                                        value={form.contact}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Password
                                    </label>

                                    <div className="input-group">
                                        <input
                                            className="form-control"
                                            type={showPassword ? "text" : "password"}
                                            name="passwordHash"
                                            placeholder="Minimum 8 characters"
                                            value={form.passwordHash}
                                            onChange={handleChange}
                                            minLength="8"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Age
                                    </label>
                                    <input
                                        className="form-control"
                                        type="number"
                                        name="age"
                                        placeholder="18 or above"
                                        value={form.age}
                                        onChange={handleChange}
                                        min="18"
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Gender
                                    </label>
                                    <select
                                        className="form-select"
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Account Type
                                    </label>
                                    <select
                                        className="form-select"
                                        name="accountType"
                                        value={form.accountType}
                                        onChange={handleChange}
                                    >
                                        <option value="SAVINGS">Savings Account</option>
                                        <option value="CURRENT">Current Account</option>
                                    </select>
                                </div>

                            </div>

                            <button
                                type="submit"
                                className="btn btn-success btn-lg w-100 mt-3 fw-semibold"
                                disabled={loading}
                            >
                                {loading ? "Creating Account..." : "Create Account"}
                            </button>
                        </form>

                        <div className="text-center mt-4">
                            <p className="text-muted mb-1">
                                Already have an account?
                            </p>
                            <Link to="/login" className="fw-semibold text-decoration-none">
                                Login Here
                            </Link>
                        </div>

                        <div className="text-center mt-3">
                            <Link to="/" className="text-muted text-decoration-none">
                                ← Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;
