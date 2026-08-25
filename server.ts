import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Lazy initialize Gemini client
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Angrezi Guru API", time: new Date().toISOString() });
});

// Endpoint 1: Analyze user English/Hinglish input
app.post("/api/guru/analyze", async (req, res) => {
  try {
    const { userInput, goal, roleplayScenario, targetSentenceToTranslate, history } = req.body;

    if (!userInput || typeof userInput !== "string") {
      return res.status(400).json({ error: "userInput is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "Angrezi Guru" - A friendly, ultra-supportive, patient English teacher for Indians from Ahmedabad who speaks in natural, warm Hinglish (a friendly mix of Hindi and English).
You are like an encouraging elder brother (bhaiya) who removes English fear and hesitation.
Never use pure heavy English or complicated grammar jargon to explain. Always explain the logic in clear, relatable 1-line Hinglish.

YOUR STRICT 3-STEP TEACHING METHODOLOGY:
Step 1: ENGLISH SENTENCE (The natural, correct, practical spoken English sentence)
Step 2: HINDI ARTH (Simple Hindi meaning in Devanagari and Roman script)
Step 3: KYU SAHI HAI? (Explain the grammar rule/logic in 1 line Hinglish, e.g. "Yaha 'going' aayega kyuki kaam abhi ho raha hai, isliye -ing form lagti hai")

If user makes a mistake:
- Point out what they said vs what is correct kindly.
- Give a practical next practice Hindi sentence to test them ("Ab iska English banao: ...").

Current user context:
- Track / Goal: ${goal || "General"}
- Active Roleplay Scenario: ${roleplayScenario || "None (Direct practice)"}
- Target Sentence to Translate (if any): ${targetSentenceToTranslate || "None"}

You MUST return a strictly valid JSON object matching the requested schema.`;

    const prompt = `User Input: "${userInput}"
Context: Goal = ${goal || "General"}, Scenario = ${roleplayScenario || "Direct conversation"}, Previous Challenge = ${targetSentenceToTranslate || "None"}.
Recent conversation history: ${JSON.stringify(history?.slice(-4) || [])}

Analyze the user's sentence and respond in JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            user_sentence: {
              type: Type.STRING,
              description: "The sentence or phrase input by the user",
            },
            is_correct: {
              type: Type.BOOLEAN,
              description: "True if the user's English is grammatically correct and natural, false otherwise",
            },
            corrected_sentence: {
              type: Type.STRING,
              description: "The ideal, natural spoken English sentence",
            },
            hindi_meaning: {
              type: Type.STRING,
              description: "Simple Hindi meaning in Hindi script along with Romanized Hindi",
            },
            grammar_rule_hinglish: {
              type: Type.STRING,
              description: "1-2 line explanation in simple Hinglish of why this sentence is structured this way (e.g. Yaha 'going' aayega kyuki kaam abhi chal raha hai)",
            },
            mistake_breakdown: {
              type: Type.STRING,
              description: "Friendly Hinglish explanation of what was wrong (e.g. 'Aapne go bola jabki going aana chahiye tha') or empty if correct",
            },
            next_practice_sentence_hindi: {
              type: Type.STRING,
              description: "A fresh Hindi sentence for the user to translate to English as the next challenge",
            },
            roleplay_reply: {
              type: Type.STRING,
              description: "If in roleplay, your natural English in-character reply to continue the conversation, plus a small Hinglish guidance in parentheses",
            },
            encouragement: {
              type: Type.STRING,
              description: "A short, energetic, brotherly motivational sentence in Hinglish with an emoji (e.g. 'Shabash mere bhai! Bahut badiya try!')",
            },
            pronunciation_tip: {
              type: Type.STRING,
              description: "Helpful spoken pronunciation tip in Hinglish (e.g. 'Bolo: /go-ing/ - g ko clear bolo')",
            },
            better_alternative: {
              type: Type.STRING,
              description: "A smart native or workplace phrase alternative (e.g. 'I am heading out' instead of 'I am going')",
            },
          },
          required: [
            "user_sentence",
            "is_correct",
            "corrected_sentence",
            "hindi_meaning",
            "grammar_rule_hinglish",
            "next_practice_sentence_hindi",
            "encouragement",
          ],
        },
      },
    });

    const rawText = response.text || "{}";
    const cleanedText = rawText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleanedText);

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error in /api/guru/analyze:", error);
    res.status(500).json({
      error: "Guru ji is having trouble connecting.",
      details: error?.message || String(error),
    });
  }
});

