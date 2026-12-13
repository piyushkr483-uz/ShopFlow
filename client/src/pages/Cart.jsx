
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    ShoppingBag,
    Trash2,
    Plus,
    Minus,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    ShoppingCart
} from "lucide-react";

import { useCart } from "../context/CartContext";

function Cart() {

    const {
        cart,
        loading,
        updateQuantity,
        removeFromCart
    } = useCart();

    const navigate = useNavigate();

    const [updatingItems, setUpdatingItems] = useState([]);
    const [removingItems, setRemovingItems] = useState([]);
    const [error, setError] = useState("");

    // Format paise into INR
    const formatPrice = (priceInPaise) => {

        return (priceInPaise / 100).toLocaleString(
            "en-IN",
            {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2
            }
        );
    };

    // Update quantity
    const handleQuantity = async (productId, quantity) => {

        if (quantity < 1) return;

        try {

            setError("");

            setUpdatingItems(prev => [...prev, productId]);

            await updateQuantity(productId, quantity);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to update product quantity."
            );

        } finally {

            setUpdatingItems(prev =>
                prev.filter(id => id !== productId)
            );
        }
    };

    // Remove product
    const handleRemove = async (productId) => {

        try {

            setError("");

            setRemovingItems(prev => [...prev, productId]);

            await removeFromCart(productId);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to remove product."
            );

        } finally {

            setRemovingItems(prev =>
                prev.filter(id => id !== productId)
            );
        }
    };

    // Initial loading
    if (loading && cart.items.length === 0) {

        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>

                    <p className="text-slate-500 mt-4">
                        Loading your cart...
                    </p>
                </div>
            </div>
        );
    }

    // Empty cart
    if (cart.items.length === 0) {

        return (
            <main className="min-h-screen bg-[#f8fafc] flex items-center justify-center px-5">

                <div className="text-center max-w-md">

                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                        <ShoppingBag
                            size={38}
                            className="text-blue-600"
                        />
                    </div>

                    <h1 className="text-3xl font-bold mt-7">
                        Your cart is empty
                    </h1>

                    <p className="text-slate-500 mt-3 leading-relaxed">
                        Looks like you haven't added anything
                        to your cart yet. Explore our collection
                        and find something you love.
                    </p>

                    <Link
                        to="/products"
                        className="inline-flex items-center gap-3 bg-[#111318] text-white px-7 py-4 rounded-xl mt-8 font-semibold hover:bg-blue-600 transition-colors"
                    >
                        <ArrowLeft size={18} />
                        Continue shopping
                    </Link>

                </div>

            </main>
        );
    }

    const subtotal = cart.subtotalInPaise || 0;

    return (
        <main className="min-h-screen bg-[#f8fafc]">

            <div className="max-w-7xl mx-auto px-5 lg:px-8 py-12">

                {/* Heading */}
                <div className="mb-10">

                    <p className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">
                        Your shopping bag
                    </p>

                    <h1 className="text-4xl font-bold mt-3">
                        Shopping cart
                        <span className="text-blue-500">.</span>
                    </h1>

                    <p className="text-slate-500 mt-3">
                        {cart.totalItems} items in your cart
                    </p>

                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-4 mb-6 text-sm">
                        {error}
                    </div>
                )}

                <div className="grid lg:grid-cols-[1fr_350px] gap-8">

                    {/* CART ITEMS */}
                    <section className="space-y-4">

                        {cart.items.map((item) => {

                            const product = item.product;

                            if (!product) return null;

                            const isUpdating =
                                updatingItems.includes(product._id);

                            const isRemoving =
                                removingItems.includes(product._id);

                            return (

                                <div
                                    key={product._id}
                                    className={`bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row gap-5 transition-opacity ${
                                        isRemoving ? "opacity-50" : ""
                                    }`}
                                >

                                    {/* Product image */}
                                    <Link
                                        to={`/products/${product._id}`}
                                        className="w-full sm:w-36 h-36 bg-slate-100 rounded-xl overflow-hidden shrink-0"
                                    >

                                        {product.images?.[0] ? (

                                            <img
                                                src={product.images[0]}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                            />

                                        ) : (

                                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                No image
                                            </div>

                                        )}

                                    </Link>

                                    {/* Product information */}
                                    <div className="flex-1 flex flex-col justify-between">

                                        <div className="flex justify-between gap-3">

                                            <div>

                                                <p className="text-xs uppercase tracking-wider text-slate-500">
                                                    {product.brand}
                                                </p>

                                                <Link
                                                    to={`/products/${product._id}`}
                                                    className="font-bold text-lg mt-2 block hover:text-blue-600"
                                                >
                                                    {product.name}
                                                </Link>

                                                <p className="text-sm text-slate-500 mt-2">
                                                    {formatPrice(product.priceInPaise)}
                                                </p>

                                            </div>

                                            <button
                                                onClick={() => handleRemove(product._id)}
                                                disabled={isRemoving}
                                                className="text-slate-400 hover:text-red-500 disabled:opacity-40"
                                                title="Remove product"
                                            >
                                                <Trash2 size={19} />
                                            </button>

                                        </div>

                                        <div className="flex items-center justify-between mt-6">

                                            {/* Quantity controls */}
                                            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">

                                                <button
                                                    onClick={() => handleQuantity(
                                                        product._id,
                                                        item.quantity - 1
                                                    )}
                                                    disabled={
                                                        item.quantity <= 1 ||
                                                        isUpdating ||
                                                        isRemoving
                                                    }
                                                    className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                                                >
                                                    <Minus size={15} />
                                                </button>

                                                <span className="w-10 text-center text-sm font-semibold">
                                                    {isUpdating ? "..." : item.quantity}
                                                </span>

                                                <button
                                                    onClick={() => handleQuantity(
                                                        product._id,
                                                        item.quantity + 1
                                                    )}
                                                    disabled={
                                                        item.quantity >= product.stock ||
                                                        isUpdating ||
                                                        isRemoving
                                                    }
                                                    className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                                                >
                                                    <Plus size={15} />
                                                </button>

                                            </div>

                                            {/* Item total */}
                                            <p className="font-bold">
                                                {formatPrice(
                                                    product.priceInPaise * item.quantity
                                                )}
                                            </p>

                                        </div>

                                    </div>

                                </div>

                            );
                        })}

                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 pt-3"
                        >
                            <ArrowLeft size={17} />
                            Continue shopping
                        </Link>

                    </section>

                    {/* ORDER SUMMARY */}
                    <aside>

                        <div className="bg-white border border-slate-200 rounded-2xl p-6 sticky top-28">

                            <h2 className="text-xl font-bold mb-7">
                                Order summary
                            </h2>

                            <div className="space-y-5">

                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">
                                        Total items
                                    </span>

                                    <span className="font-semibold">
                                        {cart.totalItems}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">
                                        Subtotal
                                    </span>

                                    <span className="font-semibold">
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">
                                        Shipping
                                    </span>

                                    <span className="text-slate-500">
                                        Calculated at checkout
                                    </span>
                                </div>

                                <div className="border-t border-slate-200 pt-5 flex justify-between">
                                    <span className="font-bold">
                                        Estimated total
                                    </span>

                                    <span className="text-xl font-bold">
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>

                            </div>

                            <p className="text-xs text-slate-400 mt-5 leading-relaxed">
                                Final shipping charges and applicable taxes
                                will be calculated during checkout.
                            </p>

                            <button
                                onClick={() => navigate("/checkout")}
                                className="w-full bg-[#111318] text-white py-4 rounded-xl mt-7 flex items-center justify-center gap-3 font-semibold hover:bg-blue-600 transition-colors"
                            >
                                Proceed to checkout
                                <ArrowRight size={18} />
                            </button>

                            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-5">
                                <ShieldCheck size={15} />
                                Secure checkout powered by Razorpay
                            </div>

                        </div>

                    </aside>

                </div>

            </div>

        </main>
    );
}

export default Cart;
