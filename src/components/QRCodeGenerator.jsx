
import { useState } from "react";
import QRCode from "qrcode";
import { QrCode, Download, RefreshCw } from "lucide-react";

const QRCodeGenerator = () => {
    const [text, setText] = useState("");
    const [qrImage, setQrImage] = useState("");
    const [loading, setLoading] = useState(false);

    const generateQR = async () => {
        if (!text.trim()) {
            alert("Please enter text or URL");
            return;
        }

        try {
            setLoading(true);

            const image = await QRCode.toDataURL(text, {
                width: 600,
                margin: 2,
                errorCorrectionLevel: "H",
                color: {
                    dark: "#000000",
                    light: "#FFFFFF"
                }
            });

            setQrImage(image);
        } catch (error) {
            console.error("QR Generation Error:", error);
            alert("QR Code generation failed");
        } finally {
            setLoading(false);
        }
    };

    const downloadQR = () => {
        if (!qrImage) return;

        const link = document.createElement("a");
        link.href = qrImage;
        link.download = "toolzhub-qr-code.png";
        link.click();
    };

    const resetQR = () => {
        setText("");
        setQrImage("");
    };

    return (
        <div className="min-h-screen bg-[#080b14] px-4 py-12 text-white">
            <div className="mx-auto max-w-3xl">

                <div className="mb-10 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                        <QrCode size={34} />
                    </div>

                    <h1 className="text-3xl font-bold md:text-4xl">
                        QR Code Generator
                    </h1>

                    <p className="mt-3 text-gray-400">
                        Generate and download QR codes instantly for free.
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 shadow-2xl md:p-8">

                    <label className="mb-3 block text-sm font-medium text-gray-300">
                        Enter Text or Website URL
                    </label>

                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="https://example.com"
                        rows="4"
                        className="w-full resize-none rounded-xl border border-white/10 bg-[#080b14] p-4 text-white outline-none transition focus:border-blue-500"
                    />

                    <div className="mt-5 flex flex-wrap gap-3">
                        <button
                            onClick={generateQR}
                            disabled={loading}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
                        >
                            <QrCode size={19} />
                            {loading ? "Generating..." : "Generate QR Code"}
                        </button>

                        <button
                            onClick={resetQR}
                            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-gray-300 transition hover:bg-white/5"
                        >
                            <RefreshCw size={18} />
                            Reset
                        </button>
                    </div>

                    {qrImage && (
                        <div className="mt-8 border-t border-white/10 pt-8 text-center">
                            <h2 className="mb-5 text-xl font-semibold">
                                Your QR Code
                            </h2>

                            <div className="mx-auto w-fit rounded-2xl bg-white p-4">
                                <img
                                    src={qrImage}
                                    alt="Generated QR Code"
                                    className="h-64 w-64 object-contain"
                                />
                            </div>

                            <button
                                onClick={downloadQR}
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 font-semibold transition hover:bg-emerald-500"
                            >
                                <Download size={19} />
                                Download PNG
                            </button>
                        </div>
                    )}

                </div>

                <p className="mt-6 text-center text-sm text-gray-500">
                    Free QR Code Generator · Powered by ToolzHub
                </p>

            </div>
        </div>
    );
};

export default QRCodeGenerator;
