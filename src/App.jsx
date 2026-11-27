
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Deposit from "./pages/Deposit";
import Withdraw from "./pages/Withdraw";
import Transactions from "./pages/Transactions";
import Admin from "./pages/Admin";
import CustomerDetails from "./pages/CustomerDetails";

function Home() {
    return (
        <div className="container text-center py-5">
            <div className="py-5">
                <h1 className="fw-bold display-4">
                    Online Banking System
                </h1>

                <p className="lead mt-3">
                    Manage your banking activities easily and securely.
                </p>

                <div className="mt-4">
                    <Link to="/login" className="btn btn-primary btn-lg me-2">
                        Login
                    </Link>

                    <Link to="/register" className="btn btn-success btn-lg me-2">
                        Create Account
                    </Link>

                    <Link to="/admin" className="btn btn-dark btn-lg">
                        Admin
                    </Link>
                </div>

                <div className="mt-5">
                    <h4>Simple. Secure. Convenient.</h4>
                    <p className="text-muted">
                        Your banking management demo application.
                    </p>
                </div>
            </div>
        </div>
    );
}

function App() {
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem("bankTheme") === "dark";
    });

    useEffect(() => {
        localStorage.setItem("bankTheme", darkMode ? "dark" : "light");
        document.body.style.backgroundColor = darkMode ? "#121826" : "#f8f9fa";
        document.body.style.color = darkMode ? "#ffffff" : "#212529";
    }, [darkMode]);

    return (
        <BrowserRouter>
            <div
                className={darkMode
                    ? "bg-dark text-white min-vh-100"
                    : "bg-light text-dark min-vh-100"}
                style={{ transition: "0.3s ease" }}
            >
                <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 py-3">
                    <Link className="navbar-brand fw-bold" to="/">
                        Online Banking
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#bankNavbar"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="bankNavbar">
                        <div className="ms-auto d-flex align-items-center flex-wrap gap-3 mt-3 mt-lg-0">

                            <Link className="text-white text-decoration-none" to="/login">
                                Login
                            </Link>

                            <Link className="text-white text-decoration-none" to="/register">
                                Register
                            </Link>

                            <Link className="text-white text-decoration-none" to="/admin">
                                Admin
                            </Link>

                            <button
                                className="btn btn-outline-light btn-sm"
                                onClick={() => setDarkMode(!darkMode)}
                            >
                                {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
                            </button>

                        </div>
                    </div>
                </nav>

                <main>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/deposit" element={<Deposit />} />
                        <Route path="/withdraw" element={<Withdraw />} />
                        <Route path="/transactions" element={<Transactions />} />
                        <Route path="/admin" element={<Admin />} />
                        <Route path="/admin/customer/:accno" element={<CustomerDetails />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
