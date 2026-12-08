
import { useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect } from "react";
import {
    QrCode,
    Camera,
    Copy,
    Check,
    RefreshCw
} from "lucide-react";

const QRScanner = () => {
    const [result, setResult] = useState("");
    const [copied, setCopied] = useState(false);
    const [scannerKey, setScannerKey] = useState(0);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner(
            "qr-reader",
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                rememberLastUsedCamera: true,
                showTorchButtonIfSupported: true
            },
            false
        );

        scanner.render(
            (decodedText) => {
                setResult(decodedText);
                scanner.clear().catch((error) => {
                    console.error("Scanner cleanup error:", error);
                });
            },
            () => {}
        );

        return () => {
            scanner.clear().catch(() => {});
        };
    }, [scannerKey]);

    const copyResult = async () => {
        try {
            await navigator.clipboard.writeText(result);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error("Copy failed:", error);
        }
    };

    const resetScanner = () => {
        setResult("");
        setCopied(false);
        setScannerKey((previous) => previous + 1);
    };

    return (
        <div className="min-h-screen bg-[#080b14] px-4 py-12 text-white">
            <div className="mx-auto max-w-3xl">

                <div className="mb-10 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                        <QrCode size={34} />
                    </div>

                    <h1 className="text-3xl font-bold md:text-4xl">
                        QR Code Scanner
                    </h1>

                    <p className="mt-3 text-gray-400">
                        Scan QR codes instantly using your camera or upload an image.
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 shadow-2xl md:p-8">

                    <div className="mb-5 flex items-center gap-2">
                        <Camera size={20} className="text-blue-400" />
                        <h2 className="text-lg font-semibold">
                            Scan QR Code
                        </h2>
                    </div>

                    {!result && (
                        <div
                            id="qr-reader"
                            className="overflow-hidden rounded-xl bg-white p-3 text-black"
                        />
                    )}

                    {result && (
                        <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">

                            <div className="mb-4 flex items-center gap-2 text-emerald-400">
                                <Check size={20} />
                                <h2 className="font-semibold">
                                    QR Code Scanned Successfully
                                </h2>
                            </div>

                            <div className="break-all rounded-xl bg-black/30 p-4 text-sm text-gray-200">
                                {result}
                            </div>

                            <div className="mt-4 flex flex-wrap gap-3">
                                <button
                                    onClick={copyResult}
                                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium hover:bg-blue-500"
                                >
                                    {copied ? <Check size={18} /> : <Copy size={18} />}
                                    {copied ? "Copied" : "Copy Result"}
                                </button>

                                <button
                                    onClick={resetScanner}
                                    className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 hover:bg-white/5"
                                >
                                    <RefreshCw size={18} />
                                    Scan Again
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <p className="mt-6 text-center text-sm text-gray-500">
                    Free QR Code Scanner · Powered by ToolzHub
                </p>

            </div>
        </div>
    );
};

export default QRScanner;
