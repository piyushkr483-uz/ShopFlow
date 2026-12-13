
const Invoice = require("../models/Invoice");
const { generateInvoicePdf } = require("../services/pdfService");

// GET /api/invoices/:invoiceId/download
const downloadInvoice = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { invoiceId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const invoice = await Invoice.findOne({
      _id: invoiceId,
      user: userId,
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    const pdfBuffer = await generateInvoicePdf(invoice);

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );

    res.setHeader("Content-Length", pdfBuffer.length);

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Invoice download error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate invoice PDF",
    });
  }
};

// GET /api/invoices/order/:orderId/download
const downloadInvoiceByOrder = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;
        const { orderId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const invoice = await Invoice.findOne({
            order: orderId,
            user: userId,
        });

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        const pdfBuffer = await generateInvoicePdf(invoice);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${invoice.invoiceNumber}.pdf"`
        );
        res.setHeader("Content-Length", pdfBuffer.length);

        return res.status(200).send(pdfBuffer);

    } catch (error) {
        console.error("Invoice download by order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate invoice PDF",
        });
    }
};

module.exports = {
    downloadInvoice,
    downloadInvoiceByOrder,
};
