import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { OpenAI } from "openai";
import db from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Stream GPT responses
app.post("/chat", async (req, res) => {
  const { sessionId, message } = req.body;

  // Save user message
  db.run("INSERT INTO messages (sessionId, role, content) VALUES (?, ?, ?)", [sessionId, "user", message]);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");

  const stream = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: message }],
    stream: true,
  });

  let botMessage = "";

  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content || "";
    botMessage += token;
    res.write(token);
  }

  // Save bot reply
  db.run("INSERT INTO messages (sessionId, role, content) VALUES (?, ?, ?)", [sessionId, "assistant", botMessage]);

  res.end();
});

// Get history
app.get("/history/:sessionId", (req, res) => {
  db.all("SELECT role, content FROM messages WHERE sessionId = ?", [req.params.sessionId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(5000, () => console.log("🚀 Backend running on http://localhost:5000"));
