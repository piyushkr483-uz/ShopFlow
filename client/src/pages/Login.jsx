
import { useState } from "react";
import { Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ArrowRight,
    ShoppingBag
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {

    const { login, user, loading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Where to send user after login
    const from = location.state?.from?.pathname || "/";

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading...
            </div>
        );
    }

    // Already logged in
    if (user) {
        return <Navigate to={from} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setSubmitting(true);

            await login(email.trim(), password);

            navigate(from, { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f8fafc] flex items-center justify-center px-5 py-12">

            <div className="w-full max-w-5xl grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200">

                {/* LEFT PANEL */}
                <div className="hidden lg:flex flex-col justify-between bg-[#111318] text-white p-12 relative overflow-hidden">

                    <div className="absolute w-80 h-80 bg-blue-500/20 blur-[100px] rounded-full -top-20 -right-20"></div>

                    <Link to="/" className="relative flex items-center gap-3">
                        <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center font-black text-xl">
                            S
                        </div>

                        <span className="text-2xl font-bold">
                            ShopFlow<span className="text-blue-400">.</span>
                        </span>
                    </Link>

                    <div className="relative">

                        <p className="text-blue-400 text-xs uppercase font-bold tracking-[0.2em]">
                            Welcome back
                        </p>

                        <h1 className="text-5xl font-bold leading-tight mt-5">
                            Good gear.
                            <br />
                            Good to see
                            <br />
                            <span className="text-blue-400">you again.</span>
                        </h1>

                        <p className="text-slate-400 leading-relaxed mt-6 max-w-sm">
                            Sign in to explore your collection,
                            manage your cart and continue shopping
                            with ShopFlow.
                        </p>

                    </div>

                    <p className="relative text-xs text-slate-500">
                        © 2026 ShopFlow. All rights reserved.
                    </p>

                </div>

                {/* RIGHT PANEL */}
                <div className="p-7 sm:p-12 lg:p-14 flex flex-col justify-center">

                    <Link to="/" className="lg:hidden flex items-center gap-2 mb-10">
                        <div className="w-9 h-9 bg-[#111318] text-white rounded-xl flex items-center justify-center font-black">
                            S
                        </div>

                        <span className="text-xl font-bold">
                            ShopFlow<span className="text-blue-500">.</span>
                        </span>
                    </Link>

                    <div className="mb-9">

                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-6">
                            <ShoppingBag className="text-blue-600" size={23} />
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight">
                            Welcome back
                        </h2>

                        <p className="text-slate-500 mt-3 text-sm">
                            Enter your details to access your account.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* EMAIL */}
                        <div>

                            <label className="block text-sm font-semibold mb-2">
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className="w-full border border-slate-200 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                                />

                            </div>

                        </div>

                        {/* PASSWORD */}
                        <div>

                            <div className="flex justify-between mb-2">

                                <label className="text-sm font-semibold">
                                    Password
                                </label>

                            </div>

                            <div className="relative">

                                <LockKeyhole
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full border border-slate-200 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>

                            </div>

                        </div>

                        {/* ERROR */}
                        {error && (
                            <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-4 text-sm">
                                {error}
                            </div>
                        )}

                        {/* SUBMIT */}
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-[#111318] text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-3 hover:bg-blue-600 transition-colors disabled:opacity-60"
                        >
                            {submitting ? "Signing in..." : "Sign in"}

                            {!submitting && <ArrowRight size={19} />}
                        </button>

                    </form>

                    <p className="text-center text-sm text-slate-500 mt-9">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            Create account
                        </Link>
                    </p>

                </div>

            </div>

        </main>
    );
}

export default Login;
