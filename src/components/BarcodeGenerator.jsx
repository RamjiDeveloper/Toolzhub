
import { useRef, useState } from "react";
import bwipjs from "bwip-js";
import {
    Barcode,
    Download,
    RefreshCw
} from "lucide-react";

const BarcodeGenerator = () => {
    const [text, setText] = useState("");
    const [barcode, setBarcode] = useState(false);
    const [loading, setLoading] = useState(false);
    const canvasRef = useRef(null);

    const generateBarcode = () => {
        if (!text.trim()) {
            alert("Please enter text or number");
            return;
        }

        try {
            setLoading(true);

            bwipjs.toCanvas(canvasRef.current, {
                bcid: "code128",
                text: text.trim(),
                scale: 3,
                height: 15,
                includetext: true,
                textxalign: "center",
                backgroundcolor: "FFFFFF",
                barcolor: "000000"
            });

            setBarcode(true);
        } catch (error) {
            console.error("Barcode Error:", error);
            alert("Unable to generate barcode. Please check your input.");
            setBarcode(false);
        } finally {
            setLoading(false);
        }
    };

    const downloadBarcode = () => {
        if (!canvasRef.current || !barcode) return;

        const link = document.createElement("a");
        link.download = "toolzhub-barcode.png";
        link.href = canvasRef.current.toDataURL("image/png");
        link.click();
    };

    const resetBarcode = () => {
        setText("");
        setBarcode(false);

        const canvas = canvasRef.current;
        if (canvas) {
            const context = canvas.getContext("2d");
            context.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    return (
        <div className="min-h-screen bg-[#080b14] px-4 py-12 text-white">
            <div className="mx-auto max-w-3xl">

                <div className="mb-10 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                        <Barcode size={34} />
                    </div>

                    <h1 className="text-3xl font-bold md:text-4xl">
                        Barcode Generator
                    </h1>

                    <p className="mt-3 text-gray-400">
                        Create professional barcodes instantly for free.
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 shadow-2xl md:p-8">

                    <label className="mb-3 block text-sm font-medium text-gray-300">
                        Enter Text or Number
                    </label>

                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter product ID or number"
                        className="w-full rounded-xl border border-white/10 bg-[#080b14] p-4 text-white outline-none transition focus:border-blue-500"
                    />

                    <div className="mt-5 flex flex-wrap gap-3">
                        <button
                            onClick={generateBarcode}
                            disabled={loading}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
                        >
                            <Barcode size={19} />
                            {loading ? "Generating..." : "Generate Barcode"}
                        </button>

                        <button
                            onClick={resetBarcode}
                            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-gray-300 hover:bg-white/5"
                        >
                            <RefreshCw size={18} />
                            Reset
                        </button>
                    </div>

                    <canvas
                        ref={canvasRef}
                        className={barcode
                            ? "mx-auto mt-8 max-w-full rounded-xl bg-white p-4"
                            : "hidden"
                        }
                    />

                    {barcode && (
                        <div className="mt-6 text-center">
                            <button
                                onClick={downloadBarcode}
                                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 font-semibold hover:bg-emerald-500"
                            >
                                <Download size={19} />
                                Download PNG
                            </button>
                        </div>
                    )}
                </div>

                <p className="mt-6 text-center text-sm text-gray-500">
                    Free Barcode Generator · Powered by ToolzHub
                </p>

            </div>
        </div>
    );
};

export default BarcodeGenerator;
