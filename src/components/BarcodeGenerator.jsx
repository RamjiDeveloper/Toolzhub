import { useRef, useState } from "react";
import bwipjs from "bwip-js";
import { Barcode, Download, RefreshCw } from "lucide-react";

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
        barcolor: "000000",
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
    <div className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            <Barcode size={34} />
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">Barcode Generator</h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Create professional barcodes instantly for free.
          </p>
        </div>

        <div className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          <div className="mb-5 flex items-center gap-2">
            <h2 className="text-lg text-slate-700 font-semibold">
              Enter Text or Number
            </h2>
          </div>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter product ID or number"
            className="w-full resize-none rounded-xl border border-black/10 bg-gray-100 text-black/150 outline-none transition focus:border-blue-500"
              style={{ padding: 10 }}
          />

          <div className="flex justify-between flex-wrap gap-3"
                style={{ marginTop: 15 }}>
            <button
              onClick={generateBarcode}
              disabled={loading}
              className="flex items-center gap-2 rounded-full bg-red-600 font-medium hover:bg-blue-500 text-white cursor-pointer"
                  style={{ padding: "6px 12px" }}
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
            className={
              barcode
                ? "mx-auto max-w-full rounded-xl bg-white"
                : "hidden" 
            } style={{marginTop: 17}}
          />

          {barcode && (
            <div className="text-center cursor-pointer" style={{marginTop: 17 }}>
              <button
                onClick={downloadBarcode}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 text-white font-semibold hover:bg-emerald-500"
              style={{padding: "6px 12px"}}>
                <Download size={19} />
                Download PNG
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Free Barcode Generator · Powered by iLovePDF
        </p>
      </div>
    </div>
  );
};

export default BarcodeGenerator;
