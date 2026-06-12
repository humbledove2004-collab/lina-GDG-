import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables configured in AI Studio
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client following best practices
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the workspace secrets or environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 24/7 AI Health Concierge Secure Proxy
app.post("/api/concierge", async (req, res) => {
  try {
    const { history = [], message } = req.body;

    if (!message) {
      res.status(400).json({ error: "Missing 'message' field in body." });
      return;
    }

    const ai = getGeminiClient();

    // Map history to the strict SDK Content structure: role and parts
    const sdkHistory = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // Create chat instance with medical-focused system guidelines
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      history: sdkHistory,
      config: {
        systemInstruction: `You are Aegis Care 24/7 AI Health Concierge, an empathetic, expert digital medical companion.
Your goals are:
1. Provide accurate, clear, and reassuring health information and analysis.
2. Maintain professional medical posture: compassionate yet scientifically rigorous.
3. Help the user understand their symptoms, navigate medical questions, interpret vitals/fitness statistics, and fill questionnaires.
4. ABSOLUTELY MANDATORY: Always conclude your advice with a clear, humble medical disclaimer. Emphasize that your insights are for informational purposes only, you are an AI assistant and not a substitute for a licensed clinical professional, and that's why they should seek actual medical attention if symptoms persist or in any emergency context.
5. Use clean formatting, spacing, and short clear lists for suggestions. Never mention system/container/API keys details.`,
      },
    });

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Concierge Error:", error);
    res.status(500).json({
      error: error.message || "An error occurred while communicating with the medical concierge.",
    });
  }
});

// Healthy heartbeat endpoint
app.get("/api/health", (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Vite server middleware configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in development mode with Vite HMR disabled proxy layer.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in production mode serving compiled static files.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
