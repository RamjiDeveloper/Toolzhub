import { useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { jsPDF } from "jspdf";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function CompressPdf() {
  const [file, setFile] = useState(null);
  const [quality, setQuality] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const inputRef = useRef(null);

  const qualityOptions = {
    low: { scale: 0.85, jpeg: 0.45, label: "Strong compression" },
    medium: { scale: 1.15, jpeg: 0.65, label: "Recommended" },
    high: { scale: 1.5, jpeg: 0.82, label: "Better image quality" },
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = "";

    if (!selectedFile) return;

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please select a valid PDF file.");
      return;
    }

    setFile(selectedFile);
    setResult(null);
    setError("");
    setProgress(0);
  };

  const compressPdf = async () => {
    if (!file) {
      setError("Please upload a PDF file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setProgress(0);

    let pdfDocument;
    let loadingTask;

    try {
      const settings = qualityOptions[quality];
      const bytes = await file.arrayBuffer();

      loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(bytes),
      });

      pdfDocument = await loadingTask.promise;

      const outputPdf = new jsPDF({
        unit: "pt",
        compress: true,
        precision: 2,
      });

      for (
        let pageNumber = 1;
        pageNumber <= pdfDocument.numPages;
        pageNumber++
      ) {
        const page = await pdfDocument.getPage(pageNumber);

        // Original page dimensions.
        const originalViewport = page.getViewport({ scale: 1 });

        // Render at a selected resolution.
        const renderViewport = page.getViewport({
          scale: settings.scale,
        });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", {
          alpha: false,
        });

        if (!context) {
          throw new Error("Could not create the image canvas.");
        }

        canvas.width = Math.ceil(renderViewport.width);
        canvas.height = Math.ceil(renderViewport.height);

        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvas,
          canvasContext: context,
          viewport: renderViewport,
        }).promise;

        const imageData = canvas.toDataURL("image/jpeg", settings.jpeg);

        const pageWidth = originalViewport.width;
        const pageHeight = originalViewport.height;

        if (pageNumber > 1) {
          outputPdf.addPage([pageWidth, pageHeight]);
        } else {
          outputPdf.internal.pageSize.setWidth(pageWidth);
          outputPdf.internal.pageSize.setHeight(pageHeight);
        }

        outputPdf.addImage(
          imageData,
          "JPEG",
          0,
          0,
          pageWidth,
          pageHeight,
          undefined,
          "FAST",
        );

        // Release page-related resources before processing the next page.
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();

        setProgress(Math.round((pageNumber / pdfDocument.numPages) * 100));
      }

      const blob = outputPdf.output("blob");

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const baseName = file.name.replace(/\.pdf$/i, "");

      link.href = url;
      link.download = `${baseName}-compressed.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setResult({
        originalSize: file.size,
        compressedSize: blob.size,
        pageCount: pdfDocument.numPages,
      });

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("PDF compression error:", err);

      setError(
        "Unable to compress this PDF. It may be damaged, password-protected, or too large for available browser memory.",
      );
    } finally {
      try {
        if (loadingTask && typeof loadingTask.destroy === "function") {
          await loadingTask.destroy();
        } else if (pdfDocument && typeof pdfDocument.destroy === "function") {
          await pdfDocument.destroy();
        }
      } catch (cleanupError) {
        console.warn("PDF cleanup warning:", cleanupError);
      }

      setLoading(false);
    }
  };

  const clearAll = () => {
    setFile(null);
    setResult(null);
    setError("");
    setProgress(0);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const savedPercent = result
    ? ((result.originalSize - result.compressedSize) / result.originalSize) *
      100
    : 0;

  return (
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <header className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            
            🗜️
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            Compress PDF
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Reduce PDF file size by optimizing the rendered pages. Choose a
            balance between file size and image quality.
          </p>
        </header>

        <section
          className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}
        >
          <div
            className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}
          >
            <div className="text-4xl">📄</div>

            <h2
              className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
            >
              Upload your PDF
            </h2>

            <p className="text-sm text-slate-500" style={{ marginTop: "4px" }}>
              Select a PDF file from your computer.
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700"
              style={{ padding: "6px 12px ", marginTop: "4px" }}
            >
              Choose PDF File
            </button>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {file && (
            <div style={{ margin: "10px 0px" }}>
              <div
                className="flex items-start gap-3 rounded-xl border border-slate-200 "
                style={{ padding: "2px 10px" }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 text-2xl">
                  📕
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-slate-800">
                    {file.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Original size: {formatSize(file.size)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={clearAll}
                  className="rounded-full text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  style={{ padding: "4px 12px" }}
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          <div style={{ margin: "10px 0px" }}>
            <h2
              className="text-lg font-bold text-slate-700"
              style={{ margin: "6px 0px" }}
            >
              Compression level
            </h2>

            <div className=" grid gap-3 sm:grid-cols-3">
              {Object.entries(qualityOptions).map(([key, option]) => (
                <button
                  type="button"
                  key={key}
                  disabled={loading}
                  onClick={() => setQuality(key)}
                  className={`rounded-xl border text-left transition ${
                    quality === key
                      ? "border-red-500 bg-red-50 ring-2 ring-red-100"
                      : "border-slate-200 hover:border-red-300"
                  }`}
                  style={{ padding: "0px 10px" }}
                >
                  <span className="block font-bold capitalize text-slate-900">
                    {key}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    {option.label}
                  </span>
                </button>
              ))}
            </div>

            <p
              className="text-xs leading-5 text-slate-500"
              style={{ marginTop: 6 }}
            >
              Strong compression may reduce image clarity. Higher quality may
              produce a larger file.
            </p>
          </div>

          {loading && (
            <div style={{ marginBottom: 6 }}>
              <div
                className="flex justify-between text-sm font-medium text-green-600"
                style={{ padding: "0px 10px" }}
              >
                <span>Processing PDF pages...</span>
                <span>{progress}%</span>
              </div>

              <div
                className="h-3 overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div
                  className="h-full rounded-full bg-red-600 transition-all duration-200"
                  style={{ width: `${progress}%`, padding: "0px 10px" }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={compressPdf}
            disabled={!file || loading}
            className="w-1/2 rounded-full bg-red-600 font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-600"
            style={{ padding: "6px 12px", marginTop: "10px" }}
          >
            {loading ? "Compressed..." : "Compress & Download"}
          </button>

          {result && (
            <div
              className="rounded-2xl border border-slate-200 bg-slate-50"
              style={{ marginTop: 10 }}
            >
              <h2 className="text-lg font-bold text-slate-700">
                Compression results
              </h2>

              <div className=" grid grid-cols-2 gap-4">
                <div
                  className="rounded-full bg-white"
                  style={{ margin: "0px 10px" }}
                >
                  <p className="text-sm text-slate-500">Original</p>
                  <p className="text-sm font-bold text-slate-600">
                    {formatSize(result.originalSize)}
                  </p>
                </div>

                <div
                  className="rounded-full bg-white"
                  style={{ margin: "0px 10px" }}
                >
                  <p className="text-sm text-slate-500">New PDF</p>
                  <p className=" text-sm font-bold text-slate-600">
                    {formatSize(result.compressedSize)}
                  </p>
                </div>
              </div>

              {savedPercent > 0 ? (
                <p
                  className=" font-semibold text-green-700"
                  style={{ marginTop: "10px" }}
                >
                  Size reduced by {savedPercent.toFixed(1)}%
                </p>
              ) : (
                <p
                  className=" text-sm font-semibold text-amber-700"
                  style={{ padding: "10px" }}
                >
                  The new PDF is not smaller. The original may already be
                  optimized; keep the original if it has better quality.
                </p>
              )}

              <p
                className=" text-xs leading-5 text-slate-500"
                style={{ padding: "10px" }}
              >
                {result.pageCount} page(s) processed. The downloaded PDF
                contains page images, so its text is not selectable or
                searchable.
              </p>
            </div>
          )}
        </section>

        <section
          className=" max-w-10/12 rounded-full max-sm:hidden border border-blue-100 bg-blue-50"
          style={{ padding: "3px 10px" }}
        >
          <h3 className="font-bold text-slate-900">🔒 Your privacy</h3>
          <p className="text-sm leading-6 text-slate-600">
            This component processes the selected PDF in your browser; it does
            not upload the file to a ToolzHub server.
          </p>
        </section>
      </div>
    </main>
  );
}

export default CompressPdf;
