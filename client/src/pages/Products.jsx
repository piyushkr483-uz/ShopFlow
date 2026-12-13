
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { SlidersHorizontal, ChevronLeft, ChevronRight, Search, X } from "lucide-react";

import api from "../services/api";
import ProductCard from "../components/ProductCard";

function Products() {
    const [searchParams, setSearchParams] = useSearchParams();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalProducts: 0,
        limit: 12
    });

    // Filters
    const [search, setSearch] = useState(
        searchParams.get("search") || ""
    );

    const [category, setCategory] = useState(
        searchParams.get("category") || ""
    );

    const [brand, setBrand] = useState(
        searchParams.get("brand") || ""
    );

    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [sort, setSort] = useState(
        searchParams.get("sort") || "newest"
    );

    const [page, setPage] = useState(
        Number(searchParams.get("page")) || 1
    );

    const [showFilters, setShowFilters] = useState(false);

    // Sync search input with navbar navigation
    useEffect(() => {
        setSearch(searchParams.get("search") || "");
        setCategory(searchParams.get("category") || "");
        setBrand(searchParams.get("brand") || "");
        setSort(searchParams.get("sort") || "newest");
        setPage(Number(searchParams.get("page")) || 1);
    }, [searchParams]);

    // Fetch products whenever filters change
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const params = {
                    page,
                    limit: 12,
                    sort
                };

                if (search.trim()) {
                    params.search = search.trim();
                }

                if (category) {
                    params.category = category;
                }

                if (brand.trim()) {
                    params.brand = brand.trim();
                }

                // Convert rupees into paise
                if (minPrice !== "") {
                    params.minPrice = Math.round(Number(minPrice) * 100);
                }

                if (maxPrice !== "") {
                    params.maxPrice = Math.round(Number(maxPrice) * 100);
                }

                const response = await api.get("/products", {
                    params
                });

                setProducts(response.data.products);
                setPagination(response.data.pagination);

            } catch (error) {
                console.error("Product fetch error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load products."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProducts();

    }, [search, category, brand, minPrice, maxPrice, sort, page]);

    const applySearch = (e) => {
        e.preventDefault();
        setPage(1);
    };

    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setBrand("");
        setMinPrice("");
        setMaxPrice("");
        setSort("newest");
        setPage(1);
        setSearchParams({});
    };

    const changePage = (newPage) => {
        if (newPage < 1 || newPage > pagination.totalPages) {
            return;
        }

        setPage(newPage);
    };

    const categories = [
        "Keyboards",
        "Mice",
        "Headphones",
        "Accessories"
    ];

    const hasFilters =
        search || category || brand || minPrice || maxPrice;

    return (
        <main className="min-h-screen bg-[#f8fafc]">

            {/* Page heading */}
            <section className="bg-[#111318] text-white py-14">
                <div className="max-w-7xl mx-auto px-5 lg:px-8">

                    <p className="text-blue-400 text-xs font-bold uppercase tracking-[0.2em]">
                        Explore our collection
                    </p>

                    <h1 className="text-4xl sm:text-5xl font-bold mt-4">
                        All products<span className="text-blue-400">.</span>
                    </h1>

                    <p className="text-slate-400 mt-4">
                        Discover products designed to improve your setup.
                    </p>

                </div>
            </section>

            <div className="max-w-7xl mx-auto px-5 lg:px-8 py-12">

                {/* Search and sorting */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between mb-8">

                    <form
                        onSubmit={applySearch}
                        className="relative flex-1 max-w-lg"
                    >
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search products..."
                            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-blue-500"
                        />
                    </form>

                    <div className="flex gap-3">

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="lg:hidden flex items-center gap-2 bg-white border border-slate-200 px-4 py-3 rounded-xl"
                        >
                            <SlidersHorizontal size={18} />
                            Filters
                        </button>

                        <select
                            value={sort}
                            onChange={(e) => {
                                setSort(e.target.value);
                                setPage(1);
                            }}
                            className="bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none text-sm"
                        >
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="priceLow">Price: Low to High</option>
                            <option value="priceHigh">Price: High to Low</option>
                            <option value="name">Name: A to Z</option>
                        </select>

                    </div>

                </div>

                <div className="grid lg:grid-cols-[250px_1fr] gap-8">

                    {/* FILTER SIDEBAR */}
                    <aside className={`${
                        showFilters ? "block" : "hidden"
                    } lg:block`}>

                        <div className="bg-white border border-slate-200 rounded-2xl p-6 sticky top-28">

                            <div className="flex items-center justify-between mb-6">

                                <h2 className="font-bold text-lg">
                                    Filters
                                </h2>

                                <button
                                    onClick={clearFilters}
                                    className="text-xs text-blue-600 font-semibold"
                                >
                                    Clear all
                                </button>

                                <button
                                    onClick={() => setShowFilters(false)}
                                    className="lg:hidden"
                                >
                                    <X size={19} />
                                </button>

                            </div>

                            {/* Category */}
                            <div className="pb-6 border-b border-slate-100">

                                <h3 className="font-semibold text-sm mb-4">
                                    Category
                                </h3>

                                <div className="space-y-3">

                                    <label className="flex items-center gap-3 text-sm text-slate-600">
                                        <input
                                            type="radio"
                                            name="category"
                                            checked={!category}
                                            onChange={() => {
                                                setCategory("");
                                                setPage(1);
                                            }}
                                        />
                                        All categories
                                    </label>

                                    {categories.map((item) => (
                                        <label
                                            key={item}
                                            className="flex items-center gap-3 text-sm text-slate-600"
                                        >
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={category === item}
                                                onChange={() => {
                                                    setCategory(item);
                                                    setPage(1);
                                                }}
                                            />

                                            {item}
                                        </label>
                                    ))}

                                </div>
                            </div>

                            {/* Brand */}
                            <div className="py-6 border-b border-slate-100">

                                <h3 className="font-semibold text-sm mb-4">
                                    Brand
                                </h3>

                                <input
                                    type="text"
                                    value={brand}
                                    onChange={(e) => {
                                        setBrand(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Enter brand"
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                                />

                            </div>

                            {/* Price range */}
                            <div className="pt-6">

                                <h3 className="font-semibold text-sm mb-4">
                                    Price range (₹)
                                </h3>

                                <div className="flex gap-2">

                                    <input
                                        type="number"
                                        min="0"
                                        value={minPrice}
                                        onChange={(e) => {
                                            setMinPrice(e.target.value);
                                            setPage(1);
                                        }}
                                        placeholder="Min"
                                        className="w-1/2 min-w-0 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none"
                                    />

                                    <input
                                        type="number"
                                        min="0"
                                        value={maxPrice}
                                        onChange={(e) => {
                                            setMaxPrice(e.target.value);
                                            setPage(1);
                                        }}
                                        placeholder="Max"
                                        className="w-1/2 min-w-0 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none"
                                    />

                                </div>

                                <button
                                    onClick={() => {
                                        setPage(1);
                                        setShowFilters(false);
                                    }}
                                    className="w-full bg-[#111318] text-white rounded-lg py-3 mt-4 text-sm font-semibold hover:bg-blue-600 transition-colors"
                                >
                                    Apply filters
                                </button>

                            </div>

                        </div>

                    </aside>

                    {/* PRODUCT GRID */}
                    <section>

                        <div className="flex justify-between items-center mb-6">

                            <p className="text-sm text-slate-500">
                                Showing <strong className="text-slate-900">
                                    {products.length}
                                </strong> of{" "}
                                <strong className="text-slate-900">
                                    {pagination.totalProducts}
                                </strong> products
                            </p>

                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="text-sm text-blue-600 font-medium"
                                >
                                    Clear filters
                                </button>
                            )}

                        </div>

                        {loading ? (

                            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">

                                {[1, 2, 3, 4, 5, 6].map((item) => (
                                    <div
                                        key={item}
                                        className="bg-white rounded-2xl animate-pulse"
                                    >
                                        <div className="aspect-[4/3] bg-slate-200 rounded-t-2xl"></div>
                                        <div className="p-5 space-y-4">
                                            <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                                            <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                                            <div className="h-6 bg-slate-200 rounded w-1/2"></div>
                                        </div>
                                    </div>
                                ))}

                            </div>

                        ) : error ? (

                            <div className="bg-red-50 text-red-600 rounded-xl p-6">
                                {error}
                            </div>

                        ) : products.length === 0 ? (

                            <div className="bg-white border border-slate-200 rounded-2xl text-center py-20">

                                <h3 className="text-xl font-bold">
                                    No products found
                                </h3>

                                <p className="text-slate-500 mt-2">
                                    Try changing your search or filters.
                                </p>

                                <button
                                    onClick={clearFilters}
                                    className="mt-6 bg-black text-white px-6 py-3 rounded-full text-sm"
                                >
                                    Clear filters
                                </button>

                            </div>

                        ) : (

                            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">

                                {products.map((product) => (
                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                    />
                                ))}

                            </div>

                        )}

                        {/* Pagination */}
                        {!loading && !error && pagination.totalPages > 1 && (

                            <div className="flex justify-center items-center gap-5 mt-12">

                                <button
                                    onClick={() => changePage(page - 1)}
                                    disabled={page === 1}
                                    className="w-10 h-10 rounded-full border border-slate-200 bg-white flex items-center justify-center disabled:opacity-40"
                                >
                                    <ChevronLeft size={20} />
                                </button>

                                <span className="text-sm font-medium">
                                    Page {pagination.currentPage} of {pagination.totalPages}
                                </span>

                                <button
                                    onClick={() => changePage(page + 1)}
                                    disabled={page >= pagination.totalPages}
                                    className="w-10 h-10 rounded-full border border-slate-200 bg-white flex items-center justify-center disabled:opacity-40"
                                >
                                    <ChevronRight size={20} />
                                </button>

                            </div>

                        )}

                    </section>

                </div>

            </div>
        </main>
    );
}

export default Products;
