import { useEffect, useState } from "react";

function JpgToWebp() {
  const [file, setFile] = useState(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [webpPreview, setWebpPreview] = useState("");

  const [quality, setQuality] = useState(0.9);

  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // -----------------------------
  // File select
  // -----------------------------
  const processFile = (selectedFile) => {
    setError("");
    setStatus("");
    setWebpPreview("");

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/jpeg")) {
      setError("Please select a JPG/JPEG image.");
      return;
    }

    const previewURL = URL.createObjectURL(selectedFile);

    setFile(selectedFile);
    setOriginalPreview(previewURL);
  };

  // -----------------------------
  // File input
  // -----------------------------
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    processFile(selectedFile);
  };

  // -----------------------------
  // Drag events
  // -----------------------------
  const handleDragOver = (event) => {
    event.preventDefault();

    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();

    setIsDragging(false);

    const droppedFile = event.dataTransfer.files[0];

    processFile(droppedFile);
  };

  // -----------------------------
  // Convert JPG → WebP
  // -----------------------------
  const convertToWebp = () => {
    if (!file) {
      setError("Please upload a JPG image first.");
      return;
    }

    setLoading(true);
    setError("");
    setStatus("Converting image...");

    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");

      canvas.width = image.width;
      canvas.height = image.height;

      const context = canvas.getContext("2d");

      context.drawImage(
        image,
        0,
        0,
        image.width,
        image.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setError("Image conversion failed.");
            setLoading(false);
            setStatus("");
            return;
          }

          const webpURL = URL.createObjectURL(blob);

          setWebpPreview(webpURL);

          setLoading(false);
          setStatus("Conversion completed successfully.");
        },
        "image/webp",
        quality
      );
    };

    image.onerror = () => {
      setError("Unable to read the image.");
      setLoading(false);
      setStatus("");
    };

    image.src = originalPreview;
  };

  // -----------------------------
  // Download WebP
  // -----------------------------
  const downloadWebp = () => {
    if (!webpPreview) {
      return;
    }

    const link = document.createElement("a");

    link.href = webpPreview;
    link.download = "toolzhub-image.webp";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
  };

  // -----------------------------
  // Reset
  // -----------------------------
  const resetTool = () => {
    setFile(null);
    setOriginalPreview("");
    setWebpPreview("");
    setError("");
    setStatus("");
    setLoading(false);
    setQuality(0.9);
  };

  // -----------------------------
  // Cleanup preview URLs
  // -----------------------------
  useEffect(() => {
    return () => {
      if (originalPreview) {
        URL.revokeObjectURL(originalPreview);
      }

      if (webpPreview) {
        URL.revokeObjectURL(webpPreview);
      }
    };
  }, [originalPreview, webpPreview]);

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
      <div className="w-full flex flex-col items-center justify-center gap-9">

        {/* Header */}
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🌐
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            JPG to WebP
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Convert JPG images into optimized WebP files
            directly in your browser.
          </p>

        </div>

        {/* Upload */}
        {!file && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10 ${
              isDragging
                ? "border-blue-500 bg-blue-50"
              : "border-slate-300 bg-slate-50 hover:border-red-500 hover:bg-red-50"
            }`}style={{padding: "10px"}}
          >

            <div className="text-5xl">
              📤
            </div>

            <h2 className="text-xl font-bold text-slate-800" style={{marginTop: "10px"}}>
              Drop your JPG image here
            </h2>

            <p className="text-sm text-slate-500" style={{marginTop: "4px"}}>
              or choose an image from your computer
            </p>

              <label className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700" style={{ padding: "6px 12px ", marginTop:"4px"}}>
              Choose JPG Image

              <input
                type="file"
                accept="image/jpeg"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <p className=" text-xs text-slate-400" style={{marginTop: "5px"}}>
              Supported format: JPG / JPEG
            </p>

          </div>
        )}

        {/* Preview Section */}
        {file && (
          <div className="space-y-6">

            <div className="grid gap-6 md:grid-cols-2">

              {/* Original */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px"}}>

                <div className=" flex items-center justify-between" style={{marginBottom: "8px"}}>
                  <h2 className="font-bold text-slate-900">
                    Original JPG
                  </h2>

                  <span className="text-xs font-medium text-slate-500"> 
                    JPG
                  </span>
                </div>

                <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                  <img
                    src={originalPreview}
                    alt="Original JPG"
                    className="max-h-[400px] max-w-full object-contain"
                  />
                </div>

                <p className=" truncate text-sm text-slate-500" style={{marginTop: "5px"}}>
                  {file.name}
                </p>

              </div>

              {/* WebP */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px"}}>

                <div className="flex items-center justify-between" style={{marginBottom: "8px"}}>
                  <h2 className="font-bold text-slate-900">
                    WebP Result
                  </h2>

                  <span className="text-xs font-medium text-blue-600">
                    WEBP
                  </span>
                </div>

                <div className="flex min-h-[400px] items-center justify-center overflow-hidden rounded-xl bg-slate-100">

                  {webpPreview ? (
                    <img
                      src={webpPreview}
                      alt="Converted WebP"
                      className="max-h-[400px] max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-400">
                      <div className="text-4xl">
                        🖼️
                      </div>

                      <p className="mt-3 text-sm">
                        Converted image will appear here
                      </p>
                    </div>
                  )}

                </div>

              </div>

            </div>

            {/* Settings */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px", marginTop: "20px"}}>

              <h2 className="text-lg font-bold text-slate-900">
                WebP Settings
              </h2>

              <div className="mt-5">

                <div className="flex items-center justify-between">

                  <label className="text-sm font-semibold text-slate-400">
                    Quality
                  </label>

                  <span className="text-sm font-bold text-green-600">
                    {Math.round(quality * 100)}%
                  </span>

                </div>

                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={quality}
                  onChange={(event) =>
                    setQuality(Number(event.target.value))
                  }
                  className="mt-4 w-full accent-red-600"
                />

                <div className="mt-2 flex justify-between text-xs text-slate-400">
                  <span>Smaller file</span>
                  <span>Better quality</span>
                </div>

              </div>

            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                ❌ {error}
              </div>
            )}

            {/* Status */}
            {status && !error && (
              <div className="rounded-full border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-600" style={{padding: "6px 12px", marginTop: "10px"}}>
                {loading ? "⏳ " : "✅ "}
                {status}
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-wrap justify-center gap-3" style={{marginTop: "10px"}}>

              <button
                onClick={convertToWebp}
                disabled={loading}
                className="rounded-full bg-red-600 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60" style={{padding: "6px 12px"}}
              >
                {loading
                  ? "Converting..."
                  : "Convert to WebP"}
              </button>

              {webpPreview && (
                <button
                  onClick={downloadWebp}
                  className="rounded-full bg-green-700 font-semibold text-white transition hover:bg-slate-800" style={{padding: "6px 12px"}}
                >
                  Download WebP
                </button>
              )}

              <button
                onClick={resetTool}
                className="rounded-full border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-50"style={{padding: "6px 12px"}}
              >
                Reset
              </button>

            </div>

          </div>
        )}

        {/* Error before upload */}
        {!file && error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
            ❌ {error}
          </div>
        )}

        {/* Privacy note */}
 <div className="mt-12 rounded-full border border-red-100 bg-red-50" style={{padding: "6px 20px"}}>
          <p className="text-sm leading-6 text-slate-600">
            🔒 Your image is processed directly in your browser.
            It is not uploaded to a server.
          </p>
        </div>

      </div>
    </main>
  );
}

export default JpgToWebp;