import { useRef, useState } from "react";
import { createPdfToolkit } from "pdfstudio";
import { Link } from "react-router-dom";

function UnlockPdf() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setMessage("");
    setSuccess(false);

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

  const unlockPdf = async () => {
    setMessage("");
    setSuccess(false);

    if (!file) {
      setMessage("Please select a PDF file first.");
      return;
    }

    if (!password) {
      setMessage("Please enter the PDF password.");
      return;
    }

    setLoading(true);

    try {
      const pdf = await createPdfToolkit();

      const unlockedPdf = await pdf.unlock(file, {
        password: password,
      });

      const blob = new Blob([unlockedPdf], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;

      const originalName = file.name.replace(/\.pdf$/i, "");

      link.download = `${originalName}-unlocked.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setSuccess(true);
      setMessage("PDF unlocked successfully and downloaded.");
    } catch (error) {
      console.error("Unlock PDF error:", error);

      if (error?.name === "PdfPasswordError") {
        setMessage("Incorrect PDF password. Please try again.");
      } else {
        setMessage(
          error?.message ||
            "Unable to unlock this PDF. Please make sure the PDF is valid and password protected.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🔓
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            Unlock PDF
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Remove the password from a protected PDF.
          </p>
        </div>

        {/* Main Tool */}
        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          {/* Upload */}
          <label
            htmlFor="pdf-file"
            className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
          >
            Select your protected PDF
          </label>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className="text-4xl">🔐</div>

            <p className="mb-2 font-medium text-slate-800">
              Choose a password-protected PDF
            </p>

            <p className="mb-5 text-sm text-slate-500">PDF files only</p>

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

          {/* Selected File */}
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

          {/* Password */}
          <div className="mt-6">
            <label
              htmlFor="pdf-password"
              className="block text-sm font-semibold text-slate-800" style={{margin: 6}}
            >
              PDF Password
            </label>

            <div className="relative">
              <input
                id="pdf-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter PDF password"
                className="w-full rounded-full border border-slate-300 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "4px 12px"}}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xl text-slate-500 hover:text-green-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Unlock Button */}
          <button
            type="button"
            onClick={unlockPdf}
            disabled={!file || loading}
            className=" w-fit rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300" style={{padding: "4px 12px", margin: 10}}
          >
            {loading ? "Unlocking PDF..." : "🔓 Unlock PDF"}
          </button>

          {/* Message */}
          {message && (
            <p
              role="status"
              className={`mt-4 rounded-lg p-3 text-sm ${
                success
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          )}
        </section>

        {/* Privacy */}
        <div className="mt-5 rounded-full border border-slate-200 bg-white p-4 text-center">
          <p className="text-sm leading-6 text-slate-500"  style={{padding: "4px 12px", margin: 10}}>
            🔐 Your PDF and password are processed locally in your browser.
          </p>
        </div>

        {/* Continue Section */}
        {success && (
          <section className="mt-10">
            <div className="mb-5 text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
                Continue to...
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                More PDF Tools
              </h2>

              <p className="text-sm text-slate-500" style={{marginBottom: 5}}>
                Need to do something else with your PDF?
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {/* Merge */}
              <Link
                to="/tools/pdf/merge"
                className="group rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md" style={{padding: 10}}
                >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-2xl transition group-hover:bg-blue-600" >
                  🔗
                </div>

                <h3 className="font-bold text-slate-900">Merge PDF</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Combine multiple PDFs into one file.
                </p>
              </Link>

              {/* Split */}
              <Link
                to="/tools/pdf/split"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-md" style={{padding: 10}}
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-2xl transition group-hover:bg-orange-600">
                  ✂️
                </div>

                <h3 className="font-bold text-slate-900">Split PDF</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Split your PDF into separate files.
                </p>
              </Link>

              {/* Compress */}
              <Link
                to="/tools/pdf/compress"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-purple-200 hover:shadow-md" style={{padding: 10}}
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-2xl transition group-hover:bg-purple-600">
                  📦
                </div>

                <h3 className="font-bold text-slate-900">Compress PDF</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Reduce PDF file size easily.
                </p>
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default UnlockPdf;
