
const mongoose = require("mongoose");

const invoiceItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
        },

        name: {
            type: String,
            required: true,
        },

        sku: String,

        // HSN code for the product
        hsn: {
            type: String,
            trim: true,
            default: "",
        },

        priceInPaise: {
            type: Number,
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        totalInPaise: {
            type: Number,
            required: true,
        },
    },
    { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
    {
        fullName: String,
        phone: String,
        addressLine1: String,
        addressLine2: String,
        city: String,
        state: String,
        postalCode: String,
        country: String,
    },
    { _id: false }
);

const invoiceSchema = new mongoose.Schema(
    {
        invoiceNumber: {
            type: String,
            required: true,
            unique: true,
        },

        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
            unique: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        items: {
            type: [invoiceItemSchema],
            required: true,
        },

        subtotalInPaise: {
            type: Number,
            required: true,
        },

        shippingFeeInPaise: {
            type: Number,
            default: 0,
        },

        taxInPaise: {
            type: Number,
            default: 0,
        },

        totalInPaise: {
            type: Number,
            required: true,
        },

        currency: {
            type: String,
            default: "INR",
        },

        paymentId: {
            type: String,
            required: true,
        },

        issuedAt: {
            type: Date,
            default: Date.now,
        },

        shippingAddress: {
            type: shippingAddressSchema,
            required: true,
        },
    },
    { timestamps: true }
);

invoiceSchema.index({ user: 1, issuedAt: -1 });

module.exports = mongoose.model("Invoice", invoiceSchema);
