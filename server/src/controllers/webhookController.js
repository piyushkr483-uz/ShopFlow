const {createInvoiceForOrder,} = require("../services/invoiceService");
const crypto = require("crypto");

const mongoose = require("mongoose");

const Payment = require("../models/Payment");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const WebhookEvent = require("../models/WebhookEvent");

const handleRazorpayWebhook = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    // 1. Check that the raw request body exists
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Webhook raw body is missing",
      });
    }

    // 2. Get Razorpay's signature and event ID
    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.headers["x-razorpay-event-id"];

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !eventId || !webhookSecret) {
      return res.status(400).json({
        success: false,
        message: "Missing webhook signature, event ID, or secret",
      });
    }

    // 3. Generate our own signature using the raw body
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest("hex");

    // 4. Compare signatures safely
    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    // 5. Parse JSON only after signature verification
    let webhookData;

    try {
      webhookData = JSON.parse(req.body.toString("utf8"));
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook JSON",
      });
    }

    const eventType = webhookData.event;

    // We only handle these two events for now
    if (!["payment.captured", "payment.failed"].includes(eventType)) {
      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    const razorpayPayment =
      webhookData.payload?.payment?.entity;

    if (!razorpayPayment) {
      return res.status(400).json({
        success: false,
        message: "Payment information missing from webhook",
      });
    }

    // 6. Find our internal payment using Razorpay order ID
    const payment = await Payment.findOne({
      razorpayOrderId: razorpayPayment.order_id,
    });

    if (!payment) {
      // No matching ShopFlow payment exists.
      // Acknowledge the event to avoid endless retries.
      console.error(
        "Webhook received for unknown Razorpay order:",
        razorpayPayment.order_id
      );

      return res.status(200).json({
        success: true,
        message: "No matching ShopFlow payment found",
      });
    }

    // Verify that the payment amount and currency match our records
    if (
      payment.amountInPaise !== razorpayPayment.amount ||
      payment.currency !== razorpayPayment.currency
    ) {
      console.error("Webhook payment amount/currency mismatch");

      return res.status(400).json({
        success: false,
        message: "Payment amount or currency mismatch",
      });
    }

    // 7. Process event and record its ID atomically
    await session.withTransaction(async () => {
      await WebhookEvent.create(
        [
          {
            eventId,
            event: eventType,
          },
        ],
        { session }
      );

      const currentPayment = await Payment.findById(payment._id)
        .session(session);

      const order = await Order.findById(currentPayment.order)
        .session(session);

      if (!order) {
        throw new Error("ShopFlow order not found");
      }

      // PAYMENT CAPTURED
      if (eventType === "payment.captured") {
        if (razorpayPayment.status !== "captured") {
          throw new Error("Payment is not captured");
        }

        // If frontend verification already completed the order,
        // do not deduct stock or clear the cart again.
        if (order.paymentStatus !== "paid") {
          // Deduct stock atomically
          for (const item of order.items) {
            const result = await Product.updateOne(
              {
                _id: item.product,
                stock: { $gte: item.quantity },
              },
              {
                $inc: { stock: -item.quantity },
              },
              { session }
            );

            if (result.modifiedCount !== 1) {
              throw new Error(
                `Insufficient stock for product ${item.product}`
              );
            }
          }

          order.paymentStatus = "paid";
          order.orderStatus = "processing";
          order.razorpayPaymentId = razorpayPayment.id;

          await order.save({ session });

          await Cart.updateOne(
            { user: order.user },
            { $set: { items: [] } },
            { session }
          );
        }

        currentPayment.status = "paid";
        currentPayment.razorpayPaymentId = razorpayPayment.id;
        currentPayment.method = razorpayPayment.method;
        currentPayment.paidAt =
          currentPayment.paidAt || new Date();

        await currentPayment.save({ session });
      }

      // PAYMENT FAILED
      if (eventType === "payment.failed") {
        // Never downgrade a payment that has already succeeded.
        if (
          order.paymentStatus !== "paid" &&
          currentPayment.status !== "paid"
        ) {
          currentPayment.status = "failed";
          currentPayment.razorpayPaymentId =
            razorpayPayment.id;
          currentPayment.method = razorpayPayment.method;

          await currentPayment.save({ session });
        }

        // Keep the ShopFlow order pending so another payment
        // attempt can be made.
      }
    });

    // Generate invoice after successful payment capture
if (eventType === "payment.captured") {
    try {
        await createInvoiceForOrder(payment.order);
    } catch (invoiceError) {
        console.error("Webhook invoice generation failed:", invoiceError);

        // Allow Razorpay to retry this event.
        // The payment transaction has already committed, so remove
        // the event record to avoid treating the retry as a duplicate.
        await WebhookEvent.deleteOne({ eventId });

        return res.status(500).json({
            success: false,
            message: "Payment processed, but invoice generation failed",
        });
    }
}

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    // Duplicate event IDs have MongoDB duplicate-key error code 11000.
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "Duplicate webhook ignored",
      });
    }

    console.error("Razorpay webhook error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  } finally {
    await session.endSession();
  }
};

module.exports = { handleRazorpayWebhook };
