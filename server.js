
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname)));

app.get("/api/status", (req, res) => {
  res.json({
    configured: Boolean(API_KEY && API_KEY.trim())
  });
});

app.post("/api/chat", async (req, res) => {
  if (!API_KEY || !API_KEY.trim()) {
    return res.status(400).json({
      error: "API kaliti topilmadi. .env faylini tekshiring."
    });
  }

  const messages = req.body?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: "Xabar topilmadi."
    });
  }

  const contents = messages
    .slice(-20)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{
        text: String(message.text || "").slice(0, 12000)
      }]
    }))
    .filter((message) => message.parts[0].text.trim());

  if (contents.length === 0) {
    return res.status(400).json({
      error: "Xabar matni bo'sh."
    });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "Siz UzbekAI nomli foydali AI yordamchisiz. Odatda foydalanuvchiga o'zbek tilida, aniq va tushunarli javob bering. Agar boshqa til so'ralsa, o'sha tilda javob bering."
            }]
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API xatosi:", data);

      return res.status(response.status).json({
        error: data?.error?.message || "Gemini API xatosi yuz berdi."
      });
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      return res.status(502).json({
        error: "AI javob qaytarmadi. Qayta urinib ko'ring."
      });
    }

    return res.json({ answer });

  } catch (error) {
    console.error("Server xatosi:", error);

    return res.status(500).json({
      error: "Server bilan bog'lanishda xatolik yuz berdi."
    });
  }
});

app.listen(PORT, () => {
  console.log(`UzbekAI ishga tushdi: http://localhost:${PORT}`);

  if (!API_KEY || !API_KEY.trim()) {
    console.log("DIQQAT: .env faylida API kaliti yo'q!");
  } else {
    console.log("API kaliti topildi.");
  }
});
