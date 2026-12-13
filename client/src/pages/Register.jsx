
import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    ShoppingBag
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Register() {

    const { register, user, loading } = useAuth();

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading...
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        // Validate name
        if (name.trim().length < 2) {
            setError("Name must contain at least 2 characters.");
            return;
        }

        // Validate password
        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        // Confirm password
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setSubmitting(true);

            await register(
                name.trim(),
                email.trim(),
                password
            );

            navigate("/", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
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

                        <p className="text-blue-400 text-xs font-bold uppercase tracking-[0.2em]">
                            Join ShopFlow
                        </p>

                        <h1 className="text-5xl font-bold leading-tight mt-5">
                            Your setup.
                            <br />
                            Your style.
                            <br />
                            <span className="text-blue-400">
                                Your flow.
                            </span>
                        </h1>

                        <p className="text-slate-400 leading-relaxed mt-6 max-w-sm">
                            Create an account to discover great
                            accessories, save your cart and enjoy
                            a seamless shopping experience.
                        </p>

                    </div>

                    <p className="relative text-xs text-slate-500">
                        © 2026 ShopFlow. All rights reserved.
                    </p>

                </div>

                {/* RIGHT PANEL */}
                <div className="p-7 sm:p-12 lg:p-14 flex flex-col justify-center">

                    <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">

                        <div className="w-9 h-9 bg-[#111318] text-white rounded-xl flex items-center justify-center font-black">
                            S
                        </div>

                        <span className="text-xl font-bold">
                            ShopFlow<span className="text-blue-500">.</span>
                        </span>

                    </Link>

                    <div className="mb-8">

                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-6">
                            <ShoppingBag className="text-blue-600" size={23} />
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight">
                            Create account
                        </h2>

                        <p className="text-slate-500 mt-3 text-sm">
                            Join ShopFlow and start exploring.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* NAME */}
                        <div>

                            <label className="block text-sm font-semibold mb-2">
                                Full name
                            </label>

                            <div className="relative">

                                <UserRound
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your name"
                                    autoComplete="name"
                                    required
                                    minLength={2}
                                    maxLength={50}
                                    className="w-full border border-slate-200 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                                />

                            </div>

                        </div>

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

                            <label className="block text-sm font-semibold mb-2">
                                Password
                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Minimum 8 characters"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    className="w-full border border-slate-200 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>

                            </div>

                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div>

                            <label className="block text-sm font-semibold mb-2">
                                Confirm password
                            </label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter your password"
                                autoComplete="new-password"
                                required
                                className="w-full border border-slate-200 rounded-xl py-4 px-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                            />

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
                            {submitting ? "Creating account..." : "Create account"}

                            {!submitting && <ArrowRight size={19} />}
                        </button>

                    </form>

                    <p className="text-center text-sm text-slate-500 mt-8">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>

                </div>

            </div>

        </main>
    );
}

export default Register;
