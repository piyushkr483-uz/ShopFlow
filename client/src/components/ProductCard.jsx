
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function ProductCard({ product }) {
    const { user } = useAuth();
    const { addToCart } = useCart();

    const navigate = useNavigate();

    const [adding, setAdding] = useState(false);
    const [error, setError] = useState("");

    const price = (product.priceInPaise / 100).toLocaleString(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }
    );

    const handleAddToCart = async () => {
        if (!user) {
            navigate("/login", {
                state: { from: { pathname: "/cart" } }
            });
            return;
        }

        try {
            setAdding(true);
            setError("");

            await addToCart(product._id, 1);

        } catch (error) {
            setError(
                error.response?.data?.message || "Could not add product"
            );
        } finally {
            setAdding(false);
        }
    };

    return (
        <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

            {/* Product image */}
            <Link
                to={`/products/${product._id}`}
                className="block relative bg-slate-100 aspect-[4/3] overflow-hidden"
            >
                {product.images?.[0] ? (
                    <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                        No image available
                    </div>
                )}

                <span className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-slate-700">
                    {product.category}
                </span>

                <span className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowUpRight size={19} />
                </span>
            </Link>

            {/* Product details */}
            <div className="p-5">

                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">
                    {product.brand}
                </p>

                <Link to={`/products/${product._id}`}>
                    <h3 className="font-semibold text-slate-900 text-base line-clamp-2 min-h-12 hover:text-blue-600 transition-colors">
                        {product.name}
                    </h3>
                </Link>

                <div className="flex items-center justify-between mt-5 gap-3">

                    <div>
                        <p className="text-lg font-bold text-slate-900">
                            {price}
                        </p>

                        <p className={`text-xs mt-1 ${
                            product.stock > 0
                                ? "text-green-600"
                                : "text-red-500"
                        }`}>
                            {product.stock > 0
                                ? `${product.stock} available`
                                : "Out of stock"}
                        </p>
                    </div>

                    <button
                        onClick={handleAddToCart}
                        disabled={adding || product.stock < 1}
                        className="w-11 h-11 rounded-xl bg-[#111318] text-white flex items-center justify-center hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Add to cart"
                    >
                        <ShoppingCart size={19} />
                    </button>

                </div>

                {adding && (
                    <p className="text-xs text-blue-600 mt-3">
                        Adding to cart...
                    </p>
                )}

                {error && (
                    <p className="text-xs text-red-600 mt-3">
                        {error}
                    </p>
                )}

            </div>
        </div>
    );
}

export default ProductCard;
