import { useState } from "react";
import { jsPDF } from "jspdf";

function ImageToPdf() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const addImages = (files) => {
    setError("");

    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length === 0) {
      setError("Please select valid image files.");
      return;
    }

    const newImages = validFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const handleFileChange = (event) => {
    addImages(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    addImages(event.dataTransfer.files);
  };

  const removeImage = (id) => {
    setImages((prev) => {
      const imageToRemove = prev.find((image) => image.id === id);

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return prev.filter((image) => image.id !== id);
    });
  };

  const clearAll = () => {
    images.forEach((image) => {
      URL.revokeObjectURL(image.preview);
    });

    setImages([]);
    setError("");
  };

  const createPdf = () => {
    if (images.length === 0) {
      setError("Please upload at least one image.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      let completed = 0;

      images.forEach((image, index) => {
        const img = new Image();

        img.onload = () => {
          const pageWidth = 210;
          const pageHeight = 297;

          const margin = 10;

          const maxWidth = pageWidth - margin * 2;
          const maxHeight = pageHeight - margin * 2;

          const imageRatio = img.width / img.height;

          let width = maxWidth;
          let height = width / imageRatio;

          if (height > maxHeight) {
            height = maxHeight;
            width = height * imageRatio;
          }

          const x = (pageWidth - width) / 2;
          const y = (pageHeight - height) / 2;

          if (index > 0) {
            pdf.addPage();
          }

          pdf.addImage(
            img,
            "JPEG",
            x,
            y,
            width,
            height
          );

          completed++;

          if (completed === images.length) {
            pdf.save("toolzhub-images.pdf");
            setLoading(false);
          }
        };

        img.onerror = () => {
          setError(`Unable to process: ${image.file.name}`);
          setLoading(false);
        };

        img.src = image.preview;
      });
    } catch (error) {
      console.error(error);
      setError("Something went wrong while creating the PDF.");
      setLoading(false);
    }
  };

  return (
      <main className="min-h-screen bg-slate-50" style={{padding: "64px 20px"}}>
      <div className="w-full flex flex-col items-center justify-center gap-9">

        {/* Header */}
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            📄
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            Image to PDF
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Convert one or multiple images into a single PDF file.
            Upload your images, arrange them and download your PDF.
          </p>
        </div>

        {/* Upload Area */}
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10 ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 bg-slate-50 hover:border-red-500 hover:bg-red-50"
          }`} style={{padding: "10px"}}
        >
          <div className="text-5xl">📤</div>

          <h2 className="text-xl font-bold text-slate-800" style={{marginTop: "10px"}}>
            Drop your images here
          </h2>

          <p className=" text-sm text-slate-500" style={{marginTop: "4px"}}>
            JPG, PNG, WebP and other common image formats
          </p>

          <label className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700" style={{ padding: "6px 12px ", marginTop:"4px"}}>
            Choose Images

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* Images */}
        {images.length > 0 && (
          <section className="mt-10">

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div style={{marginBottom:"10px"}}>
                <h2 className="text-xl font-bold text-slate-900">
                  Your Images
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {images.length} image{images.length > 1 ? "s" : ""} selected
                </p>
              </div>

              <button
                onClick={clearAll}
                className="rounded-full border border-red-200 text-sm font-semibold text-red-600 transition hover:bg-red-50" style={{padding: "6px 12px", marginBottom:"10px"}}
              >
                Clear All
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-video bg-slate-100">
                    <img
                      src={image.preview}
                      alt={image.file.name}
                      className="h-full w-full object-contain"
                    />

                    <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                      {index + 1}
                    </div>

                    <button
                      onClick={() => removeImage(image.id)}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white transition hover:bg-red-700"
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>

                  <div style={{padding: "10px"}}>
                    <p
                      className="truncate text-sm font-semibold text-slate-800"
                      title={image.file.name}
                    >
                      {image.file.name}
                    </p>

                    <p className=" text-xs text-slate-400">
                      {(image.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Convert Button */}
            <div className="text-center" style={{marginTop:"10px"}}>
              <button
                onClick={createPdf}
                disabled={loading}
                className="rounded-full bg-red-600 font-bold text-white shadow-lg shadow-red-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60" style={{padding: '6px 12px'}}
              >
                {loading
                  ? "Creating PDF..."
                  : "Convert Images to PDF"}
              </button>
            </div>
          </section>
        )}

        {/* Info */}
        <div className="mt-12 rounded-full border border-red-100 bg-red-50" style={{padding: "6px 20px"}}>
          <h3 className="font-bold text-slate-900">
            🔒 Your privacy
          </h3>

          <p className="text-sm leading-6 text-slate-600">
            Your images are processed directly in your browser.
            They are not uploaded to a server in this version of I Like PDF.
          </p>
        </div>

      </div>
    </main>
  );
}

export default ImageToPdf;