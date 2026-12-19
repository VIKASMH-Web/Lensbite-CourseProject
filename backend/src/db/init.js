import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { getDb } from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sqliteSchema = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  age INTEGER,
  height_cm REAL,
  weight_kg REAL,
  activity_level TEXT DEFAULT 'moderate',
  avatar_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nutrition_goals (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  daily_calories INTEGER DEFAULT 2000,
  protein_g REAL DEFAULT 50,
  carbs_g REAL DEFAULT 250,
  fat_g REAL DEFAULT 65,
  fiber_g REAL DEFAULT 25,
  water_ml INTEGER DEFAULT 2500,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dietary_preferences (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preference TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS allergens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  allergen TEXT NOT NULL,
  severity TEXT DEFAULT 'moderate',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS food_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT,
  barcode TEXT,
  calories REAL DEFAULT 0,
  protein_g REAL DEFAULT 0,
  carbs_g REAL DEFAULT 0,
  fat_g REAL DEFAULT 0,
  fiber_g REAL DEFAULT 0,
  sugar_g REAL DEFAULT 0,
  sodium_mg REAL DEFAULT 0,
  serving_size TEXT DEFAULT '100g',
  serving_weight_g REAL DEFAULT 100,
  image_url TEXT,
  category TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meals (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meal_type TEXT NOT NULL,
  meal_date DATE NOT NULL,
  notes TEXT,
  image_url TEXT,
  source TEXT DEFAULT 'manual',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meal_items (
  id TEXT PRIMARY KEY,
  meal_id TEXT NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  food_item_id TEXT REFERENCES food_items(id) ON DELETE SET NULL,
  food_name TEXT NOT NULL,
  quantity REAL DEFAULT 1,
  serving_size TEXT DEFAULT '1 serving',
  calories REAL DEFAULT 0,
  protein_g REAL DEFAULT 0,
  carbs_g REAL DEFAULT 0,
  fat_g REAL DEFAULT 0,
  fiber_g REAL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nutrition_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  total_calories REAL DEFAULT 0,
  total_protein_g REAL DEFAULT 0,
  total_carbs_g REAL DEFAULT 0,
  total_fat_g REAL DEFAULT 0,
  total_fiber_g REAL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, record_date)
);

CREATE TABLE IF NOT EXISTS hydration_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_ml INTEGER NOT NULL,
  record_date DATE NOT NULL,
  record_time TIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fasting_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  schedule_type TEXT DEFAULT '16:8',
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  target_hours REAL DEFAULT 16,
  actual_hours REAL,
  status TEXT DEFAULT 'active',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  prep_time_min INTEGER,
  cook_time_min INTEGER,
  servings INTEGER DEFAULT 1,
  total_calories REAL DEFAULT 0,
  total_protein_g REAL DEFAULT 0,
  total_carbs_g REAL DEFAULT 0,
  total_fat_g REAL DEFAULT 0,
  instructions TEXT,
  image_url TEXT,
  category TEXT,
  dietary_tags TEXT,
  is_public INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id TEXT PRIMARY KEY,
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  food_item_id TEXT REFERENCES food_items(id) ON DELETE SET NULL,
  ingredient_name TEXT NOT NULL,
  quantity REAL DEFAULT 1,
  unit TEXT DEFAULT 'g',
  calories REAL DEFAULT 0,
  protein_g REAL DEFAULT 0,
  carbs_g REAL DEFAULT 0,
  fat_g REAL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_recipes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, recipe_id)
);

