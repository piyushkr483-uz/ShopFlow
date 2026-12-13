const express = require("express");

const {
    downloadInvoice,
    downloadInvoiceByOrder,
} = require("../controllers/invoiceController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Download invoice using invoice ID
router.get("/:invoiceId/download", protect, downloadInvoice);

// Download invoice using order ID
router.get("/order/:orderId/download", protect, downloadInvoiceByOrder);

module.exports = router;