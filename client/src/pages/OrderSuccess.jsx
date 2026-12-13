
import { useLocation, Link, Navigate } from "react-router-dom";
import { CheckCircle, Package, ArrowRight, Download } from "lucide-react";
import { useState } from "react";
import api from "../services/api.js";

const OrderSuccess = () => {
    const location = useLocation();

    const orderId = location.state?.orderId;

    const [downloading, setDownloading] = useState(false);
const [downloadError, setDownloadError] = useState("");

const handleDownloadInvoice = async () => {
    try {
        setDownloading(true);
        setDownloadError("");

        const response = await api.get(
            `/invoices/order/${orderId}/download`,
            {
                responseType: "blob",
            }
        );

        const pdfBlob = new Blob(
            [response.data],
            { type: "application/pdf" }
        );

        const downloadUrl = window.URL.createObjectURL(pdfBlob);

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `ShopFlow-Invoice-${orderId}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(downloadUrl);

    } catch (error) {
        console.error("Invoice download failed:", error);
        setDownloadError("Unable to download invoice. Please try again.");
    } finally {
        setDownloading(false);
    }
};

    // Don't allow direct access without an order reference
    if (!orderId) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center px-5">

            <div className="max-w-lg w-full bg-[#141417] border border-zinc-800 rounded-2xl p-8 text-center">

                <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={48} />
                </div>

                <p className="text-emerald-400 font-medium text-sm mb-3">
                    PAYMENT SUCCESSFUL
                </p>

                <h1 className="text-3xl font-bold mb-3">
                    Thank you for your order!
                </h1>

                <p className="text-zinc-400 mb-7">
                    Your payment has been verified and your order
                    is now being processed.
                </p>

                <div className="bg-black/30 border border-zinc-800 rounded-xl p-4 text-left mb-7">
                    <p className="text-xs text-zinc-500 mb-2">
                        YOUR ORDER ID
                    </p>

                    <p className="font-mono text-sm break-all">
                        {orderId}
                    </p>

                    <div className="flex justify-between mt-5 text-sm">
                        <span className="text-zinc-400">
                            Payment status
                        </span>

                        <span className="text-emerald-400 font-medium">
                            Paid
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-sm text-zinc-400 mb-7">
                    <Package size={18} />
                    Your order is being prepared.
                </div>
                <button
                    onClick={handleDownloadInvoice}
                    disabled={downloading}
                    className="flex items-center justify-center gap-2 w-full border border-zinc-700 hover:border-emerald-500 text-white font-semibold py-3 rounded-xl transition mb-4 disabled:opacity-50"
                >
                    <Download size={18} />
                    {downloading ? "Generating Invoice..." : "Download Invoice"}
                </button>

                {downloadError && (
                    <p className="text-red-400 text-sm mb-4">
                        {downloadError}
                    </p>
                )}
                <Link
                    to="/products"
                    className="flex items-center justify-center gap-2 w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-3 rounded-xl transition"
                >
                    Continue Shopping
                    <ArrowRight size={18} />
                </Link>

            </div>
        </div>
    );
};

export default OrderSuccess;
