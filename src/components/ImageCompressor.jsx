import { useEffect, useState } from "react";

function ImageCompressor() {
  const [file, setFile] = useState(null);

  const [originalPreview, setOriginalPreview] = useState("");
  const [compressedPreview, setCompressedPreview] = useState("");

  const [quality, setQuality] = useState(0.7);

  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);

  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // --------------------------------
  // Format file size
  // --------------------------------
  const formatFileSize = (bytes) => {
    if (!bytes) {
      return "0 KB";
    }

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // --------------------------------
  // Process selected file
  // --------------------------------
  const processFile = (selectedFile) => {
    setError("");
    setStatus("");
    setCompressedPreview("");
    setCompressedSize(0);

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const previewURL = URL.createObjectURL(selectedFile);

    setFile(selectedFile);
    setOriginalPreview(previewURL);
    setOriginalSize(selectedFile.size);
  };

  // --------------------------------
  // File input
  // --------------------------------
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    processFile(selectedFile);
  };

  // --------------------------------
  // Drag over
  // --------------------------------
  const handleDragOver = (event) => {
    event.preventDefault();

    setIsDragging(true);
  };

  // --------------------------------
  // Drag leave
  // --------------------------------
  const handleDragLeave = () => {
    setIsDragging(false);
  };

  // --------------------------------
  // Drop
  // --------------------------------
  const handleDrop = (event) => {
    event.preventDefault();

    setIsDragging(false);

    const droppedFile = event.dataTransfer.files[0];

    processFile(droppedFile);
  };

  // --------------------------------
  // Compress image
  // --------------------------------
  const compressImage = () => {
    if (!file) {
      setError("Please upload an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setStatus("Compressing image...");

    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");

      canvas.width = image.width;
      canvas.height = image.height;

      const context = canvas.getContext("2d");

      /*
        Draw original image onto canvas.
      */
      context.drawImage(
        image,
        0,
        0,
        image.width,
        image.height
      );

      /*
        Convert image into WebP.

        WebP generally gives good compression
        while maintaining image quality.
      */
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setError("Image compression failed.");
            setLoading(false);
            setStatus("");
            return;
          }

          const compressedURL = URL.createObjectURL(blob);

          setCompressedPreview(compressedURL);
          setCompressedSize(blob.size);

          setLoading(false);
          setStatus("Image compressed successfully.");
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

  // --------------------------------
  // Calculate saved percentage
  // --------------------------------
  const getSavedPercentage = () => {
    if (!originalSize || !compressedSize) {
      return 0;
    }

    const saved =
      ((originalSize - compressedSize) / originalSize) * 100;

    return Math.max(0, saved);
  };

  // --------------------------------
  // Download compressed image
  // --------------------------------
  const downloadCompressed = () => {
    if (!compressedPreview) {
      return;
    }

    const link = document.createElement("a");

    link.href = compressedPreview;

    link.download = "toolzhub-compressed.webp";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
  };

  // --------------------------------
  // Reset
  // --------------------------------
  const resetTool = () => {
    setFile(null);

    setOriginalPreview("");
    setCompressedPreview("");

    setQuality(0.7);

    setOriginalSize(0);
    setCompressedSize(0);

    setLoading(false);
    setIsDragging(false);

    setError("");
    setStatus("");
  };

  // --------------------------------
  // Cleanup object URLs
  // --------------------------------
  useEffect(() => {
    return () => {
      if (originalPreview) {
        URL.revokeObjectURL(originalPreview);
      }

      if (compressedPreview) {
        URL.revokeObjectURL(compressedPreview);
      }
    };
  }, [originalPreview, compressedPreview]);

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
      <div className="w-full flex flex-col items-center justify-center gap-9">

        {/* -------------------------------- */}
        {/* Header */}
        {/* -------------------------------- */}

<div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            📦
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            Image Compressor
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Reduce image file size while maintaining
            the best possible quality.
          </p>

        </div>

        {/* -------------------------------- */}
        {/* Upload Area */}
        {/* -------------------------------- */}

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
              Drop your image here
            </h2>

            <p className="text-sm text-slate-500" style={{marginTop: "4px"}}>
              or choose an image from your computer
            </p>

            <label className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700" style={{ padding: "6px 12px ", marginTop:"4px"}}>

              Choose Image

              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

            </label>

            <p className="text-xs text-slate-400" style={{marginTop: "5px"}}>
              JPG, PNG, WebP and other common image formats
            </p>

          </div>
        )}

        {/* -------------------------------- */}
        {/* Main Tool */}
        {/* -------------------------------- */}

        {file && (
          <div className="space-y-6">

            {/* -------------------------------- */}
            {/* Image Preview */}
            {/* -------------------------------- */}

            <div className="grid gap-6 md:grid-cols-2">

              {/* Original */}

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px"}}>

                <div className="flex items-center justify-between" style={{marginBottom: "8px"}}>

                  <h2 className="font-bold text-slate-900">
                    Original Image
                  </h2>

                  <span className="rounded-full text-xs font-medium text-slate-500">
                    ORIGINAL
                  </span>

                </div>

                <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl bg-slate-100">

                  <img
                    src={originalPreview}
                    alt="Original"
                    className="max-h-[400px] max-w-full object-contain"
                  />

                </div>

                <div className=" truncate text-sm text-slate-500" style={{marginTop: "5px"}}>

                  <span className="text-sm text-slate-500" style={{marginRight: "5px"}}>
                    File size
                  </span>

                  <span className="font-bold text-slate-900">
                    {formatFileSize(originalSize)}
                  </span>

                </div>

              </div>

              {/* Compressed */}

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px"}}>

                <div className="flex items-center justify-between" style={{marginBottom: "8px"}}>

                  <h2 className="font-bold text-slate-900">
                    Compressed Image
                  </h2>

                  <span className="text-xs font-medium text-blue-600">
                    COMPRESSED
                  </span>

                </div>

                <div className="flex min-h-[400px] items-center justify-center overflow-hidden rounded-xl bg-slate-100">

                  {compressedPreview ? (
                    <img
                      src={compressedPreview}
                      alt="Compressed"
                      className="max-h-[400px] max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-400">

                      <div className="text-4xl">
                        📦
                      </div>

                      <p className="mt-3 text-sm">
                        Compressed image will appear here
                      </p>

                    </div>
                  )}

                </div>

                <div className="mt-4 flex items-center justify-between">

                  <span className="text-sm text-slate-500">
                    File size
                  </span>

                  <span className="font-bold text-slate-900">
                    {compressedSize
                      ? formatFileSize(compressedSize)
                      : "--"}
                  </span>

                </div>

              </div>

            </div>

            {/* -------------------------------- */}
            {/* Compression Settings */}
            {/* -------------------------------- */}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px", marginTop: "20px"}}>

              <div className="flex items-center justify-between">

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Compression Quality
                  </h2>

                  <p className="text-sm text-slate-500">
                    Lower quality creates smaller files.
                  </p>
                </div>

                <span className="text-lg font-bold text-green-600">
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
                className="mt-6 w-full accent-red-600"
              />

              <div className=" flex justify-between text-xs text-slate-400">

                <span>
                  Maximum compression
                </span>

                <span>
                  Maximum quality
                </span>

              </div>

            </div>

            {/* -------------------------------- */}
            {/* Compression Result */}
            {/* -------------------------------- */}

            {compressedPreview && (
              <div className="rounded-2xl border border-green-200 bg-green-50" style={{padding: "0px 24px", marginTop: "10px"}}>

                <div className="grid gap-5 sm:grid-cols-3">

                  <div>
                    <p className="text-sm text-slate-500">
                      Original
                    </p>

                    <p className="mt-1 text-xl font-bold text-red-500">
                      {formatFileSize(originalSize)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Compressed
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {formatFileSize(compressedSize)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Space Saved
                    </p>

                    <p className="mt-1 text-xl font-bold text-green-600">
                      {getSavedPercentage().toFixed(1)}%
                    </p>
                  </div>

                </div>

              </div>
            )}

            {/* -------------------------------- */}
            {/* Error */}
            {/* -------------------------------- */}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                ❌ {error}
              </div>
            )}

            {/* -------------------------------- */}
            {/* Status */}
            {/* -------------------------------- */}

            {status && !error && (
              <div className="rounded-full border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-600" style={{padding: "6px 12px", marginTop: "10px"}}>

                {loading ? "⏳ " : "✅ "}

                {status}

              </div>
            )}

            {/* -------------------------------- */}
            {/* Buttons */}
            {/* -------------------------------- */}

            <div className="flex flex-wrap justify-center gap-3"  style={{margin: "10px"}}>

              <button
                onClick={compressImage}
                disabled={loading}
                className="rounded-full bg-red-600 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60" style={{padding: "6px 12px"}}
              >

                {loading
                  ? "Compressing..."
                  : "Compress Image"}

              </button>

              {compressedPreview && (
                <button
                  onClick={downloadCompressed}
                  className="rounded-full bg-green-700 font-semibold text-white transition hover:bg-slate-800" style={{padding: "6px 12px"}}
                >
                  Download Compressed Image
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

        {/* -------------------------------- */}
        {/* Error before upload */}
        {/* -------------------------------- */}

        {!file && error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
            ❌ {error}
          </div>
        )}

        {/* -------------------------------- */}
        {/* Privacy */}
        {/* -------------------------------- */}

 <div className="mt-12 rounded-full border border-red-100 bg-red-50" style={{padding: "6px 20px"}}>
          <p className="text-sm leading-6 text-slate-600">
            🔒 Your image is compressed directly in your browser.
            It is not uploaded to a server.
          </p>

        </div>

      </div>

    </main>
  );
}

export default ImageCompressor;