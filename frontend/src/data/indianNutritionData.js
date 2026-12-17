/**
 * Configured Nutrition Data for LensBite Signature Whole-Food Plate
 * Corresponds to the physical EZ3 meal assets and database recipes.
 */

export const CONFIGURED_THALI_NUTRITION = {
  plateName: 'Signature Whole-Food Bowl',
  subtitle: 'Balanced protein, whole grains, and healthy lipid matrix',
  calories: 540,
  protein: 30.0,
  carbs: 41.0,
  fat: 30.0,
  fiber: 14.0,
  satietyIndex: 'High',
  glycemicResponse: 'Slow, steady absorption'
};

export const CONFIGURED_INGREDIENTS = [
  {
    id: 'salmon',
    name: 'Baked Atlantic Salmon',
    portion: '100g portion',
    calories: 208,
    protein: 20.0,
    carbs: 0.0,
    fat: 13.0,
    fiber: 0.0,
    iron: '0.8 mg',
    highlightKey: 'Complete Protein, Omega-3 Fatty Acids',
    description: 'Oven-baked salmon fillet providing essential amino acids and anti-inflammatory lipids.'
  },
  {
    id: 'quinoa',
    name: 'Steamed Quinoa',
    portion: '100g cooked',
    calories: 120,
    protein: 4.0,
    carbs: 21.0,
    fat: 2.0,
    fiber: 3.0,
    iron: '1.5 mg',
    highlightKey: 'Complex Carbs, Sustained Energy',
    description: 'Slow-digesting whole seed rich in plant minerals and dietary fibre.'
  },
  {
    id: 'avocado',
    name: 'Fresh Hass Avocado',
    portion: '100g sliced',
    calories: 160,
    protein: 2.0,
    carbs: 9.0,
    fat: 15.0,
    fiber: 7.0,
    iron: '0.6 mg',
    highlightKey: 'Heart-Healthy Monounsaturated Fats, Fibre',
    description: 'Nutrient-dense fruit offering potassium, folate, and lipid-soluble nutrient absorption.'
  },
  {
    id: 'broccoli',
    name: 'Steamed Broccoli',
    portion: '100g florets',
    calories: 34,
    protein: 3.0,
    carbs: 7.0,
    fat: 0.4,
    fiber: 3.0,
    iron: '0.7 mg',
    highlightKey: 'Vitamin C, Micronutrients, Insoluble Fibre',
    description: 'Cruciferous greens providing protective sulforaphane and vital antioxidants.'
  },
  {
    id: 'tomatoes',
    name: 'Vine Cherry Tomatoes',
    portion: '100g halved',
    calories: 18,
    protein: 1.0,
    carbs: 4.0,
    fat: 0.2,
    fiber: 1.0,
    iron: '0.3 mg',
    highlightKey: 'Lycopene, Hydration, Vitamin A',
    description: 'Juicy cherry tomatoes with natural electrolytes and cell-protecting carotenoids.'
  }
];
