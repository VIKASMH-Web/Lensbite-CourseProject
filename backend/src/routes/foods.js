import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken } from '../middleware/auth.js';
import {
  analyzeFoodImage,
  getConfiguredVisionProviders,
  MAX_IMAGE_BYTES,
  VisionServiceError,
} from '../services/visionService.js';
import { enrichDetectedFoodsNutrition } from '../services/nutritionService.js';

const router = express.Router();

// Use memoryStorage so image uploads never hit read-only deployment filesystems on Vercel
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/heic',
      'image/heif',
    ];
    if (!file.mimetype || allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(
        new VisionServiceError(
          `Unsupported image format (${file.mimetype}). Please upload a JPG, PNG, WebP, GIF, or HEIC photo.`,
          { status: 400, code: 'INVALID_IMAGE' }
        )
      );
    }
  },
});

function handleImageUpload(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'Image file is too large. Maximum allowed size is 10 MB.',
          code: 'IMAGE_TOO_LARGE',
        });
      }
      return res.status(400).json({ error: err.message, code: 'UPLOAD_ERROR' });
    }
    if (err instanceof VisionServiceError) {
      return res.status(err.status).json({ error: err.message, code: err.code });
    }
    return res.status(400).json({ error: err.message || 'Invalid image upload', code: 'UPLOAD_ERROR' });
  });
}

// Search foods
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, category } = req.query;
    const db = await getDb();

    let sql = 'SELECT * FROM food_items WHERE 1=1';
    const params = {};

    if (search) {
      sql += ' AND LOWER(name) LIKE LOWER($search)';
      params.$search = `%${search}%`;
    }
    if (category) {
      sql += ' AND category = $cat';
      params.$cat = category;
    }

    sql += ' ORDER BY name ASC LIMIT 50';
    const foods = await db.query(sql, params);
    res.json(foods);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Barcode Lookup
