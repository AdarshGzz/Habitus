import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { sql, runMigration } from "./db.js";
import { signToken, verifyToken } from "./auth.js";
import { sendOTP } from "./email.js";

const app = express();
export default app;
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

app.use(cors({ origin: ["http://localhost:8080", "http://localhost:5173"] }));
app.use(express.json());

// ─── Auth Middleware ──────────────────────────────────────────────────────────

declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace Express {
        interface Request {
            userId?: number;
            userEmail?: string;
        }
    }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }
    const token = auth.slice(7);
    const payload = verifyToken(token);
    if (!payload) {
        res.status(401).json({ error: "Invalid or expired token" });
        return;
    }
    req.userId = payload.userId;
    req.userEmail = payload.email;
    next();
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function getDateRange(view: string, month: number, year: number) {
    if (view === "years") {
        return { startDate: `${year}-01-01`, endDate: `${year}-12-31` };
    }
    if (view === "quarters") {
        const quarter = Math.floor((month - 1) / 3);
        const startMonth = quarter * 3 + 1;
        return {
            startDate: `${year}-${String(startMonth).padStart(2, "0")}-01`,
            endDate: `${year}-${String(startMonth + 2).padStart(2, "0")}-31`,
        };
    }
    return {
        startDate: `${year}-${String(month).padStart(2, "0")}-01`,
        endDate: `${year}-${String(month).padStart(2, "0")}-31`,
    };
}

const DEFAULT_CATEGORIES = [
    { name: "Health & Fitness", color: "bg-chart-blue", difficulty: 2 },
    { name: "Nutrition & Wellness", color: "bg-chart-mint", difficulty: 1 },
    { name: "Mental & Spiritual", color: "bg-dusty-rose", difficulty: 1 },
    { name: "Productivity & Career", color: "bg-soft-amber", difficulty: 3 },
    { name: "Personal Development", color: "bg-lavender", difficulty: 2 },
    { name: "Home & Environment", color: "bg-chart-green", difficulty: 1 },
    { name: "Finance", color: "bg-chart-yellow", difficulty: 2 },
    { name: "Social & Relationships", color: "bg-chart-pink", difficulty: 1 },
];

const DEFAULT_HABITS = [
    { name: "Gym/Workout", category: 0, order: 0 },
    { name: "10k Steps", category: 0, order: 1 },
    { name: "Yoga/Stretching", category: 0, order: 2 },
    { name: "Sport", category: 0, order: 3 },
    { name: "Physical Therapy", category: 0, order: 4 },
    { name: "Drink Water", category: 1, order: 5 },
    { name: "No Sugar", category: 1, order: 6 },
    { name: "Eat Fruit/Veg", category: 1, order: 7 },
    { name: "Take Vitamins/Meds", category: 1, order: 8 },
    { name: "Meal Prep", category: 1, order: 9 },
    { name: "Meditation", category: 2, order: 10 },
    { name: "Journaling", category: 2, order: 11 },
    { name: "Gratitude List", category: 2, order: 12 },
    { name: "Therapy", category: 2, order: 13 },
    { name: "Breathing Exercises", category: 2, order: 14 },
    { name: "Deep Work (2 hours)", category: 3, order: 15 },
    { name: "Inbox Zero", category: 3, order: 16 },
    { name: "Networking", category: 3, order: 17 },
    { name: "Planning Tomorrow", category: 3, order: 18 },
    { name: "Skill Practice", category: 3, order: 19 },
    { name: "Reading", category: 4, order: 20 },
    { name: "Language Learning", category: 4, order: 21 },
    { name: "Podcast/Audiobook", category: 4, order: 22 },
    { name: "Playing Instrument", category: 4, order: 23 },
    { name: "Make Bed", category: 5, order: 24 },
    { name: "10-Minute Tidy", category: 5, order: 25 },
    { name: "Water Plants", category: 5, order: 26 },
    { name: "Laundry", category: 5, order: 27 },
    { name: "Clean Dishes", category: 5, order: 28 },
    { name: "No Spend Day", category: 6, order: 29 },
    { name: "Track Expenses", category: 6, order: 30 },
    { name: "Save $X", category: 6, order: 31 },
    { name: "Review Subscriptions", category: 6, order: 32 },
    { name: "Call Parents", category: 7, order: 33 },
    { name: "Date Night", category: 7, order: 34 },
    { name: "Text a Friend", category: 7, order: 35 },
    { name: "Random Act of Kindness", category: 7, order: 36 },
];

