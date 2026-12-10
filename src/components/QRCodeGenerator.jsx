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
          light: "#FFFFFF",
        },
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
    <div className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            <QrCode size={34} />
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            QR Code Generator
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Generate and download QR codes instantly for free.
          </p>
        </div>

        <div
          className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}
        >
          <label
            className="text-xl font-bold text-slate-800"
            style={{ marginTop: "10px" }}
          >
            Enter Text or Website URL
          </label>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com"
            rows="4"
            className="w-full resize-none rounded-xl border border-black/10 bg-gray-100 text-black/150 outline-none transition focus:border-blue-500"
            style={{ padding: 10 }}
          />

          <div className=" flex flex-wrap gap-3" style={{ padding: 10 }}>
            <button
              onClick={generateQR}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 font-semibold transition hover:bg-blue-500 disabled:opacity-50 text-white "
              style={{ padding: "6px 12px" }}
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
            <div
              className="mt-8 border-t border-black/10 items-center justify-center flex flex-col text-center"
              style={{ padding: 7 }}
            >
              <h2 className="mb-5 text-lg font-semibold">Your QR Code</h2>

              <div className="mx-auto w-fit rounded-2xl bg-white items-center flex">
                <img
                  src={qrImage}
                  alt="Generated QR Code"
                  className="h-64 w-64 object-contain"
                />
              </div>

              <button
                onClick={downloadQR}
                className=" inline-flex items-center gap-2 rounded-full bg-emerald-600 font-semibold transition text-white hover:bg-emerald-500"
                style={{ padding: "6px 12px", marginTop: 3 }}
              >
                <Download size={19} />
                Download PNG
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Free QR Code Generator · Powered by iLovePDF
        </p>
      </div>
    </div>
  );
};

export default QRCodeGenerator;
