import express from "express";
import dotenv from "dotenv";
dotenv.config();
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { GOAL_CONFIG, Entry, Stats } from "./src/types";
import { differenceInDays, parseISO, isBefore, isAfter, startOfDay, format } from "date-fns";

// AI service functions are kept in a shared file but only imported on the server side
import {
  generateMissionBriefing,
  generateDailyFeedback,
  getAIAdvisorAdvice
} from "./src/services/geminiService";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("tracker.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE,
    amount REAL,
    source TEXT,
    hours REAL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  app.use(express.json());
  // allow requests from the Capacitor webview or any origin when testing mobile
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    next();
  });
  const PORT = 3000;

  // API Routes
  app.get("/api/entries", (req, res) => {
    const entries = db.prepare("SELECT * FROM entries ORDER BY date DESC").all();
    res.json(entries);
  });

  app.post("/api/entries", (req, res) => {
    const { date, amount, source, hours, notes } = req.body as Entry;
    
    // Prevent future entries
    const entryDate = parseISO(date);
    const today = startOfDay(new Date());
    if (isAfter(entryDate, today)) {
      return res.status(400).json({ error: "Cannot log future entries." });
    }

    try {
      const upsert = db.prepare(`
        INSERT INTO entries (date, amount, source, hours, notes)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(date) DO UPDATE SET
          amount = excluded.amount,
          source = excluded.source,
          hours = excluded.hours,
          notes = excluded.notes
      `);
      upsert.run(date, amount, source, hours, notes);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.get("/api/stats", (req, res) => {
    const entries = db.prepare("SELECT * FROM entries").all() as Entry[];
    const totalSaved = entries.reduce((sum, e) => sum + e.amount, 0);
    const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
    
    const startDate = parseISO(GOAL_CONFIG().START_DATE);
    const endDate = parseISO(GOAL_CONFIG().END_DATE);
    const today = startOfDay(new Date());

    const daysTotal = differenceInDays(endDate, startDate);
    const daysPassed = Math.max(0, differenceInDays(today, startDate));
    const daysRemaining = Math.max(0, differenceInDays(endDate, today));
    
    const remainingAmount = Math.max(0, GOAL_CONFIG().TOTAL_GOAL - totalSaved);
    
    const currentDailyAverage = daysPassed > 0 ? totalSaved / daysPassed : 0;
    const requiredDailyAverage = daysRemaining > 0 ? remainingAmount / daysRemaining : 0;
    
    // Ideal path calculation
    const idealDaily = GOAL_CONFIG().TOTAL_GOAL / daysTotal;
    const expectedByToday = idealDaily * daysPassed;
    const gap = totalSaved - expectedByToday;
    
    let performanceStatus: 'ahead' | 'on-track' | 'behind' = 'on-track';
    if (gap > 0) performanceStatus = 'ahead';
    else if (gap < 0) performanceStatus = 'behind';

    const projectedFinalSavings = currentDailyAverage * daysTotal;
    
    // Streak & best streak calculation
    let streak = 0;
    let bestStreak = 0;
    const sortedEntriesDesc = [...entries].sort((a, b) => b.date.localeCompare(a.date));
    for (let i = 0; i < sortedEntriesDesc.length; i++) {
        if (sortedEntriesDesc[i].amount > 0) streak++;
        else break;
    }
    const sortedEntriesAsc = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    let current = 0;
    for (const e of sortedEntriesAsc) {
      if (e.amount > 0) {
        current++;
        bestStreak = Math.max(bestStreak, current);
      } else {
        current = 0;
      }
    }

    const timeUsedPercent = (daysPassed / daysTotal) * 100;
const moneySavedPercent = (totalSaved / GOAL_CONFIG().TOTAL_GOAL) * 100;
    
    const efficiency = totalHours > 0 ? totalSaved / totalHours : 0;

    const monthlyScore = `${moneySavedPercent.toFixed(1)}%`;

    res.json({
      totalGoal: GOAL_CONFIG().TOTAL_GOAL,
      totalSaved,
      remainingAmount,
      daysTotal,
      daysPassed,
      daysRemaining,
      currentDailyAverage,
      requiredDailyAverage,
      performanceStatus,
      projectedFinalSavings,
      gap,
      streak,
      bestStreak,
      timeUsedPercent,
      moneySavedPercent,
      efficiency,
      monthlyScore
    });
  });

  // AI endpoints (server-side, keeps API key hidden)
  app.post("/api/ai/briefing", async (req, res) => {
    try {
      const stats = req.body as Stats;
      const briefing = await generateMissionBriefing(stats);
      res.json({ briefing });
    } catch (err) {
      console.error("AI briefing error", err);
      res.status(500).json({ briefing: "" });
    }
  });

  app.post("/api/ai/daily-feedback", async (req, res) => {
    try {
      const { stats, entry } = req.body as { stats: Stats; entry: Entry };
      const feedback = await generateDailyFeedback(stats, entry);
      res.json({ feedback });
    } catch (err) {
      console.error("AI feedback error", err);
      res.status(500).json({ feedback: "" });
    }
  });

  app.post("/api/ai/advice", async (req, res) => {
    try {
      const { stats, entries } = req.body as { stats: Stats; entries: Entry[] };
      const advice = await getAIAdvisorAdvice(stats, entries);
      res.json({ advice });
    } catch (err) {
      console.error("AI advice error", err);
      res.status(500).json({ advice: [] });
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
