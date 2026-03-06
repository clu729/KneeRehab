import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "knee_rehab.db");
const db = new Database(dbPath);

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS login_attempts (
    ip TEXT PRIMARY KEY,
    attempts INTEGER DEFAULT 0,
    last_attempt INTEGER
  );

  CREATE TABLE IF NOT EXISTS exercise_library (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    module TEXT, -- 'release', 'activation', 'strength'
    reps TEXT,
    cues TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS daily_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE,
    stiffness_score INTEGER,
    last_night_pain INTEGER,
    symptoms TEXT -- JSON string of array
  );

  CREATE TABLE IF NOT EXISTS task_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    exercise_id INTEGER,
    status INTEGER DEFAULT 0, -- 0: pending, 1: done
    UNIQUE(date, exercise_id)
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE,
    pain_score INTEGER,
    notes TEXT
  );
`);

// Seed Data if empty
const userCount = db.prepare("SELECT count(*) as count FROM users").get() as { count: number };
// Force reset admin user if exists to ensure password is correct
db.prepare("DELETE FROM users WHERE username = 'admin'").run();
const defaultPassword = process.env.APP_PASSWORD || "123456";
db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run("admin", defaultPassword);
console.log(`Seeded/Reset admin user. Default password: ${defaultPassword}`);

const exerciseCount = db.prepare("SELECT count(*) as count FROM exercise_library").get() as { count: number };
if (exerciseCount.count === 0) {
  const exercises = [
    // Module 1: Release (松解)
    { name: "泡沫轴滚大腿前侧", module: "release", reps: "每条腿 2 分钟", cues: "缓慢滚动，在痛点停留。", image_url: "" },
    { name: "髂胫束松解", module: "release", reps: "每条腿 1 分钟", cues: "避免直接在骨头上滚动。", image_url: "" },
    
    // Module 2: Activation (激活)
    { name: "蚌式开合", module: "activation", reps: "3 组 x 15 次", cues: "保持骨盆垂直地面，不要向后翻转。", image_url: "" },
    { name: "臀桥", module: "activation", reps: "3 组 x 12 次", cues: "顶峰收缩臀部，保持核心收紧。", image_url: "" },
    
    // Module 3: Strength (强化)
    { name: "靠墙静蹲", module: "strength", reps: "3 组 x 45 秒", cues: "大脚趾抓地，膝盖不超过脚尖。", image_url: "" },
    { name: "直腿抬高", module: "strength", reps: "3 组 x 10 次", cues: "膝盖完全伸直，控制下落速度。", image_url: "" },
    { name: "终末端伸膝 (TKE)", module: "strength", reps: "3 组 x 15 次", cues: "专注于股内侧肌收缩，完全伸直膝盖。", image_url: "" }
  ];

  const insert = db.prepare("INSERT INTO exercise_library (name, module, reps, cues, image_url) VALUES (@name, @module, @reps, @cues, @image_url)");
  exercises.forEach(ex => insert.run(ex));
} else {
  // Update existing to Chinese (Migration)
  const updates = [
    { name: "泡沫轴滚大腿前侧", module: "release", reps: "每条腿 2 分钟", cues: "缓慢滚动，在痛点停留。", oldName: "Foam Rolling Quadriceps" },
    { name: "髂胫束松解", module: "release", reps: "每条腿 1 分钟", cues: "避免直接在骨头上滚动。", oldName: "IT Band Release" },
    { name: "蚌式开合", module: "activation", reps: "3 组 x 15 次", cues: "保持骨盆垂直地面，不要向后翻转。", oldName: "Clam Shells" },
    { name: "臀桥", module: "activation", reps: "3 组 x 12 次", cues: "顶峰收缩臀部，保持核心收紧。", oldName: "Glute Bridges" },
    { name: "靠墙静蹲", module: "strength", reps: "3 组 x 45 秒", cues: "大脚趾抓地，膝盖不超过脚尖。", oldName: "Wall Sit" },
    { name: "直腿抬高", module: "strength", reps: "3 组 x 10 次", cues: "膝盖完全伸直，控制下落速度。", oldName: "Straight Leg Raise" },
    { name: "终末端伸膝 (TKE)", module: "strength", reps: "3 组 x 15 次", cues: "专注于股内侧肌收缩，完全伸直膝盖。", oldName: "Terminal Knee Extension" }
  ];
  const update = db.prepare("UPDATE exercise_library SET name = @name, reps = @reps, cues = @cues WHERE name = @oldName");
  updates.forEach(u => update.run(u));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Routes
  
  // Auth
  app.post("/api/login", (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    
    // 1. Check Brute Force
    const attempt = db.prepare("SELECT * FROM login_attempts WHERE ip = ?").get(ip) as any;
    if (attempt) {
      if (attempt.attempts >= 5 && (now - attempt.last_attempt) < 15 * 60 * 1000) {
        return res.status(429).json({ error: "尝试次数过多，请15分钟后再试" });
      }
      // Reset if timeout passed
      if ((now - attempt.last_attempt) >= 15 * 60 * 1000) {
        db.prepare("UPDATE login_attempts SET attempts = 0, last_attempt = ? WHERE ip = ?").run(now, ip);
      }
    }

    let { password } = req.body || {};
    if (password) password = String(password).trim();

    const user = db.prepare("SELECT * FROM users WHERE username = 'admin'").get() as any;
    
    if (user && user.password === password) {
      // Success: Reset attempts
      db.prepare("DELETE FROM login_attempts WHERE ip = ?").run(ip);
      
      const forceChangePassword = (password === "123456");
      res.json({ success: true, token: "dummy-token", forceChangePassword });
    } else {
      // Fail: Increment attempts
      if (attempt) {
        db.prepare("UPDATE login_attempts SET attempts = attempts + 1, last_attempt = ? WHERE ip = ?").run(now, ip);
      } else {
        db.prepare("INSERT INTO login_attempts (ip, attempts, last_attempt) VALUES (?, 1, ?)").run(ip, now);
      }
      res.status(401).json({ error: "密码错误" });
    }
  });

  // Change Password
  app.post("/api/change-password", (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: "新密码长度至少需要6位" });
    }

    const user = db.prepare("SELECT * FROM users WHERE username = 'admin'").get() as any;
    if (user && user.password === oldPassword) {
      db.prepare("UPDATE users SET password = ? WHERE username = 'admin'").run(newPassword);
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "旧密码错误" });
    }
  });

  // Get Status for a specific date (default today)
  app.get("/api/status", (req, res) => {
    const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
    
    const preCheck = db.prepare("SELECT * FROM daily_logs WHERE date = ?").get(date);
    const feedback = db.prepare("SELECT * FROM feedback WHERE date = ?").get(date);
    const tasks = db.prepare(`
      SELECT tr.*, el.name, el.module, el.reps, el.cues, el.image_url 
      FROM task_records tr 
      JOIN exercise_library el ON tr.exercise_id = el.id 
      WHERE tr.date = ?
    `).all(date);

    res.json({
      date,
      preCheck: preCheck || null,
      feedback: feedback || null,
      tasks: tasks || []
    });
  });

  // Submit Pre-Check
  app.post("/api/pre-check", (req, res) => {
    const { date, stiffness_score, last_night_pain, symptoms } = req.body;
    
    try {
      db.prepare(`
        INSERT INTO daily_logs (date, stiffness_score, last_night_pain, symptoms)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(date) DO UPDATE SET
        stiffness_score = excluded.stiffness_score,
        last_night_pain = excluded.last_night_pain,
        symptoms = excluded.symptoms
      `).run(date, stiffness_score, last_night_pain, JSON.stringify(symptoms));

      // Generate Tasks based on logic
      // Logic: IF last_night_pain > 4 OR symptoms has 'heat' or 'swelling'
      // THEN: Module 1 only
      // ELSE: Module 1 + 2 + 3
      
      const hasSevereSymptoms = symptoms.includes('heat') || symptoms.includes('swelling');
      const isSevere = last_night_pain > 4 || hasSevereSymptoms;
      
      let modules = ['release'];
      if (!isSevere) {
        modules = ['release', 'activation', 'strength'];
      }

      const exercises = db.prepare(`SELECT id FROM exercise_library WHERE module IN (${modules.map(() => '?').join(',')})`).all(modules);
      
      // Clear existing tasks for today (to regenerate)
      db.prepare("DELETE FROM task_records WHERE date = ?").run(date);
      
      const insertTask = db.prepare("INSERT INTO task_records (date, exercise_id) VALUES (?, ?)");
      exercises.forEach((ex: any) => insertTask.run(date, ex.id));

      res.json({ success: true, isSevere });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // Toggle Task
  app.post("/api/tasks/toggle", (req, res) => {
    const { id, status } = req.body;
    db.prepare("UPDATE task_records SET status = ? WHERE id = ?").run(status ? 1 : 0, id);
    res.json({ success: true });
  });

  // Submit Feedback
  app.post("/api/feedback", (req, res) => {
    const { date, pain_score, notes } = req.body;
    db.prepare(`
      INSERT INTO feedback (date, pain_score, notes)
      VALUES (?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
      pain_score = excluded.pain_score,
      notes = excluded.notes
    `).run(date, pain_score, notes);
    res.json({ success: true });
  });

  // History for Charts
  app.get("/api/history", (req, res) => {
    const logs = db.prepare("SELECT * FROM daily_logs ORDER BY date ASC").all();
    const feedbacks = db.prepare("SELECT * FROM feedback ORDER BY date ASC").all();
    const tasks = db.prepare("SELECT date, count(*) as total, sum(status) as completed FROM task_records GROUP BY date").all();

    // Merge data
    const history = logs.map((log: any) => {
      const fb: any = feedbacks.find((f: any) => f.date === log.date);
      const task: any = tasks.find((t: any) => t.date === log.date);
      return {
        date: log.date,
        pain_score: fb ? fb.pain_score : null,
        completion_rate: task ? (task.completed / task.total) * 100 : 0
      };
    });

    res.json(history);
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  // Global Error Handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
