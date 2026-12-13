
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
    ShoppingCart,
    ArrowLeft,
    Minus,
    Plus,
    CheckCircle,
    ShieldCheck,
    Truck
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function ProductDetails() {

    const { id } = useParams();

    const navigate = useNavigate();

    const { user } = useAuth();
    const { addToCart } = useCart();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch product details
    useEffect(() => {

        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/products/${id}`);

                setProduct(response.data.product);

            } catch (error) {
                console.error("Product details error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load product."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProduct();

    }, [id]);

    // Format price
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

    // Add to cart
    const handleAddToCart = async () => {

        if (!user) {
            navigate("/login", {
                state: {
                    from: {
                        pathname: "/cart"
                    }
                }
            });
            return;
        }

        try {
            setAdding(true);
            setError("");
            setMessage("");

            await addToCart(product._id, quantity);

            setMessage("Product successfully added to your cart!");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not add product to cart."
            );

        } finally {
            setAdding(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-slate-500">Loading product...</p>
            </div>
        );
    }

    if (error && !product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center px-5">
                <h2 className="text-2xl font-bold">
                    Product unavailable
                </h2>

                <p className="text-slate-500 mt-3">{error}</p>

                <Link
                    to="/products"
                    className="mt-6 bg-black text-white px-6 py-3 rounded-full"
                >
                    Back to products
                </Link>
            </div>
        );
    }

    const images = product.images?.length
        ? product.images
        : [];

    const available = product.stock > 0;

    return (
        <main className="min-h-screen bg-[#f8fafc]">

            <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-10">

                    <Link to="/" className="hover:text-blue-600">
                        Home
                    </Link>

                    <span>/</span>

                    <Link to="/products" className="hover:text-blue-600">
                        Products
                    </Link>

                    <span>/</span>

                    <span className="text-slate-900 font-medium truncate">
                        {product.name}
                    </span>

                </div>

                <div className="grid lg:grid-cols-2 gap-12 xl:gap-20">

                    {/* IMAGE GALLERY */}
                    <section>

                        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">

                            {images[selectedImage] ? (
                                <img
                                    src={images[selectedImage]}
                                    alt={product.name}
                                    className="w-full aspect-square object-contain p-6"
                                />
                            ) : (
                                <div className="aspect-square flex items-center justify-center text-slate-400">
                                    No product image available
                                </div>
                            )}

                        </div>

                        {images.length > 1 && (
                            <div className="grid grid-cols-4 gap-4 mt-4">

                                {images.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(index)}
                                        className={`border-2 rounded-xl overflow-hidden bg-white ${
                                            selectedImage === index
                                                ? "border-blue-500"
                                                : "border-slate-200"
                                        }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${product.name} ${index + 1}`}
                                            className="w-full aspect-square object-contain p-2"
                                        />
                                    </button>
                                ))}

                            </div>
                        )}

                    </section>

                    {/* PRODUCT INFORMATION */}
                    <section className="pt-2">

                        <p className="text-blue-600 font-bold uppercase text-xs tracking-[0.2em]">
                            {product.brand}
                        </p>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mt-4 leading-tight">
                            {product.name}
                        </h1>

                        <p className="text-slate-500 mt-5 leading-relaxed">
                            {product.description}
                        </p>

                        {/* Price */}
                        <div className="mt-8 pb-8 border-b border-slate-200">

                            <p className="text-3xl font-bold">
                                {formatPrice(product.priceInPaise)}
                            </p>

                            <p className="text-xs text-slate-500 mt-2">
                                Inclusive of listed product price
                            </p>

                        </div>

                        {/* Stock */}
                        <div className="mt-7 flex items-center gap-2">

                            {available ? (
                                <>
                                    <CheckCircle
                                        size={18}
                                        className="text-green-600"
                                    />

                                    <span className="text-sm font-medium text-green-700">
                                        In stock – {product.stock} available
                                    </span>
                                </>
                            ) : (
                                <span className="text-sm font-semibold text-red-600">
                                    Currently out of stock
                                </span>
                            )}

                        </div>

                        {/* Quantity */}
                        {available && (
                            <div className="mt-8">

                                <p className="font-semibold text-sm mb-3">
                                    Quantity
                                </p>

                                <div className="flex items-center gap-4">

                                    <div className="flex items-center border border-slate-200 bg-white rounded-xl overflow-hidden">

                                        <button
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            disabled={quantity <= 1}
                                            className="w-12 h-12 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                                        >
                                            <Minus size={17} />
                                        </button>

                                        <span className="w-12 text-center font-semibold">
                                            {quantity}
                                        </span>

                                        <button
                                            onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                                            disabled={quantity >= product.stock}
                                            className="w-12 h-12 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                                        >
                                            <Plus size={17} />
                                        </button>

                                    </div>

                                    <p className="text-xs text-slate-500">
                                        Maximum {product.stock} units
                                    </p>

                                </div>

                            </div>
                        )}

                        {/* Add to cart */}
                        <div className="mt-8">

                            <button
                                onClick={handleAddToCart}
                                disabled={!available || adding}
                                className="w-full bg-[#111318] text-white py-4 rounded-xl flex items-center justify-center gap-3 font-semibold hover:bg-blue-600 transition-colors disabled:opacity-50"
                            >
                                <ShoppingCart size={20} />

                                {adding
                                    ? "Adding..."
                                    : available
                                        ? "Add to cart"
                                        : "Out of stock"
                                }
                            </button>

                            {message && (
                                <div className="mt-4 p-4 bg-green-50 text-green-700 rounded-xl text-sm">
                                    {message}

                                    <Link
                                        to="/cart"
                                        className="font-bold underline ml-2"
                                    >
                                        View cart
                                    </Link>
                                </div>
                            )}

                            {error && (
                                <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm">
                                    {error}
                                </div>
                            )}

                        </div>

                        {/* Benefits */}
                        <div className="mt-10 space-y-5 border-t border-slate-200 pt-8">

                            <div className="flex items-center gap-4">
                                <Truck className="text-slate-500" size={21} />

                                <div>
                                    <p className="text-sm font-semibold">
                                        Delivery information
                                    </p>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Delivery details will be confirmed at checkout.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <ShieldCheck className="text-slate-500" size={21} />

                                <div>
                                    <p className="text-sm font-semibold">
                                        Secure checkout
                                    </p>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Secure payment integration powered by Razorpay.
                                    </p>
                                </div>
                            </div>

                        </div>

                    </section>

                </div>

            </div>
        </main>
    );
}

export default ProductDetails;
