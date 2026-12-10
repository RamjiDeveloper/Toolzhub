
import { useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import JSZip from "jszip";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function PdfToJpg() {
  const [file, setFile] = useState(null);
  const [quality, setQuality] = useState(0.9);
  const [scale, setScale] = useState(1.5);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const inputRef = useRef(null);

  const formatSize = (bytes) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = "";

    if (!selected) return;

    const isPdf =
      selected.type === "application/pdf" ||
      selected.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please select a valid PDF file.");
      return;
    }

    setFile(selected);
    setImages([]);
    setProgress(0);
    setError("");
  };

  const convertPdf = async () => {
    if (!file) {
      setError("Please upload a PDF file first.");
      return;
    }

    setLoading(true);
    setError("");
    setImages([]);
    setProgress(0);

    let pdf;

    try {
      const bytes = await file.arrayBuffer();

      pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(bytes),
      }).promise;

      const convertedImages = [];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { alpha: false });

        if (!context) {
          throw new Error("Could not create canvas context.");
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvas,
          canvasContext: context,
          viewport,
        }).promise;

        const blob = await new Promise((resolve, reject) => {
          canvas.toBlob(
            (outputBlob) => {
              if (outputBlob) resolve(outputBlob);
              else reject(new Error("Could not create JPG image."));
            },
            "image/jpeg",
            quality
          );
        });

        convertedImages.push({
          name: `page-${String(pageNumber).padStart(3, "0")}.jpg`,
          blob,
          url: URL.createObjectURL(blob),
          size: blob.size,
        });

        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();

        setProgress(Math.round((pageNumber / pdf.numPages) * 100));
      }

      setImages(convertedImages);
    } catch (err) {
      console.error("PDF to JPG error:", err);
      setError(
        "Unable to convert this PDF. It may be damaged, encrypted, or too large for available memory."
      );
    } finally {
      if (pdf) {
        await pdf.destroy().catch(() => {});
      }

      setLoading(false);
    }
  };

  const downloadZip = async () => {
    if (!images.length) return;

    try {
      const zip = new JSZip();

      images.forEach((image) => {
        zip.file(image.name, image.blob);
      });

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${file.name.replace(/\.pdf$/i, "")}-images.zip`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error(err);
      setError("Could not create the ZIP download.");
    }
  };

  const clearAll = () => {
    images.forEach((image) => URL.revokeObjectURL(image.url));
    setImages([]);
    setFile(null);
    setProgress(0);
    setError("");

    if (inputRef.current) inputRef.current.value = "";
  };

  return ( 
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <header className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🖼️
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            PDF to JPG
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Convert every PDF page into a JPG image and download
            your images individually or together as a ZIP file.
          </p>
        </header>

        <section
          className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}
        >
          <div
            className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className="text-4xl">📄</div>

            <h2 className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}>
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

            {file && (
              <p className="mx-auto max-w-full break-words text-sm text-slate-600" style={{marginTop: "10px", color: "green"}}>
                <span>File uploaded successfully...</span><br />
                {file.name} · {formatSize(file.size)}
              </p>
            )}
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="jpg-quality" className="block font-semibold text-slate-800" style={{marginTop: "10px", color: "red"}}>
                JPG quality: {Math.round(quality * 100)}%
              </label>
              <input
                id="jpg-quality"
                type="range"
                min="0.4"
                max="1"
                step="0.05"
                value={quality}
                disabled={loading}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="w-full accent-red-600" 
              />
              <p className="text-xs text-slate-500">
                Higher quality usually creates larger files.
              </p>
            </div>

            <div>
              <label htmlFor="jpg-scale" className="block font-semibold text-slate-800" style={{marginTop: "10px", color: "green"}}>
                Output resolution: {scale}×
              </label>
              <select
                id="jpg-scale"
                value={scale}
                disabled={loading}
                onChange={(event) => setScale(Number(event.target.value))}
                className="w-full rounded-full border border-slate-300 text-sm bg-white "style={{padding: "4px 10px"}}
              >
                <option value={1}>Standard (1×)</option>
                <option value={1.5}>High (1.5×)</option>
                <option value={2}>Very high (2×)</option>
              </select>
              <p className=" text-xs text-slate-500">
                Higher resolution needs more memory.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={convertPdf}
            disabled={!file || loading}
            className="w-1/2 rounded-full bg-red-600 font-bold text-white shadow-lg shadow-blue-100 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-100" style={{padding: "6px 12px", marginTop: "10px"}}
          >
            {loading ? `Converting... ${progress}%` : "Convert PDF to JPG"}
          </button>

          {loading && (
            <div className="h-2 overflow-hidden rounded-full bg-slate-200" style={{marginTop: "10px"}}>
              <div
                className="h-full relative bg-green-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {images.length > 0 && (
            <section style={{marginTop: "10px"}}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-600">
                    Converted Images
                  </h2>
                  <p className="text-sm text-slate-500">
                    {images.length} pages ·{" "}
                    {formatSize(images.reduce((sum, image) => sum + image.size, 0))}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={downloadZip}
                  className="rounded-full bg-slate-600 font-semibold text-white hover:bg-blue-700" style={{padding: "4px 12px"}}
                >
                  Download All (ZIP)
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" style={{marginTop: "10px"}}>
                {images.map((image) => (
                  <article key={image.name} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="flex aspect-[3/4] items-center justify-center bg-slate-100 p-3">
                      <img
                        src={image.url}
                        alt={image.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    <div className="p-4">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {image.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatSize(image.size)}
                      </p>
                      <a
                        href={image.url}
                        download={image.name}
                        className=" inline-flex rounded-full border border-blue-200 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-blue-50" style={{padding: "3px 12px", marginBottom: "10px"}}
                      >
                        Download JPG
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <button
                type="button"
                onClick={clearAll}
                disabled={loading}
                className="mt-6 rounded-full border border-red-200 font-semibold text-red-600 hover:bg-red-50"style={{padding: "3px 12px", margin: "10px 0px"}}
              >
                Clear Files
              </button>
            </section>
          )}
        </section>

        <section
          className=" max-w-10/12 rounded-full max-sm:hidden border border-blue-100 bg-blue-50"
          style={{ padding: "3px 10px" }}
        >
          <h3 className="font-bold text-slate-900">🔒 Your privacy</h3>
          <p className="text-sm leading-6 text-slate-600">
            Conversion runs in your browser. Your PDF is not uploaded
            to a ToolzHub server. Large PDFs may use significant memory.
          </p>
        </section>
      </div>
    </main>
  );
}

export default PdfToJpg;
