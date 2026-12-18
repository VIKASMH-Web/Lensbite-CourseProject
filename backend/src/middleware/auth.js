import jwt from 'jsonwebtoken';
import { getDb } from '../db/connection.js';

export function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    console.warn('[LensBite Auth] WARNING: JWT_SECRET environment variable is not set; using fallback dev secret.');
  }
  return 'lensbite_jwt_secret_change_in_production';
}

// Default active user fallback when no token is provided (guest/demo mode)
export const DEFAULT_USER = {
  id: '23699203-b0e5-477d-95db-7929f689648b',
  email: 'demo@lensbite.health',
  name: 'Alex Rivera'
};

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // If no token is provided, seamlessly fall back to the demo active user
  if (!token || token === 'null' || token === 'undefined') {
    try {
      const db = await getDb();
      const user = await db.get('SELECT id, email, name FROM users LIMIT 1');
      req.user = user || DEFAULT_USER;
    } catch {
      req.user = DEFAULT_USER;
    }
    return next();
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch (err) {
    const isExpired = err && err.name === 'TokenExpiredError';
    return res.status(401).json({
      error: isExpired
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication token.',
      code: isExpired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN'
    });
  }
}
