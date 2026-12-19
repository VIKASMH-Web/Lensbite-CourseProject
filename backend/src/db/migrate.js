import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';
import { initializeDatabase } from './init.js';
import { getDb, resetDbInstance } from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(ENV_PATH)) {
  dotenv.config({ path: ENV_PATH });
}

const SQLITE_PATH = process.env.DB_PATH
  ? path.isAbsolute(process.env.DB_PATH)
    ? process.env.DB_PATH
    : path.resolve(path.join(__dirname, '..', '..'), process.env.DB_PATH)
  : path.join(__dirname, '..', '..', 'data', 'lensbite.db');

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
  const dbUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  if (!dbUrl) {
    console.error(
      'Error: DATABASE_URL is not set in backend/.env. Add your Neon PostgreSQL connection string to backend/.env before running npm run db:migrate.'
    );
    process.exit(1);
  }

  console.log('[LensBite Migrate] Connecting to Neon PostgreSQL and applying schema...');
  const pgDb = await getDb();
  if (pgDb.dialect !== 'postgres') {
    console.error('Error: Expected postgres adapter when DATABASE_URL is set.');
    process.exit(1);
  }

  // Apply schema DDL first before seeding so existing SQLite users keep their original IDs
  const schemaSql = fs.readFileSync(path.join(__dirname, 'postgresSchema.sql'), 'utf8');
  await pgDb.exec(schemaSql);

  if (!fs.existsSync(SQLITE_PATH)) {
    console.log('[LensBite Migrate] No local SQLite file found at', SQLITE_PATH, '- seeding defaults...');
    await initializeDatabase();
    await pgDb.close();
    resetDbInstance();
    return;
  }

  console.log('[LensBite Migrate] Reading existing SQLite data (read-only):', SQLITE_PATH);
  const SQL = await initSqlJs();
  const sqlite = new SQL.Database(fs.readFileSync(SQLITE_PATH));
  const userIdMap = new Map();

  for (const table of TABLE_ORDER) {
    const tableCheck = sqlite.exec(
      `SELECT name FROM sqlite_master WHERE type='table' AND name='${table}'`
    );
    if (!tableCheck.length) {
      console.log(`  -> ${table}: skipped (not present in source SQLite)`);
      continue;
    }

    const stmt = sqlite.prepare(`SELECT * FROM ${table}`);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();

    if (rows.length === 0) {
      console.log(`  -> ${table}: 0 rows in SQLite`);
      continue;
    }

    let inserted = 0;
    let skipped = 0;
    for (const rawRow of rows) {
      const row = { ...rawRow };
      if (table !== 'users' && row.user_id && userIdMap.has(row.user_id)) {
        row.user_id = userIdMap.get(row.user_id);
      }

      const cols = Object.keys(row);
      const colList = cols.join(', ');
      const paramList = cols.map(c => `$${c}`).join(', ');
      const params = {};
      for (const c of cols) {
        params[`$${c}`] = row[c] === undefined ? null : row[c];
      }

      const res = await pgDb.get(
        `INSERT INTO ${table} (${colList}) VALUES (${paramList}) ON CONFLICT DO NOTHING RETURNING id`,
        params
      );
      if (res && res.id) {
        inserted++;
      } else {
        skipped++;
        if (table === 'users' && row.email) {
          const existing = await pgDb.get('SELECT id FROM users WHERE email = $email', { $email: row.email });
          if (existing) userIdMap.set(row.id, existing.id);
        }
      }
    }

    const totalRow = await pgDb.get(`SELECT COUNT(*) AS count FROM ${table}`);
    console.log(`  -> ${table}: SQLite=${rows.length}, inserted=${inserted}, skipped_duplicates=${skipped}, pg_total=${totalRow?.count ?? 0}`);
  }

  // Ensure any missing default seed items/recipes/demo user are also present
  await initializeDatabase();

  sqlite.close();
  await pgDb.close();
  resetDbInstance();
  console.log('[LensBite Migrate] Migration complete. Local SQLite file was preserved untouched.');
}

migrate().catch(err => {
  console.error('[LensBite Migrate] Failed:', err.message || err);
  process.exit(1);
});
