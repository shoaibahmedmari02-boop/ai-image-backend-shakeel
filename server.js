import express from "express";
import bodyParser from "body-parser";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;

async function generateImage(prompt) {
    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateImage?key=${process.env.GOOGLE_API_KEY}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt: { text: prompt },
                imageGenerationConfig: { sampleCount: 1, resolution: "1024x1024" }
            })
        }
    );
    const data = await res.json();
    return data.generatedImages[0].image;
}

app.post("/generate", async (req, res) => {
    try {
        const prompt = req.body.prompt;
        if (!prompt) return res.status(400).json({ error: "Prompt required" });

        const base64 = await generateImage(prompt);
        res.json({ image: base64 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