CREATE TABLE IF NOT EXISTS weight_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weight_kg REAL NOT NULL,
  record_date DATE NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_settings (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'light',
  notifications INTEGER DEFAULT 1,
  units TEXT DEFAULT 'metric',
  language TEXT DEFAULT 'en',
  timezone TEXT DEFAULT 'UTC',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS food_scans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meal_name TEXT NOT NULL,
  detected_foods TEXT NOT NULL,
  cuisine TEXT,
  total_grams REAL DEFAULT 0,
  total_calories REAL DEFAULT 0,
  total_protein_g REAL DEFAULT 0,
  total_carbs_g REAL DEFAULT 0,
  total_fat_g REAL DEFAULT 0,
  total_fiber_g REAL DEFAULT 0,
  provider TEXT,
  model TEXT,
  items_json TEXT NOT NULL,
  saved_meal_id TEXT REFERENCES meals(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

let initPromise = null;

export async function initializeDatabase() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = await getDb();
    if (db.dialect === 'postgres') {
      const pgSql = fs.readFileSync(path.join(__dirname, 'postgresSchema.sql'), 'utf8');
      await db.exec(pgSql);
    } else {
      await db.exec(sqliteSchema);
    }

    // Ensure at least one default demo user exists for guest/no-login mode
    const anyUser = await db.get('SELECT id FROM users LIMIT 1');
    if (!anyUser) {
      await seedDemoUser(db);
    }

    const checkRoti = await db.get('SELECT id FROM food_items WHERE id = $id', { $id: 'f_roti' });
    if (!checkRoti) {
      await seedFoodItems(db);
    }

    const checkThali = await db.get('SELECT id FROM recipes WHERE id = $id', { $id: 'r_thali' });
    if (!checkThali) {
      await seedRecipes(db);
    }

    console.log(`Database initialized successfully (${db.dialect}) with tables and seed data.`);
  })().catch(err => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

export function resetInitState() {
  initPromise = null;
}

async function seedDemoUser(db) {
  const demoId = '23699203-b0e5-477d-95db-7929f689648b';
  const hash = await bcrypt.hash('lensbite-demo-2025', 10);

  await db.run(
    `INSERT INTO users (id, email, password_hash, name)
     VALUES ($id, $email, $hash, $name)
     ON CONFLICT (id) DO NOTHING`,
    {
      $id: demoId,
      $email: 'demo@lensbite.health',
      $hash: hash,
      $name: 'Alex Rivera'
    }
  );

  await db.run(
    `INSERT INTO user_profiles (id, user_id, age, height_cm, weight_kg, activity_level)
     VALUES ($id, $uid, 29, 178, 72, 'active')
     ON CONFLICT (user_id) DO NOTHING`,
    {
      $id: 'prof-demo-001',
      $uid: demoId
    }
  );

  await db.run(
    `INSERT INTO nutrition_goals (id, user_id, daily_calories, protein_g, carbs_g, fat_g, fiber_g, water_ml)
     VALUES ($id, $uid, 2200, 130, 220, 65, 30, 2800)
     ON CONFLICT (user_id) DO NOTHING`,
    {
      $id: 'goal-demo-001',
      $uid: demoId
    }
  );

  await db.run(
    `INSERT INTO user_settings (id, user_id)
     VALUES ($id, $uid)
     ON CONFLICT (user_id) DO NOTHING`,
    {
      $id: 'set-demo-001',
      $uid: demoId
    }
  );
}

async function seedFoodItems(db) {
  const foods = [
    { id: 'f_roti', name: 'Whole Wheat Phulka / Roti', calories: 104, protein_g: 3.1, carbs_g: 20.2, fat_g: 1.4, fiber_g: 3.2, serving_size: '1 roti (35g)', category: 'grain' },
    { id: 'f_dal', name: 'Tadka Toor Dal', calories: 118, protein_g: 7.8, carbs_g: 19.4, fat_g: 1.6, fiber_g: 5.1, serving_size: '1 katori (100g)', category: 'legume' },
    { id: 'f_rice', name: 'Steamed Basmati Rice', calories: 130, protein_g: 2.7, carbs_g: 28.2, fat_g: 0.3, fiber_g: 0.4, serving_size: '1 serving (100g)', category: 'grain' },
    { id: 'f_palak_paneer', name: 'Palak Paneer', calories: 142, protein_g: 7.5, carbs_g: 4.2, fat_g: 11.2, fiber_g: 2.8, serving_size: '1 katori (100g)', category: 'curry' },
    { id: 'f_curd', name: 'Artisanal Dahi / Curd', calories: 60, protein_g: 3.5, carbs_g: 4.7, fat_g: 3.2, fiber_g: 0, serving_size: '1 katori (100g)', category: 'dairy' },
    { id: 'f_kachumber', name: 'Fresh Kachumber Salad', calories: 22, protein_g: 0.9, carbs_g: 4.1, fat_g: 0.2, fiber_g: 1.5, serving_size: '1 bowl (100g)', category: 'vegetable' },
    { id: 'f_chole', name: 'Amritsari Chole', calories: 164, protein_g: 8.9, carbs_g: 27.4, fat_g: 2.6, fiber_g: 7.6, serving_size: '1 katori (100g)', category: 'legume' },
    { id: 'f_ghee', name: 'Pure Desi Ghee', calories: 45, protein_g: 0, carbs_g: 0, fat_g: 5.0, fiber_g: 0, serving_size: '1 tsp (5g)', category: 'fat' },
    { id: 'f1', name: 'Avocado', calories: 160, protein_g: 2, carbs_g: 9, fat_g: 15, fiber_g: 7, serving_size: '100g', category: 'fruit' },
    { id: 'f2', name: 'Boiled Egg', calories: 78, protein_g: 6, carbs_g: 1, fat_g: 5, fiber_g: 0, serving_size: '1 egg (50g)', category: 'protein' },
    { id: 'f3', name: 'Cherry Tomatoes', calories: 18, protein_g: 1, carbs_g: 4, fat_g: 0, fiber_g: 1, serving_size: '100g', category: 'vegetable' },
    { id: 'f4', name: 'Spinach', calories: 23, protein_g: 3, carbs_g: 4, fat_g: 0, fiber_g: 2, serving_size: '100g', category: 'vegetable' },
    { id: 'f6', name: 'Banana', calories: 89, protein_g: 1, carbs_g: 23, fat_g: 0, fiber_g: 3, serving_size: '1 medium (118g)', category: 'fruit' },
    { id: 'f11', name: 'Greek Yogurt', calories: 59, protein_g: 10, carbs_g: 4, fat_g: 0, fiber_g: 0, serving_size: '100g', category: 'dairy' },
    { id: 'f12', name: 'Almonds', calories: 579, protein_g: 21, carbs_g: 22, fat_g: 50, fiber_g: 13, serving_size: '100g', category: 'nuts' }
  ];

  for (const item of foods) {
    await db.run(
      `INSERT INTO food_items (id, name, calories, protein_g, carbs_g, fat_g, fiber_g, serving_size, category)
       VALUES ($id, $name, $calories, $protein_g, $carbs_g, $fat_g, $fiber_g, $serving_size, $category)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         calories = EXCLUDED.calories,
         protein_g = EXCLUDED.protein_g,
         carbs_g = EXCLUDED.carbs_g,
         fat_g = EXCLUDED.fat_g,
         fiber_g = EXCLUDED.fiber_g,
         serving_size = EXCLUDED.serving_size,
         category = EXCLUDED.category`,
      {
        $id: item.id,
        $name: item.name,
        $calories: item.calories,
        $protein_g: item.protein_g,
        $carbs_g: item.carbs_g,
        $fat_g: item.fat_g,
        $fiber_g: item.fiber_g,
        $serving_size: item.serving_size,
        $category: item.category
      }
    );
  }
}

async function seedRecipes(db) {
  const recipes = [
    {
      id: 'r_thali', name: 'Royal Indian Balanced Thali', description: 'Traditional balanced nutritional composition: stone-ground whole wheat rotis, slow-simmered tadka toor dal, fragrant basmati rice, iron-rich palak paneer, probiotic artisanal dahi, and fresh lemon kachumber.',
      prep_time_min: 25, cook_time_min: 30, servings: 1,
      total_calories: 645, total_protein_g: 24.2, total_carbs_g: 88.4, total_fat_g: 18.6,
      instructions: '1. Knead whole wheat flour with water; roll thin and puff over direct flame for soft phulkas.\n2. Pressure cook toor dal with turmeric and salt; temper with cumin, mustard seeds, and asafoetida in desi ghee.\n3. Steam aged long-grain basmati rice with whole cloves.\n4. Blanch fresh spinach leaves; purée and gently simmer with seared paneer cubes and mild spices.\n5. Whip fresh artisanal curd with a pinch of roasted cumin powder.\n6. Toss finely diced cucumber, vine tomato, and red onion with fresh cilantro and lime juice.\n7. Arrange harmoniously in traditional brass kansa thali.',
      category: 'thali', dietary_tags: 'vegetarian,balanced,traditional-indian', is_public: 1
    },
    {
      id: 'r1', name: 'Signature Quinoa Wellness Bowl', description: 'Nutrient-dense bowl with sliced avocado, boiled eggs, quinoa, baby spinach, and cherry tomatoes.',
      prep_time_min: 10, cook_time_min: 15, servings: 1,
      total_calories: 399, total_protein_g: 16, total_carbs_g: 39, total_fat_g: 22,
      instructions: '1. Cook quinoa according to package directions\n2. Boil eggs for 8 minutes, then cool and halve\n3. Slice avocado\n4. Halve cherry tomatoes\n5. Arrange all ingredients in a bowl with fresh baby spinach\n6. Season with extra virgin olive oil and pink salt',
      category: 'bowl', dietary_tags: 'vegetarian,gluten-free', is_public: 1
    },
    {
      id: 'r2', name: 'Grilled Herb Chicken Salad', description: 'High-protein grilled chicken breast with crisp greens and citrus vinaigrette.',
      prep_time_min: 15, cook_time_min: 20, servings: 1,
      total_calories: 350, total_protein_g: 38, total_carbs_g: 12, total_fat_g: 16,
      instructions: '1. Season chicken breast with herbs\n2. Grill for 6-7 minutes per side\n3. Let rest, then slice\n4. Toss mixed greens, tomatoes, cucumber\n5. Top with chicken and dressing',
      category: 'salad', dietary_tags: 'high-protein,gluten-free', is_public: 1
    },
    {
      id: 'r3', name: 'Antioxidant Berry Oatmeal', description: 'Rolled oats topped with organic blueberries, sliced banana, and crushed raw almonds.',
      prep_time_min: 5, cook_time_min: 10, servings: 1,
      total_calories: 310, total_protein_g: 12, total_carbs_g: 45, total_fat_g: 10,
      instructions: '1. Cook oatmeal with water or almond milk\n2. Top with blueberries and sliced banana\n3. Add crushed almonds\n4. Drizzle with raw honey',
      category: 'breakfast', dietary_tags: 'vegetarian,high-fiber', is_public: 1
    },
    {
      id: 'r4', name: 'Wild Atlantic Salmon & Sweet Potato', description: 'Oven-baked wild salmon with roasted cubed sweet potato and steamed broccoli.',
      prep_time_min: 10, cook_time_min: 25, servings: 1,
      total_calories: 420, total_protein_g: 28, total_carbs_g: 30, total_fat_g: 18,
      instructions: '1. Preheat oven to 200°C\n2. Season salmon with lemon and dill\n3. Cube sweet potato and toss with olive oil\n4. Roast sweet potato for 15 mins, add broccoli and salmon\n5. Bake 12-15 more minutes',
      category: 'dinner', dietary_tags: 'high-protein,gluten-free', is_public: 1
    }
  ];

  for (const r of recipes) {
    await db.run(
      `INSERT INTO recipes (id, name, description, prep_time_min, cook_time_min, servings, total_calories, total_protein_g, total_carbs_g, total_fat_g, instructions, category, dietary_tags, is_public)
       VALUES ($id, $name, $description, $prep_time_min, $cook_time_min, $servings, $total_calories, $total_protein_g, $total_carbs_g, $total_fat_g, $instructions, $category, $dietary_tags, $is_public)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         prep_time_min = EXCLUDED.prep_time_min,
         cook_time_min = EXCLUDED.cook_time_min,
         servings = EXCLUDED.servings,
         total_calories = EXCLUDED.total_calories,
         total_protein_g = EXCLUDED.total_protein_g,
         total_carbs_g = EXCLUDED.total_carbs_g,
         total_fat_g = EXCLUDED.total_fat_g,
         instructions = EXCLUDED.instructions,
         category = EXCLUDED.category,
         dietary_tags = EXCLUDED.dietary_tags,
         is_public = EXCLUDED.is_public`,
      {
        $id: r.id,
        $name: r.name,
        $description: r.description,
        $prep_time_min: r.prep_time_min,
        $cook_time_min: r.cook_time_min,
        $servings: r.servings,
        $total_calories: r.total_calories,
        $total_protein_g: r.total_protein_g,
        $total_carbs_g: r.total_carbs_g,
        $total_fat_g: r.total_fat_g,
        $instructions: r.instructions,
        $category: r.category,
        $dietary_tags: r.dietary_tags,
        $is_public: r.is_public
      }
    );
  }
}

if (process.argv[1] && process.argv[1].endsWith('init.js')) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}
