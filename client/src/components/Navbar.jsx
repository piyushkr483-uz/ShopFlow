
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    Search,
    ShoppingBag,
    UserRound,
    Menu,
    X,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
    const { user, logout } = useAuth();
    const { cart } = useCart();

    const [search, setSearch] = useState("");
    const [mobileMenu, setMobileMenu] = useState(false);

    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();

        if (search.trim()) {
            navigate(`/products?search=${encodeURIComponent(search.trim())}`);
            setMobileMenu(false);
        }
    };

    const navLinkClass = ({ isActive }) =>
        `text-sm font-medium transition-colors ${
            isActive
                ? "text-white"
                : "text-slate-400 hover:text-white"
        }`;

    return (
        <header className="sticky top-0 z-50 bg-[#111318] text-white border-b border-white/10">

            <div className="max-w-7xl mx-auto px-5 lg:px-8">

                <div className="h-20 flex items-center justify-between gap-6">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 shrink-0">
                        <div className="w-9 h-9 bg-white text-black rounded-xl flex items-center justify-center font-black text-lg">
                            S
                        </div>

                        <span className="text-2xl font-bold tracking-tight">
                            ShopFlow<span className="text-blue-400">.</span>
                        </span>
                    </Link>

                    {/* Desktop navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        <NavLink to="/" className={navLinkClass}>
                            Home
                        </NavLink>

                        <NavLink to="/products" className={navLinkClass}>
                            Shop
                        </NavLink>

                        <a href="#categories" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
                            Categories
                        </a>
                    </nav>

                    {/* Search */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden lg:flex flex-1 max-w-sm relative"
                    >
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-[#20232b] border border-white/10 rounded-full py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-400 transition-colors"
                        />
                    </form>

                    {/* Actions */}
                    <div className="flex items-center gap-5">

                        {user ? (
                            <div className="hidden sm:flex items-center gap-3">
                                <UserRound size={19} className="text-slate-300" />

                                <span className="text-sm text-slate-200">
                                    {user.name}
                                </span>

                                <button
                                    onClick={logout}
                                    title="Logout"
                                    className="text-slate-400 hover:text-white"
                                >
                                    <LogOut size={18} />
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="hidden sm:block text-sm font-medium text-slate-300 hover:text-white"
                            >
                                Sign in
                            </Link>
                        )}

                        <Link
                            to="/cart"
                            className="relative flex items-center justify-center"
                        >
                            <ShoppingBag size={22} />

                            {cart.totalItems > 0 && (
                                <span className="absolute -top-2 -right-3 min-w-5 h-5 px-1 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
                                    {cart.totalItems}
                                </span>
                            )}
                        </Link>

                        <button
                            className="md:hidden"
                            onClick={() => setMobileMenu(!mobileMenu)}
                        >
                            {mobileMenu ? <X size={23} /> : <Menu size={23} />}
                        </button>

                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenu && (
                    <div className="md:hidden border-t border-white/10 py-5 space-y-5">

                        <form onSubmit={handleSearch} className="relative">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search products..."
                                className="w-full bg-[#20232b] rounded-full py-3 pl-11 pr-4 text-sm outline-none"
                            />
                        </form>

                        <Link to="/" className="block text-slate-300">
                            Home
                        </Link>

                        <Link to="/products" className="block text-slate-300">
                            Shop
                        </Link>

                        {!user ? (
                            <Link to="/login" className="block text-slate-300">
                                Sign in
                            </Link>
                        ) : (
                            <button
                                onClick={logout}
                                className="flex items-center gap-2 text-slate-300"
                            >
                                <LogOut size={17} /> Logout
                            </button>
                        )}

                    </div>
                )}

            </div>
        </header>
    );
}

export default Navbar;
