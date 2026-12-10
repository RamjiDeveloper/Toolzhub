import express from "express";
import multer from "multer";
import { convertIPYNB } from "../controllers/ipynbController.js";

const router = express.Router();

// Upload configuration
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 100 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const isIPYNB = file.originalname
            .toLowerCase()
            .endsWith(".ipynb");

        if (isIPYNB) {
            cb(null, true);
        } else {
            cb(new Error("Only .ipynb files are allowed."));
        }
    }
});

// Convert IPYNB
router.post(
    "/convert",
    upload.single("file"),
    convertIPYNB
);

export default router;