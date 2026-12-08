
import { useRef, useState } from "react";
import { jsPDF } from "jspdf";

function JpgToPdf() {
  const fileInputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const validFiles = selectedFiles.filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    if (validFiles.length !== selectedFiles.length) {
      setMessage("Please select JPG, PNG, or WebP images only.");
    } else {
      setMessage("");
    }

    setFiles(validFiles);
  };

  const convertToPdf = async () => {
    if (files.length === 0) {
      setMessage("Please select at least one image.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        const imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Image reading failed"));

          reader.readAsDataURL(file);
        });

        const image = new Image();

        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
          image.src = imageData;
        });

        const pageWidth = 190;
        const pageHeight = 277;

        const scale = Math.min(
          pageWidth / image.width,
          pageHeight / image.height
        );

        const width = image.width * scale;
        const height = image.height * scale;
        const x = (210 - width) / 2;
        const y = (297 - height) / 2;

        if (i > 0) {
          pdf.addPage();
        }

        const format =
          file.type === "image/png"
            ? "PNG"
            : file.type === "image/webp"
              ? "WEBP"
              : "JPEG";

        pdf.addImage(imageData, format, x, y, width, height);
      }

      pdf.save("ToolzHub-Images.pdf");
      setMessage("PDF downloaded successfully!");
    } catch (error) {
      console.error("JPG to PDF error:", error);
      setMessage("Conversion failed. Please try different images.");
    } finally {
      setLoading(false);
    }
  };

  

  return (
    <main className="min-h-screen bg-slate-50" style={{ padding: "64px 20px" }}>
      <div className="w-full flex flex-col items-center justify-center gap-9">
        <div className="text-center flex flex-col items-center justify-center gap-3.5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            🖼️
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900">
            JPG to PDF Converter
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Convert multiple images into one PDF file for free.
          </p>
        </div>

        <section className="rounded-3xl border-2 border-dashed text-center transition w-full lg:w-2/4 border-slate-200 bg-white shadow-lg sm:p-10"
          style={{ padding: "10px" }}>
          <label
            htmlFor="image-files"
            className="text-xl font-bold text-slate-800"
              style={{ marginTop: "10px" }}
          >
            Select your images
          </label>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-red-400 hover:bg-red-50"
            style={{ padding: "10px" }}>
            <div className="text-4xl">📁</div>

            <p className="font-bold text-black-400">
              Choose JPG, PNG, or WebP images
            </p>

            <p className="text-sm text-slate-400">
              Each image will be placed on a separate PDF page.
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center rounded-full bg-red-600 font-semibold text-white transition hover:bg-red-700"
              style={{ padding: "7px 12px ", marginTop: "4px" }}
            >
              Choose JPG File
            </button>

            <input
            ref={fileInputRef}
              id="image-files"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileChange}
              className="w-full cursor-pointer text-sm text-slate-300 file:mr-3 file:rounded-xl file:border-0 file:bg-red-600 file:px-4 file:py-2.5 file:font-semibold file:text-white hover:file:bg-red-500 hidden "
            />
          </div>

          {files.length > 0 && (
            <div style={{margin: "9px 0px"}}>
              <p className="font-semibold text-slate-800" style={{margin: "9px 0px"}}>
                Selected images ({files.length})
              </p>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {files.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="overflow-hidden rounded-xl border border-slate-200"
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="h-32 w-full object-contain bg-slate-100"
                    />

                    <p className="truncate p-2 text-xs text-slate-600">
                      {file.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={convertToPdf}
            disabled={files.length === 0 || loading}
            className="w-fit rounded-full bg-red-600 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300" style={{padding: "6px 20px", marginTop: 10}}
          >
            {loading ? "Converting Images..." : "Convert to PDF"}
          </button>

          {message && (
            <p
              role="status"
              className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700"
            >
              {message}
            </p>
          )}
        </section>

        <section
          className=" max-w-10/12 rounded-full max-sm:hidden border border-blue-100 bg-blue-50"
          style={{ padding: "3px 10px" }} >

        <h3 className="font-bold text-slate-900">🔒 Your privacy</h3>

        <p className="text-sm leading-6 text-slate-600">
          Your images are processed in your browser; they are not uploaded to a server by this converter.
        </p>
        </section>
      </div>
    </main>
  );
}

export default JpgToPdf;
