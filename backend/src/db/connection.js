import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'lensbite.db');

const dataDir = path.dirname(DB_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  let buffer = null;
  if (fs.existsSync(DB_FILE)) {
    try {
      buffer = fs.readFileSync(DB_FILE);
    } catch {
      buffer = null;
    }
  }

  const rawDb = buffer ? new SQL.Database(buffer) : new SQL.Database();

  const persist = () => {
    try {
      const data = rawDb.export();
      fs.writeFileSync(DB_FILE, Buffer.from(data));
    } catch (err) {
      console.error('Failed to persist database:', err.message);
    }
  };

  dbInstance = {
    raw: rawDb,
    persist,

    exec(sql) {
      rawDb.run(sql);
      persist();
    },

    run(sql, params = {}) {
      rawDb.run(sql, params);
      persist();
      return { success: true };
    },

    get(sql, params = {}) {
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

    query(sql, params = {}) {
      const stmt = rawDb.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      stmt.free();
      return rows;
    }
  };

  return dbInstance;
}

export default { getDb };