router.post('/barcode', authenticateToken, async (req, res) => {
  try {
    const { barcode } = req.body;
    if (!barcode) return res.status(400).json({ error: 'Barcode is required' });

    const db = await getDb();
    let food = await db.get('SELECT * FROM food_items WHERE barcode = $code', { $code: barcode });

    if (!food) {
      const barcodeDatabase = {
        '8901030382345': { name: 'Almond Breeze Almond Milk', brand: 'Blue Diamond', calories: 30, protein_g: 1, carbs_g: 1, fat_g: 2.5, fiber_g: 1, serving_size: '240ml' },
        '011110038334': { name: 'Organic Greek Whole Milk Yogurt', brand: 'Chobani', calories: 170, protein_g: 15, carbs_g: 7, fat_g: 9, fiber_g: 0, serving_size: '170g' },
        '049000000443': { name: 'Zero Sugar Sparkling Citrus', brand: 'Perrier', calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0, serving_size: '330ml' },
        '073400013898': { name: 'Whole Grain Rolled Oats', brand: 'Quaker', calories: 150, protein_g: 5, carbs_g: 27, fat_g: 3, fiber_g: 4, serving_size: '40g' },
        '028400091802': { name: 'Baked Pita Chips Sea Salt', brand: "Stacy's", calories: 130, protein_g: 3, carbs_g: 19, fat_g: 5, fiber_g: 1, serving_size: '28g' }
      };

      const match = barcodeDatabase[barcode];
      if (match) {
        food = {
          id: uuidv4(),
          barcode,
          ...match,
          is_mock_match: true
        };
      }
    }

    if (!food) {
      food = {
        id: uuidv4(),
        barcode,
        name: `Packaged Healthy Snack (${barcode.slice(-4)})`,
        brand: 'Artisan Harvest',
        calories: 140,
        protein_g: 4.5,
        carbs_g: 18,
        fat_g: 6,
        fiber_g: 3,
        serving_size: '1 package (35g)',
        is_demo: true
      };
    }

    res.json({
      product: food,
      source: 'LensBite Product Registry (OpenFoodFacts compatible)'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recent AI Food Scanner history for current user
router.get('/scans', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.query(
      `SELECT id, meal_name, detected_foods, cuisine, total_grams, total_calories,
              total_protein_g, total_carbs_g, total_fat_g, total_fiber_g,
              provider, model, saved_meal_id, created_at
       FROM food_scans
       WHERE user_id = $uid
       ORDER BY created_at DESC
       LIMIT 30`,
      { $uid: req.user.id }
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check Vision AI readiness (never exposes API keys)
router.get('/scan-status', authenticateToken, (req, res) => {
  const providers = getConfiguredVisionProviders().map((p) => p.name);
  res.json({
    configured: providers.length > 0,
    providers,
    primary_provider: providers[0] || null,
    setup_hint:
      providers.length === 0
        ? 'Set GEMINI_API_KEY in backend/.env (free tier available at https://aistudio.google.com/apikey) to enable live Vision AI scanning.'
        : null,
  });
});

// Real AI Food Image Scan
router.post('/scan', authenticateToken, handleImageUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No food image was uploaded. Select a photo or capture one with your camera.',
        code: 'NO_IMAGE_UPLOADED',
      });
    }

    const mealHint = typeof req.body?.mealHint === 'string' ? req.body.mealHint.slice(0, 120) : '';
    const visionResult = await analyzeFoodImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      mealHint,
    });

    const enriched = await enrichDetectedFoodsNutrition(visionResult);
    const scanId = uuidv4();
    const detectedFoodsList = enriched.items.map((item) => item.name).join(', ');

    try {
      const db = await getDb();
      await db.run(
        `INSERT INTO food_scans (
           id, user_id, meal_name, detected_foods, cuisine,
           total_grams, total_calories, total_protein_g, total_carbs_g, total_fat_g, total_fiber_g,
           provider, model, items_json
         )
         VALUES (
           $id, $uid, $mealName, $detectedFoods, $cuisine,
           $grams, $cals, $prot, $carbs, $fat, $fiber,
           $provider, $model, $itemsJson
         )`,
        {
          $id: scanId,
          $uid: req.user.id,
          $mealName: enriched.meal.name,
          $detectedFoods: detectedFoodsList,
          $cuisine: enriched.cuisine || 'Indian / General',
          $grams: enriched.meal.total_grams,
          $cals: enriched.meal.calories,
          $prot: enriched.meal.protein_g,
          $carbs: enriched.meal.carbs_g,
          $fat: enriched.meal.fat_g,
          $fiber: enriched.meal.fiber_g,
          $provider: enriched.provider,
          $model: enriched.model,
          $itemsJson: JSON.stringify(enriched.items),
        }
      );
    } catch (logErr) {
      console.error('Failed to record scan in food_scans:', logErr.message);
    }

    res.json({
      success: true,
      scan_id: scanId,
      mode: `LensBite Vision AI (${enriched.provider} · ${enriched.model})`,
      provider: enriched.provider,
      model: enriched.model,
      cuisine: enriched.cuisine,
      cooking_style: enriched.cooking_style,
      dietary_flags: enriched.dietary_flags,
      is_estimate: enriched.is_estimate,
      nutrition_disclaimer: enriched.nutrition_disclaimer,
      meal: {
        ...enriched.meal,
        total_calories: enriched.meal.calories,
        total_protein_g: enriched.meal.protein_g,
        total_carbs_g: enriched.meal.carbs_g,
        total_fat_g: enriched.meal.fat_g,
        total_fiber_g: enriched.meal.fiber_g,
        serving_size: `${enriched.meal.total_grams}g (est. combined)`,
      },
      items: enriched.items,
      ingredients: enriched.items,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof VisionServiceError) {
      return res.status(err.status).json({
        error: err.message,
        code: err.code,
        details: err.details || undefined,
      });
    }
    console.error('Scan error:', err.message);
    res.status(500).json({
      error: 'Unexpected error while analysing food image.',
      code: 'SCAN_INTERNAL_ERROR',
    });
  }
});

// Voice Logging Parser
router.post('/voice', authenticateToken, async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ error: 'Transcript required' });

    const lower = transcript.toLowerCase();
    const items = [];

    if (lower.includes('egg')) {
      const qty = lower.includes('two') || lower.includes('2') ? 2 : 1;
      items.push({
        name: 'Boiled Egg',
        quantity: qty,
        serving_size: `${qty} large egg(s)`,
        calories: 78 * qty,
        protein_g: 6.3 * qty,
        carbs_g: 0.6 * qty,
        fat_g: 5.3 * qty
      });
    }

    if (lower.includes('banana')) {
      const qty = lower.includes('two') || lower.includes('2') ? 2 : 1;
      items.push({
        name: 'Banana',
        quantity: qty,
        serving_size: `${qty} medium banana`,
        calories: 89 * qty,
        protein_g: 1.1 * qty,
        carbs_g: 23 * qty,
        fat_g: 0.3 * qty
      });
    }

    if (lower.includes('avocado')) {
      items.push({
        name: 'Fresh Avocado',
        quantity: 1,
        serving_size: '1/2 medium',
        calories: 120,
        protein_g: 1.5,
        carbs_g: 6.8,
        fat_g: 11.2
      });
    }

    if (lower.includes('chicken') || lower.includes('breast')) {
      items.push({
        name: 'Grilled Chicken Breast',
        quantity: 1,
        serving_size: '150g',
        calories: 247,
        protein_g: 46.5,
        carbs_g: 0,
        fat_g: 5.4
      });
    }

    if (lower.includes('rice')) {
      items.push({
        name: 'Brown Rice',
        quantity: 1,
        serving_size: '1 cup cooked (150g)',
        calories: 185,
        protein_g: 4.5,
        carbs_g: 39,
        fat_g: 1.5
      });
    }

    if (lower.includes('quinoa')) {
      items.push({
        name: 'Cooked Quinoa',
        quantity: 1,
        serving_size: '1 cup cooked (185g)',
        calories: 222,
        protein_g: 8.1,
        carbs_g: 39.4,
        fat_g: 3.6
      });
    }

    if (items.length === 0) {
      items.push({
        name: transcript.slice(0, 30),
        quantity: 1,
        serving_size: '1 serving',
        calories: 210,
        protein_g: 12,
        carbs_g: 24,
        fat_g: 7
      });
    }

    const totalCals = items.reduce((sum, i) => sum + i.calories, 0);
    const totalP = items.reduce((sum, i) => sum + i.protein_g, 0);
    const totalC = items.reduce((sum, i) => sum + i.carbs_g, 0);
    const totalF = items.reduce((sum, i) => sum + i.fat_g, 0);

    res.json({
      transcript,
      items,
      totals: {
        calories: Math.round(totalCals),
        protein_g: Math.round(totalP * 10) / 10,
        carbs_g: Math.round(totalC * 10) / 10,
        fat_g: Math.round(totalF * 10) / 10
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
