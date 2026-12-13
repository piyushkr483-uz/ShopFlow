
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { z } = require("zod");
const mongoose = require("mongoose");


const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({
            user: req.user.id
        }).populate({
            path: "items.product",
            select: "name brand category priceInPaise stock images slug isActive"
        });

        // Return an empty cart if the user has never added anything
        if (!cart) {
            return res.status(200).json({
                success: true,
                cart: {
                    items: [],
                    subtotalInPaise: 0,
                    totalItems: 0
                }
            });
        }

        // Remove products that are no longer active or available
        const validItems = cart.items.filter(
            item => item.product && item.product.isActive
        );

        if (validItems.length !== cart.items.length) {
            cart.items = validItems;
            await cart.save();
        }

        const totals = calculateCartTotals(validItems);

        res.status(200).json({
            success: true,
            cart: {
                _id: cart._id,
                items: validItems,
                ...totals
            }
        });

    } catch (error) {
        console.error("Get cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch cart"
        });
    }
};


// Calculate cart totals using current database prices
const calculateCartTotals = (items) => {
    const subtotal = items.reduce((total, item) => {
        return total + (item.product.priceInPaise * item.quantity);
    }, 0);

    return {
        subtotalInPaise: subtotal,
        totalItems: items.reduce(
            (total, item) => total + item.quantity,
            0
        )
    };
};


const addToCart = async (req, res) => {
    try {
        const schema = z.object({
            productId: z.string().refine(
                id => mongoose.isValidObjectId(id),
                "Invalid product ID"
            ),
            quantity: z.number().int().positive().default(1)
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart data",
                errors: validation.error.issues
            });
        }

        const { productId, quantity } = validation.data;

        // Find product in database
        const product = await Product.findOne({
            _id: productId,
            isActive: true
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check available stock
        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock",
                availableStock: product.stock
            });
        }

        // Find existing cart or create a new one
        let cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            cart = await Cart.create({
                user: req.user.id,
                items: [
                    {
                        product: productId,
                        quantity
                    }
                ]
            });
        } else {
            // Check if product already exists in cart
            const existingItem = cart.items.find(
                item => item.product.toString() === productId
            );

            if (existingItem) {
                const newQuantity = existingItem.quantity + quantity;

                if (newQuantity > product.stock) {
                    return res.status(400).json({
                        success: false,
                        message: "Requested quantity exceeds available stock",
                        availableStock: product.stock,
                        currentCartQuantity: existingItem.quantity
                    });
                }

                existingItem.quantity = newQuantity;

            } else {
                cart.items.push({
                    product: productId,
                    quantity
                });
            }

            await cart.save();
        }

        // Return updated cart
        await cart.populate({
            path: "items.product",
            select: "name brand category priceInPaise stock images slug isActive"
        });

        const totals = calculateCartTotals(cart.items);

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart: {
                _id: cart._id,
                items: cart.items,
                ...totals
            }
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not add product to cart"
        });
    }
};


const updateCartItem = async (req, res) => {
    try {
        const schema = z.object({
            quantity: z.number().int().positive()
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const { quantity } = validation.data;
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Check product availability
        const product = await Product.findOne({
            _id: productId,
            isActive: true
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check stock
        if (quantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock",
                availableStock: product.stock
            });
        }

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        item.quantity = quantity;

        await cart.save();

        await cart.populate({
            path: "items.product",
            select: "name brand category priceInPaise stock images slug isActive"
        });

        const totals = calculateCartTotals(cart.items);

        res.status(200).json({
            success: true,
            message: "Cart quantity updated",
            cart: {
                _id: cart._id,
                items: cart.items,
                ...totals
            }
        });

    } catch (error) {
        console.error("Update cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update cart"
        });
    }
};


const removeCartItem = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const initialLength = cart.items.length;

        // Remove selected product
        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        await cart.save();

        await cart.populate({
            path: "items.product",
            select: "name brand category priceInPaise stock images slug isActive"
        });

        const totals = calculateCartTotals(cart.items);

        res.status(200).json({
            success: true,
            message: "Product removed from cart",
            cart: {
                _id: cart._id,
                items: cart.items,
                ...totals
            }
        });

    } catch (error) {
        console.error("Remove cart item error:", error);

        res.status(500).json({
            success: false,
            message: "Could not remove product"
        });
    }
};


const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(200).json({
                success: true,
                message: "Cart is already empty"
            });
        }

        cart.items = [];

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            cart: {
                items: [],
                subtotalInPaise: 0,
                totalItems: 0
            }
        });

    } catch (error) {
        console.error("Clear cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not clear cart"
        });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
};