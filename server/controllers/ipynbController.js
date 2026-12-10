import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";
import { execFile } from "node:child_process";

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

// Python converter location
const pythonScript = path.resolve(
    __dirname,
    "../python/convert_ipynb.py"
);

// Supported formats
const formats = {
    pdf: {
        extension: "pdf",
        contentType: "application/pdf"
    },
    html: {
        extension: "html",
        contentType: "text/html"
    },
    docx: {
        extension: "docx",
        contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    },
    py: {
        extension: "py",
        contentType: "text/x-python"
    },
    md: {
        extension: "md",
        contentType: "text/markdown"
    }
};

export const convertIPYNB = async(req, res) => {
    let tempDirectory;

    try {
        // Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an IPYNB file."
            });
        }

        // Get selected format
        const format = String(
            req.body.format || ""
        ).toLowerCase();

        if (!formats[format]) {
            return res.status(400).json({
                success: false,
                message: "Unsupported conversion format."
            });
        }

        // Validate file extension
        if (
            path.extname(req.file.originalname).toLowerCase() !==
            ".ipynb"
        ) {
            return res.status(400).json({
                success: false,
                message: "Only .ipynb files are allowed."
            });
        }

        // Create temporary directory
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "toolzhub-ipynb-")
        );

        const inputFile = path.join(
            tempDirectory,
            "input.ipynb"
        );

        const outputFile = path.join(
            tempDirectory,
            `converted.${formats[format].extension}`
        );

        // Save uploaded notebook
        await fs.writeFile(inputFile, req.file.buffer);

        // Python executable
        const pythonCommand =
            process.env.PYTHON_EXECUTABLE || "python";

        // Run Python converter
        await execFileAsync(
            pythonCommand, [
                pythonScript,
                inputFile,
                format,
                outputFile
            ], {
                timeout: 300000,
                maxBuffer: 20 * 1024 * 1024,
                windowsHide: true
            }
        );

        // Read converted file
        const convertedFile = await fs.readFile(outputFile);

        const downloadName =
            `toolzhub-converted-${randomUUID().slice(0, 8)}.${formats[format].extension}`;

        // Send converted file
        res.setHeader(
            "Content-Type",
            formats[format].contentType
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${downloadName}"`
        );

        return res.send(convertedFile);

    } catch (error) {
        console.error("IPYNB Conversion Error:", error);

        const errorMessage =
            error.stderr ?
            String(error.stderr).slice(-3000) :
            error.message || "File conversion failed.";

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: errorMessage
            });
        }

    } finally {
        // Remove temporary files
        if (tempDirectory) {
            await fs.rm(
                tempDirectory, {
                    recursive: true,
                    force: true
                }
            ).catch(() => {});
        }
    }
};