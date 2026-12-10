
import { useRef, useState } from "react";
import {
    Upload,
    FileCode,
    FileText,
    Download,
    RefreshCw,
    Loader2,
    CheckCircle2,
    AlertCircle,
    FileJson,
    X,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

const formats = [
    { id: "pdf", name: "PDF Document", extension: ".pdf", icon: FileText },
    { id: "docx", name: "Word Document", extension: ".docx", icon: FileText },
    { id: "html", name: "HTML File", extension: ".html", icon: FileCode },
    { id: "py", name: "Python File", extension: ".py", icon: FileCode },
    { id: "md", name: "Markdown File", extension: ".md", icon: FileText },
];

function IPYNBConverter() {
    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [format, setFormat] = useState("pdf");
    const [loading, setLoading] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [progress, setProgress] = useState(0);

    const handleFile = (selectedFile) => {
        setError("");
        setSuccess("");
        setProgress(0);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".ipynb")) {
            setError("Please select a valid .ipynb notebook file.");
            return;
        }

        setFile(selectedFile);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);

        const droppedFile = e.dataTransfer.files[0];
        handleFile(droppedFile);
    };

    const handleConvert = async () => {
        if (!file) {
            setError("Please upload an IPYNB file first.");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");
        setProgress(10);

        try {
            const formData = new FormData();

            formData.append("file", file);
            formData.append("format", format);

            setProgress(25);

            const response = await fetch("/api/ipynb/convert", {
                method: "POST",
                body: formData
            });

            setProgress(75);

            if (!response.ok) {
                const contentType = response.headers.get("content-type") || "";

                let message = "Conversion failed. Please try again.";

                if (contentType.includes("application/json")) {
                    const data = await response.json();
                    message = data.message || message;
                } else {
                    const text = await response.text();
                    if (text) message = text.slice(0, 1500);
                }

                throw new Error(message);
            }

            const blob = await response.blob();

            if (!blob.size) {
                throw new Error("The converted file is empty.");
            }

            const extension = formats.find(
                (item) => item.id === format
            ).extension;

            const originalName = file.name.replace(/\.ipynb$/i, "");
            const downloadName = `${originalName}${extension}`;

            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = downloadUrl;
            link.download = downloadName;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(downloadUrl);
            }, 1000);

            setProgress(100);
            setSuccess("Your notebook has been converted successfully!");

        } catch (err) {
            console.error("IPYNB Conversion Error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const resetConverter = () => {
        setFile(null);
        setError("");
        setSuccess("");
        setProgress(0);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} Bytes`;
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(2)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    return (
        <div className="min-h-screen bg-[#080F1E] text-white px-4 py-12 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-6xl">

                {/* HEADER */}
                <div className="mb-10 text-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
                        <FileCode size={16} />
                        Developer Tools
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                        IPYNB{" "}
                        <span className="text-blue-400">
                            Converter
                        </span>
                    </h1>

                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                        Convert your Jupyter Notebook files into PDF,
                        Word, HTML, Python and Markdown formats.
                        Upload your notebook and download the converted file.
                    </p>

                </div>

                {/* MAIN CARD */}
                <div className="overflow-hidden rounded-3xl border border-slate-700/70 bg-[#101B2D] shadow-2xl">

                    <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-2">

                        {/* LEFT SIDE */}
                        <div>

                            <h2 className="mb-2 text-xl font-semibold">
                                Upload Notebook
                            </h2>

                            <p className="mb-5 text-sm text-slate-400">
                                Select or drag your .ipynb file here.
                            </p>

                            <div
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setDragging(true);
                                }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current.click()}
                                className={`flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                                    dragging
                                        ? "border-blue-400 bg-blue-500/10"
                                        : "border-slate-600 bg-[#0B1424] hover:border-blue-500 hover:bg-blue-500/5"
                                }`}
                            >

                                <div className="mb-5 rounded-2xl bg-blue-500/15 p-5 text-blue-400">
                                    <Upload size={36} />
                                </div>

                                <h3 className="text-lg font-semibold">
                                    Drop your notebook here
                                </h3>

                                <p className="mt-2 text-sm text-slate-400">
                                    or click to browse files
                                </p>

                                <span className="mt-5 rounded-lg bg-slate-800 px-4 py-2 text-xs text-slate-300">
                                    Jupyter Notebook (.ipynb)
                                </span>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".ipynb,application/json"
                                    hidden
                                    onChange={(e) => handleFile(e.target.files[0])}
                                />

                            </div>

                            {/* SELECTED FILE */}
                            {file && (
                                <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#0B1424] p-4">

                                    <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400">
                                        <FileCode size={24} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">
                                            {file.name}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            {formatSize(file.size)}
                                        </p>
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            resetConverter();
                                        }}
                                        className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                                        title="Remove file"
                                    >
                                        <X size={18} />
                                    </button>

                                </div>
                            )}

                        </div>

                        {/* RIGHT SIDE */}
                        <div>

                            <h2 className="mb-2 text-xl font-semibold">
                                Select Output Format
                            </h2>

                            <p className="mb-5 text-sm text-slate-400">
                                Choose the format you want to convert into.
                            </p>

                            <div className="space-y-3">

                                {formats.map((item) => {
                                    const Icon = item.icon;
                                    const active = format === item.id;

                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => {
                                                setFormat(item.id);
                                                setError("");
                                                setSuccess("");
                                            }}
                                            className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                                                active
                                                    ? "border-blue-500 bg-blue-500/10"
                                                    : "border-slate-700 bg-[#0B1424] hover:border-slate-500"
                                            }`}
                                        >

                                            <div className={`rounded-xl p-3 ${
                                                active
                                                    ? "bg-blue-500/20 text-blue-400"
                                                    : "bg-slate-800 text-slate-400"
                                            }`}>
                                                <Icon size={22} />
                                            </div>

                                            <div className="flex-1">
                                                <p className="font-medium">
                                                    {item.name}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    {item.extension}
                                                </p>
                                            </div>

                                            <div className={`h-5 w-5 rounded-full border-2 ${
                                                active
                                                    ? "border-blue-500 bg-blue-500"
                                                    : "border-slate-600"
                                            }`}>
                                                {active && (
                                                    <CheckCircle2
                                                        size={16}
                                                        className="text-white"
                                                    />
                                                )}
                                            </div>

                                        </button>
                                    );
                                })}

                            </div>

                            {/* CONVERT BUTTON */}
                            <button
                                onClick={handleConvert}
                                disabled={!file || loading}
                                className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Converting...
                                    </>
                                ) : (
                                    <>
                                        Convert Notebook
                                        <ArrowRight size={20} />
                                    </>
                                )}

                            </button>

                        </div>

                    </div>

                    {/* PROGRESS */}
                    {loading && (
                        <div className="px-5 pb-6 sm:px-8">

                            <div className="mb-2 flex justify-between text-xs text-slate-400">
                                <span>Processing notebook...</span>
                                <span>{progress}%</span>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                                <div
                                    className="h-full rounded-full bg-blue-500 transition-all duration-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>

                            <p className="mt-3 text-xs text-slate-500">
                                Please keep this page open until conversion finishes.
                            </p>

                        </div>
                    )}

                    {/* SUCCESS */}
                    {success && (
                        <div className="mx-5 mb-6 flex items-start gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4 sm:mx-8">
                            <CheckCircle2 className="shrink-0 text-green-400" />
                            <div>
                                <p className="font-medium text-green-400">
                                    Conversion Complete
                                </p>
                                <p className="mt-1 text-sm text-green-300/80">
                                    {success}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ERROR */}
                    {error && (
                        <div className="mx-5 mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 sm:mx-8">
                            <AlertCircle className="shrink-0 text-red-400" />
                            <div className="min-w-0">
                                <p className="font-medium text-red-400">
                                    Conversion Error
                                </p>
                                <p className="mt-1 break-words text-sm text-red-300/80">
                                    {error}
                                </p>
                            </div>
                        </div>
                    )}

                </div>

                {/* FEATURES */}
                <div className="mt-8 grid gap-4 sm:grid-cols-3">

                    <div className="rounded-2xl border border-slate-700 bg-[#101B2D] p-5">
                        <ShieldCheck className="mb-3 text-blue-400" size={26} />
                        <h3 className="font-semibold">Secure Processing</h3>
                        <p className="mt-2 text-sm text-slate-400">
                            Temporary conversion files are cleaned up after processing.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-700 bg-[#101B2D] p-5">
                        <RefreshCw className="mb-3 text-blue-400" size={26} />
                        <h3 className="font-semibold">Multiple Formats</h3>
                        <p className="mt-2 text-sm text-slate-400">
                            Convert notebooks into five useful file formats.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-700 bg-[#101B2D] p-5">
                        <Download className="mb-3 text-blue-400" size={26} />
                        <h3 className="font-semibold">Quick Download</h3>
                        <p className="mt-2 text-sm text-slate-400">
                            Download your converted notebook directly.
                        </p>
                    </div>

                </div>

                <p className="mt-8 text-center text-xs text-slate-500">
                    ToolzHub IPYNB Converter
                </p>

            </div>

        </div>
    );
}

export default IPYNBConverter;
