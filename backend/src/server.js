import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './db/init.js';
import { getDb } from './db/connection.js';

import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import foodRoutes from './routes/foods.js';
import mealRoutes from './routes/meals.js';
import hydrationRoutes from './routes/hydration.js';
import fastingRoutes from './routes/fasting.js';
import recipeRoutes from './routes/recipes.js';
import nutritionRoutes from './routes/nutrition.js';
import reportRoutes from './routes/reports.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5050;

function parseAllowedOrigins() {
  const configured = (process.env.FRONTEND_URL || '')
    .split(',')
    .map(origin => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return new Set([
    ...configured,
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ]);
}

const allowedOrigins = parseAllowedOrigins();

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser / same-origin / server-to-server requests
    if (!origin) return callback(null, true);

    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalized)) {
      return callback(null, true);
    }

    // Allow Vercel preview & production subdomains unless explicitly disabled
    if (process.env.ALLOW_VERCEL_ORIGINS !== 'false' && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads directory for local dev
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Root info endpoint
app.get('/', (req, res) => {
  res.json({
    app: 'LensBite API Server',
    status: 'online',
    health: '/api/health'
  });
});

// Health endpoint (verifies database readiness without crashing if DB isn't configured yet)
app.get('/api/health', async (req, res) => {
  try {
    await initializeDatabase();
    const db = await getDb();
    res.json({
      status: 'online',
      app: 'LensBite API Server',
      version: '1.0.0',
      database: db.dialect,
      persistent: db.dialect === 'postgres' || !process.env.VERCEL,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Health check database error:', err);
    res.status(503).json({
      status: 'degraded',
      app: 'LensBite API Server',
      error: 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
});

// Ensure database is initialized before handling API routes (serverless-safe)
app.use('/api', async (req, res, next) => {
  try {
    await initializeDatabase();
    next();
  } catch (err) {
    console.error('Database initialization error:', err);
    res.status(503).json({ error: 'Database unavailable. Verify DATABASE_URL configuration.' });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/hydration', hydrationRoutes);
app.use('/api/fasting', fastingRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/reports', reportRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err && err.message && err.message.startsWith('CORS policy blocked')) {
    return res.status(403).json({ error: err.message });
  }
  console.error('Unhandled server error:', err);
  res.status(err?.status || 500).json({ error: err?.message || 'Internal server error' });
});

// Start persistent HTTP listener only outside Vercel serverless environment
if (!process.env.VERCEL && !process.env.NOW_REGION) {
  initializeDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`[LensBite] Server running on http://localhost:${PORT}`);
      });
    })
    .catch(err => {
      console.error('Fatal initialization error:', err);
      process.exit(1);
    });
}

export default app;
