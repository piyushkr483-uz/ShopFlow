
const PDFDocument = require("pdfkit");

const formatINR = (paise) => {
    return `INR ${(paise / 100).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

const generateInvoicePdf = (invoice) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({
                size: "A4",
                margins: {
                    top: 35,
                    bottom: 45,
                    left: 42,
                    right: 42,
                },
            });

            const chunks = [];

            doc.on("data", (chunk) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", reject);

            const pageWidth = doc.page.width;
            const pageHeight = doc.page.height;

            const left = 42;
            const right = pageWidth - 42;
            const contentWidth = right - left;

            // Theme
            const navy = "#172554";
            const dark = "#1e293b";
            const muted = "#64748b";
            const border = "#e2e8f0";
            const light = "#f8fafc";
            const green = "#15803d";
            const orange = "#b45309";

            // Seller details from .env
            const seller = {
                name:
                    process.env.SHOPFLOW_BUSINESS_NAME ||
                    "ShopFlow Demo Store",

                address:
                    process.env.SHOPFLOW_BUSINESS_ADDRESS ||
                    "Demo Business Address, Ranchi, Jharkhand, India",

                state:
                    process.env.SHOPFLOW_SELLER_STATE ||
                    "Jharkhand",

                gstin: "DEMO-GSTIN-NOT-VALID",
            };

            const customer = invoice.shippingAddress;

            // Demo GST calculation:
            // Product prices are assumed to be GST-inclusive.
            // Shipping is displayed separately.
            const productGross = invoice.subtotalInPaise || 0;
            const shipping = invoice.shippingFeeInPaise || 0;
            const gstRate = 18;

            const totalTax = Math.round(
                (productGross * gstRate) / (100 + gstRate)
            );

            const taxableValue = productGross - totalTax;

            const isSameState =
                (seller.state || "").trim().toLowerCase() ===
                (customer.state || "").trim().toLowerCase();

            const cgst = isSameState
                ? Math.round(totalTax / 2)
                : 0;

            const sgst = isSameState
                ? totalTax - cgst
                : 0;

            const igst = isSameState ? 0 : totalTax;

            // Reusable text helpers
            const sectionTitle = (value, x, y) => {
                doc
                    .font("Helvetica-Bold")
                    .fontSize(9)
                    .fillColor(navy)
                    .text(value, x, y);
            };

            const normalText = (value, x, y, options = {}) => {
                doc
                    .font("Helvetica")
                    .fontSize(8.5)
                    .fillColor(dark)
                    .text(String(value || ""), x, y, options);
            };

            // =====================================
            // HEADER
            // =====================================

            doc
                .font("Helvetica-Bold")
                .fontSize(25)
                .fillColor(navy)
                .text("SHOPFLOW", left, 38);

            doc
                .font("Helvetica")
                .fontSize(8)
                .fillColor(muted)
                .text("ONLINE STORE", left, 68);

            doc
                .font("Helvetica-Bold")
                .fontSize(19)
                .fillColor(navy)
                .text("INVOICE", right - 150, 43, {
                    width: 150,
                    align: "right",
                });

            doc
                .font("Helvetica-Bold")
                .fontSize(8)
                .fillColor(orange)
                .text(
                    "DEMO DOCUMENT - NOT VALID FOR TAX CLAIM",
                    left,
                    96
                );

            doc
                .moveTo(left, 116)
                .lineTo(right, 116)
                .strokeColor(border)
                .stroke();

            // =====================================
            // SELLER DETAILS
            // =====================================

            let y = 136;

            sectionTitle("SELLER DETAILS", left, y);
            sectionTitle("INVOICE DETAILS", 330, y);

            normalText(seller.name, left, y + 20);

            normalText(seller.address, left, y + 35, {
                width: 235,
                height: 28,
            });

            normalText(`State: ${seller.state}`, left, y + 68);
            normalText(`GSTIN: ${seller.gstin}`, left, y + 82);

            normalText(
                `Invoice No: ${invoice.invoiceNumber}`,
                330,
                y + 20,
                { width: 205 }
            );

            normalText(
                `Date: ${new Date(invoice.issuedAt).toLocaleDateString("en-IN")}`,
                330,
                y + 38
            );

            normalText(
                `Payment ID: ${invoice.paymentId}`,
                330,
                y + 56,
                { width: 205 }
            );

            // =====================================
            // CUSTOMER DETAILS
            // =====================================

            y = 258;

            doc
                .moveTo(left, y - 12)
                .lineTo(right, y - 12)
                .strokeColor(border)
                .stroke();

            sectionTitle("BILL TO / SHIP TO", left, y);

            doc
                .font("Helvetica-Bold")
                .fontSize(10)
                .fillColor(navy)
                .text(customer.fullName || "", left, y + 20);

            normalText(customer.phone, left, y + 37);
            normalText(customer.addressLine1, left, y + 52);

            let addressY = y + 67;

            if (customer.addressLine2) {
                normalText(customer.addressLine2, left, addressY);
                addressY += 14;
            }

            normalText(
                `${customer.city}, ${customer.state} - ${customer.postalCode}`,
                left,
                addressY
            );

            normalText(customer.country, left, addressY + 14);

            // =====================================
            // PRODUCT TABLE
            // =====================================

            y = 365;

            const columns = {
                product: left + 9,
                hsn: 270,
                qty: 340,
                price: 390,
                amount: 475,
            };

            const drawTableHeader = () => {
                doc
                    .rect(left, y, contentWidth, 29)
                    .fill(navy);

                doc
                    .font("Helvetica-Bold")
                    .fontSize(8)
                    .fillColor("#ffffff")
                    .text("PRODUCT", columns.product, y + 10)
                    .text("HSN", columns.hsn, y + 10)
                    .text("QTY", columns.qty, y + 10)
                    .text("UNIT PRICE", columns.price, y + 10)
                    .text("AMOUNT", columns.amount, y + 10);

                y += 29;
            };

            drawTableHeader();

            invoice.items.forEach((item, index) => {
                const rowHeight = 38;

                if (index % 2 === 0) {
                    doc
                        .rect(left, y, contentWidth, rowHeight)
                        .fill(light);
                }

                doc
                    .font("Helvetica")
                    .fontSize(8)
                    .fillColor(dark)
                    .text(item.name || "", columns.product, y + 13, {
                        width: 195,
                        height: 18,
                        ellipsis: true,
                    })
                    .text(item.hsn || "Not provided", columns.hsn, y + 13)
                    .text(String(item.quantity), columns.qty, y + 13)
                    .text(
                        formatINR(item.priceInPaise),
                        columns.price,
                        y + 13
                    )
                    .text(
                        formatINR(item.totalInPaise),
                        columns.amount,
                        y + 13
                    );

                y += rowHeight;
            });

            // =====================================
            // TAX SUMMARY
            // =====================================

            y += 22;

            sectionTitle("TAX SUMMARY", left, y);

            y += 22;

            const taxRows = [
                ["Taxable value", taxableValue],
                [`GST (${gstRate}%)`, totalTax],
            ];

            if (isSameState) {
                taxRows.push(["CGST (9%)", cgst]);
                taxRows.push(["SGST (9%)", sgst]);
            } else {
                taxRows.push(["IGST (18%)", igst]);
            }

            taxRows.push(["Shipping", shipping]);

            taxRows.forEach(([label, amount]) => {
                normalText(label, 330, y);

                doc
                    .font("Helvetica")
                    .fontSize(8.5)
                    .fillColor(dark)
                    .text(formatINR(amount), 425, y, {
                        width: 110,
                        align: "right",
                    });

                y += 17;
            });

            // =====================================
            // TOTAL PAID
            // =====================================

            y += 9;

            doc
                .moveTo(320, y)
                .lineTo(right, y)
                .strokeColor(border)
                .stroke();

            y += 13;

            doc
                .roundedRect(315, y - 5, right - 315, 42, 5)
                .fill("#eff6ff");

            doc
                .font("Helvetica-Bold")
                .fontSize(10)
                .fillColor(navy)
                .text("TOTAL PAID", 328, y + 10);

            doc
                .font("Helvetica-Bold")
                .fontSize(12)
                .fillColor(navy)
                .text(formatINR(invoice.totalInPaise), 420, y + 9, {
                    width: 115,
                    align: "right",
                });

            y += 55;

            doc
                .font("Helvetica-Bold")
                .fontSize(9)
                .fillColor(green)
                .text("PAYMENT STATUS: PAID", left, y);

            // =====================================
            // DEMO DISCLAIMER
            // =====================================

            y += 25;

            doc
                .moveTo(left, y)
                .lineTo(right, y)
                .strokeColor(border)
                .stroke();

            y += 12;

            normalText(
                "This is a demonstration invoice generated by ShopFlow.",
                left,
                y
            );

            normalText(
                "Seller registration and HSN details are sample placeholders.",
                left,
                y + 12
            );

            normalText(
                "This document is not a valid GST tax invoice.",
                left,
                y + 24
            );

            // =====================================
            // FIXED FOOTER
            // =====================================

            const footerY = pageHeight - 60;

            doc
                .moveTo(left, footerY - 10)
                .lineTo(right, footerY - 10)
                .strokeColor(border)
                .stroke();

            doc
                .font("Helvetica")
                .fontSize(7)
                .fillColor(muted)
                .text("SHOPFLOW  |  DEMO INVOICE", left, footerY, {
                    lineBreak: false,
                });

            doc
                .font("Helvetica")
                .fontSize(7)
                .fillColor(muted)
                .text("Page 1 of 1", right - 80, footerY, {
                    width: 80,
                    align: "right",
                    lineBreak: false,
                });


            doc.end();

        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generateInvoicePdf };
