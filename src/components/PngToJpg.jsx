import { useEffect, useState } from "react";
import * as imgly from "@imgly/background-removal";

function PngToJpg() {
  const [file, setFile] = useState(null);

  const [originalPreview, setOriginalPreview] = useState("");
  const [transparentPreview, setTransparentPreview] = useState("");
  const [convertedPreview, setConvertedPreview] = useState("");

  const [backgroundColor, setBackgroundColor] = useState("#3B82F6");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);

  const [isDragging, setIsDragging] = useState(false);

  // --------------------------------
  // Get removeBackground function
  // --------------------------------

  const removeBackgroundFunction =
    imgly.removeBackground || imgly.default;

  // --------------------------------
  // Process selected file
  // --------------------------------

  const processFile = (selectedFile) => {
    setError("");
    setTransparentPreview("");
    setConvertedPreview("");
    setProgress(0);

    if (!selectedFile) {
      return;
    }

    if (selectedFile.type !== "image/png") {
      setError("Please select a PNG image.");
      return;
    }

    setFile(selectedFile);

    const imageURL = URL.createObjectURL(selectedFile);

    setOriginalPreview(imageURL);
  };

  // --------------------------------
  // File input
  // --------------------------------

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    processFile(selectedFile);
  };

  // --------------------------------
  // Drag Over
  // --------------------------------

  const handleDragOver = (event) => {
    event.preventDefault();

    setIsDragging(true);
  };

  // --------------------------------
  // Drag Leave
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
  // Create JPG with background
  // --------------------------------

  const createJpg = async (transparentURL) => {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        try {
          const canvas = document.createElement("canvas");

          canvas.width = image.width;
          canvas.height = image.height;

          const context = canvas.getContext("2d");

          // Background color
          context.fillStyle = backgroundColor;

          context.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
          );

          // Person/object
          context.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
          );

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(
                  new Error("JPG conversion failed.")
                );

                return;
              }

              const jpgURL = URL.createObjectURL(blob);

              resolve(jpgURL);
            },
            "image/jpeg",
            0.95
          );
        } catch (error) {
          reject(error);
        }
      };

      image.onerror = () => {
        reject(
          new Error("Unable to process transparent image.")
        );
      };

      image.src = transparentURL;
    });
  };

  // --------------------------------
  // Remove background + convert JPG
  // --------------------------------

  const convertToJpg = async () => {
    if (!file) {
      setError("Please select a PNG image first.");

      return;
    }

    if (!removeBackgroundFunction) {
      setError(
        "Background removal module could not be loaded."
      );

      return;
    }

    try {
      setLoading(true);

      setError("");

      setProgress(0);

      setTransparentPreview("");

      setConvertedPreview("");

      // AI background removal
      const resultBlob =
        await removeBackgroundFunction(file, {
          progress: (key, current, total) => {
            if (total > 0) {
              const percentage = Math.round(
                (current / total) * 100
              );

              setProgress(percentage);
            }
          },
        });

      // Transparent PNG URL
      const transparentURL =
        URL.createObjectURL(resultBlob);

      setTransparentPreview(transparentURL);

      // Create JPG
      const jpgURL =
        await createJpg(transparentURL);

      setConvertedPreview(jpgURL);

      setProgress(100);
    } catch (error) {
      console.error(error);

      setError(
        "Background removal failed. Please try another PNG image."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // Change background color
  // --------------------------------

  useEffect(() => {
    if (!transparentPreview) {
      return;
    }

    const updateBackground = async () => {
      try {
        const jpgURL =
          await createJpg(transparentPreview);

        setConvertedPreview(jpgURL);
      } catch (error) {
        console.error(error);
      }
    };

    updateBackground();
  }, [backgroundColor, transparentPreview]);

  // --------------------------------
  // Reset
  // --------------------------------

  const resetTool = () => {
    setFile(null);

    setOriginalPreview("");

    setTransparentPreview("");

    setConvertedPreview("");

    setBackgroundColor("#3B82F6");

    setLoading(false);

    setError("");

    setProgress(0);

    setIsDragging(false);
  };

  // --------------------------------
  // Download
  // --------------------------------

  const downloadJpg = () => {
    if (!convertedPreview) {
      return;
    }

    const link = document.createElement("a");

    link.href = convertedPreview;

    link.download = "toolzhub-png-to-jpg.jpg";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>

      <div className="w-full flex flex-col items-center justify-center gap-9">

        {/* -------------------------------- */}
        {/* Heading */}
        {/* -------------------------------- */}

        <div className="text-center flex flex-col items-center justify-center gap-3.5">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🖼️
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            PNG to JPG Converter
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Convert PNG images to JPG and change the
            background to any color you want.
          </p>

        </div>

        {/* -------------------------------- */}
        {/* Main Card */}
        {/* -------------------------------- */}

        <div className="w-full lg:w-2/4 rounded-3xl border border-slate-200 bg-white shadow-lg sm:p-10">

          {/* -------------------------------- */}
          {/* Upload */}
          {/* -------------------------------- */}

          {!file && (

            <label
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-red-500 hover:bg-red-50 ${
                isDragging
                  ? "border-blue-600 bg-blue-100"
                  : "border-slate-300 bg-slate-50 hover:border-red-500 hover:bg-blue-50"
              }`}
              style={{padding: "10px"}}
            >

              <div className="text-5xl">
                {isDragging ? "📥" : "📤"}
              </div>

              <h2 className="text-xl font-bold text-slate-800" style={{marginTop: "10px"}}>

                {isDragging
                  ? "Drop Your PNG Here"
                  : "Upload PNG Image"}

              </h2>

              <p className="mt-2 text-sm text-slate-500">

                {isDragging
                  ? "Release your image to upload"
                  : "Only PNG images are supported"}

              </p>

              {!isDragging && (

                <span className=" rounded-full bg-red-600 font-semibold text-white" style={{padding: "6px 12px", marginTop: "10px"}}>
                  Choose PNG
                </span>

              )}

              <input
                type="file"
                accept="image/png"
                onChange={handleFileChange}
                className="hidden"
              />

            </label>

          )}

          {/* -------------------------------- */}
          {/* Error */}
          {/* -------------------------------- */}

          {error && (

            <div className=" rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600" style={{padding: "7px 12px"}}>
              {error}
            </div>

          )}

          {/* -------------------------------- */}
          {/* Image Area */}
          {/* -------------------------------- */}

          {file && originalPreview && (

            <>

              <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-6">

                {/* Original */}

                <div className="rounded-2xl border border-slate-200 bg-slate-50 " style={{padding: "10px"}}>

                  <h3 className=" font-bold text-slate-800" >
                    Original PNG
                  </h3>

                  <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl bg-white">

                    <img
                      src={originalPreview}
                      alt="Original PNG"
                      className="max-h-80 max-w-full object-contain"
                    />

                  </div>

                </div>

                {/* Transparent */}

                <div className="rounded-2xl border border-slate-200 bg-slate-50 " style={{padding: "10px"}}>

                  <h3 className="font-bold text-slate-800">
                    Background Removed
                  </h3>

                  <div
                    className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
                      backgroundSize: "24px 24px",
                      backgroundPosition:
                        "0 0, 0 12px, 12px -12px, -12px 0px",
                    }}
                  >

                    {transparentPreview ? (

                      <img
                        src={transparentPreview}
                        alt="Background removed"
                        className="max-h-80 max-w-full object-contain"
                      />

                    ) : (

                      <p className="text-sm text-slate-400">
                        AI removed image will appear here
                      </p>

                    )}

                  </div>

                </div>

                {/* Final JPG */}

                 <div className="rounded-2xl border border-slate-200 bg-slate-50 " style={{padding: "10px"}}>

                  <h3 className="font-bold text-slate-800">
                    Final JPG
                  </h3>

                  <div
                    className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl"
                    style={{
                      backgroundColor:
                        backgroundColor,
                    }}
                  >

                    {convertedPreview ? (

                      <img
                        src={convertedPreview}
                        alt="Converted JPG"
                        className="max-h-80 max-w-full object-contain"
                      />

                    ) : (

                      <p className="text-sm text-slate-400">
                        Your JPG will appear here
                      </p>

                    )}

                  </div>

                </div>

              </div>

              {/* -------------------------------- */}
              {/* Background Color */}
              {/* -------------------------------- */}

              <div className="rounded-2xl flex flex-col gap-2 border border-slate-200 bg-slate-50 " style={{padding:  "10px", margin: "20px"}}>

                <h3 className="text-lg font-bold text-slate-800">
                  Choose Background Color
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  The original background will be removed
                  and this color will be placed behind the
                  person.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4">

                  {/* Color Picker */}

                  <div className="flex items-center gap-3">

                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(event) =>
                        setBackgroundColor(
                          event.target.value
                        )
                      }
                      className="h-12 w-16 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                    />

                    <input
                      type="text"
                      value={backgroundColor}
                      onChange={(event) =>
                        setBackgroundColor(
                          event.target.value
                        )
                      }
                      className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm font-semibold uppercase text-slate-700 outline-none focus:border-blue-500"
                    />

                  </div>

                  {/* Quick Colors */}

                  <div className="flex flex-wrap gap-3">

                    {[
                      "#ffffff",
                      "#000000",
                      "#ef4444",
                      "#3b82f6",
                      "#22c55e",
                      "#facc15",
                      "#a855f7",
                      "#f97316",
                      "#ec4899",
                      "#64748b",
                    ].map((color) => (

                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          setBackgroundColor(color)
                        }
                        title={color}
                        className={`h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-slate-300 transition hover:scale-110 ${
                          backgroundColor === color
                            ? "scale-110 ring-2 ring-blue-600"
                            : ""
                        }`}
                        style={{
                          backgroundColor: color,
                        }}
                      />

                    ))}

                  </div>

                </div>

              </div>

              {/* -------------------------------- */}
              {/* Progress */}
              {/* -------------------------------- */}

              {loading && (

                <div style={{marginTop: "20px"}}>

                  <div className=" flex justify-between text-sm font-medium text-slate-600" style={{margin: "8px"}}>

                    <span>
                      Removing background...
                    </span>

                    <span>
                      {progress}%
                    </span>

                  </div>

                  <div className="overflow-hidden rounded-full bg-slate-200" style={{height: "12px"}}>

                    <div
                      className="h-full rounded-full bg-red-600 transition-all duration-300"
                      style={{
                        width: `${progress}%`,
                      }}
                    />

                  </div>

                  <p className=" text-center text-xs text-slate-400" style={{marginTop: "10px"}}>
                    The first run may take longer while
                    the AI model loads.
                  </p>

                </div>

              )}

              {/* -------------------------------- */}
              {/* Buttons */}
              {/* -------------------------------- */}

              <div className="flex flex-col justify-center gap-3 sm:flex-row" style={{paddingBottom: "10px"}}>

                <button
                  onClick={convertToJpg}
                  disabled={loading}
                  className="rounded-full bg-red-600 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60" style={{padding: "6px 12px"}}
                >

                  {loading
                    ? "Processing..."
                    : "Remove Background & Convert"}

                </button>

                {convertedPreview && (

                  <button
                    onClick={downloadJpg}
                    className="rounded-full bg-green-600 text-center font-semibold text-white transition hover:bg-green-700" style={{padding: "6px 12px"}}
                  >
                    Download JPG
                  </button>

                )}

                <button
                  onClick={resetTool}
                  className="rounded-full border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-100" style={{padding: "6px 12px"}}
                >
                  Reset
                </button>

              </div>

            </>

          )}

        </div>

        {/* -------------------------------- */}
        {/* Info */}
        {/* -------------------------------- */}

        <p className=" text-center text-sm text-slate-500" style={{marginTop: "20px"}}>
          Background removal is processed directly in
          your browser.
        </p>

      </div>

    </main>
  );
}

export default PngToJpg;