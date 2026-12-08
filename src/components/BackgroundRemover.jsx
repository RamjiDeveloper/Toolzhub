import { useState } from "react";
import { removeBackground } from "@imgly/background-removal";

function BackgroundRemover() {
  const [file, setFile] = useState(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [removedPreview, setRemovedPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);


//   drop down file uploaded
const [isDragging, setIsDragging] = useState(false);

const handleDrop = (event) => {
  event.preventDefault();

  setIsDragging(false);

  const droppedFile = event.dataTransfer.files[0];

  if (!droppedFile) {
    return;
  }

  if (!droppedFile.type.startsWith("image/")) {
    setError("Please drop an image file.");
    return;
  }

  setError("");
  setRemovedPreview("");
  setProgress(0);

  setFile(droppedFile);

  const previewURL = URL.createObjectURL(droppedFile);

  setOriginalPreview(previewURL);
};

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setError("");
    setRemovedPreview("");
    setProgress(0);

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setFile(selectedFile);

    const previewURL = URL.createObjectURL(selectedFile);

    setOriginalPreview(previewURL);
  };

  const removeImageBackground = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setProgress(0);

      const resultBlob = await removeBackground(file, {
        progress: (key, current, total) => {
          if (total > 0) {
            const percentage = Math.round((current / total) * 100);

            setProgress(percentage);
          }
        },
      });

      const resultURL = URL.createObjectURL(resultBlob);

      setRemovedPreview(resultURL);
      setProgress(100);
    } catch (error) {
      console.error(error);

      setError("Background removal failed. Please try another image.");
    } finally {
      setLoading(false);
    }
  };

  const resetTool = () => {
    setFile(null);
    setOriginalPreview("");
    setRemovedPreview("");
    setError("");
    setLoading(false);
    setProgress(0);
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        {/* Heading */}
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            ✨
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            AI Background Remover
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Remove image backgrounds automatically and download your transparent
            PNG.
          </p>
        </div>

        {/* Main Card */}
        <div className="w-full lg:w-1/2 md:w-1/2 rounded-3xl border border-slate-200 bg-white shadow-lg sm:p-10">

          {/* Upload */}
          {!file && (
           <label
  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition
   hover:border-red-500 hover:bg-red-50" style={{padding: "10px"}}
  
  onDragOver={(event) => {
    event.preventDefault();
    setIsDragging(true);
  }}

  onDragLeave={() => {
    setIsDragging(false);
  }}

  onDrop={handleDrop}
  >
  <div className="text-6xl">📤</div>

  <h2 className=" text-xl font-bold text-slate-800">
    Upload Your Image
  </h2>

  <p className=" text-sm text-slate-500">
    JPG, JPEG, PNG and other image formats
  </p>

  <span className="rounded-full bg-red-600 font-semibold text-white" style={{padding: "6px 12px", marginTop: "10px"}}>
    Choose Image
  </span>

  <input
    type="file"
    accept="image/*"
    onChange={handleFileChange}
    className="hidden"
  />
</label>
          )}

          {/* Error */}
          {error && (
            <div className=" rounded-xl border border-red-200 bg-red-50 text-sm font-medium text-red-600" style={{padding: "7px 12px"}}>
              {error}
            </div>
          )}

          {/* Original Preview */}
          {file && originalPreview && (
            <div className="mt-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 w-full items-center justify-center  gap-6 rounded-2xl border border-slate-200 bg-slate-50 sm:flex-row">
                {/* Original */}
                <div className="rounded-2xl w-full border border-slate-200 bg-slate-50 " style={{padding: "10px"}}>
                  <h3 className="font-bold text-slate-800">
                    Original Image
                  </h3>

                  <div className="flex min-h-72 items-center justify-center overflow-hidden rounded-xl bg-white">
                    <img
                      src={originalPreview}
                      alt="Original"
                      className="max-h-80 max-w-full object-contain"
                    />
                  </div>
                </div>

                {/* Result */}
                <div className="rounded-2xl w-full border border-slate-200 bg-slate-50"  style={{padding: "10px"}}>
                  <h3 className="font-bold text-slate-800">
                    Background Removed
                  </h3>

                  <div
                    className="grid gap-1.5 min-h-80 items-center justify-center overflow-hidden rounded-xl "
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
                      backgroundSize: "24px 24px",
                      backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0px",
                    }}
                  >
                    {removedPreview ? (
                      <img
                        src={removedPreview}
                        alt="Background removed"
                        className="max-h-80 max-w-full object-contain"
                      />
                    ) : (
                      <p className="text-sm text-slate-400">
                        Result will appear here
                      </p>
                    )}
                    
                  </div>
                </div>
              </div>

              {/* Progress */}
              {loading && (
                <div className="mt-8">
                  <div className="mb-2 flex justify-between text-sm font-medium text-slate-600">
                    <span>Removing background...</span>

                    <span>{progress}%</span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-red-600 transition-all duration-300"
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>

                  <p className="mt-3 text-center text-xs text-slate-400">
                    The first run may take longer while the AI model loads.
                  </p>
                </div>
              )}
              {removedPreview && (
                      <div className="w-full flex flex-col gap-1 rounded-2xl border border-green-200 bg-green-50 p-6 text-center" style={{padding: "5px 20px"}}>
                        <div className="text-4xl">✅</div>

                        <h3 className="mt-3 text-xl font-bold text-green-800">
                          Background Removed Successfully
                        </h3>

                        <p className="mt-2 text-sm text-green-700">
                          Your image is ready as a transparent PNG.
                        </p>

                        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                          <a
                            href={removedPreview}
                            download="toolzhub-background-removed.png"
                            className="rounded-full bg-green-600 font-semibold text-white transition hover:bg-green-700"
                          style={{padding: "6px 12px"}}>
                            Download PNG
                          </a>

                          <button
                            onClick={resetTool}
                            className="rounded-full border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-100"
                          style={{padding: "6px 12px"}}>
                            Remove Another Image
                          </button>
                        </div>
                      </div>
                    )}

              {/* Buttons */}
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  onClick={removeImageBackground}
                  disabled={loading}
                  className="rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60" style={{padding: "6px 12px", margin: "10px"}}
                >
                  {loading ? "Removing Background..." : "Remove Background"}
                </button>

                

                <button
                  onClick={resetTool}
                  className="rounded-full border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-100" style={{padding: "6px 15px", margin: "10px"}}
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Your image is processed directly in your browser.
        </p>
      </div>
    </main>
  );
}

export default BackgroundRemover;
