import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function PdfToExcel() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setMessage("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      setMessage("Please select a valid PDF file.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const convertToExcel = async () => {
    if (!file) {
      setMessage("Please upload a PDF file first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const buffer = await file.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
      }).promise;

      const rows = [["Page", "Extracted Text"]];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const lines = new Map();

        for (const item of content.items) {
          if (!("str" in item) || !item.str.trim()) continue;

          const y = Math.round(item.transform[5]);
          const existing = lines.get(y) || [];

          existing.push({
            x: item.transform[4],
            text: item.str,
          });

          lines.set(y, existing);
        }

        const sortedLines = [...lines.entries()].sort(
          (a, b) => b[0] - a[0]
        );

        for (const [, items] of sortedLines) {
          items.sort((a, b) => a.x - b.x);

          const lineText = items
            .map((item) => item.text)
            .join(" ")
            .trim();

          if (lineText) {
            rows.push([pageNumber, lineText]);
          }
        }
      }

      if (rows.length === 1) {
        setMessage(
          "No selectable text found. This PDF may be scanned; OCR is needed."
        );
        return;
      }

      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      worksheet["!cols"] = [
        { wch: 10 },
        { wch: 90 },
      ];

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "PDF Data"
      );

      const outputName = file.name.replace(/\.pdf$/i, "");

      XLSX.writeFile(workbook, `${outputName}.xlsx`);

      setMessage("Excel file downloaded successfully.");
    } catch (error) {
      console.error("PDF to Excel error:", error);
      setMessage(
        "Conversion failed. Please try another PDF file."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            📊
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            PDF to Excel Converter
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Upload a PDF and extract its selectable text into an Excel file.
          </p>
        </div>

        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          <label
            htmlFor="pdf-file"
            className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
          >
            Select your PDF file
          </label>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className="text-4xl">📄</div>

            <p className="text-sm text-slate-500" style={{ marginTop: "4px" }}>
              Choose a PDF from your device
            </p>

            <p className="mb-5 text-sm text-slate-500">
              PDF files only
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700"
              style={{ padding: "7px 12px ", marginTop: "4px" }}
            >
              Choose PDF File
            </button>

            <input
            ref={inputRef}
              id="pdf-file"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className=" w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-green-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-green-700 hidden"
            />
          </div>

          {file && (
            <div className="flex items-center gap-3 rounded-lg bg-green-50" style={{padding: "3px 10px", marginTop: 10}}>
              <span className="text-2xl">📑</span>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {file.name}
                </p>

                <p className="text-xs text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={convertToExcel}
            disabled={!file || loading}
            className="flex-1 rounded-full bg-red-600 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 text-white" style={{padding: "4px 12px", marginTop: 10}}
          >
            {loading ? "Converting PDF..." : "Convert to Excel"}
          </button>

          {message && (
            <p
              role="status"
              className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700" style={{padding: "4px 12px", marginTop: 10}}
            >
              {message}
            </p>
          )}
        </section>

        <p className="mt-5 text-center text-sm leading-6 text-slate-500">
          Note: This version extracts selectable PDF text into spreadsheet
          rows. It does not preserve the original table layout exactly,
          and scanned PDFs require OCR.
        </p>
      </div>
    </main>
  );
}

export default PdfToExcel;