import dotenv from 'dotenv';
import initSqlJs from 'sql.js';
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(ENV_PATH)) {
  dotenv.config({ path: ENV_PATH });
}

const BUNDLED_DB = path.join(__dirname, '..', '..', 'data', 'lensbite.db');

// Keep DATE ('YYYY-MM-DD') and COUNT/BIGINT consistent with SQLite output
pg.types.setTypeParser(1082, val => val);
pg.types.setTypeParser(20, val => parseInt(val, 10));

let dbInstance = null;

/**
 * Converts SQLite-style named parameters ($uid) to PostgreSQL positional parameters ($1, $2, ...),
 * skipping single-quoted SQL string literals.
 */
export function convertNamedParams(sql, params = {}) {
  const values = [];
  const nameToIndex = new Map();
  let result = '';
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];

    // Skip single-quoted string literals (handling escaped '')
    if (ch === "'") {
      result += ch;
      i++;
      while (i < sql.length) {
        result += sql[i];
        if (sql[i] === "'") {
          if (sql[i + 1] === "'") {
            i++;
            result += sql[i];
          } else {
            i++;
            break;
          }
        }
        i++;
      }
      continue;
    }

    if (ch === '$' && /[A-Za-z_]/.test(sql[i + 1] || '')) {
      let j = i + 1;
      while (j < sql.length && /[A-Za-z0-9_]/.test(sql[j])) {
        j++;
      }
      const rawName = sql.slice(i, j); // e.g. "$uid"
      const bareName = rawName.slice(1); // e.g. "uid"

      if (!nameToIndex.has(rawName)) {
        const val = rawName in params ? params[rawName] : params[bareName];
        values.push(val === undefined ? null : val);
        nameToIndex.set(rawName, values.length);
      }

      result += `$${nameToIndex.get(rawName)}`;
      i = j;
      continue;
    }

    result += ch;
    i++;
  }

  return { text: result, values };
}

function createPostgresAdapter(connectionString) {
  const isLocal =
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1') ||
    connectionString.includes('sslmode=disable');

  const pool = new pg.Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 10000
  });

  pool.on('error', err => {
    console.error('[LensBite PostgreSQL] Unexpected idle client error:', err.message);
  });

  return {
    dialect: 'postgres',
    pool,

    async exec(sql) {
      await pool.query(sql);
    },

    async run(sql, params = {}) {
      const { text, values } = convertNamedParams(sql, params);
      await pool.query(text, values);
      return { success: true };
    },

    async get(sql, params = {}) {
      const { text, values } = convertNamedParams(sql, params);
      const res = await pool.query(text, values);
      return res.rows[0] || null;
    },

    async query(sql, params = {}) {
      const { text, values } = convertNamedParams(sql, params);
      const res = await pool.query(text, values);
      return res.rows;
    },

    async close() {
      await pool.end();
    }
  };
}

async function createSqliteAdapter() {
  const isVercel = Boolean(process.env.VERCEL);
  const envDbPath = process.env.DB_PATH
    ? path.isAbsolute(process.env.DB_PATH)
      ? process.env.DB_PATH
      : path.resolve(path.join(__dirname, '..', '..'), process.env.DB_PATH)
    : BUNDLED_DB;
  const dbFile = isVercel ? '/tmp/lensbite.db' : envDbPath;

  const dataDir = path.dirname(dbFile);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (isVercel && !fs.existsSync(dbFile) && fs.existsSync(BUNDLED_DB)) {
    try {
      fs.copyFileSync(BUNDLED_DB, dbFile);
    } catch {
      // Fresh /tmp db will be initialized cleanly
    }
  }

  if (isVercel) {
    console.warn(
      '[LensBite] WARNING: DATABASE_URL is not configured. Using ephemeral /tmp SQLite storage on Vercel; set DATABASE_URL (Neon/Supabase PostgreSQL) for persistent production storage.'
    );
  }

  // Locate wasm cleanly across local & Vercel serverless bundling
  const wasmPath = path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
  const SQL = await initSqlJs(
    fs.existsSync(wasmPath) ? { locateFile: () => wasmPath } : undefined
  );

  let buffer = null;
  if (fs.existsSync(dbFile)) {
    try {
      buffer = fs.readFileSync(dbFile);
    } catch {
      buffer = null;
    }
  }

  const rawDb = buffer ? new SQL.Database(buffer) : new SQL.Database();
  rawDb.run('PRAGMA foreign_keys = ON;');

  const persist = () => {
    try {
      const data = rawDb.export();
      fs.writeFileSync(dbFile, Buffer.from(data));
    } catch (err) {
      console.error('Failed to persist SQLite database:', err.message);
    }
  };

  return {
    dialect: 'sqlite',
    raw: rawDb,
    persist,

    async exec(sql) {
      rawDb.run(sql);
      persist();
    },

    async run(sql, params = {}) {
      rawDb.run(sql, params);
      persist();
      return { success: true };
    },

    async get(sql, params = {}) {
      const stmt = rawDb.prepare(sql);
      stmt.bind(params);
      if (stmt.step()) {
        const row = stmt.getAsObject();
        stmt.free();
        return row;
      }
      stmt.free();
      return null;
    },

    async query(sql, params = {}) {
      const stmt = rawDb.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      stmt.free();
      return rows;
    },

    async close() {
      rawDb.close();
    }
  };
}

export async function getDb() {
  if (dbInstance) return dbInstance;

  const pgUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (pgUrl && pgUrl.trim()) {
    dbInstance = createPostgresAdapter(pgUrl.trim());
  } else {
    dbInstance = await createSqliteAdapter();
  }

  return dbInstance;
}

export function resetDbInstance() {
  dbInstance = null;
}

export default { getDb };
