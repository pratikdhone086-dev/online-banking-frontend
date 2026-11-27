
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await api.post("/accounts/login", {
                email: email,
                passwordHash: password
            });

            localStorage.setItem("account", JSON.stringify(response.data));
            navigate("/dashboard");
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Login failed! Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-5"
             style={{ background: "linear-gradient(135deg, #eaf1ff, #f8faff)" }}>

            <div className="row shadow-lg rounded-4 overflow-hidden bg-white"
                 style={{ maxWidth: "950px", width: "100%" }}>

                <div className="col-md-6 d-none d-md-flex flex-column justify-content-center text-white p-5"
                     style={{
                         background: "linear-gradient(145deg, #102b55, #1765a8)"
                     }}>

                    <h1 className="fw-bold mb-3">Welcome Back!</h1>

                    <p className="fs-5">
                        Banking made simple, convenient and accessible.
                    </p>

                    <div className="mt-4">
                        <h5>Online Banking System</h5>
                        <p className="text-white-50">
                            Manage your account, deposits, withdrawals and
                            transaction history from one place.
                        </p>
                    </div>
                </div>

                <div className="col-md-6 p-4 p-md-5">

                    <div className="text-center mb-4">
                        <h2 className="fw-bold">Customer Login</h2>
                        <p className="text-muted">
                            Sign in to access your account
                        </p>
                    </div>

                    {message && (
                        <div className="alert alert-danger">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Email Address
                            </label>

                            <input
                                type="email"
                                className="form-control form-control-lg"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-2">
                            <label className="form-label fw-semibold">
                                Password
                            </label>

                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control form-control-lg"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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

                        <div className="text-end mb-4">
                            <Link
                                to="/forgot-password"
                                className="text-primary text-decoration-none fw-semibold"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-100 fw-semibold"
                            disabled={loading}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                    </form>

                    <div className="text-center mt-4">
                        <p className="text-muted mb-1">
                            Don't have an account?
                        </p>

                        <Link to="/register" className="fw-semibold text-decoration-none">
                            Create New Account
                        </Link>
                    </div>

                    <div className="text-center mt-4">
                        <Link to="/" className="text-muted text-decoration-none">
                            ← Back to Home
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Login;
