const {createInvoiceForOrder,} = require("../services/invoiceService");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const createRazorpayInstance = require("../config/razorpay");
const crypto = require("crypto");

// POST /api/payments/create-order
// Create a Razorpay order for an existing ShopFlow order
const createRazorpayOrder = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;
        const { orderId } = req.body;

        // 1. Check authentication
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // 2. Validate the ShopFlow order ID
        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: "Order ID is required"
            });
        }

        if (!/^[0-9a-fA-F]{24}$/.test(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        // 3. Find the order belonging to this customer
        const order = await Order.findOne({
            _id: orderId,
            user: userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // 4. Prevent payment for already paid orders
        if (order.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "This order has already been paid"
            });
        }

        if (
            order.paymentStatus !== "pending" ||
            order.orderStatus === "cancelled"
        ) {
            return res.status(400).json({
                success: false,
                message: "This order cannot be paid"
            });
        }

        // 5. Validate the amount stored in MongoDB
        const amountInPaise = order.totalInPaise;

        if (
            !Number.isSafeInteger(amountInPaise) ||
            amountInPaise <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order amount"
            });
        }

        // 6. Initialize Razorpay
        const razorpay = createRazorpayInstance();

        // 7. Create Razorpay order
        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: `sf_${order._id}_${Date.now().toString().slice(-8)}`,
            notes: {
                shopflowOrderId: order._id.toString(),
                customerId: userId.toString()
            }
        });

        // 8. Save payment attempt in MongoDB
        const payment = await Payment.create({
            order: order._id,
            user: userId,
            razorpayOrderId: razorpayOrder.id,
            amountInPaise: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            status: "created"
        });

        // 9. Save Razorpay reference in ShopFlow order
        order.razorpayOrderId = razorpayOrder.id;
        await order.save();

        // 10. Send details to frontend
        return res.status(201).json({
            success: true,
            message: "Razorpay order created successfully",

            payment: {
                paymentRecordId: payment._id,
                shopflowOrderId: order._id,
                razorpayOrderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                keyId: process.env.RAZORPAY_KEY_ID
            }
        });

    } catch (error) {
        console.error("Create Razorpay order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create Razorpay order"
        });
    }
};


// POST /api/payments/verify
// Verify Razorpay payment and complete the ShopFlow order
const verifyPayment = async (req, res) => {
    const session = await Order.startSession();

    try {
        const userId = req.user?._id || req.user?.id;

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !userId ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details are incomplete"
            });
        }

        // Find the ShopFlow order belonging to this customer
        const order = await Order.findOne({
            user: userId,
            razorpayOrderId: razorpay_order_id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // Prevent processing the same successful payment twice
        if (order.paymentStatus === "paid") {
            return res.status(200).json({
                success: true,
                message: "Order has already been paid",
                orderId: order._id
            });
        }

        // Find the matching payment attempt
        const payment = await Payment.findOne({
            order: order._id,
            user: userId,
            razorpayOrderId: razorpay_order_id
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment record not found"
            });
        }

        // Generate expected signature using our DATABASE order ID
        const body = `${payment.razorpayOrderId}|${razorpay_payment_id}`;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        // Compare signatures safely
        const expectedBuffer = Buffer.from(expectedSignature, "hex");
        const receivedBuffer = Buffer.from(razorpay_signature, "hex");

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        // Fetch payment directly from Razorpay
        // Signature verification alone does not confirm capture.
        const razorpay = createRazorpayInstance();

        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        // Confirm that this payment belongs to the expected Razorpay order
        if (
            razorpayPayment.order_id !== payment.razorpayOrderId ||
            razorpayPayment.amount !== payment.amountInPaise ||
            razorpayPayment.currency !== payment.currency
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details do not match the order"
            });
        }

        // Only fulfill an actually captured payment
        if (razorpayPayment.status !== "captured") {
            return res.status(409).json({
                success: false,
                message: "Payment is not captured yet",
                paymentStatus: razorpayPayment.status
            });
        }

        // Complete database changes atomically.
        // MongoDB transactions require a replica set or sharded cluster.
        await session.withTransaction(async () => {
            const currentOrder = await Order.findById(order._id)
                .session(session);

            if (!currentOrder) {
                throw new Error("Order no longer exists");
            }

            if (currentOrder.paymentStatus === "paid") {
                return;
            }

            if (currentOrder.orderStatus === "cancelled") {
                throw new Error("This order has been cancelled");
            }

            // Deduct stock only if enough stock is still available
            for (const item of currentOrder.items) {
                const result = await Product.updateOne(
                    {
                        _id: item.product,
                        stock: { $gte: item.quantity }
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        `Insufficient stock for ${item.name}. Please contact support.`
                    );
                }
            }

            // Mark payment as paid
            await Payment.updateOne(
                {
                    _id: payment._id,
                    status: "created"
                },
                {
                    $set: {
                        status: "paid",
                        razorpayPaymentId: razorpay_payment_id,
                        method: razorpayPayment.method || null,
                        paidAt: new Date()
                    }
                },
                { session }
            );

            // Mark ShopFlow order as paid
            currentOrder.paymentStatus = "paid";
            currentOrder.orderStatus = "processing";
            currentOrder.razorpayPaymentId = razorpay_payment_id;

            await currentOrder.save({ session });

            // Clear cart only after successful payment processing
            await Cart.updateOne(
                { user: userId },
                { $set: { items: [] } },
                { session }
            );
        });

        // Generate invoice after successful payment transaction
        try {
            await createInvoiceForOrder(order._id);
        } catch (invoiceError) {
            // Payment is already confirmed. Don't report payment failure
            // just because invoice generation encountered an error.
            console.error("Invoice generation failed:", invoiceError);
        }

        return res.status(200).json({
            success: true,
            message: "Payment verified and order confirmed",
            orderId: order._id,
            paymentStatus: "paid",
            orderStatus: "processing"
        });

    } catch (error) {
        console.error("Payment verification error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Payment verification failed"
        });

    } finally {
        await session.endSession();
    }
};


module.exports = {
    createRazorpayOrder,
    verifyPayment
};