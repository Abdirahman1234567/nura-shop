import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: AI-Assisted Shop Product Content Generator
  app.post("/api/generate-product-copy", async (req, res) => {
    try {
      const { productName, category, promptType, context } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          success: true,
          result: getFallbackProductCopy(productName || "New Product", category || "Electronics", promptType),
          source: "template"
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      let prompt = "";

      if (promptType === "description") {
        prompt = `Generate a compelling retail product description (2-3 sentences), 4 key product specifications/features, and 3 marketing bullet points for a retail shop product named "${productName}" in the category "${category}". Context: ${context || "High quality retail item"}. Keep formatting clean with bullet points.`;
      } else if (promptType === "inventory_advice") {
        prompt = `Act as an e-commerce inventory specialist. Provide 3 action steps for managing stock, pricing strategy, and promotional ideas for "${productName}" (${category}). Context: ${context || "Stock review"}. Keep it concise and bulleted.`;
      } else {
        prompt = `Generate compelling sales copy and feature highlights for "${productName}" in "${category}".`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      return res.json({
        success: true,
        result: response.text,
        source: "gemini"
      });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return res.status(500).json({
        success: false,
        error: error.message || "Failed to generate product copy",
        fallback: getFallbackProductCopy(req.body.productName || "Product", req.body.category || "General", req.body.promptType)
      });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

function getFallbackProductCopy(productName: string, category: string, promptType?: string): string {
  if (promptType === "inventory_advice") {
    return `### Inventory & Sales Strategy for ${productName}
• 📦 Restock Threshold: Maintain minimum safety stock of 15 units based on sales velocity.
• 💰 Pricing Optimization: Consider bundling with complementary items in ${category} to increase Average Order Value by 18%.
• 📣 Promotional Push: Run a weekend flash discount or highlight as a featured item on the store catalog.`;
  }

  return `### ${productName} (${category})

**Description:**
Crafted with premium materials and ergonomic precision, ${productName} delivers exceptional quality and reliability for everyday use. Designed to elevate customer satisfaction in the ${category} collection.

**Key Specifications & Features:**
• Premium grade durability and eco-conscious construction
• Sleek contemporary aesthetic designed for modern lifestyles
• Extended warranty & 100% satisfaction guarantee
• Standardized dimensions and easy maintenance`;
}

startServer();
