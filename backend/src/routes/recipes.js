import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { category, dietary } = req.query;
    const db = await getDb();

    let sql = 'SELECT * FROM recipes WHERE (is_public = 1 OR user_id = $uid)';
    const params = { $uid: req.user.id };

    if (category) {
      sql += ' AND category = $cat';
      params.$cat = category;
    }
    if (dietary) {
      sql += ' AND LOWER(dietary_tags) LIKE LOWER($diet)';
      params.$diet = `%${dietary}%`;
    }

    sql += ' ORDER BY created_at DESC';
    const recipes = await db.query(sql, params);

    const saved = await db.query('SELECT recipe_id FROM saved_recipes WHERE user_id = $uid', { $uid: req.user.id });
    const savedSet = new Set(saved.map(s => s.recipe_id));

    const enriched = recipes.map(r => ({
      ...r,
      is_saved: savedSet.has(r.id)
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/calculate', authenticateToken, async (req, res) => {
  try {
    const { ingredients } = req.body;
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Ingredients array required' });
    }

    let totalCals = 0;
    let totalP = 0;
    let totalC = 0;
    let totalF = 0;

    const calculatedItems = ingredients.map(ing => {
      const cals = (ing.calories || 0) * (ing.quantity || 1);
      const p = (ing.protein_g || 0) * (ing.quantity || 1);
      const c = (ing.carbs_g || 0) * (ing.quantity || 1);
      const f = (ing.fat_g || 0) * (ing.quantity || 1);

      totalCals += cals;
      totalP += p;
      totalC += c;
      totalF += f;

      return {
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit || 'g',
        calories: Math.round(cals),
        protein_g: Math.round(p * 10) / 10,
        carbs_g: Math.round(c * 10) / 10,
        fat_g: Math.round(f * 10) / 10
      };
    });

    res.json({
      items: calculatedItems,
      totals: {
        total_calories: Math.round(totalCals),
        total_protein_g: Math.round(totalP * 10) / 10,
        total_carbs_g: Math.round(totalC * 10) / 10,
        total_fat_g: Math.round(totalF * 10) / 10
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, prep_time_min, cook_time_min, servings, total_calories, total_protein_g, total_carbs_g, total_fat_g, instructions, category, dietary_tags, ingredients } = req.body;
    if (!name) return res.status(400).json({ error: 'Recipe name is required' });

    const db = await getDb();
    const id = uuidv4();

    await db.run(
      `INSERT INTO recipes (id, user_id, name, description, prep_time_min, cook_time_min, servings, total_calories, total_protein_g, total_carbs_g, total_fat_g, instructions, category, dietary_tags, is_public)
       VALUES ($id, $uid, $name, $desc, $prep, $cook, $serv, $cals, $prot, $carbs, $fat, $inst, $cat, $tags, 0)`,
      {
        $id: id,
        $uid: req.user.id,
        $name: name,
        $desc: description || '',
        $prep: prep_time_min || 15,
        $cook: cook_time_min || 15,
        $serv: servings || 1,
        $cals: total_calories || 0,
        $prot: total_protein_g || 0,
        $carbs: total_carbs_g || 0,
        $fat: total_fat_g || 0,
        $inst: instructions || '',
        $cat: category || 'custom',
        $tags: dietary_tags || ''
      }
    );

    if (Array.isArray(ingredients)) {
      for (const ing of ingredients) {
        await db.run(
          `INSERT INTO recipe_ingredients (id, recipe_id, ingredient_name, quantity, unit, calories, protein_g, carbs_g, fat_g)
           VALUES ($id, $rid, $name, $qty, $unit, $cals, $p, $c, $f)`,
          {
            $id: uuidv4(),
            $rid: id,
            $name: ing.name || 'Ingredient',
            $qty: ing.quantity || 1,
            $unit: ing.unit || 'g',
            $cals: ing.calories || 0,
            $p: ing.protein_g || 0,
            $c: ing.carbs_g || 0,
            $f: ing.fat_g || 0
          }
        );
      }
    }

    res.status(201).json({ id, message: 'Recipe created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/bookmark', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT id FROM saved_recipes WHERE user_id = $uid AND recipe_id = $rid', {
      $uid: req.user.id,
      $rid: req.params.id
    });

    if (existing) {
      await db.run('DELETE FROM saved_recipes WHERE id = $id', { $id: existing.id });
      res.json({ saved: false, message: 'Removed from bookmarks' });
    } else {
      await db.run('INSERT INTO saved_recipes (id, user_id, recipe_id) VALUES ($id, $uid, $rid)', {
        $id: uuidv4(),
        $uid: req.user.id,
        $rid: req.params.id
      });
      res.json({ saved: true, message: 'Saved to bookmarks' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
