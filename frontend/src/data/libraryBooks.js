/**
 * LensBite Nutrition Library — Book Data
 * Seven educational volumes on Indian nutrition science
 */

export const LIBRARY_BOOKS = [
  {
    id: 'ingredients',
    volume: 'I',
    title: 'The Ingredient\nEncyclopedia',
    subtitle: 'Indian Grains, Pulses, Spices & Herbs',
    coverImage: '/assets/library/book-cover-ingredients.png',
    coverColor: '#8B6914',     // warm amber
    spineColor: '#6B4F10',
    pageColor: '#F5F0E6',
    accentColor: '#D4A843',
    chapters: [
      { title: 'Ancient Grains of India', items: ['Basmati rice', 'Jowar', 'Bajra', 'Ragi', 'Foxtail millet'] },
      { title: 'The Pulse Pantry', items: ['Toor dal', 'Chana dal', 'Moong dal', 'Masoor dal', 'Urad dal'] },
      { title: 'The Spice Cabinet', items: ['Turmeric (Haldi)', 'Cumin (Jeera)', 'Coriander (Dhania)', 'Mustard seeds', 'Fenugreek (Methi)'] },
      { title: 'Fresh Herbs & Aromatics', items: ['Curry leaves', 'Fresh coriander', 'Mint (Pudina)', 'Holy basil (Tulsi)', 'Ginger & Garlic'] },
    ],
    description: 'A detailed guide to the grains, pulses, spices, and herbs that form the foundation of Indian cooking. Learn about regional varieties, traditional preparation methods, and the role each ingredient plays in nutrition.',
    keyInsight: 'India cultivates over 65,000 varieties of rice and is the largest producer of pulses in the world.',
  },
  {
    id: 'protein',
    volume: 'II',
    title: 'The Protein\nHandbook',
    subtitle: 'Plant & Animal Sources, Amino Acids',
    coverImage: '/assets/library/book-cover-protein.png',
    coverColor: '#2E5A3C',     // deep green
    spineColor: '#1E3D28',
    pageColor: '#F5F0E6',
    accentColor: '#4CAF70',
    chapters: [
      { title: 'Plant Proteins of India', items: ['Paneer & chenna', 'Chickpeas & rajma', 'Tofu & soy chunks', 'Sprouts & moong', 'Quinoa & amaranth'] },
      { title: 'Animal Protein Sources', items: ['Eggs & egg whites', 'Chicken & mutton', 'Fish & seafood', 'Curd & buttermilk', 'Whey from paneer'] },
      { title: 'Complete vs Incomplete Proteins', items: ['Essential amino acids', 'Complementary proteins', 'Dal-rice combination', 'Roti-dal pairing', 'Balanced meals'] },
      { title: 'Protein for Every Life Stage', items: ['Growing children', 'Active adults', 'Pregnancy & nursing', 'Elderly nutrition', 'Athletic recovery'] },
    ],
    description: 'Everything you need to know about protein in the Indian diet. From traditional dal-rice combinations that form complete proteins to modern approaches to meeting daily requirements.',
    keyInsight: 'The classic Indian combination of dal and rice provides all essential amino acids, forming a complete protein without any animal products.',
  },
  {
    id: 'vitamins',
    volume: 'III',
    title: 'The World\nof Vitamins',
    subtitle: 'Vitamins A through K, Dietary Sources',
    coverImage: '/assets/library/book-cover-vitamins.png',
    coverColor: '#8B3A62',     // deep berry
    spineColor: '#6B2A4A',
    pageColor: '#F5F0E6',
    accentColor: '#D4688A',
    chapters: [
      { title: 'Fat-Soluble Vitamins', items: ['Vitamin A — Carrots, mango, papaya', 'Vitamin D — Sunlight, fortified milk', 'Vitamin E — Almonds, sunflower seeds', 'Vitamin K — Spinach, fenugreek'] },
      { title: 'Water-Soluble Vitamins', items: ['Vitamin C — Amla, guava, citrus', 'B1 Thiamine — Whole grains, pulses', 'B12 — Curd, eggs, fish', 'Folate — Green leafy vegetables'] },
      { title: 'Indian Superfoods for Vitamins', items: ['Amla (Indian gooseberry)', 'Moringa (drumstick leaves)', 'Tulsi (holy basil)', 'Ashwagandha root', 'Turmeric golden milk'] },
      { title: 'Seasonal Vitamin Guide', items: ['Summer fruits', 'Monsoon greens', 'Winter root vegetables', 'Year-round staples', 'Fermented foods'] },
    ],
    description: 'A comprehensive guide to vitamins found abundantly in Indian foods. Discover how traditional Indian cooking methods preserve vitamins and which seasonal foods offer the richest sources.',
    keyInsight: 'A single amla (Indian gooseberry) contains roughly 600mg of Vitamin C — more than most citrus fruits.',
  },
  {
    id: 'carbohydrates',
    volume: 'IV',
    title: 'Carbohydrates\nExplained',
    subtitle: 'Simple & Complex Carbs, Grains, Fibre',
    coverImage: '/assets/library/book-cover-carbs.png',
    coverColor: '#7A5C2E',     // warm brown
    spineColor: '#5A4220',
    pageColor: '#F5F0E6',
    accentColor: '#C49A4A',
    chapters: [
      { title: 'Understanding Carbohydrates', items: ['Simple vs complex carbs', 'Glycaemic index basics', 'Fibre and digestion', 'Energy from carbs', 'Daily requirements'] },
      { title: 'Indian Grains & Millets', items: ['Wheat varieties & atta', 'Basmati vs non-basmati', 'Ragi (finger millet)', 'Jowar (sorghum)', 'Bajra (pearl millet)'] },
      { title: 'Traditional Preparations', items: ['Roti & paratha', 'Dosa & idli (fermented)', 'Poha & upma', 'Khichdi variations', 'Rice preparations'] },
      { title: 'Fibre-Rich Indian Foods', items: ['Whole pulses & sprouts', 'Vegetables & salads', 'Fruits with skin', 'Bran & husk', 'Traditional pickles'] },
    ],
    description: 'Learn how Indian cuisine naturally balances carbohydrates through ancient grains, millets, and fermented preparations. Understand the role of different carb sources in sustained energy.',
    keyInsight: 'Fermented preparations like idli and dosa break down complex carbohydrates, making nutrients more accessible during digestion.',
  },
  {
    id: 'fats',
    volume: 'V',
    title: 'The Science\nof Fats',
    subtitle: 'Oils, Nuts, Ghee & Essential Fatty Acids',
    coverImage: '/assets/library/book-cover-fats.png',
    coverColor: '#8B6B3F',     // golden brown
    spineColor: '#6B5030',
    pageColor: '#F5F0E6',
    accentColor: '#D4A86A',
    chapters: [
      { title: 'Types of Dietary Fat', items: ['Saturated fats', 'Monounsaturated fats', 'Polyunsaturated fats', 'Trans fats to avoid', 'Omega-3 and Omega-6'] },
      { title: 'Indian Cooking Oils', items: ['Mustard oil (Eastern India)', 'Coconut oil (Southern India)', 'Groundnut oil (Western India)', 'Sesame / Gingelly oil', 'Cold-pressed vs refined'] },
      { title: 'Ghee — Clarified Butter', items: ['Traditional preparation', 'Smoke point advantage', 'Role in Ayurvedic cooking', 'Portion guidelines', 'A2 vs regular ghee'] },
      { title: 'Nuts, Seeds & Healthy Fats', items: ['Almonds & walnuts', 'Flax & chia seeds', 'Coconut flesh & cream', 'Cashews in gravies', 'Sesame & poppy seeds'] },
    ],
    description: 'Explore the rich world of fats in Indian cooking. From regional cooking oils to the ancient tradition of ghee, learn which fats support well-being and how to use them mindfully.',
    keyInsight: 'Different regions of India traditionally use different cooking oils suited to their climate — mustard oil in the north, coconut in the south, groundnut in the west.',
  },
  {
    id: 'minerals',
    volume: 'VI',
    title: 'Minerals &\nMicronutrients',
    subtitle: 'Iron, Calcium, Zinc, Magnesium',
    coverImage: '/assets/library/book-cover-minerals.png',
    coverColor: '#3D5A4A',     // sage green
    spineColor: '#2D4238',
    pageColor: '#F5F0E6',
    accentColor: '#6B9A7A',
    chapters: [
      { title: 'Iron — The Essential Mineral', items: ['Spinach & amaranth greens', 'Jaggery (gur)', 'Dates & raisins', 'Beetroot', 'Iron cookware benefit'] },
      { title: 'Calcium for Strong Bones', items: ['Milk, curd & paneer', 'Ragi (finger millet)', 'Sesame seeds (til)', 'Drumstick leaves', 'Dried figs (anjeer)'] },
      { title: 'Zinc & Magnesium', items: ['Pumpkin seeds', 'Cashews & almonds', 'Whole grains', 'Dark chocolate', 'Legumes & beans'] },
      { title: 'Trace Minerals in Indian Foods', items: ['Iodine in iodised salt', 'Selenium in mustard', 'Chromium in spices', 'Manganese in tea', 'Copper in turmeric'] },
    ],
    description: 'A detailed look at essential minerals found in everyday Indian foods. Discover traditional practices like cooking in iron vessels and eating ragi that naturally enrich mineral intake.',
    keyInsight: 'Cooking in traditional cast-iron kadhai can increase the iron content of food, especially acidic dishes like tomato-based curries.',
  },
  {
    id: 'balanced-eating',
    volume: 'VII',
    title: 'The Art of\nBalanced Eating',
    subtitle: 'Meals, Portions & Mindful Nutrition',
    coverImage: '/assets/library/book-cover-balanced.png',
    coverColor: '#5A3D2E',     // warm walnut
    spineColor: '#3D2A1E',
    pageColor: '#F5F0E6',
    accentColor: '#A87A5A',
    chapters: [
      { title: 'The Indian Thali Philosophy', items: ['Balance of six tastes', 'Portion awareness', 'Seasonal eating', 'Regional thali styles', 'The complete plate'] },
      { title: 'Meal Timing & Rhythm', items: ['Traditional meal times', 'Light dinners', 'Mid-morning snacking', 'Post-meal practices', 'Festive eating balance'] },
      { title: 'Mindful Eating Practices', items: ['Eating with awareness', 'Chewing and digestion', 'Listening to hunger cues', 'Eating together as family', 'Gratitude before meals'] },
      { title: 'Building Your Daily Plate', items: ['Half plate vegetables', 'Quarter plate grains', 'Quarter plate protein', 'Healthy fat portion', 'Fruit as dessert'] },
    ],
    description: 'The culminating volume brings together all nutrition knowledge into practical, balanced eating. Learn from the ancient Indian thali concept — a single plate that delivers complete nutrition.',
    keyInsight: 'The traditional Indian thali naturally follows the balanced plate principle: dal for protein, rice or roti for grains, sabzi for vegetables, and curd for probiotics.',
  },
];

