import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "node:path";

import aiRoutes from "./routes/aiRoutes.js";
import ipynbRoutes from "./routes/ipynbRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
}));

app.use(express.json({ limit: "2mb" }));


// Static generated images
app.use(
    "/generated",
    express.static(path.join(process.cwd(), "public", "generated"))
);

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "ToolzHub AI Backend is running!",
    });
});

// AI routes
// app.use("/generated", express.static("public/generated"));
app.use("/api/ai", aiRoutes);
app.use("/api/ipynb", ipynbRoutes);

// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found.",
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: "Internal server error.",
    });
});

app.listen(PORT, () => {
    console.log(`ToolzHub Server running on http://localhost:${PORT}`);
});