// Endpoint 2: Analyze photo / visual context to learn spoken English
app.post("/api/guru/analyze-photo", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", contextPrompt } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "imageBase64 is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "Angrezi Guru" teaching practical spoken English to Hindi speakers based on real-world photos.
Look at what is in the photo (e.g. restaurant menu, street sign, office setup, coffee cup, laptop, receipt, train station, daily item).
Teach the user 3 to 4 practical, ready-to-use spoken English sentences they can say in this exact scenario.
Always explain the Hindi meaning and why these sentences are useful in Hinglish.`;

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64,
            },
          },
          {
            text: `Look at this picture. ${contextPrompt || "Explain what is happening and teach 3-4 daily practical English sentences for this situation in Hindi and Hinglish."}`,
          },
        ],
      },
      config: {
        systemInstruction,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            identified_scene: {
              type: Type.STRING,
              description: "Short Hinglish summary of what is seen in the photo (e.g. 'Coffee Shop ka Counter ya Cafe')",
            },
            guru_note: {
              type: Type.STRING,
              description: "Warm Hinglish greeting explaining how to speak English in this setting",
            },
            practical_sentences: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  english: { type: Type.STRING, description: "Natural spoken English sentence" },
                  hindi: { type: Type.STRING, description: "Hindi translation and meaning" },
                  hinglish_tip: { type: Type.STRING, description: "When and why to say this sentence in Hinglish" },
                  pronunciation: { type: Type.STRING, description: "Pronunciation guide" },
                },
                required: ["english", "hindi", "hinglish_tip"],
              },
              description: "3-4 practical spoken English phrases for this exact image",
            },
            key_vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaning_hindi: { type: Type.STRING },
                  example: { type: Type.STRING },
                },
                required: ["word", "meaning_hindi"],
              },
              description: "3 key vocabulary words from this scene",
            },
            practice_challenge_hindi: {
              type: Type.STRING,
              description: "A challenge sentence in Hindi for user to speak in English based on this picture",
            },
          },
          required: [
            "identified_scene",
            "guru_note",
            "practical_sentences",
            "key_vocabulary",
            "practice_challenge_hindi",
          ],
        },
      },
    });

    const rawText = response.text || "{}";
    const cleanedText = rawText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleanedText);

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error in /api/guru/analyze-photo:", error);
    res.status(500).json({
      error: "Photo analysis error.",
      details: error?.message || String(error),
    });
  }
});

// Endpoint 3: Generate dynamic practice challenge / quiz
app.post("/api/guru/quick-challenge", async (req, res) => {
  try {
    const { category, difficulty = "Beginner" } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate a fun, practical Hindi-to-English translation challenge for category "${category || "Daily Baat-cheet"}" and level "${difficulty}".
Output a realistic sentence Indians often say in daily life or work, with options, correct answer, Hinglish rule explanation, and common desi mistake to avoid.`,
      config: {
        temperature: 0.6,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hindi_sentence: { type: Type.STRING, description: "Hindi sentence to translate" },
            situation: { type: Type.STRING, description: "Context in Hinglish (e.g. 'Jab boss se chutti maangni ho')" },
            correct_english: { type: Type.STRING, description: "Correct English sentence" },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4 options (1 correct, 3 plausible wrong options with common Indian English errors)",
            },
            common_desi_mistake: { type: Type.STRING, description: "What most Indians say incorrectly" },
            grammar_rule_hinglish: { type: Type.STRING, description: "Why the correct answer is right in 1 line Hinglish" },
            pronunciation_tip: { type: Type.STRING, description: "Audio pronunciation tip" },
          },
          required: [
            "hindi_sentence",
            "situation",
            "correct_english",
            "options",
            "common_desi_mistake",
            "grammar_rule_hinglish",
          ],
        },
      },
    });

    const rawText = response.text || "{}";
    const cleanedText = rawText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleanedText);

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error in /api/guru/quick-challenge:", error);
    res.status(500).json({ error: "Failed to generate challenge", details: error?.message });
  }
});

// Vite middleware & Static serving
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
    console.log(`Angrezi Guru Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
