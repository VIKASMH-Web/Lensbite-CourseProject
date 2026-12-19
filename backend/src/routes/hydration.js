import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const db = await getDb();

    const records = await db.query(
      'SELECT * FROM hydration_records WHERE user_id = $uid AND record_date = $date ORDER BY created_at ASC',
      { $uid: req.user.id, $date: targetDate }
    );

    const goal = await db.get('SELECT water_ml FROM nutrition_goals WHERE user_id = $uid', { $uid: req.user.id });
    const targetMl = goal ? goal.water_ml : 2500;
    const currentMl = records.reduce((s, r) => s + r.amount_ml, 0);

    res.json({
      date: targetDate,
      target_ml: targetMl,
      current_ml: currentMl,
      remaining_ml: Math.max(0, targetMl - currentMl),
      percentage: Math.min(100, Math.round((currentMl / targetMl) * 100)),
      entries: records
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { amount_ml, record_date, record_time } = req.body;
    if (!amount_ml || amount_ml <= 0) {
      return res.status(400).json({ error: 'Valid water amount (ml) required' });
    }

    const date = record_date || new Date().toISOString().split('T')[0];
    const time = record_time || new Date().toTimeString().split(' ')[0];
    const db = await getDb();
    const id = uuidv4();

    await db.run(
      'INSERT INTO hydration_records (id, user_id, amount_ml, record_date, record_time) VALUES ($id, $uid, $amt, $date, $time)',
      {
        $id: id,
        $uid: req.user.id,
        $amt: parseInt(amount_ml, 10),
        $date: date,
        $time: time
      }
    );

    res.status(201).json({ id, message: 'Hydration entry recorded' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM hydration_records WHERE id = $id AND user_id = $uid', {
      $id: req.params.id,
      $uid: req.user.id
    });
    if (!existing) return res.status(404).json({ error: 'Hydration entry not found' });

    const { amount_ml, record_date, record_time } = req.body;
    const nextAmount = amount_ml !== undefined ? parseInt(amount_ml, 10) : existing.amount_ml;
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) {
      return res.status(400).json({ error: 'Valid water amount (ml) required' });
    }

    await db.run(
      `UPDATE hydration_records SET
         amount_ml = $amt,
         record_date = $date,
         record_time = $time
       WHERE id = $id AND user_id = $uid`,
      {
        $amt: nextAmount,
        $date: record_date || existing.record_date,
        $time: record_time !== undefined ? record_time : existing.record_time,
        $id: req.params.id,
        $uid: req.user.id
      }
    );

    res.json({ id: req.params.id, message: 'Hydration entry updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT id FROM hydration_records WHERE id = $id AND user_id = $uid', {
      $id: req.params.id,
      $uid: req.user.id
    });
    if (!existing) return res.status(404).json({ error: 'Hydration entry not found' });

    await db.run('DELETE FROM hydration_records WHERE id = $id AND user_id = $uid', { $id: req.params.id, $uid: req.user.id });
    res.json({ message: 'Hydration entry deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
