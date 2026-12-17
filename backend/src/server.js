import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './db/init.js';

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

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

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

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'LensBite API Server',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Initialize database then start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`[LensBite] Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Fatal initialization error:', err);
  process.exit(1);
});
