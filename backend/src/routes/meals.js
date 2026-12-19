import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Helper to update daily nutrition aggregate
async function updateDailyAggregate(db, userId, date) {
  const stats = await db.get(
    `SELECT
       COALESCE(SUM(mi.calories), 0) as total_cals,
       COALESCE(SUM(mi.protein_g), 0) as total_protein,
       COALESCE(SUM(mi.carbs_g), 0) as total_carbs,
       COALESCE(SUM(mi.fat_g), 0) as total_fat,
       COALESCE(SUM(mi.fiber_g), 0) as total_fiber
     FROM meals m
     JOIN meal_items mi ON m.id = mi.meal_id
     WHERE m.user_id = $uid AND m.meal_date = $date`,
    { $uid: userId, $date: date }
  );

  const existing = await db.get('SELECT id FROM nutrition_records WHERE user_id = $uid AND record_date = $date', { $uid: userId, $date: date });
  if (existing) {
    await db.run(
      `UPDATE nutrition_records SET
         total_calories = $cals,
         total_protein_g = $prot,
         total_carbs_g = $carbs,
         total_fat_g = $fat,
         total_fiber_g = $fib,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $id`,
      {
        $cals: stats.total_cals,
        $prot: stats.total_protein,
        $carbs: stats.total_carbs,
        $fat: stats.total_fat,
        $fib: stats.total_fiber,
        $id: existing.id
      }
    );
  } else {
    await db.run(
      `INSERT INTO nutrition_records (id, user_id, record_date, total_calories, total_protein_g, total_carbs_g, total_fat_g, total_fiber_g)
       VALUES ($id, $uid, $date, $cals, $prot, $carbs, $fat, $fib)`,
      {
        $id: uuidv4(),
        $uid: userId,
        $date: date,
        $cals: stats.total_cals,
        $prot: stats.total_protein,
        $carbs: stats.total_carbs,
        $fat: stats.total_fat,
        $fib: stats.total_fiber
      }
    );
  }
}

async function insertMealItems(db, mealId, items) {
  for (const item of items) {
    await db.run(
      `INSERT INTO meal_items (id, meal_id, food_item_id, food_name, quantity, serving_size, calories, protein_g, carbs_g, fat_g, fiber_g)
       VALUES ($id, $mid, $fid, $name, $qty, $srv, $cal, $p, $c, $f, $fib)`,
      {
        $id: uuidv4(),
        $mid: mealId,
        $fid: item.food_item_id || null,
        $name: item.food_name || item.name || 'Food item',
        $qty: item.quantity || 1,
        $srv: item.serving_size || '1 serving',
        $cal: item.calories || 0,
        $p: item.protein_g || 0,
        $c: item.carbs_g || 0,
        $f: item.fat_g || 0,
        $fib: item.fiber_g || 0
      }
    );
  }
}

// Get meals
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { date, startDate, endDate } = req.query;
    const db = await getDb();

    let sql = 'SELECT * FROM meals WHERE user_id = $uid';
    const params = { $uid: req.user.id };

    if (date) {
      sql += ' AND meal_date = $date';
      params.$date = date;
    } else if (startDate && endDate) {
      sql += ' AND meal_date BETWEEN $start AND $end';
      params.$start = startDate;
      params.$end = endDate;
    }

    sql += ' ORDER BY created_at DESC';
    const meals = await db.query(sql, params);

    const results = await Promise.all(
      meals.map(async meal => {
        const items = await db.query('SELECT * FROM meal_items WHERE meal_id = $mid', { $mid: meal.id });
        const mealCals = items.reduce((s, i) => s + (i.calories || 0), 0);
        const mealP = items.reduce((s, i) => s + (i.protein_g || 0), 0);
        const mealC = items.reduce((s, i) => s + (i.carbs_g || 0), 0);
        const mealF = items.reduce((s, i) => s + (i.fat_g || 0), 0);
        return {
          ...meal,
          items,
          total_calories: Math.round(mealCals),
          total_protein_g: Math.round(mealP * 10) / 10,
          total_carbs_g: Math.round(mealC * 10) / 10,
          total_fat_g: Math.round(mealF * 10) / 10
        };
      })
    );

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create meal
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { meal_type, meal_date, notes, image_url, source, items, scan_id } = req.body;
    if (!meal_type || !meal_date) {
      return res.status(400).json({ error: 'meal_type and meal_date are required' });
    }

    const db = await getDb();
    const mealId = uuidv4();

    await db.run(
      `INSERT INTO meals (id, user_id, meal_type, meal_date, notes, image_url, source)
       VALUES ($id, $uid, $type, $date, $notes, $img, $source)`,
      {
        $id: mealId,
        $uid: req.user.id,
        $type: meal_type,
        $date: meal_date,
        $notes: notes || '',
        $img: image_url || '',
        $source: source || 'manual'
      }
    );

    if (Array.isArray(items)) {
      await insertMealItems(db, mealId, items);
    }

    if (scan_id) {
      await db.run(
        'UPDATE food_scans SET saved_meal_id = $mid WHERE id = $sid AND user_id = $uid',
        { $mid: mealId, $sid: scan_id, $uid: req.user.id }
      ).catch(() => {});
    }

    await updateDailyAggregate(db, req.user.id, meal_date);

    res.status(201).json({ id: mealId, message: 'Meal logged successfully' });
  } catch (err) {
    console.error('Create meal error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update meal
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM meals WHERE id = $id AND user_id = $uid', {
      $id: req.params.id,
      $uid: req.user.id
    });
    if (!existing) return res.status(404).json({ error: 'Meal not found' });

    const { meal_type, meal_date, notes, image_url, items } = req.body;
    const nextDate = meal_date || existing.meal_date;

    await db.run(
      `UPDATE meals SET
         meal_type = $type,
         meal_date = $date,
         notes = $notes,
         image_url = $img,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $id AND user_id = $uid`,
      {
        $type: meal_type || existing.meal_type,
        $date: nextDate,
        $notes: notes !== undefined ? notes : existing.notes,
        $img: image_url !== undefined ? image_url : existing.image_url,
        $id: req.params.id,
        $uid: req.user.id
      }
    );

    if (Array.isArray(items)) {
      await db.run('DELETE FROM meal_items WHERE meal_id = $mid', { $mid: req.params.id });
      await insertMealItems(db, req.params.id, items);
    }

    await updateDailyAggregate(db, req.user.id, existing.meal_date);
    if (nextDate !== existing.meal_date) {
      await updateDailyAggregate(db, req.user.id, nextDate);
    }

    res.json({ id: req.params.id, message: 'Meal updated successfully' });
  } catch (err) {
    console.error('Update meal error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Delete meal
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const meal = await db.get('SELECT * FROM meals WHERE id = $id AND user_id = $uid', { $id: req.params.id, $uid: req.user.id });
    if (!meal) return res.status(404).json({ error: 'Meal not found' });

    await db.run('DELETE FROM meals WHERE id = $id', { $id: req.params.id });
    await updateDailyAggregate(db, req.user.id, meal.meal_date);

    res.json({ message: 'Meal deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
