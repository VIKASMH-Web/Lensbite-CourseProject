import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';
import { initializeDatabase } from './init.js';
import { getDb } from './connection.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQLITE_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'lensbite.db');

const TABLE_ORDER = [
  'users',
  'user_profiles',
  'nutrition_goals',
  'dietary_preferences',
  'allergens',
  'food_items',
  'meals',
  'meal_items',
  'nutrition_records',
  'hydration_records',
  'fasting_sessions',
  'recipes',
  'recipe_ingredients',
  'saved_recipes',
  'weight_records',
  'user_settings'
];

async function migrate() {
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    console.error('Error: DATABASE_URL is not set. Provide your Neon or Supabase PostgreSQL connection string in DATABASE_URL before running db:migrate.');
    process.exit(1);
  }

  console.log('[LensBite Migrate] Applying PostgreSQL schema and seed records...');
  await initializeDatabase();
  const pgDb = await getDb();

  if (!fs.existsSync(SQLITE_PATH)) {
    console.log('[LensBite Migrate] No local SQLite file found at', SQLITE_PATH, '- schema & seed initialization complete.');
    await pgDb.close();
    return;
  }

  console.log('[LensBite Migrate] Migrating existing rows from SQLite:', SQLITE_PATH);
  const SQL = await initSqlJs();
  const sqlite = new SQL.Database(fs.readFileSync(SQLITE_PATH));

  for (const table of TABLE_ORDER) {
    const stmt = sqlite.prepare(`SELECT * FROM ${table}`);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();

    if (rows.length === 0) continue;

    let migrated = 0;
    for (const row of rows) {
      const cols = Object.keys(row);
      const colList = cols.join(', ');
      const paramList = cols.map(c => `$${c}`).join(', ');
      const params = {};
      for (const c of cols) {
        params[`$${c}`] = row[c] === undefined ? null : row[c];
      }

      await pgDb.run(
        `INSERT INTO ${table} (${colList}) VALUES (${paramList}) ON CONFLICT (id) DO NOTHING`,
        params
      );
      migrated++;
    }
    console.log(`  -> ${table}: processed ${migrated} row(s)`);
  }

  sqlite.close();
  await pgDb.close();
  console.log('[LensBite Migrate] Migration finished without overwriting existing PostgreSQL rows.');
}

migrate().catch(err => {
  console.error('[LensBite Migrate] Failed:', err);
  process.exit(1);
});
