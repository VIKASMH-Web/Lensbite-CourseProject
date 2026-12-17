import jwt from 'jsonwebtoken';
import { getDb } from '../db/connection.js';

const JWT_SECRET = process.env.JWT_SECRET || 'lensbite_jwt_secret_change_in_production';

// Default active user fallback so no login is required to view and use the app
const DEFAULT_USER = {
  id: '23699203-b0e5-477d-95db-7929f689648b',
  email: 'demo@lensbite.health',
  name: 'Alex Rivera'
};

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // If token is missing, seamlessly fall back to the active user
  if (!token) {
    try {
      const db = await getDb();
      const user = db.get('SELECT id, email, name FROM users LIMIT 1');
      req.user = user || DEFAULT_USER;
    } catch {
      req.user = DEFAULT_USER;
    }
    return next();
  }

  // If token is provided, verify it, or fall back to active user on error
  jwt.verify(token, JWT_SECRET, async (err, user) => {
    if (err) {
      try {
        const db = await getDb();
        const fallback = db.get('SELECT id, email, name FROM users LIMIT 1');
        req.user = fallback || DEFAULT_USER;
      } catch {
        req.user = DEFAULT_USER;
      }
      return next();
    }
    req.user = user;
    next();
  });
}
