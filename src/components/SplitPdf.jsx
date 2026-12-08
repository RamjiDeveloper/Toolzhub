
import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";

function SplitPdf() {
  const [file, setFile] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [startPage, setStartPage] = useState("1");
  const [endPage, setEndPage] = useState("1");
  const [outputName, setOutputName] = useState("toolzhub-split.pdf");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inputRef = useRef(null);

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    // Allow choosing the same file again later.
    event.target.value = "";

    if (!selectedFile) return;

    setError("");
    setSuccess("");
    setFile(null);
    setTotalPages(0);

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please select a valid PDF file.");
      return;
    }

    try {
      const bytes = await selectedFile.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);

      const pageCount = pdf.getPageCount();

      if (pageCount === 0) {
        setError("This PDF does not contain any pages.");
        return;
      }

      setFile(selectedFile);
      setTotalPages(pageCount);
      setStartPage("1");
      setEndPage(String(pageCount));
    } catch (err) {
      console.error("PDF loading error:", err);
      setError(
        "Unable to read this PDF. It may be damaged, encrypted, or unsupported."
      );
    }
  };

  const splitPdf = async () => {
    if (!file) {
      setError("Please upload a PDF file first.");
      return;
    }

    const start = Number(startPage);
    const end = Number(endPage);

    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 1 ||
      end > totalPages ||
      start > end
    ) {
      setError(
        `Enter a valid page range between 1 and ${totalPages}. The start page must not exceed the end page.`
      );
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const bytes = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(bytes);
      const newPdf = await PDFDocument.create();

      // PDF page indexes start at 0, but users see page numbers starting at 1.
      const pageIndexes = Array.from(
        { length: end - start + 1 },
        (_, index) => start - 1 + index
      );

      const copiedPages = await newPdf.copyPages(
        sourcePdf,
        pageIndexes
      );

      copiedPages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();

      const blob = new Blob([pdfBytes], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const cleanName = outputName.trim() || "toolzhub-split.pdf";

      link.href = url;
      link.download = cleanName.toLowerCase().endsWith(".pdf")
        ? cleanName
        : `${cleanName}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setSuccess(
        `Successfully extracted ${end - start + 1} page(s). Your download has started.`
      );
    } catch (err) {
      console.error("PDF splitting error:", err);
      setError(
        "Could not extract these pages. Please try another PDF file."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setTotalPages(0);
    setStartPage("1");
    setEndPage("1");
    setOutputName("toolzhub-split.pdf");
    setError("");
    setSuccess("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
          <div className="w-full flex flex-col items-center justify-center gap-9">
        <header className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            ✂️
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">

            Split PDF
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Extract the pages you need from a PDF and save them
            as a separate document.
          </p>
        </header>

        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10" >
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50" style={{padding: "10px"}}>
            <div className="text-4xl">📄</div>

            <h2 className="text-xl font-bold text-slate-800" style={{marginTop: "10px"}}>

              Upload your PDF
            </h2>

            <p className="text-sm text-slate-500" style={{marginTop: "4px"}}>

              Choose the PDF whose pages you want to extract.
            </p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
              className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700" style={{ padding: "6px 12px ", marginTop:"4px"}}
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

          {success && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
            >
              {success}
            </div>
          )}

          {file && (
            <div style={{margin: "10px 0px"}}>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 " style={{padding: "2px 10px"}}>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 text-2xl">
                  📕
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-slate-800">
                    {file.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {totalPages} page(s) ·{" "}
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearFile}
                  disabled={loading}
                  className="rounded-full text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"style={{padding: "4px 12px"}}
                >
                  Remove
                </button>
              </div>

              <div className=" rounded-2xl bg-slate-50 sm:p-6" style={{marginTop: "10px"}}>
                <h2 className="text-lg font-bold text-slate-900" style={{paddingTop: "6px"}}>
                  Select page range
                </h2>

                <p className="text-sm leading-6 text-slate-500">
                  Enter the first and last page to include in
                  your new PDF.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="start-page"
                      className=" block text-sm font-semibold text-slate-700"
                    >
                      Start page
                    </label>

                    <input
                      id="start-page"
                      type="number"
                      min="1"
                      max={totalPages}
                      step="1"
                      value={startPage}
                      disabled={loading}
                      onChange={(event) => setStartPage(event.target.value)}
                      className="w-10/12 rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "0px 8px"}}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="end-page"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      End page
                    </label>

                    <input
                      id="end-page"
                      type="number"
                      min="1"
                      max={totalPages}
                      step="1"
                      value={endPage}
                      disabled={loading}
                      onChange={(event) => setEndPage(event.target.value)}
                      className="w-10/12 rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "0px 8px"}}
                    />
                  </div>
                </div>

                <p className=" text-sm text-green-700" style={{padding: "8px"}}>
                  {startPage && endPage &&
                  Number.isInteger(Number(startPage)) &&
                  Number.isInteger(Number(endPage)) &&
                  Number(startPage) >= 1 &&
                  Number(endPage) <= totalPages &&
                  Number(startPage) <= Number(endPage)
                    ? `${Number(endPage) - Number(startPage) + 1} page(s) will be extracted.`
                    : `Enter a valid range from 1 to ${totalPages}.`}
                </p>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="split-output-name"
                  className=" block text-sm font-semibold text-slate-700"style={{padding: "5px"}}
                >
                  Output file name
                </label>

                <input
                  id="split-output-name"
                  type="text"
                  value={outputName}
                  disabled={loading}
                  onChange={(event) => setOutputName(event.target.value)}
                  className="w-1/2 rounded-full border border-slate-300 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="toolzhub-split.pdf" style={{padding: "0px 12px"}}
                />
              </div>

              <button
                type="button"
                onClick={splitPdf}
                disabled={loading}
                className=" w-1/2 rounded-full bg-red-600 font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50" style={{padding: "6px 12px", marginTop: "10px"}}
              >
                {loading ? "Extracting Pages..." : "Extract & Download"}
              </button>
            </div>
          )}
        </section>

        <section className=" max-w-10/12 rounded-full max-sm:hidden border border-blue-100 bg-blue-50" style={{padding: "3px 10px"}}>
          <h3 className="font-bold text-slate-900">
            🔒 Your privacy
          </h3>
          <p className=" text-sm leading-6 text-slate-600">
            This tool processes your PDF in your browser.
            Your document is not uploaded to a iLikePDF server.
          </p>
        </section>
      </div>
    </main>
  );
}

export default SplitPdf;
