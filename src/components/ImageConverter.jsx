import { useState } from "react";

function ImageConverter() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [convertedFile, setConvertedFile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setError("");
    setConvertedFile("");

    if (!selectedFile) {
      return;
    }

    if (
      selectedFile.type !== "image/jpeg" &&
      selectedFile.type !== "image/jpg"
    ) {
      setError("Please select a JPG or JPEG image.");
      setFile(null);
      setPreview("");
      return;
    }

    setFile(selectedFile);

    const imageURL = URL.createObjectURL(selectedFile);
    setPreview(imageURL);
  };

  const convertToPNG = () => {
    if (!file) {
      setError("Please select a JPG image first.");
      return;
    }

    setLoading(true);
    setError("");

    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");

      canvas.width = image.width;
      canvas.height = image.height;

      const context = canvas.getContext("2d");

      context.drawImage(image, 0, 0);

      canvas.toBlob(
        (blob) => {
          const pngURL = URL.createObjectURL(blob);

          setConvertedFile(pngURL);
          setLoading(false);
        },
        "image/png"
      );
    };

    image.src = preview;
  };

  const resetConverter = () => {
    setFile(null);
    setPreview("");
    setConvertedFile("");
    setError("");
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
      <div className="w-full flex flex-col items-center justify-center gap-9">

        {/* Heading */}
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🖼️
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            JPG to PNG 
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Convert your JPG images into PNG format quickly and easily.
          </p>
        </div>

        {/* Converter Box */}
        <div className="w-full lg:w-1/2 md:w-1/2 rounded-3xl border border-slate-200 bg-white shadow-lg sm:p-10">

          {/* Upload */}
          {!file && (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-red-500 hover:bg-red-50" style={{padding: "10px"}}>

              <div className="text-5xl">
                📤
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                Upload JPG Image
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Click here to select your JPG or JPEG image
              </p>

              <span className=" rounded-full bg-red-600 font-semibold text-white" style={{padding: "6px 12px", marginTop: "10px"}}>
                Choose Image
              </span>

              <input
                type="file"
                accept="image/jpeg"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

          {/* Selected Image */}
          {file && preview && (
            <div className="mt-6">

              <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:flex-row">

                {/* Preview */}
                <div className="flex min-h-64 flex-1 items-center justify-center overflow-hidden rounded-xl bg-white p-4">
                  <img
                    src={preview}
                    alt="Selected"
                    className="max-h-80 max-w-full rounded-lg object-contain"
                  />
                </div>

                {/* File Info */}
                <div className="flex flex-1 flex-col justify-center">

                  <p className="text-sm font-medium text-slate-500">
                    Selected File
                  </p>

                  <h3 className="mt-2 break-all text-lg font-bold text-slate-900">
                    {file.name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>

                  <div className=" flex flex-col gap-3 sm:flex-row" style={{marginTop: "10px"}}>

                    <button
                      onClick={convertToPNG}
                      disabled={loading}
                      className="rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                      style={{padding: "6px 12px"}}
                    >
                      {loading ? "Converting..." : "Convert to PNG"}
                    </button>

                    <button
                      onClick={resetConverter}
                      className="rounded-full border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-100"
                      style={{padding: "6px 12px"}}
                    >
                      Reset
                    </button>

                  </div>

                </div>
              </div>

              {/* Download */}
              {convertedFile && (
                <div className=" rounded-2xl border border-green-200 bg-green-50 p-6 text-center"
                style={{marginTop: "15px", padding: "15px"}}
                >

                  <div className="text-4xl">
                    ✅
                  </div>

                  <h3 className="mt-3 text-xl font-bold text-green-800">
                    Conversion Complete!
                  </h3>

                  <p className="mt-2 text-sm text-green-700">
                    Your JPG image has been converted to PNG.
                  </p>

                  <a
                    href={convertedFile}
                    download="toolzhub-converted.png"
                    className="inline-block rounded-full bg-green-600 font-semibold text-white transition hover:bg-green-700"
                    style={{marginTop: "12px", padding: "7px 14px"}}
                  >
                    Download PNG
                  </a>

                </div>
              )}

            </div>
          )}

        </div>

        {/* Info */}
        <div className="mt-8 text-center text-sm text-slate-500">
          Your image is processed directly in your browser.
        </div>

      </div>
    </main>
  );
}

export default ImageConverter;