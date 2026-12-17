import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const user = db.get('SELECT id, email, name FROM users WHERE id = $id', { $id: req.user.id });
    const profile = db.get('SELECT * FROM user_profiles WHERE user_id = $id', { $id: req.user.id }) || {};
    const goals = db.get('SELECT * FROM nutrition_goals WHERE user_id = $id', { $id: req.user.id }) || {};
    const prefs = db.query('SELECT preference FROM dietary_preferences WHERE user_id = $id', { $id: req.user.id });
    const allergens = db.query('SELECT allergen, severity FROM allergens WHERE user_id = $id', { $id: req.user.id });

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
      db.run('UPDATE users SET name = $name WHERE id = $id', { $name: name, $id: req.user.id });
    }

    db.run(
      `UPDATE user_profiles SET
        age = COALESCE($age, age),
        height_cm = COALESCE($height, height_cm),
        weight_kg = COALESCE($weight, weight_kg),
        activity_level = COALESCE($activity, activity_level)
       WHERE user_id = $id`,
      {
        $age: age || null,
        $height: height_cm || null,
        $weight: weight_kg || null,
        $activity: activity_level || null,
        $id: req.user.id
      }
    );

    db.run(
      `UPDATE nutrition_goals SET
        daily_calories = COALESCE($cals, daily_calories),
        protein_g = COALESCE($protein, protein_g),
        carbs_g = COALESCE($carbs, carbs_g),
        fat_g = COALESCE($fat, fat_g),
        water_ml = COALESCE($water, water_ml)
       WHERE user_id = $id`,
      {
        $cals: daily_calories || null,
        $protein: protein_g || null,
        $carbs: carbs_g || null,
        $fat: fat_g || null,
        $water: water_ml || null,
        $id: req.user.id
      }
    );

    if (Array.isArray(preferences)) {
      db.run('DELETE FROM dietary_preferences WHERE user_id = $id', { $id: req.user.id });
      for (const pref of preferences) {
        db.run('INSERT INTO dietary_preferences (id, user_id, preference) VALUES ($id, $uid, $pref)', {
          $id: uuidv4(),
          $uid: req.user.id,
          $pref: pref
        });
      }
    }

    if (Array.isArray(allergens)) {
      db.run('DELETE FROM allergens WHERE user_id = $id', { $id: req.user.id });
      for (const a of allergens) {
        db.run('INSERT INTO allergens (id, user_id, allergen, severity) VALUES ($id, $uid, $allergen, $sev)', {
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

