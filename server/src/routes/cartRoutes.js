
const express = require("express");

const {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All cart routes require authentication
router.use(protect);

// Get customer's cart
router.get("/", getCart);

// Add product to cart
router.post("/items", addToCart);

// Update product quantity
router.patch("/items/:productId", updateCartItem);

// Remove individual product
router.delete("/items/:productId", removeCartItem);

// Clear entire cart
router.delete("/clear", clearCart);

module.exports = router;
