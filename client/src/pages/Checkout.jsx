
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Package, ShieldCheck } from "lucide-react";
import { useLocation} from "react-router-dom";

import api from "../services/api";
import { useCart } from "../context/CartContext";

const Checkout = () => {
    const navigate = useNavigate();
    const { cart, fetchCart } = useCart();

    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [createdOrder, setCreatedOrder] = useState(null);
    const [paymentResponse, setPaymentResponse] = useState(null);
    const [paymentError, setPaymentError] = useState("");
    const [pendingOrderId, setPendingOrderId] = useState(null);

    const formatPrice = (priceInPaise) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(priceInPaise / 100);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setPaymentError("");
        setLoading(true);

        try {
            // Step 1: Create a ShopFlow order if one doesn't exist yet
            let shopflowOrderId = pendingOrderId;

            if (!shopflowOrderId) {
                const orderResponse = await api.post("/orders", formData);

                shopflowOrderId = orderResponse.data.order._id;
                setPendingOrderId(shopflowOrderId);
            }

            // Step 2: Ask backend to create a Razorpay order
            const paymentResponse = await api.post(
                "/payments/create-order",
                { orderId: shopflowOrderId }
            );

            const payment = paymentResponse.data.payment;

            // Step 3: Check whether Razorpay Checkout loaded
            if (!window.Razorpay) {
                throw new Error(
                    "Razorpay Checkout did not load. Please refresh and try again."
                );
            }

            // Step 4: Configure Razorpay Checkout
            const options = {
                key: payment.keyId,
                amount: payment.amount,
                currency: payment.currency,
                name: "ShopFlow",
                description: "Payment for your order",
                order_id: payment.razorpayOrderId,

                prefill: {
                    name: formData.fullName,
                    contact: `+91${formData.phone}`
                },

                theme: {
                    color: "#10b981"
                },

                // Step 5: Capture Razorpay's response

                handler: async function (response) {
                    try {
                        setPaymentError("");

                        const verificationResponse = await api.post(
                            "/payments/verify",
                            {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            }
                        );

                    if (verificationResponse.data.success) {

                        // Refresh cart from the backend
                        await fetchCart();

                        setPaymentResponse({
                            ...response,
                            shopflowOrderId
                        });

                        navigate("/order-success", {
                            state: {
                                orderId: shopflowOrderId
                            }
                        });
                    }

                    } catch (error) {
                        setPaymentError(
                            error.response?.data?.message ||
                            "Payment verification failed. Please contact support."
                        );
                    }
                },

                modal: {
                    ondismiss: function () {
                        setPaymentError(
                            "Payment window closed. Your order is still pending."
                        );
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                setPaymentError(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );
            });

            razorpay.open();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to initiate payment."
            );
        } finally {
            setLoading(false);
        }
    };


    const subtotal = cart?.subtotalInPaise || 0;
    const shippingFee = 0;
    const total = subtotal + shippingFee;

    // Prevent checkout if the cart is empty
    if (!cart?.items?.length && !createdOrder) {
        return (
            <div className="min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center px-6">
                <Package size={48} className="text-zinc-600 mb-4" />

                <h1 className="text-2xl font-semibold mb-2">
                    Your cart is empty
                </h1>

                <p className="text-zinc-400 mb-6">
                    Add some products before proceeding to checkout.
                </p>

                <Link
                    to="/products"
                    className="bg-white text-black px-6 py-3 rounded-xl font-medium hover:bg-zinc-200 transition"
                >
                    Browse Products
                </Link>
            </div>
        );
    }

    // Order successfully created
    if (createdOrder) {
        return (
            <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center px-6">
                <div className="max-w-lg w-full bg-[#141417] border border-zinc-800 rounded-2xl p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-5">
                        <ShieldCheck size={34} />
                    </div>

                    <h1 className="text-2xl font-semibold mb-3">
                        Order created successfully!
                    </h1>

                    <p className="text-zinc-400 mb-5">
                        Your order has been created. Payment is not completed yet.
                    </p>

                    <div className="bg-black/30 border border-zinc-800 rounded-xl p-4 mb-6 text-left">
                        <p className="text-sm text-zinc-500 mb-1">
                            Order ID
                        </p>

                        <p className="text-sm font-mono break-all">
                            {createdOrder._id}
                        </p>

                        <div className="flex justify-between mt-4">
                            <span className="text-zinc-400">
                                Amount
                            </span>

                            <span className="font-semibold">
                                {formatPrice(createdOrder.totalInPaise)}
                            </span>
                        </div>

                        <div className="flex justify-between mt-3">
                            <span className="text-zinc-400">
                                Payment status
                            </span>

                            <span className="text-amber-400">
                                Pending
                            </span>
                        </div>
                    </div>

                    <p className="text-sm text-zinc-500 mb-6">
                        Razorpay payment will be connected in the next phase.
                    </p>

                    <button
                        onClick={() => navigate("/")}
                        className="w-full bg-white text-black py-3 rounded-xl font-medium hover:bg-zinc-200 transition"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white py-10 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto">
                {paymentResponse && (
            <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <h2 className="text-lg font-semibold text-emerald-400">
                    Payment response received
                </h2>

                <p className="text-sm text-zinc-300 mt-2">
                    Razorpay returned payment details. The backend must
                    verify the signature before confirming your order.
                </p>

                <p className="text-xs text-zinc-400 mt-3 break-all">
                    Payment ID: {paymentResponse.razorpay_payment_id}
                </p>

                <p className="text-xs text-zinc-400 mt-2 break-all">
                    Order ID: {paymentResponse.shopflowOrderId}
                </p>
            </div>
        )}

                {/* Page heading */}
                <Link
                    to="/cart"
                    className="inline-flex items-center gap-2 text-zinc-400 hover:text-white mb-8 transition"
                >
                    <ArrowLeft size={18} />
                    Back to Cart
                </Link>

                <div className="mb-10">
                    <p className="text-sm text-emerald-400 font-medium mb-2">
                        SHOPFLOW CHECKOUT
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-bold">
                        Complete your order
                    </h1>

                    <p className="text-zinc-400 mt-2">
                        Enter your delivery details and review your purchase.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Delivery address form */}
                    <div className="lg:col-span-2">
                        <form
                            onSubmit={handleSubmit}
                            className="bg-[#141417] border border-zinc-800 rounded-2xl p-5 sm:p-8"
                        >
                            <div className="flex items-center gap-3 mb-7">
                                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                                    <MapPin size={21} />
                                </div>

                                <div>
                                    <h2 className="text-xl font-semibold">
                                        Delivery Address
                                    </h2>

                                    <p className="text-sm text-zinc-500">
                                        Where should we deliver your order?
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                <div className="sm:col-span-2">
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Full Name *
                                    </label>

                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        minLength={2}
                                        maxLength={80}
                                        autoComplete="name"
                                        placeholder="Enter your full name"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Phone Number *
                                    </label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                        pattern="[0-9]{10}"
                                        maxLength={10}
                                        autoComplete="tel"
                                        placeholder="10-digit mobile number"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Address Line 1 *
                                    </label>

                                    <input
                                        type="text"
                                        name="addressLine1"
                                        value={formData.addressLine1}
                                        onChange={handleChange}
                                        required
                                        maxLength={150}
                                        autoComplete="address-line1"
                                        placeholder="House number, street, area"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Address Line 2
                                    </label>

                                    <input
                                        type="text"
                                        name="addressLine2"
                                        value={formData.addressLine2}
                                        onChange={handleChange}
                                        maxLength={150}
                                        autoComplete="address-line2"
                                        placeholder="Apartment, landmark (optional)"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        City *
                                    </label>

                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        required
                                        autoComplete="address-level2"
                                        placeholder="City"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        State *
                                    </label>

                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        required
                                        autoComplete="address-level1"
                                        placeholder="State"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        PIN Code *
                                    </label>

                                    <input
                                        type="text"
                                        name="postalCode"
                                        value={formData.postalCode}
                                        onChange={handleChange}
                                        required
                                        pattern="[0-9]{6}"
                                        maxLength={6}
                                        autoComplete="postal-code"
                                        placeholder="6-digit PIN code"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Country *
                                    </label>

                                    <input
                                        type="text"
                                        name="country"
                                        value={formData.country}
                                        onChange={handleChange}
                                        required
                                        autoComplete="country-name"
                                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="mt-6 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading || cart.items.length === 0}
                                className="w-full mt-8 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold py-4 rounded-xl transition"
                            >
                                {loading ? "Creating Order..." : "Place Order"}
                            </button>

                            <p className="text-xs text-zinc-500 text-center mt-4">
                                You will proceed to payment after your order is created.
                            </p>
                        </form>
                    </div>

                    {/* Order summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-[#141417] border border-zinc-800 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-8">

                            <div className="flex items-center gap-3 mb-6">
                                <Package size={21} className="text-emerald-400" />

                                <h2 className="text-xl font-semibold">
                                    Order Summary
                                </h2>
                            </div>

                            <div className="space-y-5 max-h-[360px] overflow-y-auto pr-1">
                                {cart.items.map((item) => {
                                    const product = item.product;

                                    return (
                                        <div
                                            key={product._id}
                                            className="flex gap-4"
                                        >
                                            <div className="w-16 h-16 bg-[#09090b] rounded-xl overflow-hidden shrink-0 border border-zinc-800">
                                                <img
                                                    src={product.images?.[0] || "https://placehold.co/100x100?text=Product"}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-medium line-clamp-2">
                                                    {product.name}
                                                </h3>

                                                <p className="text-xs text-zinc-500 mt-1">
                                                    Quantity: {item.quantity}
                                                </p>

                                                <p className="text-sm font-semibold mt-1">
                                                    {formatPrice(
                                                        product.priceInPaise * item.quantity
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="border-t border-zinc-800 mt-6 pt-5 space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-400">
                                        Subtotal
                                    </span>

                                    <span>
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-400">
                                        Shipping
                                    </span>

                                    <span className="text-emerald-400">
                                        Free
                                    </span>
                                </div>

                                <div className="border-t border-zinc-800 pt-4 flex justify-between items-center">
                                    <span className="font-semibold">
                                        Total
                                    </span>

                                    <span className="text-xl font-bold">
                                        {formatPrice(total)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
                                <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                                Secure payment will be handled by Razorpay.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
