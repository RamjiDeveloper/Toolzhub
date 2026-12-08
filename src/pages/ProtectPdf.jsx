import { useRef, useState } from "react";
import { createPdfToolkit } from "pdfstudio";

function ProtectPdf() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

  const protectPdf = async () => {
    setMessage("");
    setSuccess(false);

    if (!file) {
      setMessage("Please select a PDF file first.");
      return;
    }

    if (!password) {
      setMessage("Please enter a password.");
      return;
    }

    if (password.length < 4) {
      setMessage("Password must contain at least 4 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const pdf = await createPdfToolkit();

      const protectedPdf = await pdf.lock(file, {
        userPassword: password,
      });

      const blob = new Blob([protectedPdf], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;

      const originalName = file.name.replace(/\.pdf$/i, "");

      link.download = `${originalName}-protected.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setSuccess(true);
      setMessage("PDF protected successfully and downloaded.");
    } catch (error) {
      console.error("Protect PDF error:", error);

      setMessage("Failed to protect the PDF. Please try another PDF file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🔒
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            Protect PDF
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Add a password to protect your PDF from unauthorized access.
          </p>
        </div>

        {/* Main Card */}
        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          {/* Upload */}
          <label
            htmlFor="pdf-file"
            className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
          >
            Select your PDF
          </label>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className="mb-3 text-4xl">📄</div>

            <p className="mb-2 font-medium text-slate-800">Choose a PDF file</p>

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
              Password
            </label>

            <div className="relative">
              <input
                id="pdf-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                className="w-full rounded-full border border-slate-300 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "4px 12px"}}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xl text-slate-500 hover:text-red-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mt-4">
            <label
              htmlFor="confirm-password"
              className="block text-sm font-semibold text-slate-800" style={{margin: 6}}
            >
              Confirm password
            </label>

            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter password"
              className="w-full rounded-full border border-slate-300 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "4px 12px"}}
            />
          </div>

          {/* Protect Button */}
          <button
            type="button"
            onClick={protectPdf}
            disabled={!file || loading}
            className=" w-fit rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300" style={{padding: "4px 12px", margin: 10}}
          >
            {loading ? "Protecting PDF..." : "🔒 Protect PDF"}
          </button>

          {/* Message */}
          {message && (
            <p
              role="status"
              className={`rounded-lg p-3 text-sm ${
                success
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          )}
        </section>

        {/* Privacy Note */}
        <div className="mt-5 rounded-full border border-slate-200 bg-white p-4 text-center">
          <p className="text-sm leading-6 text-slate-500" style={{padding: "4px 12px", margin: 10}}>
            🔐 Your PDF and password are processed locally in your browser. They
            are not uploaded to a server.
          </p>
        </div>
      </div>
    </main>
  );
}

export default ProtectPdf;
