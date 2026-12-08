
import { useRef, useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";

export default function PdfRotator() {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [startPage, setStartPage] = useState("1");
  const [endPage, setEndPage] = useState("1");
  const [angle, setAngle] = useState("90");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    setMessage("");
    setError("");
    setFile(null);
    setPageCount(0);

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setStartPage("1");
    setEndPage("1");

    async function readPageCount() {
      try {
        const bytes = await selectedFile.arrayBuffer();
        const pdf = await PDFDocument.load(bytes);
        const count = pdf.getPageCount();

        setPageCount(count);
        setEndPage(String(count));
      } catch {
        setFile(null);
        setError(
          "PDF could not be opened. It may be damaged or password-protected."
        );
      }
    }

    readPageCount();
  }

  async function rotatePdf() {
    if (!file) {
      setError("Please upload a PDF first.");
      return;
    }

    const start = Number(startPage);
    const end = Number(endPage);
    const rotation = Number(angle);

    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 1 ||
      end > pageCount ||
      start > end
    ) {
      setError("Enter a valid page range.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const pages = pdf.getPages();

      for (let i = start - 1; i < end; i++) {
        const page = pages[i];
        const currentAngle = page.getRotation().angle;
        const newAngle = ((currentAngle + rotation) % 360 + 360) % 360;

        page.setRotation(degrees(newAngle));
      }

      const outputBytes = await pdf.save();
      const blob = new Blob([outputBytes], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${file.name.replace(/\.pdf$/i, "")}-rotated.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage(
        `Success! Pages ${start} to ${end} rotated by ${rotation}°. Your download should begin automatically.`
      );
    } catch (err) {
      console.error(err);
      setError(
        "Could not rotate this PDF. It may be damaged or encrypted."
      );
    } finally {
      setLoading(false);
    }
  }

  function clearFile() {
    setFile(null);
    setPageCount(0);
    setStartPage("1");
    setEndPage("1");
    setMessage("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <header className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            ↻
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            PDF Page Rotator
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Rotate PDF pages to the correct orientation and download
            your updated document.
          </p>
        </header>

        <div className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          <label
            htmlFor="pdf-upload"
            className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
          >
            Upload your PDF
          </label>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className=" text-4xl">📄</div>

            <p className="font-medium text-green-400">
              {file ? file.name : "Choose a PDF file"}
            </p>

            <p className="text-sm text-slate-400">
              Your PDF is processed in your browser.
            </p>

             <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700"
              style={{ padding: "6px 12px ", marginTop: "4px" }}
            >
              Choose PDF File
            </button>

            <input
              ref={fileInputRef}
              id="pdf-upload"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className=" w-full cursor-pointer text-sm text-slate-300 file:mr-3 file:rounded-xl file:border-0 file:bg-red-600 file:px-4 file:py-2.5 file:font-semibold file:text-white hover:file:bg-red-500 hidden "
            />
          </div>

          {file && pageCount > 0 && (
            <div className="text-sm flex gap-3 items-center justify-center" style={{padding: "10px"}}>
              <p className="font-semibold text-emerald-400">
                ✓ PDF loaded successfully
              </p>
              <p className="text-sm text-slate-400">
                Total pages: {pageCount}
              </p>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="start-page"
                className="block text-sm font-medium text-slate-500"style={{padding: "7px 10px"}}
              >
                Start page
              </label>
              <input
                id="start-page"
                type="number"
                min="1"
                max={pageCount || 1}
                value={startPage}
                onChange={(e) => setStartPage(e.target.value)}
                disabled={!file}
                className="w-full rounded-xl border border-slate-500 outline-none focus:border-blue-500 disabled:opacity-50" style={{marginTop: 3, padding: "0px 10px"}}
              />
            </div>

            <div>
              <label
                htmlFor="end-page"
                className="block text-sm font-medium text-slate-500"style={{padding: "7px 10px"}}
              >
                End page
              </label>
              <input
                id="end-page"
                type="number"
                min="1"
                max={pageCount || 1}
                value={endPage}
                onChange={(e) => setEndPage(e.target.value)}
                disabled={!file}
                className="w-full rounded-xl border border-slate-500 outline-none focus:border-blue-500 disabled:opacity-50" style={{marginTop: 3, padding: "0px 10px"}}
              />
            </div>
          </div>

          <div style={{marginTop: "15px"}}>
            <label
              htmlFor="rotation-angle"
              className="block text-sm font-medium text-slate-500" style={{padding: "0px 10px"}}
            >
              Rotation angle
            </label>

            <select
              id="rotation-angle"
              value={angle}
              onChange={(e) => setAngle(e.target.value)}
              className="w-full rounded-xl border border-slate-700 outline-none focus:border-blue-500" style={{padding: "4px 6px"}}
            >
              <option value="90">Rotate right — 90° clockwise</option>
              <option value="180">Rotate — 180°</option>
              <option value="270">Rotate left — 90° counterclockwise</option>
            </select>
          </div>

          <div className=" flex flex-col w-1/2 gap-3 sm:flex-row"style={{marginTop: "10px"}}>
            <button
              type="button"
              onClick={rotatePdf}
              disabled={!file || loading || pageCount === 0}
              className="flex-1 rounded-full bg-red-600 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 text-white" style={{padding: "6px 12px"}}
            >
              {loading ? "Rotating PDF..." : "Rotate & Download"}
            </button>

            <button
              type="button"
              onClick={clearFile}
              className="rounded-full border border-slate-700 font-semibold transition hover:bg-slate-800 hover:text-white"  style={{padding: "6px 12px"}}
            >
              Clear
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="mt-5 rounded-full border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
            >
              {message}
            </p>
          )}
        </div>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Privacy note: this tool processes your PDF locally in your
          browser. Password-protected or damaged PDFs may not work.
        </p>
      </div>
    </main>
  );
}
