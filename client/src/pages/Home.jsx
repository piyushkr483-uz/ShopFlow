
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    Keyboard,
    Headphones,
    Mouse,
    Monitor
} from "lucide-react";

import api from "../services/api";
import ProductCard from "../components/ProductCard";

function Home() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch featured products
    useEffect(() => {

        const fetchProducts = async () => {
            try {
                const response = await api.get("/products", {
                    params: {
                        limit: 8,
                        sort: "newest"
                    }
                });

                setProducts(response.data.products);

            } catch (error) {
                console.error("Product fetch error:", error);
                setError("Unable to load products. Please try again.");

            } finally {
                setLoading(false);
            }
        };

        fetchProducts();

    }, []);

    const categories = [
        {
            name: "Keyboards",
            icon: Keyboard,
            description: "Mechanical and wireless keyboards"
        },
        {
            name: "Mice",
            icon: Mouse,
            description: "Precision meets performance"
        },
        {
            name: "Headphones",
            icon: Headphones,
            description: "Experience every detail"
        },
        {
            name: "Accessories",
            icon: Monitor,
            description: "Upgrade your workspace"
        }
    ];

    return (
        <main className="bg-[#f8fafc]">

            {/* HERO SECTION */}
            <section className="bg-[#111318] text-white overflow-hidden">

                <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 lg:py-28">

                    <div className="grid lg:grid-cols-2 gap-14 items-center">

                        <div>

                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/10 px-4 py-2 rounded-full text-xs tracking-wider uppercase text-blue-300 mb-8">
                                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                                Upgrade your everyday setup
                            </span>

                            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08]">
                                Better gear.
                                <br />
                                Better <span className="text-blue-400">flow.</span>
                            </h1>

                            <p className="text-slate-400 text-lg leading-relaxed mt-7 max-w-lg">
                                Discover thoughtfully selected tech accessories
                                designed to make your workspace smarter,
                                cleaner and more productive.
                            </p>

                            <div className="flex flex-wrap gap-4 mt-10">

                                <Link
                                    to="/products"
                                    className="bg-white text-black px-7 py-4 rounded-full font-semibold text-sm flex items-center gap-3 hover:bg-blue-400 transition-colors"
                                >
                                    Explore collection
                                    <ArrowRight size={18} />
                                </Link>

                                <a
                                    href="#categories"
                                    className="border border-white/20 px-7 py-4 rounded-full font-medium text-sm hover:bg-white/10 transition-colors"
                                >
                                    Browse categories
                                </a>

                            </div>

                            <div className="flex gap-10 mt-14 pt-8 border-t border-white/10">

                                <div>
                                    <p className="text-2xl font-bold">Premium</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Product selection
                                    </p>
                                </div>

                                <div>
                                    <p className="text-2xl font-bold">Secure</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Checkout experience
                                    </p>
                                </div>

                                <div>
                                    <p className="text-2xl font-bold">Simple</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Shopping experience
                                    </p>
                                </div>

                            </div>

                        </div>

                        {/* Hero visual */}
                        <div className="relative">

                            <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full"></div>

                            <div className="relative bg-[#20232b] border border-white/10 rounded-[2rem] p-5 sm:p-8 rotate-1">

                                <img
                                    src="https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1100&q=85"
                                    alt="Mechanical keyboard"
                                    className="w-full aspect-square object-cover rounded-2xl"
                                />

                                <div className="absolute bottom-10 left-10 right-10 bg-white/95 text-black p-5 rounded-2xl flex items-center justify-between gap-4">

                                    <div>
                                        <p className="text-xs text-slate-500 uppercase tracking-wider">
                                            Featured collection
                                        </p>

                                        <p className="font-bold text-lg mt-1">
                                            Mechanical keyboards
                                        </p>
                                    </div>

                                    <Link
                                        to="/products?category=Keyboards"
                                        className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center shrink-0"
                                    >
                                        <ArrowUpRight size={20} />
                                    </Link>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>
            </section>

            {/* CATEGORY SECTION */}
            <section id="categories" className="max-w-7xl mx-auto px-5 lg:px-8 py-20">

                <div className="flex items-end justify-between mb-10">

                    <div>
                        <p className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">
                            Find your essentials
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-bold mt-3 tracking-tight">
                            Shop by category
                        </h2>
                    </div>

                    <Link
                        to="/products"
                        className="hidden sm:flex items-center gap-2 text-sm font-semibold hover:text-blue-600"
                    >
                        View all
                        <ArrowUpRight size={18} />
                    </Link>

                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                    {categories.map((category) => {
                        const Icon = category.icon;

                        return (
                            <Link
                                key={category.name}
                                to={`/products?category=${encodeURIComponent(category.name)}`}
                                className="group bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 hover:border-blue-400 hover:shadow-lg transition-all"
                            >

                                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                                    <Icon
                                        size={23}
                                        className="text-slate-700 group-hover:text-blue-600"
                                    />
                                </div>

                                <h3 className="font-bold text-lg mt-6">
                                    {category.name}
                                </h3>

                                <p className="text-slate-500 text-xs sm:text-sm mt-2 leading-relaxed">
                                    {category.description}
                                </p>

                                <div className="flex justify-end mt-5">
                                    <ArrowUpRight
                                        size={19}
                                        className="text-slate-400 group-hover:text-blue-600"
                                    />
                                </div>

                            </Link>
                        );
                    })}

                </div>

            </section>

            {/* FEATURED PRODUCTS */}
            <section className="max-w-7xl mx-auto px-5 lg:px-8 py-10 pb-24">

                <div className="flex items-end justify-between mb-10">

                    <div>
                        <p className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">
                            Curated for you
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-bold mt-3 tracking-tight">
                            Featured products
                        </h2>

                        <p className="text-slate-500 mt-3">
                            Explore our latest additions.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="hidden sm:flex items-center gap-2 text-sm font-semibold hover:text-blue-600"
                    >
                        Shop all
                        <ArrowRight size={18} />
                    </Link>

                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse"
                            >
                                <div className="aspect-[4/3] bg-slate-200"></div>

                                <div className="p-5 space-y-4">
                                    <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                                    <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                                    <div className="h-6 bg-slate-200 rounded w-1/2"></div>
                                </div>
                            </div>
                        ))}

                    </div>
                ) : error ? (
                    <div className="bg-red-50 text-red-600 p-6 rounded-xl">
                        {error}
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center bg-white border border-slate-200 rounded-2xl py-16">
                        <h3 className="font-semibold text-xl">
                            No products available yet
                        </h3>

                        <p className="text-slate-500 mt-2">
                            Add some products through your admin APIs to get started.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}

                    </div>
                )}

            </section>

            {/* PROMOTIONAL SECTION */}
            <section className="bg-blue-600 text-white">

                <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16 flex flex-col md:flex-row items-center justify-between gap-8">

                    <div>
                        <p className="text-blue-200 text-xs font-bold uppercase tracking-[0.2em]">
                            Make your setup yours
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-bold mt-3">
                            Your next upgrade starts here.
                        </h2>

                        <p className="text-blue-100 mt-3 max-w-xl">
                            Find the accessories that make your everyday
                            workflow better.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="bg-white text-blue-700 px-7 py-4 rounded-full font-semibold flex items-center gap-3 hover:bg-slate-100 transition-colors shrink-0"
                    >
                        Explore products
                        <ArrowRight size={19} />
                    </Link>

                </div>

            </section>

        </main>
    );
}

export default Home;