async function seedUserHabits(userId: number) {
    // Only seed if user has no habits yet
    const existing = await sql`SELECT id FROM habits WHERE user_id = ${userId} LIMIT 1`;
    if (existing.length > 0) return;

    // Ensure our new global categories exist
    for (const c of DEFAULT_CATEGORIES) {
        const existingCat = await sql`SELECT id FROM categories WHERE name = ${c.name} LIMIT 1`;
        if (existingCat.length === 0) {
            await sql`
                INSERT INTO categories (name, color, difficulty)
                VALUES (${c.name}, ${c.color}, ${c.difficulty})
            `;
        }
    }

    // Get the IDs of all global categories since ON CONFLICT means their ids might be different 
    const cats = await sql`SELECT id, name FROM categories`;
    const nameToId: Record<string, number> = {};
    for (const c of cats) {
        nameToId[(c as { name: string }).name] = (c as { id: number }).id;
    }

    // Insert habits mapping the array index to category name, then category ID
    for (const h of DEFAULT_HABITS) {
        const catName = DEFAULT_CATEGORIES[h.category]?.name;
        const catId = catName ? nameToId[catName] : Object.values(nameToId)[0];
        if (catId) {
            await sql`
            INSERT INTO habits (name, category_id, user_id, sort_order, active)
            VALUES (${h.name}, ${catId}, ${userId}, ${h.order}, true)
            `;
        }
    }
}

// ─── AUTH ROUTES ──────────────────────────────────────────────────────────────

