
import { useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { createWorker } from "tesseract.js";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
} from "docx";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function PdfToWord() {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState("eng");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(event) {
    const selected = event.target.files?.[0];

    setFile(null);
    setError("");
    setProgress("");

    if (!selected) return;

    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  async function convertToWord() {
    if (!file) {
      setError("Please upload a PDF file first.");
      return;
    }

    setLoading(true);
    setError("");
    setProgress("Opening PDF...");

    let ocrWorker = null;

    try {
      const buffer = await file.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
      }).promise;

      const wordParagraphs = [];
      let ocrUsed = false;

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        setProgress(
          `Reading page ${pageNumber} of ${pdf.numPages}...`
        );

        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const extractedText = content.items
          .filter((item) => "str" in item)
          .map((item) => item.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        let finalText = extractedText;

        // If the page has little or no selectable text, use OCR.
        if (extractedText.length < 20) {
          ocrUsed = true;

          setProgress(
            `Scanned page detected. Preparing OCR for page ${pageNumber}...`
          );

          if (!ocrWorker) {
            ocrWorker = await createWorker(language);
          }

          const viewport = page.getViewport({ scale: 2 });
          const canvas = window.document.createElement("canvas");
          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error("Could not create a canvas for OCR.");
          }

          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);

          await page.render({
            canvasContext: context,
            viewport,
          }).promise;

          setProgress(
            `OCR is reading page ${pageNumber} of ${pdf.numPages}...`
          );

          const result = await ocrWorker.recognize(canvas);
          finalText = result.data.text.trim();

          canvas.width = 0;
          canvas.height = 0;
        }

        wordParagraphs.push(
          new Paragraph({
            text: `Page ${pageNumber}`,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          })
        );

        if (finalText) {
          const lines = finalText
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

          for (const line of lines) {
            wordParagraphs.push(
              new Paragraph({
                children: [new TextRun(line)],
                spacing: { after: 100 },
              })
            );
          }
        } else {
          wordParagraphs.push(
            new Paragraph({
              children: [
                new TextRun(
                  "[No readable text found on this page.]"
                ),
              ],
            })
          );
        }
      }

      setProgress("Creating editable Word document...");

      const wordDocument = new Document({
        sections: [
          {
            properties: {},
            children: wordParagraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(wordDocument);
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      link.href = url;
      link.download = `${file.name.replace(/\.pdf$/i, "")}.docx`;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setProgress(
        ocrUsed
          ? "Conversion complete! OCR was used for pages with little or no selectable text."
          : "Conversion complete! The Word document is downloading."
      );
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Conversion failed. Try another PDF or OCR language."
      );
      setProgress("");
    } finally {
      if (ocrWorker) {
        try {
          await ocrWorker.terminate();
        } catch (workerError) {
          console.error("Could not stop OCR worker:", workerError);
        }
      }

      setLoading(false);
    }
  }

  function clearFile() {
    setFile(null);
    setError("");
    setProgress("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return ( 
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <header className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            📝
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            PDF to Word with OCR
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Extract text from regular and scanned PDFs and
            convert it into an editable Word document.
          </p>
        </header>

        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          <label
            htmlFor="pdf-upload"
            className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
          >
            Upload your PDF
          </label>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className="text-4xl">📄</div>

            <p className="mb-2 font-medium">
              {file ? file.name : "Choose a PDF file"}
            </p>

            <p className="text-sm text-slate-500" style={{ marginTop: "4px" }}>
              Select a PDF from your computer.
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
              id="pdf-upload"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className=" block w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-green-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-green-700"
            />
          </div>

          {file && (
            <div className="mx-auto max-w-full break-words text-sm text-slate-600" style={{marginTop: "10px", color: "green"}}>
              <p className="font-semibold text-emerald-400">
                ✓ PDF selected
              </p>
              <p className="mt-1 break-all text-sm text-slate-400">
                {file.name}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}

          <div style={{margin: 10}}>
            <label
              htmlFor="ocr-language"
              className=" block text-sm font-medium text-black-300"
            >
              OCR language
            </label>

            <select
              id="ocr-language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              disabled={loading}
              className="w-full rounded-full border border-slate-700 outline-none focus:border-blue-500 disabled:opacity-50" style={{padding: "4px 12px"}}
            >
              <option value="eng">English</option>
              <option value="hin">Hindi</option>
              <option value="eng+hin">English + Hindi</option>
            </select>

            <p className="text-xs leading-5 text-slate-400" style={{marginTop: 10}}>
              OCR language data may need to download the first time.
              Choose the language used in your scanned document.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={convertToWord}
              disabled={!file || loading}
              className="flex-1 rounded-full bg-red-600 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 text-white" style={{padding: "4px 12px"}}
            >
              {loading ? "Converting..." : "Convert to Word"}
            </button>

            <button
              type="button"
              onClick={clearFile}
              disabled={loading}
              className="rounded-full border border-slate-700 font-semibold hover:bg-slate-800 disabled:opacity-50 hover:text-white" style={{padding: "4px 12px"}}
            >
              Clear
            </button>
          </div>

          {loading && (
            <div className="h-2 overflow-hidden rounded-full bg-red-600" style={{marginTop: 10, padding:4}}>
              <div className="h-full w-2/3 animate-pulse rounded-full bg-blue-500" />
            </div>
          )}

          {progress && (
            <p
              role="status"
              className=" rounded-full border border-emerald-500/30 bg-emerald-500/10 text-sm text-emerald-300" style={{marginTop: 10, padding:4}}
            >
              {progress}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
            >
              {error}
            </p>
          )}
        </section>

        <div className="rounded border border-amber-500/20 bg-amber-500/5 " style={{padding: "4px 12px"}}>
          <h2 className=" font-semibold text-amber-300">
            Important limitations
          </h2>

          <ul className="list-disc space-y-2 text-sm leading-6 text-slate-700"style={{padding: "4px 12px"}}>
            <li>
              OCR reads scanned pages, but accuracy depends on
              image quality, handwriting, and language.
            </li>
            <li>
              This creates editable text, not an exact copy of
              the PDF's original layout, images, or tables.
            </li>
            <li>
              OCR language data may download from the internet
              on first use. Conversion runs in your browser.
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
