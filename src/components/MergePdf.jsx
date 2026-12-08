
import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";

function MergePdf() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [outputName, setOutputName] = useState("toolzhub-merged.pdf");
  const inputRef = useRef(null);

  const addFiles = (selectedFiles) => {
    setError("");
    setSuccess("");

    const selected = Array.from(selectedFiles);
    const validFiles = selected.filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (validFiles.length !== selected.length) {
      setError("Only PDF files are allowed. Invalid files were skipped.");
    }

    if (validFiles.length === 0) return;

    setFiles((previous) => [
      ...previous,
      ...validFiles.map((file) => ({
        id: crypto.randomUUID(),
        file,
      })),
    ]);
  };

  const removeFile = (id) => {
    setFiles((previous) => previous.filter((item) => item.id !== id));
    setError("");
    setSuccess("");
  };

  const moveFile = (index, direction) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= files.length) return;

    const updatedFiles = [...files];
    [updatedFiles[index], updatedFiles[newIndex]] = [
      updatedFiles[newIndex],
      updatedFiles[index],
    ];

    setFiles(updatedFiles);
    setSuccess("");
  };

  const mergePdfs = async () => {
    if (files.length < 2) {
      setError("Please select at least 2 PDF files to merge.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const mergedPdf = await PDFDocument.create();

      for (const item of files) {
        const bytes = await item.file.arrayBuffer();

        const sourcePdf = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(
          sourcePdf,
          sourcePdf.getPageIndices()
        );

        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const pdfBytes = await mergedPdf.save();

      const blob = new Blob([pdfBytes], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = outputName.trim().toLowerCase().endsWith(".pdf")
        ? outputName.trim()
        : `${outputName.trim() || "merged"}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setSuccess("PDFs merged successfully. Your download has started.");
    } catch (err) {
      console.error("PDF merge error:", err);
      setError(
        "Could not merge these PDFs. A file may be damaged, encrypted, or unsupported."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setFiles([]);
    setError("");
    setSuccess("");
    setOutputName("toolzhub-merged.pdf");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const totalSize = files.reduce(
    (total, item) => total + item.file.size,
    0
  );

  return (
     <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
          <div className="w-full flex flex-col items-center justify-center gap-9">
        <header className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            📄
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            Merge PDF Files
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Combine multiple PDF files into one document.
            Arrange your files in the order you want and download
            your merged PDF.
          </p>
        </header>

        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10" >
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50" style={{padding: "10px"}}>
            <div className="text-4xl">📤</div>

            <h2 className="text-xl font-bold text-slate-800" style={{marginTop: "10px"}}>
              Upload your PDF files
            </h2>

            <p className="text-sm text-slate-500" style={{marginTop: "4px"}}>
              Select two or more PDF files from your device.
            </p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700" style={{ padding: "6px 12px ", marginTop:"4px"}}
            >
              Choose PDF Files
            </button>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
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

          {files.length > 0 && (
            <div style={{padding:"10px"}}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Selected PDFs
                  </h2>

                  <p className=" text-sm text-slate-500">
                    {files.length} files ·{" "}
                    {(totalSize / (1024 * 1024)).toFixed(2)} MB total
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearAll}
                  disabled={loading}
                  className="self-start rounded-full text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50" style={{padding: "4px 12px"}}
                >
                  Clear All
                </button>
              </div>

              <p className="text-sm text-slate-500" style={{padding: "12px"}}>
                The first file will appear first in the merged PDF.
                Use the arrows to change the order.
              </p>

              <div className="space-y-3" >
                {files.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 sm:gap-4 sm:p-4" style={{padding: "10px", marginTop: "5px"}}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xl">
                      📕
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        title={item.file.name}
                        className="truncate text-sm font-semibold text-slate-800"
                      >
                        {index + 1}. {item.file.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {(item.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        title="Move up"
                        aria-label={`Move ${item.file.name} up`}
                        disabled={index === 0 || loading}
                        onClick={() => moveFile(index, -1)}
                        className="h-9 w-9 rounded-lg border border-slate-200 font-bold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ↑
                      </button>

                      <button
                        type="button"
                        title="Move down"
                        aria-label={`Move ${item.file.name} down`}
                        disabled={index === files.length - 1 || loading}
                        onClick={() => moveFile(index, 1)}
                        className="h-9 w-9 rounded-lg border border-slate-200 font-bold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ↓
                      </button>

                      <button
                        type="button"
                        title="Remove PDF"
                        aria-label={`Remove ${item.file.name}`}
                        disabled={loading}
                        onClick={() => removeFile(item.id)}
                        className="h-9 w-9 rounded-lg text-xl text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <label
                  htmlFor="output-name"
                  className=" block text-sm font-semibold text-slate-700"style={{padding: "5px"}}
                >
                  Output file name
                </label>

                <input
                  id="output-name"
                  type="text"
                  value={outputName}
                  onChange={(event) => setOutputName(event.target.value)}
                  disabled={loading}
                  className="w-1/2 rounded-full border border-slate-300 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="toolzhub-merged.pdf" style={{padding: "0px 12px"}}
                />
              </div>

              <button
                type="button"
                onClick={mergePdfs}
                disabled={loading || files.length < 2}
                className=" w-1/2 rounded-full bg-red-600 font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50" style={{padding: "6px 12px", marginTop: "10px"}}
              >
                {loading ? "Merging PDFs..." : "Merge & Download"}
              </button>

              {files.length < 2 && (
                <p className="mt-3 text-center text-sm text-amber-700">
                  Add at least one more PDF to enable merging.
                </p>
              )}
            </div>
          )}
        </section>

        <div className=" max-w-10/12 rounded-full max-sm:hidden border border-blue-100 bg-blue-50" style={{padding: "3px 10px"}}>
          <h3 className="font-bold text-slate-900">
            🔒 Your privacy
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            PDF merging runs in your browser. This component does not
            upload your PDF files to a iLikePDF server.
          </p>
        </div>
      </div>
    </main>
  );
}

export default MergePdf;
