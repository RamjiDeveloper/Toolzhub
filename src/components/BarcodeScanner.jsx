import { useEffect, useState } from "react";
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from "html5-qrcode";

import { Barcode, Camera, Copy, Check, RefreshCw } from "lucide-react";

const BarcodeScanner = () => {
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  const [scannerKey, setScannerKey] = useState(0);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "barcode-reader",
      {
        fps: 10,
        qrbox: {
          width: 280,
          height: 150,
        },
        rememberLastUsedCamera: true,
        showTorchButtonIfSupported: true,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.CODABAR,
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
      },
      false,
    );

    scanner.render(
      (decodedText) => {
        setResult(decodedText);

        scanner.clear().catch((error) => {
          console.error("Scanner cleanup:", error);
        });
      },
      () => {},
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scannerKey]);

  const copyResult = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(String(result));
      } else {
        // Fallback for unsupported clipboard API
        const textArea = document.createElement("textarea");
        textArea.value = String(result);
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);

        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
      alert("Unable to copy result!");
    }
  };

  const resetScanner = () => {
    setResult("");
    setCopied(false);
    setScannerKey((previous) => previous + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            <Barcode size={34} />
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            Barcode Scanner
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Scan barcodes instantly using your camera.
          </p>
        </div>

        <div
          className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}
        >
          <div className="mb-5 flex items-center gap-2">
            <Camera size={20} className="text-blue-400" />
            <h2 className="text-lg text-slate-700 font-semibold">
              Scan Your Barcode
            </h2>
          </div>

          {!result && (
            <div
              id="barcode-reader"
              className="w-full resize-none rounded-xl border border-black/10 bg-gray-100 text-black/150 outline-none transition focus:border-blue-500"
              style={{ padding: 10 }}
            />
          )}

          {result && (
            <div
              className="rounded-2xl border border-black-100 bg-gray-500/10"
              style={{ padding: 10 }}
            >
              <div className="flex items-center gap-2 text-emerald-400">
                <Check size={20} />
                <h2 className="font-semibold" style={{ padding: 10 }}>
                  Barcode Scanned Successfully
                </h2>
              </div>

              <div
                className="break-all rounded-full bg-white border  border-black-100 text-sm text-gray-600"
                style={{ padding: 10 }}
              >
                {result}
              </div>

              <div
                className="flex justify-between flex-wrap gap-3"
                style={{ marginTop: 15 }}
              >
                <button
                  onClick={copyResult}
                  className="flex items-center gap-2 rounded-full bg-red-600 font-medium hover:bg-blue-500 text-white cursor-pointer"
                  style={{ padding: "6px 12px" }}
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
          Free Barcode Scanner · Powered by iLovePDF
        </p>
      </div>
    </div>
  );
};

export default BarcodeScanner;
