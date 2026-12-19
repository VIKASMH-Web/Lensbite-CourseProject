import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const active = await db.get(
      "SELECT * FROM fasting_sessions WHERE user_id = $uid AND status = 'active' ORDER BY start_time DESC LIMIT 1",
      { $uid: req.user.id }
    );

    const history = await db.query(
      "SELECT * FROM fasting_sessions WHERE user_id = $uid AND status = 'completed' ORDER BY end_time DESC LIMIT 15",
      { $uid: req.user.id }
    );

    let progress = null;
    if (active) {
      const start = new Date(active.start_time).getTime();
      const now = Date.now();
      const elapsedHours = (now - start) / (1000 * 60 * 60);
      const targetHours = active.target_hours || 16;
      const pct = Math.min(100, Math.round((elapsedHours / targetHours) * 100));

      progress = {
        elapsed_hours: Math.round(elapsedHours * 10) / 10,
        remaining_hours: Math.max(0, Math.round((targetHours - elapsedHours) * 10) / 10),
        percentage: pct,
        is_target_reached: elapsedHours >= targetHours
      };
    }

    res.json({
      active_session: active,
      progress,
      history
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/start', authenticateToken, async (req, res) => {
  try {
    const { schedule_type, target_hours, notes } = req.body;
    const db = await getDb();

    await db.run(
      "UPDATE fasting_sessions SET status = 'cancelled' WHERE user_id = $uid AND status = 'active'",
      { $uid: req.user.id }
    );

    const id = uuidv4();
    const startTime = new Date().toISOString();
    const hours = target_hours || (schedule_type === '18:6' ? 18 : schedule_type === '20:4' ? 20 : 16);

    await db.run(
      `INSERT INTO fasting_sessions (id, user_id, schedule_type, start_time, target_hours, status, notes)
       VALUES ($id, $uid, $type, $start, $hours, 'active', $notes)`,
      {
        $id: id,
        $uid: req.user.id,
        $type: schedule_type || '16:8',
        $start: startTime,
        $hours: hours,
        $notes: notes || ''
      }
    );

    res.status(201).json({ id, start_time: startTime, message: 'Fasting timer started' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/end', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const active = await db.get(
      "SELECT * FROM fasting_sessions WHERE user_id = $uid AND status = 'active' ORDER BY start_time DESC LIMIT 1",
      { $uid: req.user.id }
    );

    if (!active) {
      return res.status(400).json({ error: 'No active fasting session found' });
    }

    const endTime = new Date().toISOString();
    const start = new Date(active.start_time).getTime();
    const end = new Date(endTime).getTime();
    const actualHours = Math.round(((end - start) / (1000 * 60 * 60)) * 10) / 10;

    await db.run(
      `UPDATE fasting_sessions SET
         end_time = $end,
         actual_hours = $hours,
         status = 'completed'
       WHERE id = $id`,
      {
        $end: endTime,
        $hours: actualHours,
        $id: active.id
      }
    );

    res.json({
      id: active.id,
      message: 'Fasting session completed',
      actual_hours: actualHours
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM fasting_sessions WHERE id = $id AND user_id = $uid', {
      $id: req.params.id,
      $uid: req.user.id
    });
    if (!existing) return res.status(404).json({ error: 'Fasting session not found' });

    const { schedule_type, target_hours, notes, status } = req.body;
    await db.run(
      `UPDATE fasting_sessions SET
         schedule_type = $type,
         target_hours = $hours,
         notes = $notes,
         status = $status
       WHERE id = $id AND user_id = $uid`,
      {
        $type: schedule_type || existing.schedule_type,
        $hours: target_hours !== undefined ? Number(target_hours) : existing.target_hours,
        $notes: notes !== undefined ? notes : existing.notes,
        $status: status || existing.status,
        $id: req.params.id,
        $uid: req.user.id
      }
    );

    res.json({ id: req.params.id, message: 'Fasting session updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT id FROM fasting_sessions WHERE id = $id AND user_id = $uid', {
      $id: req.params.id,
      $uid: req.user.id
    });
    if (!existing) return res.status(404).json({ error: 'Fasting session not found' });

    await db.run('DELETE FROM fasting_sessions WHERE id = $id AND user_id = $uid', {
      $id: req.params.id,
      $uid: req.user.id
    });
    res.json({ message: 'Fasting session deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
