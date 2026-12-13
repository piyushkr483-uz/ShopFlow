
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        // ShopFlow order associated with this payment
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true
        },

        // Customer who initiated the payment
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Razorpay's order ID
        razorpayOrderId: {
            type: String,
            required: true,
            unique: true
        },

        // Razorpay's payment ID (available after payment)
        razorpayPaymentId: {
            type: String,
            default: null
        },

        // Amount in paise
        amountInPaise: {
            type: Number,
            required: true,
            min: 1
        },

        currency: {
            type: String,
            default: "INR"
        },

        // Payment status
        status: {
            type: String,
            enum: [
                "created",
                "paid",
                "failed",
                "refunded"
            ],
            default: "created"
        },

        // Payment method returned by Razorpay
        method: {
            type: String,
            default: null
        },

        // When payment was successfully completed
        paidAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Find payment attempts belonging to an order
paymentSchema.index({ order: 1, createdAt: -1 });

// Find a customer's payment history
paymentSchema.index({ user: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
