import express from 'express';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT name, email FROM users WHERE id = $uid', { $uid: req.user.id });
    const profile = (await db.get('SELECT * FROM user_profiles WHERE user_id = $uid', { $uid: req.user.id })) || {};
    const goals = (await db.get('SELECT * FROM nutrition_goals WHERE user_id = $uid', { $uid: req.user.id })) || {};

    const last7Days = await db.query(
      `SELECT record_date, total_calories, total_protein_g, total_carbs_g, total_fat_g, total_fiber_g
       FROM nutrition_records
       WHERE user_id = $uid
       ORDER BY record_date DESC
       LIMIT 7`,
      { $uid: req.user.id }
    );

    const mealStats = await db.query(
      `SELECT meal_type, COUNT(*) as count, AVG(calories) as avg_cals
       FROM (
         SELECT m.meal_type, SUM(mi.calories) as calories
         FROM meals m
         JOIN meal_items mi ON m.id = mi.meal_id
         WHERE m.user_id = $uid
         GROUP BY m.id, m.meal_type
       ) AS meal_totals
       GROUP BY meal_type`,
      { $uid: req.user.id }
    );

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const waterTotal = await db.get(
      `SELECT SUM(amount_ml) as total_ml, COUNT(*) as logs
       FROM hydration_records
       WHERE user_id = $uid AND record_date >= $since`,
      { $uid: req.user.id, $since: sevenDaysAgo }
    );

    const fastingTotal = await db.get(
      `SELECT COUNT(*) as completed_sessions, AVG(actual_hours) as avg_duration
       FROM fasting_sessions
       WHERE user_id = $uid AND status = 'completed'`,
      { $uid: req.user.id }
    );

    res.json({
      generated_at: new Date().toISOString(),
      user,
      profile,
      goals,
      last7Days: last7Days.reverse(),
      mealStats,
      hydration: {
        last7DaysTotalMl: waterTotal && waterTotal.total_ml ? Number(waterTotal.total_ml) : 0,
        logsCount: waterTotal && waterTotal.logs ? Number(waterTotal.logs) : 0
      },
      fasting: {
        completedSessions: fastingTotal && fastingTotal.completed_sessions ? Number(fastingTotal.completed_sessions) : 0,
        avgDurationHours: fastingTotal ? Math.round((Number(fastingTotal.avg_duration) || 0) * 10) / 10 : 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