// POST /api/auth/send-otp
app.post("/api/auth/send-otp", async (req, res) => {
    try {
        const { email } = req.body as { email?: string };
        if (!email || !email.includes("@")) {
            res.status(400).json({ error: "Valid email required" });
            return;
        }

        const code = generateOTP();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

        // Invalidate old codes for this email
        await sql`UPDATE otp_codes SET used = true WHERE email = ${email}`;

        // Store new OTP
        await sql`
      INSERT INTO otp_codes (email, code, expires_at)
      VALUES (${email.toLowerCase()}, ${code}, ${expiresAt.toISOString()})
    `;

        await sendOTP(email, code);

        res.json({ message: "OTP sent" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to send OTP" });
    }
});

// POST /api/auth/verify-otp
app.post("/api/auth/verify-otp", async (req, res) => {
    try {
        const { email, code, name } = req.body as { email?: string; code?: string; name?: string };
        if (!email || !code) {
            res.status(400).json({ error: "email and code required" });
            return;
        }

        const normalizedEmail = email.toLowerCase();

        // Find valid OTP
        const [otp] = await sql`
      SELECT * FROM otp_codes
      WHERE email = ${normalizedEmail}
        AND code = ${code}
        AND used = false
        AND expires_at > NOW()
      ORDER BY created_at DESC
      LIMIT 1
    `;

        if (!otp) {
            res.status(401).json({ error: "Invalid or expired code" });
            return;
        }

        // Mark as used
        await sql`UPDATE otp_codes SET used = true WHERE id = ${(otp as { id: number }).id}`;

        // Upsert user
        const [user] = await sql`
      INSERT INTO users (email, name)
      VALUES (${normalizedEmail}, ${name || email.split("@")[0]})
      ON CONFLICT (email)
      DO UPDATE SET name = COALESCE(users.name, EXCLUDED.name)
      RETURNING *
    `;

        const userId = (user as { id: number }).id;

        // Seed habits for new users
        await seedUserHabits(userId);

        const token = signToken(userId, normalizedEmail);

        res.json({ token, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Verification failed" });
    }
});

// GET /api/auth/me
app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
        const [user] = await sql`SELECT id, email, name, avatar_color, created_at FROM users WHERE id = ${req.userId!}`;
        if (!user) { res.status(404).json({ error: "User not found" }); return; }
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

// PATCH /api/auth/me
app.patch("/api/auth/me", requireAuth, async (req, res) => {
    try {
        const { name } = req.body as { name?: string };
        const [user] = await sql`
      UPDATE users SET name = ${name || ""} WHERE id = ${req.userId!} RETURNING *
    `;
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update user" });
    }
});

// ─── HABITS ──────────────────────────────────────────────────────────────────

app.get("/api/habits", requireAuth, async (req, res) => {
    try {
        const habits = await sql`
      SELECT h.id, h.name, h.sort_order, h.active,
             c.id as category_id, c.name as category_name,
             c.color as category_color, c.difficulty
      FROM habits h
      LEFT JOIN categories c ON h.category_id = c.id
      WHERE h.active = true AND h.user_id = ${req.userId!}
      ORDER BY h.sort_order ASC, h.id ASC
    `;
        res.json(habits);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch habits" });
    }
});

app.post("/api/habits", requireAuth, async (req, res) => {
    try {
        const { name, category_id } = req.body as { name: string; category_id: number };
        if (!name || !category_id) {
            res.status(400).json({ error: "Name and category_id are required" });
            return;
        }

        const [habit] = await sql`
            INSERT INTO habits (name, category_id, user_id, active)
            VALUES (${name}, ${category_id}, ${req.userId!}, true)
            RETURNING *
        `;
        res.json(habit);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create habit" });
    }
});

app.patch("/api/habits/:id", requireAuth, async (req, res) => {
    try {
        const habitId = parseInt(req.params.id as string);
        const { name, category_id } = req.body as { name?: string; category_id?: number };

        if (!habitId) {
            res.status(400).json({ error: "Invalid habit ID" });
            return;
        }

        const [habit] = await sql`
            UPDATE habits 
            SET 
                name = COALESCE(${name || null}, name),
                category_id = COALESCE(${category_id || null}, category_id)
            WHERE id = ${habitId} AND user_id = ${req.userId!}
            RETURNING *
        `;

        if (!habit) {
            res.status(404).json({ error: "Habit not found" });
            return;
        }

        res.json(habit);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update habit" });
    }
});

app.delete("/api/habits/:id", requireAuth, async (req, res) => {
    try {
        const habitId = parseInt(req.params.id as string);
        if (!habitId) {
            res.status(400).json({ error: "Invalid habit ID" });
            return;
        }

        // Soft delete
        const [habit] = await sql`
            UPDATE habits 
            SET active = false 
            WHERE id = ${habitId} AND user_id = ${req.userId!}
            RETURNING *
        `;

        if (!habit) {
            res.status(404).json({ error: "Habit not found" });
            return;
        }

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to delete habit" });
    }
});

app.get("/api/categories", requireAuth, async (_req, res) => {
    try {
        const cats = await sql`SELECT * FROM categories ORDER BY sort_order ASC, id ASC`;
        res.json(cats);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch categories" });
    }
});

// ─── COMPLETIONS ─────────────────────────────────────────────────────────────

app.get("/api/completions", requireAuth, async (req, res) => {
    try {
        const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
        const year = parseInt(req.query.year as string) || new Date().getFullYear();
        const view = (req.query.view as string) || "month";
        const { startDate, endDate } = getDateRange(view, month, year);

        const completions = await sql`
      SELECT hc.id, hc.habit_id, hc.completed_date::text, hc.created_at
      FROM habit_completions hc
      JOIN habits h ON hc.habit_id = h.id
      WHERE h.user_id = ${req.userId!}
        AND hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
      ORDER BY hc.completed_date ASC
    `;
        res.json(completions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch completions" });
    }
});

app.post("/api/completions", requireAuth, async (req, res) => {
    try {
        const { habit_id, date } = req.body as { habit_id: number; date: string };
        if (!habit_id || !date) { res.status(400).json({ error: "habit_id and date required" }); return; }

        // Verify habit belongs to user
        const [habit] = await sql`SELECT id FROM habits WHERE id = ${habit_id} AND user_id = ${req.userId!}`;
        if (!habit) { res.status(403).json({ error: "Forbidden" }); return; }

        const existing = await sql`
      SELECT id FROM habit_completions WHERE habit_id = ${habit_id} AND completed_date = ${date}::date
    `;

        if (existing.length > 0) {
            await sql`DELETE FROM habit_completions WHERE habit_id = ${habit_id} AND completed_date = ${date}::date`;
            res.json({ action: "removed" });
        } else {
            const [row] = await sql`
        INSERT INTO habit_completions (habit_id, completed_date)
        VALUES (${habit_id}, ${date}::date) RETURNING *
      `;
            res.json({ action: "added", completion: row });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to toggle completion" });
    }
});

// ─── NOTES ───────────────────────────────────────────────────────────────────

app.get("/api/notes", requireAuth, async (req, res) => {
    try {
        const habitId = parseInt(req.query.habitId as string);
        const date = req.query.date as string;
        if (!habitId || !date) { res.status(400).json({ error: "habitId and date required" }); return; }

        const [note] = await sql`
      SELECT hn.* FROM habit_notes hn
      JOIN habits h ON hn.habit_id = h.id
      WHERE hn.habit_id = ${habitId} AND hn.note_date = ${date}::date AND h.user_id = ${req.userId!}
    `;
        res.json(note || null);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch note" });
    }
});

app.post("/api/notes", requireAuth, async (req, res) => {
    try {
        const { habit_id, date, content } = req.body as { habit_id: number; date: string; content: string };
        if (!habit_id || !date) { res.status(400).json({ error: "habit_id and date required" }); return; }

        const [note] = await sql`
      INSERT INTO habit_notes (habit_id, note_date, content, updated_at)
      VALUES (${habit_id}, ${date}::date, ${content || ""}, NOW())
      ON CONFLICT (habit_id, note_date)
      DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()
      RETURNING *
    `;
        res.json(note);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save note" });
    }
});

// GET /api/notes/month — all notes for a given month (for heatmap indicators + notes list)
app.get("/api/notes/month", requireAuth, async (req, res) => {
    try {
        const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
        const year = parseInt(req.query.year as string) || new Date().getFullYear();
        const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
        const endDate = `${year}-${String(month).padStart(2, "0")}-31`;

        const notes = await sql`
      SELECT hn.id, hn.habit_id, hn.note_date::text as note_date, hn.content, hn.updated_at,
             h.name as habit_name, c.name as category_name, c.color as category_color
      FROM habit_notes hn
      JOIN habits h ON hn.habit_id = h.id
      LEFT JOIN categories c ON h.category_id = c.id
      WHERE h.user_id = ${req.userId!}
        AND hn.note_date BETWEEN ${startDate}::date AND ${endDate}::date
        AND hn.content != ''
      ORDER BY hn.note_date DESC, h.name ASC
    `;
        res.json(notes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch month notes" });
    }
});

// ─── ANALYTICS ───────────────────────────────────────────────────────────────

app.get("/api/analytics", requireAuth, async (req, res) => {
    try {
        const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
        const year = parseInt(req.query.year as string) || new Date().getFullYear();
        const view = (req.query.view as string) || "month";
        const { startDate, endDate } = getDateRange(view, month, year);
        const userId = req.userId!;

        let dailyStats: any[] = [];
        let monthlyStats: any[] = [];

        if (view === "years") {
            monthlyStats = await sql`
                SELECT to_char(hc.completed_date, 'YYYY-MM') as month, COUNT(*) as completed_count
                FROM habit_completions hc
                JOIN habits h ON hc.habit_id = h.id
                WHERE h.user_id = ${userId}
                  AND hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
                GROUP BY to_char(hc.completed_date, 'YYYY-MM')
                ORDER BY to_char(hc.completed_date, 'YYYY-MM') ASC
            `;
        } else {
            dailyStats = await sql`
                SELECT hc.completed_date::text as date, COUNT(*) as completed_count
                FROM habit_completions hc
                JOIN habits h ON hc.habit_id = h.id
                WHERE h.user_id = ${userId}
                  AND hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
                GROUP BY hc.completed_date ORDER BY hc.completed_date ASC
            `;
        } const categoryStats = await sql`
      SELECT c.id, c.name, c.color, c.difficulty,
        COUNT(hc.id) as completed_count,
        COUNT(DISTINCT h.id) as habit_count,
        COUNT(hc.id) * c.difficulty as total_points
      FROM categories c
      LEFT JOIN habits h ON h.category_id = c.id AND h.active = true AND h.user_id = ${userId}
      LEFT JOIN habit_completions hc ON hc.habit_id = h.id
        AND hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
      WHERE EXISTS (SELECT 1 FROM habits hh WHERE hh.category_id = c.id AND hh.user_id = ${userId})
      GROUP BY c.id, c.name, c.color, c.difficulty
      ORDER BY completed_count DESC
    `;

        const topHabits = await sql`
      SELECT h.id, h.name,
        c.name as category_name, c.color as category_color,
        COUNT(hc.id) as completed_count,
        ROUND(COUNT(hc.id) * 100.0 / GREATEST((${endDate}::date - ${startDate}::date + 1), 1), 1) as completion_pct
      FROM habits h
      LEFT JOIN categories c ON h.category_id = c.id
      LEFT JOIN habit_completions hc ON hc.habit_id = h.id
        AND hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
      WHERE h.active = true AND h.user_id = ${userId}
      GROUP BY h.id, h.name, c.name, c.color
      ORDER BY completed_count DESC LIMIT 10
    `;

        const [overall] = await sql`
      SELECT COUNT(hc.id) as completed,
        (SELECT COUNT(*) FROM habits WHERE active = true AND user_id = ${userId}) *
        (${endDate}::date - ${startDate}::date + 1) as possible
      FROM habit_completions hc
      JOIN habits h ON hc.habit_id = h.id
      WHERE h.user_id = ${userId}
        AND hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
    `;

        const today = new Date().toISOString().slice(0, 10);
        const [missedToday] = await sql`
      SELECT COUNT(*) as count FROM habits h
      WHERE h.active = true AND h.user_id = ${userId}
      AND NOT EXISTS (
        SELECT 1 FROM habit_completions hc
        WHERE hc.habit_id = h.id AND hc.completed_date = ${today}::date
      )
    `;

        const prevStart = new Date(startDate);
        prevStart.setMonth(prevStart.getMonth() - 1);
        const prevEnd = new Date(endDate);
        prevEnd.setMonth(prevEnd.getMonth() - 1);

        const [prevOverall] = await sql`
      SELECT COUNT(hc.id) as completed FROM habit_completions hc
      JOIN habits h ON hc.habit_id = h.id
      WHERE h.user_id = ${userId}
        AND hc.completed_date BETWEEN ${prevStart.toISOString().slice(0, 10)}::date AND ${prevEnd.toISOString().slice(0, 10)}::date
    `;

        const completed = parseInt(String(overall?.completed || 0));
        const possible = parseInt(String(overall?.possible || 0));
        const prevCompleted = parseInt(String(prevOverall?.completed || 0));
        const score = possible > 0 ? Math.round((completed / possible) * 100) : 0;
        const growth = prevCompleted > 0 ? Math.round(((completed - prevCompleted) / prevCompleted) * 100) : 0;

        // ─── Streaks Breakdown ───────────────────────────────────────────────────
        const allCompletions = await sql`
            SELECT hc.habit_id, hc.completed_date::text as date
            FROM habit_completions hc
            JOIN habits h ON hc.habit_id = h.id
            WHERE h.user_id = ${userId}
            ORDER BY hc.completed_date DESC
        `;

        const habitStreaks: Record<number, { current: number; longest: number }> = {};
        const completionsByHabit: Record<number, string[]> = {};

        allCompletions.forEach((c: any) => {
            if (!completionsByHabit[c.habit_id]) completionsByHabit[c.habit_id] = [];
            completionsByHabit[c.habit_id].push(c.date);
        });

        const todayDate = new Date().toISOString().slice(0, 10);
        const yesterdayDate = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

        Object.keys(completionsByHabit).forEach((habitIdStr) => {
            const habitId = parseInt(habitIdStr);
            const dates = completionsByHabit[habitId]; // Already sorted DESC

            let current = 0;
            let longest = 0;
            let tempStreak = 0;

            // Current Streak logic
            const hasToday = dates[0] === todayDate;
            const hasYesterday = dates[0] === yesterdayDate || (dates[1] === yesterdayDate && hasToday);

            if (hasToday || hasYesterday) {
                let checkDate = new Date(dates[0]);
                current = 1;
                for (let i = 1; i < dates.length; i++) {
                    const prevDate = new Date(dates[i]);
                    const diffDays = Math.round((checkDate.getTime() - prevDate.getTime()) / 86400000);
                    if (diffDays === 1) {
                        current++;
                        checkDate = prevDate;
                    } else {
                        break;
                    }
                }
            }

            // Longest Streak logic
            if (dates.length > 0) {
                tempStreak = 1;
                longest = 1;
                for (let i = 1; i < dates.length; i++) {
                    const d1 = new Date(dates[i - 1]);
                    const d2 = new Date(dates[i]);
                    const diff = Math.round((d1.getTime() - d2.getTime()) / 86400000);
                    if (diff === 1) {
                        tempStreak++;
                    } else {
                        longest = Math.max(longest, tempStreak);
                        tempStreak = 1;
                    }
                }
                longest = Math.max(longest, tempStreak);
            }

            habitStreaks[habitId] = { current, longest };
        });

        res.json({
            score, completed, possible, growth,
            missed_today: parseInt(String(missedToday?.count || 0)),
            daily_stats: dailyStats,
            monthly_stats: monthlyStats,
            category_stats: categoryStats,
            top_habits: topHabits.map((h: any) => ({
                ...h,
                current_streak: habitStreaks[h.id]?.current || 0,
                longest_streak: habitStreaks[h.id]?.longest || 0,
            })),
            streaks: habitStreaks,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch analytics" });
    }
});

// ─── WEEKLY ──────────────────────────────────────────────────────────────────

app.get("/api/weekly", requireAuth, async (req, res) => {
    try {
        const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
        const year = parseInt(req.query.year as string) || new Date().getFullYear();
        const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
        const endDate = `${year}-${String(month).padStart(2, "0")}-31`;

        const weeklyData = await sql`
      SELECT CEIL(EXTRACT(DAY FROM hc.completed_date) / 7.0) as week_num,
        c.id as category_id, c.name as category_name, c.color as category_color,
        COUNT(hc.id) as count
      FROM habit_completions hc
      JOIN habits h ON hc.habit_id = h.id
      JOIN categories c ON h.category_id = c.id
      WHERE hc.completed_date BETWEEN ${startDate}::date AND ${endDate}::date
        AND h.user_id = ${req.userId!}
      GROUP BY week_num, c.id, c.name, c.color
      ORDER BY week_num ASC, c.id ASC
    `;
        res.json(weeklyData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch weekly data" });
    }
});

// ─── Start ────────────────────────────────────────────────────────────────────

async function start() {
    try {
        await runMigration();
        app.listen(PORT, () => console.log(`🚀 API server running at http://localhost:${PORT}`));
    } catch (err) {
        console.error("❌ Failed to start server:", err);
        process.exit(1);
    }
}

if (process.env.NODE_ENV !== "production") {
    start();
} else {
    runMigration().catch(err => console.error("Migration failed:", err));
}
