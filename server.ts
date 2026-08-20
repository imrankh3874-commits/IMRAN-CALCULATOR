import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Math Solver & Explainer Endpoint
app.post("/api/gemini/solve", async (req, res) => {
  try {
    const {
      prompt,
      expression,
      mode = "explain",
      currentResult,
      angleUnit = "deg",
    } = req.body;

    if (!prompt && !expression) {
      return res.status(400).json({ error: "Please provide an expression or a math prompt." });
    }

    const systemInstruction = `You are a brilliant, world-class scientific mathematician and arithmetic tutor.
Your goal is to solve mathematical and arithmetic queries with total accuracy, providing crystal-clear step-by-step breakdowns, intermediate formulas, and exact calculator-compatible expressions.

Guidelines:
- When given a scientific arithmetic expression (like "(sin(45 deg) * sqrt(128)) + 2^5 / (4 - 2)"), evaluate it rigorously, explain the order of operations (PEMDAS/BODMAS), show each calculation step with exact numbers and simplified values.
- When given a natural language word problem or arithmetic question (e.g., "A car travels at 75 km/h for 2.4 hours, then accelerates to 90 km/h for 45 minutes. Find total distance."), extract the exact arithmetic expression, show unit considerations, and compute the answer.
- Always output a valid JSON matching the requested schema.
- Keep explanations clear, elegant, and pedagogical.
- Angle unit context is: ${angleUnit.toUpperCase()}.`;

    const contents = `
Request Type: ${mode}
Expression: ${expression || "N/A"}
User Prompt / Question: ${prompt || expression || "N/A"}
Current Calculated Result: ${currentResult || "N/A"}
Angle Unit: ${angleUnit}

Please solve, verify, break down the arithmetic steps, and formulate the clean formula.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryAnswer: {
              type: Type.STRING,
              description: "The primary final answer with units if applicable (e.g., '142.5 km' or '34.8284').",
            },
            calculatorExpression: {
              type: Type.STRING,
              description: "A clean, executable calculator expression representing the arithmetic calculation (e.g., '(75 * 2.4) + (90 * 0.75)').",
            },
            category: {
              type: Type.STRING,
              description: "Category of math (e.g., 'Scientific Arithmetic', 'Trigonometry', 'Word Problem', 'Statistics', 'Physics/Kinematics', 'Algebra').",
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING, description: "Short title for this step, e.g., 'Evaluate Parentheses & Trigonometry'" },
                  explanation: { type: Type.STRING, description: "Detailed intuitive explanation of what arithmetic rule or transformation was applied." },
                  mathExpression: { type: Type.STRING, description: "Intermediate mathematical formula or calculation in this step." },
                  intermediateResult: { type: Type.STRING, description: "Resulting value after this step." },
                },
                required: ["stepNumber", "title", "explanation", "mathExpression"],
              },
            },
            rulesUsed: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of fundamental arithmetic or mathematical principles applied (e.g. 'PEMDAS Order of Operations', 'Exact Radical Simplification', 'Trigonometric Conversion').",
            },
            alternativeForms: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Alternative forms such as exact fractions (e.g. '57/4'), scientific notation ('1.425 × 10²'), or radians/degrees.",
            },
            followUpSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 relevant follow-up arithmetic or scientific questions user can test.",
            },
          },
          required: ["summaryAnswer", "calculatorExpression", "steps", "rulesUsed"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated from AI.");
    }

    const parsed = JSON.parse(text);
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to process AI math request.",
    });
  }
});

// AI Formula Generator & Smart Converter helper
app.post("/api/gemini/formula", async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) {
      return res.status(400).json({ error: "Please specify a formula topic." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Provide a list of 4-6 essential scientific and arithmetic formulas for: "${topic}". Include variable definitions, sample values, and ready-to-calculate expressions.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              formulaDisplay: { type: Type.STRING, description: "LaTeX or standard display formula, e.g. E = mc²" },
              calculatorTemplate: { type: Type.STRING, description: "Template expression with default numbers, e.g. 5 * (3 * 10^8)^2" },
              variables: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    symbol: { type: Type.STRING },
                    label: { type: Type.STRING },
                    defaultValue: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                  },
                  required: ["symbol", "label", "defaultValue"],
                },
              },
            },
            required: ["name", "description", "formulaDisplay", "calculatorTemplate", "variables"],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || "[]");
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Gemini Formula Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate formula.",
    });
  }
});

// Vite / Static setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Scientific Calculator server running on http://localhost:${PORT}`);
  });
}

startServer();
