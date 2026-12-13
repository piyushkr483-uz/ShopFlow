
const Invoice = require("../models/Invoice");
const Order = require("../models/Order");

const createInvoiceForOrder = async (orderId) => {
    // 1. Find the order
    const order = await Order.findById(orderId);

    if (!order) {
        throw new Error("Order not found");
    }

    // 2. Only paid orders can have invoices
    if (
        order.paymentStatus !== "paid" ||
        !order.razorpayPaymentId
    ) {
        throw new Error("Cannot generate invoice for an unpaid order");
    }

    // 3. Return existing invoice if already generated
    const existingInvoice = await Invoice.findOne({
        order: order._id,
    });

    if (existingInvoice) {
        return existingInvoice;
    }

    // 4. Generate a unique invoice number
    const date = new Date();
    const datePart = date.toISOString().slice(0, 10).replace(/-/g, "");

    const invoiceNumber =
        `SF-${datePart}-${order._id.toString().toUpperCase()}`;

    // 5. Create a permanent snapshot of the order
    const invoiceItems = order.items.map((item) => ({
        product: item.product,
        name: item.name,
        sku: item.sku,
        hsn: item.hsn || "",
        priceInPaise: item.priceInPaise,
        quantity: item.quantity,
        totalInPaise: item.priceInPaise * item.quantity,
    }));

    // 6. Save invoice
    try {
        const invoice = await Invoice.create({
            invoiceNumber,
            order: order._id,
            user: order.user,
            items: invoiceItems,
            shippingAddress: order.shippingAddress,
            subtotalInPaise: order.subtotalInPaise,
            shippingFeeInPaise: order.shippingFeeInPaise,
            taxInPaise: 0,
            totalInPaise: order.totalInPaise,
            currency: "INR",
            paymentId: order.razorpayPaymentId,
        });

        return invoice;
    } catch (error) {
        // Handle simultaneous invoice-generation attempts
        if (error.code === 11000) {
            const invoice = await Invoice.findOne({
                order: order._id,
            });

            if (invoice) {
                return invoice;
            }
        }

        throw error;
    }
};


module.exports = { createInvoiceForOrder };
