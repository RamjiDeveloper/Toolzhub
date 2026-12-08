import { useEffect, useState } from "react";

function ImageResizer() {
  const [file, setFile] = useState(null);

  const [originalPreview, setOriginalPreview] = useState("");
  const [resizedPreview, setResizedPreview] = useState("");

  const [originalWidth, setOriginalWidth] = useState(0);
  const [originalHeight, setOriginalHeight] = useState(0);

  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");

  const [lockRatio, setLockRatio] = useState(true);

  const [resizeMode, setResizeMode] = useState("custom");
  const [percentage, setPercentage] = useState(50);

  const [format, setFormat] = useState("image/jpeg");
  const [quality, setQuality] = useState(0.9);

  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // --------------------------------
  // File process
  // --------------------------------

  const processFile = (selectedFile) => {
    setError("");
    setStatus("");
    setResizedPreview("");

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const previewURL = URL.createObjectURL(selectedFile);

    const image = new Image();

    image.onload = () => {
      setFile(selectedFile);

      setOriginalPreview(previewURL);

      setOriginalWidth(image.width);
      setOriginalHeight(image.height);

      setWidth(image.width);
      setHeight(image.height);
    };

    image.onerror = () => {
      URL.revokeObjectURL(previewURL);

      setError("Unable to read the image.");
    };

    image.src = previewURL;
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
  // Width change
  // --------------------------------

  const handleWidthChange = (event) => {
    const newWidth = Number(event.target.value);

    setWidth(newWidth);

    if (
      lockRatio &&
      originalWidth &&
      originalHeight &&
      newWidth
    ) {
      const ratio = originalHeight / originalWidth;

      const newHeight = Math.round(newWidth * ratio);

      setHeight(newHeight);
    }
  };

  // --------------------------------
  // Height change
  // --------------------------------

  const handleHeightChange = (event) => {
    const newHeight = Number(event.target.value);

    setHeight(newHeight);

    if (
      lockRatio &&
      originalWidth &&
      originalHeight &&
      newHeight
    ) {
      const ratio = originalWidth / originalHeight;

      const newWidth = Math.round(newHeight * ratio);

      setWidth(newWidth);
    }
  };

  // --------------------------------
  // Percentage resize
  // --------------------------------

  const applyPercentage = (value) => {
    const newWidth = Math.round(
      originalWidth * (value / 100)
    );

    const newHeight = Math.round(
      originalHeight * (value / 100)
    );

    setWidth(newWidth);
    setHeight(newHeight);
  };

  // --------------------------------
  // Resize image
  // --------------------------------

  const resizeImage = () => {
    if (!file) {
      setError("Please upload an image first.");
      return;
    }

    let targetWidth = Number(width);
    let targetHeight = Number(height);

    if (resizeMode === "percentage") {
      targetWidth = Math.round(
        originalWidth * (percentage / 100)
      );

      targetHeight = Math.round(
        originalHeight * (percentage / 100)
      );
    }

    if (!targetWidth || !targetHeight) {
      setError("Please enter valid width and height.");
      return;
    }

    if (targetWidth < 1 || targetHeight < 1) {
      setError("Width and height must be greater than 0.");
      return;
    }

    if (targetWidth > 10000 || targetHeight > 10000) {
      setError("Maximum supported dimension is 10000 pixels.");
      return;
    }

    setLoading(true);
    setError("");
    setStatus("Resizing image...");

    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const context = canvas.getContext("2d");

      /*
        White background is needed for JPEG.

        PNG/WebP can preserve transparency.
      */

      if (format === "image/jpeg") {
        context.fillStyle = "#ffffff";

        context.fillRect(
          0,
          0,
          targetWidth,
          targetHeight
        );
      }

      context.drawImage(
        image,
        0,
        0,
        targetWidth,
        targetHeight
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setError("Image resizing failed.");

            setLoading(false);
            setStatus("");

            return;
          }

          const resizedURL = URL.createObjectURL(blob);

          setResizedPreview(resizedURL);

          setLoading(false);

          setStatus(
            "Image resized successfully."
          );
        },
        format,
        quality
      );
    };

    image.onerror = () => {
      setError("Unable to process the image.");

      setLoading(false);
      setStatus("");
    };

    image.src = originalPreview;
  };

  // --------------------------------
  // Download
  // --------------------------------

  const downloadImage = () => {
    if (!resizedPreview) {
      return;
    }

    const extension =
      format === "image/png"
        ? "png"
        : format === "image/webp"
          ? "webp"
          : "jpg";

    const link = document.createElement("a");

    link.href = resizedPreview;

    link.download = `toolzhub-resized.${extension}`;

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
    setResizedPreview("");

    setOriginalWidth(0);
    setOriginalHeight(0);

    setWidth("");
    setHeight("");

    setLockRatio(true);

    setResizeMode("custom");

    setPercentage(50);

    setFormat("image/jpeg");

    setQuality(0.9);

    setLoading(false);
    setIsDragging(false);

    setError("");
    setStatus("");
  };

  // --------------------------------
  // Cleanup
  // --------------------------------

  useEffect(() => {
    return () => {
      if (originalPreview) {
        URL.revokeObjectURL(originalPreview);
      }

      if (resizedPreview) {
        URL.revokeObjectURL(resizedPreview);
      }
    };
  }, [originalPreview, resizedPreview]);

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
          <div className="w-full flex flex-col items-center justify-center gap-9">

        {/* ================================ */}
        {/* Header */}
        {/* ================================ */}

       <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            📐
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            Image Resizer
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Resize your images to any custom dimension
            while keeping complete control over quality.
          </p>

        </div>

        {/* ================================ */}
        {/* Upload */}
        {/* ================================ */}

        {!file && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10${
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

        {/* ================================ */}
        {/* Main */}
        {/* ================================ */}

        {file && (
          <div className="space-y-6">

            {/* ================================ */}
            {/* Preview */}
            {/* ================================ */}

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
                    Dimensions
                  </span>

                  <span className="font-bold text-slate-900">
                    {originalWidth} × {originalHeight}px
                  </span>

                </div>

              </div>

              {/* Resized */}

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px"}}>

                <div className="flex items-center justify-between" style={{marginBottom: "8px"}}>

                  <h2 className="font-bold text-slate-900">
                    Resized Image
                  </h2>

                  <span className="text-xs font-medium text-blue-600">
                    RESULT
                  </span>

                </div>

                <div className="flex min-h-[400px] items-center justify-center overflow-hidden rounded-xl bg-slate-100">

                  {resizedPreview ? (
                    <img
                      src={resizedPreview}
                      alt="Resized"
                      className="max-h-[400px] max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-400">

                      <div className="text-4xl">
                        📐
                      </div>

                      <p className="mt-3 text-sm">
                        Resized image will appear here
                      </p>

                    </div>
                  )}

                </div>

                {resizedPreview && (
                  <div className="mt-4 flex items-center justify-between text-sm">

                    <span className="text-slate-500">
                      New dimensions
                    </span>

                    <span className="font-bold text-slate-900">
                      {width} × {height}px
                    </span>

                  </div>
                )}

              </div>

            </div>

            {/* ================================ */}
            {/* Resize Settings */}
            {/* ================================ */}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px", marginTop: "15px"}}>

              <h2 className="text-lg font-bold text-slate-700">
                Resize Settings
              </h2>

              {/* Mode */}

              <div className=" flex flex-wrap gap-3" style={{marginTop: "10px"}}>

                <button
                  onClick={() =>
                    setResizeMode("custom")
                  }
                  className={`rounded-full text-sm font-semibold transition ${
                    resizeMode === "custom"
                      ? "bg-red-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`} style={{padding: "4px 10px"}}
                >
                  Custom Size
                </button>

                <button
                  onClick={() => {
                    setResizeMode("percentage");
                    applyPercentage(percentage);
                  }}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    resizeMode === "percentage"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}style={{padding: "4px 10px"}}
                >
                  Percentage
                </button>

              </div>

              {/* Custom */}

              {resizeMode === "custom" && (
                <div style={{marginTop: "7px"}}>

                  <div className="grid gap-5 sm:grid-cols-2">

                    {/* Width */}

                    <div>

                      <label className="mb-2 block text-sm font-semibold text-slate-600">
                        Width (px)
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={width}
                        onChange={handleWidthChange}
                        className="w-full rounded-xl border border-slate-300 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "0px 10px"}}
                      />

                    </div>

                    {/* Height */}

                    <div>

                      <label className="mb-2 block text-sm font-semibold text-slate-600">
                        Height (px)
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={height}
                        onChange={handleHeightChange}
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "0px 10px"}}
                      />

                    </div>

                  </div>

                  {/* Ratio */}

                  <button
                    onClick={() =>
                      setLockRatio(!lockRatio)
                    }
                    className={` flex items-center gap-2 rounded-xl border text-sm font-semibold transition ${
                      lockRatio
                        ? "border-red-200 bg-red-50 text-red-600"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                    }`} style={{marginTop: "15px",padding: "2px 10px"}}
                  >

                    {lockRatio ? "🔒" : "🔓"}

                    {lockRatio
                      ? "Aspect Ratio Locked"
                      : "Aspect Ratio Unlocked"}

                  </button>

                </div>
              )}

              {/* Percentage */}

              {resizeMode === "percentage" && (
                <div className="mt-6">

                  <div className="flex items-center justify-between">

                    <label className="text-sm font-semibold text-slate-700">
                      Resize Percentage
                    </label>

                    <span className="font-bold text-red-600">
                      {percentage}%
                    </span>

                  </div>

                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={percentage}
                    onChange={(event) => {
                      const value = Number(
                        event.target.value
                      );

                      setPercentage(value);

                      applyPercentage(value);
                    }}
                    className="mt-4 w-full accent-red-600"
                  />

                  <div className="mt-2 flex justify-between text-xs text-slate-400">

                    <span>
                      10%
                    </span>

                    <span>
                      100%
                    </span>

                    <span>
                      200%
                    </span>

                  </div>

                </div>
              )}

            </div>

            {/* ================================ */}
            {/* Output Settings */}
            {/* ================================ */}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" style={{padding: "10px", marginTop: "15px"}}>

              <h2 className="text-lg font-bold text-slate-700">
                Output Settings
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">

                {/* Format */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-600">
                    Output Format
                  </label>

                  <select
                    value={format}
                    onChange={(event) =>
                      setFormat(event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" style={{padding: "3px 10px"}}
                  >

                    <option value="image/jpeg">
                      JPG
                    </option>

                    <option value="image/png">
                      PNG
                    </option>

                    <option value="image/webp">
                      WebP
                    </option>

                  </select>

                </div>

                {/* Quality */}

                <div>

                  <div className="flex items-center justify-between">

                    <label className="text-sm font-semibold text-slate-600">
                      Quality
                    </label>

                    <span className="font-bold text-green-600">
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
                      setQuality(
                        Number(event.target.value)
                      )
                    }
                    className="mt-4 w-full accent-red-600"
                  />

                </div>

              </div>

            </div>

            {/* ================================ */}
            {/* Error */}
            {/* ================================ */}

            {error && (
              <div className="rounded-full border border-red-200 bg-red-50 text-sm font-medium text-red-600" style={{padding: "3px 10px"}}>
                ❌ {error}
              </div>
            )}

            {/* ================================ */}
            {/* Status */}
            {/* ================================ */}

            {status && !error && (
              <div className="rounded-full border border-blue-200 bg-blue-50 text-sm font-medium text-blue-600" style={{padding: "3px 10px", marginTop: "10px"}}>

                {loading ? "⏳ " : "✅ "}

                {status}

              </div>
            )}

            {/* ================================ */}
            {/* Buttons */}
            {/* ================================ */}

            <div className="flex flex-wrap justify-center gap-3" style={{marginTop: "9px"}}>

              <button
                onClick={resizeImage}
                disabled={loading}
                className="rounded-full bg-red-600 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60" style={{padding: "6px 12px"}}
              >

                {loading
                  ? "Resizing..."
                  : "Resize Image"}

              </button>

              {resizedPreview && (
                <button
                  onClick={downloadImage}
                  className="rounded-full bg-slate-900 font-semibold text-white transition hover:bg-slate-800" style={{padding: "6px 12px"}}
                >
                  Download Image
                </button>
              )}

              <button
                onClick={resetTool}
                className="rounded-full border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-50" style={{padding: "6px 12px"}}
              >
                Reset
              </button>

            </div>

          </div>
        )}

        {/* ================================ */}
        {/* Error before upload */}
        {/* ================================ */}

        {!file && error && (
          <div className="mt-5 roufulled-xl border border-red-200 bg-red-50 text-sm font-medium text-red-600" style={{padding: "3px 10px"}}>
            ❌ {error}
          </div>
        )}

        {/* ================================ */}
        {/* Privacy */}
        {/* ================================ */}

 <div className="mt-12 rounded-full border border-red-100 bg-red-50" style={{padding: "6px 20px"}}>
          <p className="text-sm leading-6 text-slate-600">
            🔒 Your image is resized directly in your browser.
            It is not uploaded to a server.
          </p>

        </div>

      </div>

    </main>
  );
}

export default ImageResizer;