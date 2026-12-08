import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

export const generateLogo = async(req, res) => {
    try {
        const {
            prompt,
            style = "Modern",
            color = "Blue"
        } = req.body || {};

        // Validate prompt
        if (!prompt ||
            typeof prompt !== "string" ||
            !prompt.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a logo prompt."
            });
        }

        // Cloudflare credentials
        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;

        if (!accountId || !apiToken) {
            throw new Error(
                "Cloudflare credentials are missing in server .env"
            );
        }

        // Create final prompt
        const finalPrompt = `
            Create a professional brand logo.
            Brand description: ${prompt.trim()}.
            Logo style: ${style}.
            Preferred color palette: ${color}.
            Make it visually clean, memorable and professional.
            Center the logo on a plain background.
            No mockup, no watermark, no unnecessary text.
        `;

        // Cloudflare API request
        const apiResponse = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    prompt: finalPrompt,
                    steps: 4
                })
            }
        );

        const data = await apiResponse.json();

        // Check API response
        if (!apiResponse.ok || !data.success) {
            const apiError = data.errors ?
                data.errors.map((error) => error.message).join(", ") :
                "Cloudflare image generation failed.";

            throw new Error(apiError);
        }

        // Extract generated image
        const imageBase64 = data.result ?
            data.result.image :
            null;

        if (!imageBase64) {
            throw new Error("No image received from Cloudflare.");
        }

        // Create output directory
        const outputDirectory = path.resolve(
            __dirname,
            "../public/generated"
        );

        await fs.mkdir(outputDirectory, {
            recursive: true
        });

        // Save image
        const filename = `logo-${randomUUID()}.png`;

        const imageBuffer = Buffer.from(imageBase64, "base64");

        const pngBuffer = await sharp(imageBuffer)
            .png()
            .toBuffer();

        await fs.writeFile(
            path.join(outputDirectory, filename),
            pngBuffer
        );

        // Send response
        return res.status(200).json({
            success: true,
            message: "Logo generated successfully!",
            imageUrl: `/generated/${filename}`
        });

    } catch (error) {
        console.error("Logo Generation Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Logo generation failed."
        });
    }
};