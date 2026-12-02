// db.js: one shared connection pool to the Supabase PostgreSQL database.
import pg from "pg";
import "dotenv/config";

// TIMESTAMP columns (no time zone) are returned as plain text like
// "2026-11-28 09:30:00" so the browser shows exactly what is stored.
pg.types.setTypeParser(1114, (value) => value);

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase requires an encrypted connection
  max: 3,                             // keep it small on serverless
});
