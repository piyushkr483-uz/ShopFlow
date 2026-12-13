
const mongoose = require("mongoose");

// Individual product inside an order
const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        name: {
            type: String,
            required: true
        },

        sku: {
            type: String,
            required: true
        },

        hsn: {
            type: String,
            trim: true,
            default: ""
        },

        priceInPaise: {
            type: Number,
            required: true,
            min: 1
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        image: {
            type: String,
            default: ""
        }
    },
    {
        _id: false
    }
);

// Customer's delivery address
const shippingAddressSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        addressLine1: {
            type: String,
            required: true,
            trim: true
        },

        addressLine2: {
            type: String,
            trim: true,
            default: ""
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },

        postalCode: {
            type: String,
            required: true,
            trim: true
        },

        country: {
            type: String,
            default: "India"
        }
    },
    {
        _id: false
    }
);

const orderSchema = new mongoose.Schema(
    {
        // Customer who placed the order
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Products purchased
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: items => items.length > 0,
                message: "An order must contain at least one product"
            }
        },

        // Delivery details
        shippingAddress: {
            type: shippingAddressSchema,
            required: true
        },

        // Order pricing (all amounts in paise)
        subtotalInPaise: {
            type: Number,
            required: true,
            min: 0
        },

        shippingFeeInPaise: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },

        totalInPaise: {
            type: Number,
            required: true,
            min: 0
        },

        // Order processing status
        orderStatus: {
            type: String,
            enum: [
                "pending",
                "processing",
                "shipped",
                "delivered",
                "cancelled"
            ],
            default: "pending"
        },

        // Payment information
        paymentStatus: {
            type: String,
            enum: [
                "pending",
                "paid",
                "failed",
                "refunded"
            ],
            default: "pending"
        },

        paymentMethod: {
            type: String,
            enum: ["razorpay"],
            default: "razorpay"
        },

        // Razorpay references
        razorpayOrderId: {
            type: String,
            default: null
        },

        razorpayPaymentId: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Frequently used queries
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ paymentStatus: 1 });

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
