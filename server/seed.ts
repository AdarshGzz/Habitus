import "dotenv/config";
import { sql, runMigration } from "./db.js";

const CATEGORIES = [
    { name: "Exercise / Gymnastics", color: "bg-chart-blue", difficulty: 2 },
    { name: "Environmental Awareness", color: "bg-pale-mint", difficulty: 1 },
    { name: "Mindfulness", color: "bg-dusty-rose", difficulty: 1 },
    { name: "Meditation", color: "bg-soft-amber", difficulty: 1 },
    { name: "Learning & Development", color: "bg-lavender", difficulty: 3 },
];

const HABITS = [
    { name: "Repeat brain teasers", category: 4, order: 0 },
    { name: "Integrated learning goals", category: 4, order: 1 },
    { name: "Master 10-15 minutes of stretches", category: 0, order: 2 },
    { name: "Read 8-10 pages of nonfiction", category: 4, order: 3 },
    { name: "Think more like an optimist", category: 2, order: 4 },
    { name: "Plan course outlines", category: 4, order: 5 },
    { name: "Natural abstract paint sketching", category: 4, order: 6 },
    { name: "Research & Spreadsheets", category: 4, order: 7 },
    { name: "Nature relaxation walk", category: 1, order: 8 },
    { name: "Practice craft & imagination", category: 4, order: 9 },
    { name: "Focus meditation 15 minutes", category: 2, order: 10 },
    { name: "Morning yoga & stretches", category: 0, order: 11 },
];

async function seed() {
    try {
        await runMigration();
        console.log("🌱 Seeding categories...");

        // Clear existing data
        await sql`DELETE FROM habit_completions`;
        await sql`DELETE FROM habit_notes`;
        await sql`DELETE FROM habits`;
        await sql`DELETE FROM categories`;

        // Insert categories
        const catIds: number[] = [];
        for (let i = 0; i < CATEGORIES.length; i++) {
            const c = CATEGORIES[i];
            const [row] = await sql`
        INSERT INTO categories (name, color, difficulty, sort_order)
        VALUES (${c.name}, ${c.color}, ${c.difficulty}, ${i})
        RETURNING id
      `;
            catIds.push((row as { id: number }).id);
        }

        console.log("🌱 Seeding habits...");
        // Insert habits
        for (const h of HABITS) {
            await sql`
        INSERT INTO habits (name, category_id, sort_order, active)
        VALUES (${h.name}, ${catIds[h.category]}, ${h.order}, true)
      `;
        }

        // Seed some sample completions for this month
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        const daysInMonth = new Date(year, month, 0).getDate();
        const today = now.getDate();

        console.log("🌱 Seeding sample completions...");
        const habits = await sql`SELECT id FROM habits`;
        for (const habit of habits) {
            for (let day = 1; day <= Math.min(today, daysInMonth); day++) {
                if (Math.random() > 0.4) {
                    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    await sql`
            INSERT INTO habit_completions (habit_id, completed_date)
            VALUES (${(habit as { id: number }).id}, ${dateStr}::date)
            ON CONFLICT DO NOTHING
          `;
                }
            }
        }

        console.log("✅ Seed complete!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Seed failed:", err);
        process.exit(1);
    }
}

seed();
