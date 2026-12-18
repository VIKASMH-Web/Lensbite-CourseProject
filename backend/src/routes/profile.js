import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

function toNullableNumber(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, email, name FROM users WHERE id = $id', { $id: req.user.id });
    const profile = (await db.get('SELECT * FROM user_profiles WHERE user_id = $id', { $id: req.user.id })) || {};
    const goals = (await db.get('SELECT * FROM nutrition_goals WHERE user_id = $id', { $id: req.user.id })) || {};
    const prefs = await db.query('SELECT preference FROM dietary_preferences WHERE user_id = $id', { $id: req.user.id });
    const allergens = await db.query('SELECT allergen, severity FROM allergens WHERE user_id = $id', { $id: req.user.id });

    res.json({
      user,
      profile,
      goals,
      preferences: prefs.map(p => p.preference),
      allergens
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/', authenticateToken, async (req, res) => {
  try {
    const { name, age, height_cm, weight_kg, activity_level, daily_calories, protein_g, carbs_g, fat_g, water_ml, preferences, allergens } = req.body;
    const db = await getDb();

    if (name) {
      await db.run('UPDATE users SET name = $name WHERE id = $id', { $name: name, $id: req.user.id });
    }

    await db.run(
      `UPDATE user_profiles SET
        age = COALESCE($age, age),
        height_cm = COALESCE($height, height_cm),
        weight_kg = COALESCE($weight, weight_kg),
        activity_level = COALESCE($activity, activity_level)
       WHERE user_id = $id`,
      {
        $age: toNullableNumber(age),
        $height: toNullableNumber(height_cm),
        $weight: toNullableNumber(weight_kg),
        $activity: activity_level || null,
        $id: req.user.id
      }
    );

    await db.run(
      `UPDATE nutrition_goals SET
        daily_calories = COALESCE($cals, daily_calories),
        protein_g = COALESCE($protein, protein_g),
        carbs_g = COALESCE($carbs, carbs_g),
        fat_g = COALESCE($fat, fat_g),
        water_ml = COALESCE($water, water_ml)
       WHERE user_id = $id`,
      {
        $cals: toNullableNumber(daily_calories),
        $protein: toNullableNumber(protein_g),
        $carbs: toNullableNumber(carbs_g),
        $fat: toNullableNumber(fat_g),
        $water: toNullableNumber(water_ml),
        $id: req.user.id
      }
    );

    if (Array.isArray(preferences)) {
      await db.run('DELETE FROM dietary_preferences WHERE user_id = $id', { $id: req.user.id });
      for (const pref of preferences) {
        await db.run('INSERT INTO dietary_preferences (id, user_id, preference) VALUES ($id, $uid, $pref)', {
          $id: uuidv4(),
          $uid: req.user.id,
          $pref: pref
        });
      }
    }

    if (Array.isArray(allergens)) {
      await db.run('DELETE FROM allergens WHERE user_id = $id', { $id: req.user.id });
      for (const a of allergens) {
        await db.run('INSERT INTO allergens (id, user_id, allergen, severity) VALUES ($id, $uid, $allergen, $sev)', {
          $id: uuidv4(),
          $uid: req.user.id,
          $allergen: typeof a === 'string' ? a : a.allergen,
          $sev: (typeof a === 'object' && a.severity) || 'moderate'
        });
      }
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
