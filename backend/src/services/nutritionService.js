import { getDb } from '../db/connection.js';
import { findIndianDatasetMatch } from '../data/indianNutritionDataset.js';

function round1(value) {
  return Math.round((Number(value) || 0) * 10) / 10;
}

export function scaleMacrosFromPer100g(per100g, grams) {
  const factor = Math.max(0, Number(grams) || 0) / 100;
  return {
    calories: Math.round((Number(per100g.calories) || 0) * factor),
    protein_g: round1((Number(per100g.protein_g) || 0) * factor),
    carbs_g: round1((Number(per100g.carbs_g) || 0) * factor),
    fat_g: round1((Number(per100g.fat_g) || 0) * factor),
    fiber_g: round1((Number(per100g.fiber_g) || 0) * factor),
  };
}

/**
 * Look up an existing food item in LensBite's configured database (Neon PostgreSQL or SQLite fallback)
 * and normalise its nutrition to per-100g values.
 */
async function findDatabaseFoodMatch(db, name) {
  if (!db || !name) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;

  try {
    const exact = await db.get(
      `SELECT id, name, calories, protein_g, carbs_g, fat_g, fiber_g, serving_size, serving_weight_g, category
       FROM food_items
       WHERE LOWER(name) = LOWER($name)
       LIMIT 1`,
      { $name: trimmed }
    );
    const row =
      exact ||
      (await db.get(
        `SELECT id, name, calories, protein_g, carbs_g, fat_g, fiber_g, serving_size, serving_weight_g, category
         FROM food_items
         WHERE LOWER(name) LIKE LOWER($pattern)
         ORDER BY LENGTH(name) ASC
         LIMIT 1`,
        { $pattern: `%${trimmed}%` }
      ));

    if (!row) return null;

    const weightG = Number(row.serving_weight_g) > 0 ? Number(row.serving_weight_g) : 100;
    const scaleTo100 = 100 / weightG;

    return {
      food_item_id: row.id,
      matched_name: row.name,
      category: row.category || 'Database Food',
      per_100g: {
        calories: round1((Number(row.calories) || 0) * scaleTo100),
        protein_g: round1((Number(row.protein_g) || 0) * scaleTo100),
        carbs_g: round1((Number(row.carbs_g) || 0) * scaleTo100),
        fat_g: round1((Number(row.fat_g) || 0) * scaleTo100),
        fiber_g: round1((Number(row.fiber_g) || 0) * scaleTo100),
      },
      source: 'LensBite Database (food_items)',
    };
  } catch {
    return null;
  }
}

/**
 * Enrich vision-detected items with grounded Indian nutrition values and combined meal totals.
 * Priority:
 *  1. LensBite `food_items` database record (if exact/clear match)
 *  2. Structured Indian Food Nutrition Dataset (`indianNutritionDataset.js`)
 *  3. Vision AI per-100g estimate (`fallback_per_100g`), transparently labelled
 */
export async function enrichDetectedFoodsNutrition(visionResult) {
  const db = await getDb().catch(() => null);
  const enrichedItems = [];

  for (const detected of visionResult.items || []) {
    const datasetMatch =
      findIndianDatasetMatch(detected.canonical_key) ||
      findIndianDatasetMatch(detected.name);
    const dbMatch = await findDatabaseFoodMatch(db, detected.name);

    let per100g;
    let nutritionSource;
    let sourceNote = '';
    let matchedKey = datasetMatch?.key || detected.canonical_key || null;
    let foodItemId = dbMatch?.food_item_id || null;
    let cuisine = datasetMatch?.cuisine || visionResult.cuisine || 'Indian / General';

    if (datasetMatch) {
      // Prefer Indian culinary dataset when we have a dedicated regional dish entry
      // because prepared dish macros account for ghee/oil/tempering and rice/lentil ratios.
      per100g = { ...datasetMatch.per_100g };
      nutritionSource = 'LensBite Indian Culinary Reference (per 100g prepared)';
      sourceNote = datasetMatch.note || '';
    } else if (dbMatch) {
      per100g = { ...dbMatch.per_100g };
      nutritionSource = dbMatch.source;
      sourceNote = `Matched database record: ${dbMatch.matched_name}`;
    } else {
      per100g = { ...detected.fallback_per_100g };
      nutritionSource = 'Vision AI Culinary Estimate (approximate per 100g)';
      sourceNote = detected.preparation_notes || 'Estimated from visual portion & preparation style';
    }

    const estimatedGrams =
      Number(detected.estimated_grams) > 0
        ? Math.round(Number(detected.estimated_grams))
        : datasetMatch?.default_grams || 150;

    const scaled = scaleMacrosFromPer100g(per100g, estimatedGrams);

    enrichedItems.push({
      food_item_id: foodItemId,
      name: detected.name,
      matched_reference: datasetMatch?.name || dbMatch?.matched_name || null,
      canonical_key: matchedKey,
      cuisine,
      confidence: detected.confidence ?? 0.8,
      portion_description:
        detected.portion_description || datasetMatch?.default_portion || `${estimatedGrams}g serving`,
      preparation_notes: detected.preparation_notes || sourceNote,
      estimated_grams: estimatedGrams,
      serving_size: `${estimatedGrams}g (est.)`,
      per_100g: {
        calories: Math.round(per100g.calories),
        protein_g: round1(per100g.protein_g),
        carbs_g: round1(per100g.carbs_g),
        fat_g: round1(per100g.fat_g),
        fiber_g: round1(per100g.fiber_g),
      },
      nutrition_source: nutritionSource,
      is_estimate: true,
      ...scaled,
    });
  }

  const totalGrams = enrichedItems.reduce((sum, item) => sum + item.estimated_grams, 0);
  const mealCalories = enrichedItems.reduce((sum, item) => sum + item.calories, 0);
  const mealProtein = round1(enrichedItems.reduce((sum, item) => sum + item.protein_g, 0));
  const mealCarbs = round1(enrichedItems.reduce((sum, item) => sum + item.carbs_g, 0));
  const mealFat = round1(enrichedItems.reduce((sum, item) => sum + item.fat_g, 0));
  const mealFiber = round1(enrichedItems.reduce((sum, item) => sum + item.fiber_g, 0));

  return {
    meal_name: visionResult.meal_name,
    cuisine: visionResult.cuisine,
    cooking_style: visionResult.cooking_style,
    dietary_flags: visionResult.dietary_flags || [],
    provider: visionResult.provider,
    model: visionResult.model,
    is_estimate: true,
    nutrition_disclaimer:
      'Portion weights and nutrition values are visual estimates that vary with oil, ghee, butter, coconut, and recipe proportions. Adjust serving grams below before saving.',
    meal: {
      name: visionResult.meal_name,
      total_grams: totalGrams,
      calories: mealCalories,
      protein: mealProtein,
      carbs: mealCarbs,
      fat: mealFat,
      fiber: mealFiber,
      protein_g: mealProtein,
      carbs_g: mealCarbs,
      fat_g: mealFat,
      fiber_g: mealFiber,
    },
    items: enrichedItems,
  };
}
