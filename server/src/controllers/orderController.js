
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// POST /api/orders
// Create a pending order from the logged-in user's cart
const createOrder = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const {
            fullName,
            phone,
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country
        } = req.body;

        // Validate delivery address
        if (
            !fullName ||
            !phone ||
            !addressLine1 ||
            !city ||
            !state ||
            !postalCode
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required shipping details"
            });
        }

        // Find the user's cart and populate product details
        const cart = await Cart.findOne({ user: userId })
            .populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty"
            });
        }

        const orderItems = [];
        let subtotalInPaise = 0;

        // Validate every cart item using database information
        for (const item of cart.items) {
            const product = item.product;

            if (!product || !product.isActive) {
                return res.status(400).json({
                    success: false,
                    message: "One or more products are unavailable"
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `${product.name} does not have enough stock`
                });
            }

            const itemTotal = product.priceInPaise * item.quantity;

            if (!Number.isSafeInteger(itemTotal)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product price calculation"
                });
            }

            subtotalInPaise += itemTotal;

            if (!Number.isSafeInteger(subtotalInPaise)) {
                return res.status(400).json({
                    success: false,
                    message: "Order total is too large"
                });
            }

            // Save a snapshot of the product details
            orderItems.push({
                product: product._id,
                name: product.name,
                sku: product.sku,
                hsn: product.hsn || "",
                priceInPaise: product.priceInPaise,
                quantity: item.quantity,
                image: product.images?.[0] || ""
            });
        }

        // Shipping is free for now
        const shippingFeeInPaise = 0;

        const totalInPaise =
            subtotalInPaise + shippingFeeInPaise;

        // Create a pending order
        const order = await Order.create({
            user: userId,
            items: orderItems,

            shippingAddress: {
                fullName,
                phone,
                addressLine1,
                addressLine2: addressLine2 || "",
                city,
                state,
                postalCode,
                country: country || "India"
            },

            subtotalInPaise,
            shippingFeeInPaise,
            totalInPaise,

            orderStatus: "pending",
            paymentStatus: "pending",
            paymentMethod: "razorpay"
        });

        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            order
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create order"
        });
    }
};


// GET /api/orders/my-orders
// Get all orders belonging to the logged-in user
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const orders = await Order.find({ user: userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders"
        });
    }
};


module.exports = {
    createOrder,
    getMyOrders
};
