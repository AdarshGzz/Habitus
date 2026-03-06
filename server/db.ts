import { neon } from "@neondatabase/serverless";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is required.");
}

export const sql = neon(process.env.DATABASE_URL);

/**
 * Run the schema.sql migration.
 * Splits on semicolons that are NOT inside $$ ... $$ blocks.
 */
export async function runMigration() {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");

    // Split on ";" but preserve DO $$ ... $$ blocks by splitting on matches
    // that are outside dollar-quoted strings
    const statements = splitSQL(schema);

    for (const stmt of statements) {
        if (stmt.trim()) {
            await sql.query(stmt.trim());
        }
    }

    console.log("✅ Database schema ready");
}

/**
 * Split SQL string on semicolons, preserving $$ ... $$ blocks.
 */
function splitSQL(sql: string): string[] {
    const results: string[] = [];
    let current = "";
    let inDollarQuote = false;
    let i = 0;

    while (i < sql.length) {
        // Check for $$ delimiter
        if (sql[i] === "$" && sql[i + 1] === "$") {
            inDollarQuote = !inDollarQuote;
            current += "$$";
            i += 2;
            continue;
        }

        if (sql[i] === ";" && !inDollarQuote) {
            current += ";";
            results.push(current);
            current = "";
            i++;
            continue;
        }

        current += sql[i];
        i++;
    }

    if (current.trim()) {
        results.push(current);
    }

    return results.filter((s) => s.trim().replace(/;$/, "").trim().length > 0);
}
