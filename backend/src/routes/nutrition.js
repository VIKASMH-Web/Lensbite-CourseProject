import express from 'express';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/daily', authenticateToken, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const db = await getDb();

    const record = db.get(
      'SELECT * FROM nutrition_records WHERE user_id = $uid AND record_date = $date',
      { $uid: req.user.id, $date: targetDate }
    );

    const goals = db.get('SELECT * FROM nutrition_goals WHERE user_id = $uid', { $uid: req.user.id }) || {
      daily_calories: 2150,
      protein_g: 110,
      carbs_g: 240,
      fat_g: 65,
      water_ml: 2500
    };

    const meals = db.query(
      'SELECT m.*, (SELECT COUNT(*) FROM meal_items WHERE meal_id = m.id) as item_count FROM meals m WHERE user_id = $uid AND meal_date = $date',
      { $uid: req.user.id, $date: targetDate }
    );

    const consumed = {
      calories: record ? record.total_calories : 0,
      protein_g: record ? record.total_protein_g : 0,
      carbs_g: record ? record.total_carbs_g : 0,
      fat_g: record ? record.total_fat_g : 0,
      fiber_g: record ? record.total_fiber_g : 0
    };

    res.json({
      date: targetDate,
      goals,
      consumed,
      remaining: {
        calories: Math.max(0, goals.daily_calories - consumed.calories),
        protein_g: Math.max(0, goals.protein_g - consumed.protein_g),
        carbs_g: Math.max(0, goals.carbs_g - consumed.carbs_g),
        fat_g: Math.max(0, goals.fat_g - consumed.fat_g)
      },
      meals
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/weekly', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    // Get last 7 days of records
    const records = db.query(
      `SELECT record_date, total_calories, total_protein_g, total_carbs_g, total_fat_g
       FROM nutrition_records
       WHERE user_id = $uid
       ORDER BY record_date DESC
       LIMIT 7`,
      { $uid: req.user.id }
    );

    res.json(records.reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/monthly', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const records = db.query(
      `SELECT record_date, total_calories, total_protein_g, total_carbs_g, total_fat_g
       FROM nutrition_records
       WHERE user_id = $uid
       ORDER BY record_date DESC
       LIMIT 30`,
      { $uid: req.user.id }
    );

    res.json(records.reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

