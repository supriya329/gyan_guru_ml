import dotenv from "dotenv";
dotenv.config();
import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import * as googleTTS from 'google-tts-api';
import Replicate from "replicate";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("gyanguru.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    topic TEXT NOT NULL,
    level TEXT NOT NULL,
    content_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });

    const token = authHeader.split(" ")[1];
    const session = db.prepare("SELECT user_id FROM sessions WHERE token = ? AND expires_at > datetime('now')").get(token) as { user_id: string } | undefined;

    if (!session) return res.status(401).json({ error: "Invalid or expired token" });

    req.user = { id: session.user_id };
    next();
  };

  // Auth Routes
  app.post("/api/auth/signup", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Username and password required" });

    try {
      const existingUser = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
      if (existingUser) return res.status(400).json({ error: "Username already exists" });

      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = randomUUID();

      db.prepare("INSERT INTO users (id, username, password_hash) VALUES (?, ?, ?)").run(userId, username, hashedPassword);
      
      const token = randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days
      db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, userId, expiresAt);

      res.status(201).json({ token, user: { id: userId, username } });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Signup failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Username and password required" });

    try {
      const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, user.id, expiresAt);

      res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    const user = db.prepare("SELECT id, username FROM users WHERE id = ?").get(req.user.id);
    res.json(user);
  });

  let isGenerating = false;

  app.get("/api/image/generate", async (req, res) => {
  const { prompt } = req.query;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt required" });
  }

  // Dynamic placeholder image based on prompt
  const imageUrl = `https://picsum.photos/seed/${encodeURIComponent(
    prompt as string
  )}/1024`;

  res.json({ url: imageUrl });
});

  app.post("/api/tts/generate", async (req, res) => {
    const { script } = req.body;
    if (!script || !Array.isArray(script)) return res.status(400).json({ error: "Invalid script" });

    try {
      const audioBuffers: ArrayBuffer[] = [];

      for (const line of script) {
        const lang = line.speaker === 'Host' ? 'en-US' : 'en-GB'; 
        
        const urls = googleTTS.getAllAudioUrls(line.text, {
          lang: lang,
          slow: false,
          host: 'https://translate.google.com',
        });

        for (const url of urls) {
          const response = await fetch(url.url);
          const buffer = await response.arrayBuffer();
          audioBuffers.push(buffer);
        }
      }

      const totalLength = audioBuffers.reduce((acc, buf) => acc + buf.byteLength, 0);
      const combinedBuffer = Buffer.alloc(totalLength);
      let offset = 0;
      for (const buf of audioBuffers) {
        const buffer = Buffer.from(buf);
        buffer.copy(combinedBuffer, offset);
        offset += buf.byteLength;
      }

      res.set('Content-Type', 'audio/mpeg');
      res.send(combinedBuffer);
    } catch (error) {
      console.error("TTS generation failed", error);
      res.status(500).json({ error: "Failed to generate audio" });
    }
  });

  // API Routes
  app.get("/api/lessons", authenticate, (req: any, res) => {
    try {
      const lessons = db.prepare("SELECT id, topic, level, created_at FROM lessons WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
      res.json(lessons);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lessons" });
    }
  });

  app.get("/api/lessons/:id", authenticate, (req: any, res) => {
    try {
      const lesson = db.prepare("SELECT * FROM lessons WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id) as any;
      if (!lesson) return res.status(404).json({ error: "Lesson not found" });
      res.json({
        ...lesson,
        content: JSON.parse(lesson.content_json)
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lesson" });
    }
  });

  app.post("/api/lessons", authenticate, (req: any, res) => {
    const { id, topic, level, content } = req.body;
    try {
      db.prepare("INSERT INTO lessons (id, user_id, topic, level, content_json) VALUES (?, ?, ?, ?, ?)").run(
        id, req.user.id, topic, level, JSON.stringify(content)
      );
      res.status(201).json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to save lesson" });
    }
  });

  app.post("/api/lessons/:id/quiz", authenticate, (req: any, res) => {
    const { score, total } = req.body;
    try {
      db.prepare("INSERT INTO quiz_attempts (user_id, lesson_id, score, total) VALUES (?, ?, ?, ?)").run(
        req.user.id, req.params.id, score, total
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save quiz attempt" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
