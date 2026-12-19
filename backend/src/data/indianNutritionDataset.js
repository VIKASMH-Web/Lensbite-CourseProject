/**
 * Structured Indian & International Food Nutrition Reference Dataset
 * Values represent approximate cooked edible portion per 100g (reflecting typical Indian home/restaurant preparation,
 * including standard tempering oil/ghee where traditional). Used to ground AI vision identifications.
 */
export const INDIAN_NUTRITION_DATASET = [
  // === SOUTH INDIAN & KARNATAKA HERITAGE ===
  {
    key: 'masala_dosa',
    name: 'Masala Dosa',
    aliases: ['masala dosa', 'masala dosai', 'crispy masala dosa', 'bangalore masala dosa'],
    cuisine: 'South Indian',
    default_grams: 200,
    default_portion: '1 medium masala dosa (200g)',
    per_100g: { calories: 195, protein_g: 4.3, carbs_g: 28.5, fat_g: 7.2, fiber_g: 2.1 },
    note: 'Includes fermented rice-urad batter crepe roasted with oil/ghee and spiced potato palya filling.'
  },
  {
    key: 'plain_dosa',
    name: 'Plain Dosa',
    aliases: ['plain dosa', 'sada dosa', 'dosa', 'paper dosa', 'neer dosa'],
    cuisine: 'South Indian',
    default_grams: 110,
    default_portion: '1 plain dosa (110g)',
    per_100g: { calories: 168, protein_g: 4.5, carbs_g: 29.0, fat_g: 3.8, fiber_g: 1.4 },
    note: 'Fermented rice and urad dal crepe; fat varies significantly with ghee or oil brushed on tawa.'
  },
  {
    key: 'rava_dosa',
    name: 'Rava Dosa',
    aliases: ['rava dosa', 'onion rava dosa', 'suji dosa'],
    cuisine: 'South Indian',
    default_grams: 130,
    default_portion: '1 crisp rava dosa (130g)',
    per_100g: { calories: 215, protein_g: 4.6, carbs_g: 30.2, fat_g: 8.5, fiber_g: 1.6 },
    note: 'Semolina & rice flour crepe typically requiring higher tawa oil for crisp lacy texture.'
  },
  {
    key: 'mysore_masala_dosa',
    name: 'Mysore Masala Dosa',
    aliases: ['mysore masala dosa', 'mysore dosa'],
    cuisine: 'Karnataka / South Indian',
    default_grams: 220,
    default_portion: '1 Mysore masala dosa (220g)',
    per_100g: { calories: 210, protein_g: 4.4, carbs_g: 27.8, fat_g: 9.0, fiber_g: 2.3 },
    note: 'Includes red garlic-chilli chutney spread, potato bhaji, and generous butter/ghee.'
  },
  {
    key: 'idli',
    name: 'Idli',
    aliases: ['idli', 'idly', 'thatte idli', 'rava idli', 'steamed idli'],
    cuisine: 'South Indian',
    default_grams: 120,
    default_portion: '2 medium idlis (120g)',
    per_100g: { calories: 146, protein_g: 4.8, carbs_g: 29.5, fat_g: 0.8, fiber_g: 1.5 },
    note: 'Steamed fermented rice & urad dal cakes; low-fat unless topped with ghee.'
  },
  {
    key: 'medu_vada',
    name: 'Medu Vada',
    aliases: ['medu vada', 'uzhunnu vada', 'uddina vada', 'vada', 'wada'],
    cuisine: 'South Indian',
    default_grams: 90,
    default_portion: '2 medu vadas (90g)',
    per_100g: { calories: 290, protein_g: 9.2, carbs_g: 27.0, fat_g: 16.0, fiber_g: 3.4 },
    note: 'Deep-fried urad dal fritters; oil absorption varies based on batter aeration and frying temp.'
  },
  {
    key: 'uttapam',
    name: 'Vegetable Uttapam',
    aliases: ['uttapam', 'uthappam', 'vegetable uttapam', 'onion uttapam', 'tomato uttapam'],
    cuisine: 'South Indian',
    default_grams: 160,
    default_portion: '1 thick uttapam (160g)',
    per_100g: { calories: 165, protein_g: 4.6, carbs_g: 26.8, fat_g: 4.4, fiber_g: 2.2 },
    note: 'Thick fermented pancake topped with onions, tomatoes, carrots, and coriander.'
  },
  {
    key: 'upma',
    name: 'Vegetable Upma',
    aliases: ['upma', 'uppittu', 'rava upma', 'vegetable upma', 'khara bath'],
    cuisine: 'South Indian',
    default_grams: 180,
    default_portion: '1 bowl upma (180g)',
    per_100g: { calories: 148, protein_g: 3.8, carbs_g: 23.0, fat_g: 4.5, fiber_g: 2.1 },
    note: 'Roasted semolina cooked with vegetables, mustard tempering, and oil/ghee.'
  },
  {
    key: 'pongal',
    name: 'Ven Pongal',
    aliases: ['pongal', 'ven pongal', 'khara pongal', 'ghee pongal'],
    cuisine: 'South Indian',
    default_grams: 200,
    default_portion: '1 bowl pongal (200g)',
    per_100g: { calories: 162, protein_g: 4.5, carbs_g: 22.0, fat_g: 6.2, fiber_g: 1.5 },
    note: 'Rice & yellow moong dal porridge tempered with black pepper, cumin, cashews, and ghee.'
  },
  {
    key: 'bisi_bele_bath',
    name: 'Bisi Bele Bath',
    aliases: ['bisi bele bath', 'bisibelebath', 'bisi bele bhaat'],
    cuisine: 'Karnataka / South Indian',
    default_grams: 250,
    default_portion: '1 bowl bisi bele bath (250g)',
    per_100g: { calories: 145, protein_g: 4.2, carbs_g: 21.5, fat_g: 4.6, fiber_g: 2.8 },
    note: 'Traditional Karnataka lentil, rice, vegetable & tamarind stew finished with ghee.'
  },
  {
    key: 'lemon_rice',
    name: 'Lemon Rice (Chitranna)',
    aliases: ['lemon rice', 'chitranna', 'lime rice'],
    cuisine: 'South Indian',
    default_grams: 200,
    default_portion: '1 plate lemon rice (200g)',
    per_100g: { calories: 160, protein_g: 3.2, carbs_g: 27.5, fat_g: 4.2, fiber_g: 1.1 },
    note: 'Cooked rice tempered with peanuts, mustard seeds, curry leaves, turmeric, and oil.'
  },
  {
    key: 'curd_rice',
    name: 'Curd Rice (Thayir Sadam)',
    aliases: ['curd rice', 'mosaranna', 'thayir sadam', 'dahi chawal', 'yogurt rice'],
    cuisine: 'South Indian',
    default_grams: 220,
    default_portion: '1 bowl curd rice (220g)',
    per_100g: { calories: 118, protein_g: 3.6, carbs_g: 19.2, fat_g: 2.9, fiber_g: 0.5 },
    note: 'Soft-cooked rice mixed with yogurt and tempered mustard, curry leaves, and pomegranate/ginger.'
  },
  {
    key: 'sambar',
    name: 'Sambar',
    aliases: ['sambar', 'sambhar', 'drumstick sambar', 'idli sambar', 'tiffin sambar'],
    cuisine: 'South Indian',
    default_grams: 150,
    default_portion: '1 katori sambar (150g)',
    per_100g: { calories: 68, protein_g: 3.1, carbs_g: 10.2, fat_g: 1.7, fiber_g: 2.4 },
    note: 'Toor dal and tamarind vegetable stew; consistency ranges from watery tiffin sambar to thick meal sambar.'
  },
  {
    key: 'rasam',
    name: 'Rasam',
    aliases: ['rasam', 'saaru', 'pepper rasam', 'tomato rasam'],
    cuisine: 'South Indian',
    default_grams: 150,
    default_portion: '1 bowl rasam (150g)',
    per_100g: { calories: 32, protein_g: 1.1, carbs_g: 5.2, fat_g: 0.8, fiber_g: 0.9 },
    note: 'Light spiced tamarind-tomato broth tempered with ghee, mustard, and garlic.'
  },
  {
    key: 'akki_rotti',
    name: 'Akki Rotti',
    aliases: ['akki rotti', 'akki roti', 'karnataka rice roti'],
    cuisine: 'Karnataka',
    default_grams: 120,
    default_portion: '2 akki rottis (120g)',
    per_100g: { calories: 192, protein_g: 3.6, carbs_g: 34.0, fat_g: 4.5, fiber_g: 2.1 },
    note: 'Spiced rice-flour flatbread with onions, dill/coriander, cumin, and griddled oil.'
  },
  {
    key: 'ragi_mudde',
    name: 'Ragi Mudde',
    aliases: ['ragi mudde', 'ragi ball', 'finger millet ball', 'ragi mudde soppu saaru'],
    cuisine: 'Karnataka',
    default_grams: 220,
    default_portion: '1 ragi mudde ball (220g)',
    per_100g: { calories: 128, protein_g: 2.8, carbs_g: 27.5, fat_g: 0.6, fiber_g: 3.6 },
    note: 'Steamed finger millet flour ball; naturally high in calcium & dietary fiber with almost zero added fat.'
  },
  {
    key: 'jolada_rotti',
    name: 'Jolada Rotti',
    aliases: ['jolada rotti', 'jowar bhakri', 'jowar roti', 'sorghum flatbread'],
    cuisine: 'Karnataka',
    default_grams: 100,
    default_portion: '2 jolada rottis (100g)',
    per_100g: { calories: 218, protein_g: 6.4, carbs_g: 44.5, fat_g: 1.4, fiber_g: 5.8 },
    note: 'Unleavened dry-roasted sorghum millet flatbread without added oil.'
  },
  {
    key: 'coconut_chutney',
    name: 'Coconut Chutney',
    aliases: ['coconut chutney', 'white chutney', 'nariyal chutney'],
    cuisine: 'South Indian',
    default_grams: 45,
    default_portion: '1 small katori chutney (45g)',
    per_100g: { calories: 215, protein_g: 3.4, carbs_g: 8.5, fat_g: 18.8, fiber_g: 4.2 },
    note: 'Ground fresh coconut and roasted chana dal tempered with mustard & curry leaves.'
  },

  // === NORTH INDIAN ===
  {
    key: 'roti',
    name: 'Whole Wheat Roti / Phulka',
    aliases: ['roti', 'phulka', 'chapati', 'chapathi', 'wheat roti', 'tandoori roti'],
    cuisine: 'North Indian',
    default_grams: 70,
    default_portion: '2 medium rotis (70g)',
    per_100g: { calories: 264, protein_g: 8.8, carbs_g: 51.0, fat_g: 2.4, fiber_g: 7.4 },
    note: 'Whole wheat flatbread; add ~45 kcal per tsp if brushed with ghee.'
  },
  {
    key: 'naan',
    name: 'Butter Naan / Naan',
    aliases: ['naan', 'butter naan', 'garlic naan', 'plain naan'],
    cuisine: 'North Indian',
    default_grams: 95,
    default_portion: '1 naan (95g)',
    per_100g: { calories: 298, protein_g: 8.2, carbs_g: 49.5, fat_g: 7.5, fiber_g: 2.3 },
    note: 'Refined flour tandoor flatbread; butter/garlic naan carries higher saturated fat.'
  },
  {
    key: 'paratha',
    name: 'Plain / Laccha Paratha',
    aliases: ['paratha', 'laccha paratha', 'tawa paratha', 'plain paratha'],
    cuisine: 'North Indian',
    default_grams: 90,
    default_portion: '1 paratha (90g)',
    per_100g: { calories: 318, protein_g: 7.4, carbs_g: 44.0, fat_g: 12.6, fiber_g: 5.2 },
    note: 'Layered pan-fried wheat flatbread cooked with ghee or oil.'
  },
  {
    key: 'aloo_paratha',
    name: 'Aloo Paratha',
    aliases: ['aloo paratha', 'alu paratha', 'stuffed potato paratha'],
    cuisine: 'North Indian',
    default_grams: 130,
    default_portion: '1 stuffed aloo paratha (130g)',
    per_100g: { calories: 265, protein_g: 5.8, carbs_g: 39.2, fat_g: 9.6, fiber_g: 4.1 },
    note: 'Whole wheat flatbread stuffed with spiced potato mash and pan-fried in ghee/oil.'
  },
  {
    key: 'dal',
    name: 'Dal Tadka / Toor Dal',
    aliases: ['dal', 'dal tadka', 'dal fry', 'toor dal', 'moong dal', 'yellow dal', 'dal makhani'],
    cuisine: 'North Indian',
    default_grams: 180,
    default_portion: '1 bowl dal (180g)',
    per_100g: { calories: 118, protein_g: 6.8, carbs_g: 16.5, fat_g: 2.8, fiber_g: 4.4 },
    note: 'Simmered lentils with cumin-garlic tempering; creamy dal makhani is higher in butter/cream (~165 kcal/100g).'
  },
  {
    key: 'rajma_chawal',
    name: 'Rajma Chawal',
    aliases: ['rajma chawal', 'rajma', 'rajma curry', 'kidney bean curry'],
    cuisine: 'North Indian',
    default_grams: 300,
    default_portion: '1 plate rajma chawal (300g)',
    per_100g: { calories: 132, protein_g: 4.9, carbs_g: 22.8, fat_g: 2.2, fiber_g: 4.1 },
    note: 'Red kidney bean tomato-onion masala served with steamed basmati rice.'
  },
  {
    key: 'chole_bhature',
    name: 'Chole Bhature',
    aliases: ['chole bhature', 'chana bhatura', 'chole', 'bhatura'],
    cuisine: 'North Indian',
    default_grams: 320,
    default_portion: '1 plate chole + 2 bhature (320g)',
    per_100g: { calories: 238, protein_g: 6.4, carbs_g: 31.2, fat_g: 9.8, fiber_g: 4.2 },
    note: 'Spiced chickpea masala paired with deep-fried leavened maida bread.'
  },
  {
    key: 'paneer_butter_masala',
    name: 'Paneer Butter Masala',
    aliases: ['paneer butter masala', 'paneer makhani', 'kadai paneer', 'shahi paneer', 'matar paneer'],
    cuisine: 'North Indian',
    default_grams: 200,
    default_portion: '1 bowl paneer butter masala (200g)',
    per_100g: { calories: 215, protein_g: 8.6, carbs_g: 8.2, fat_g: 16.5, fiber_g: 1.4 },
    note: 'Cottage cheese simmered in buttery cashew-tomato-cream gravy; rich restaurant preparation.'
  },
  {
    key: 'palak_paneer',
    name: 'Palak Paneer',
    aliases: ['palak paneer', 'saag paneer', 'spinach paneer'],
    cuisine: 'North Indian',
    default_grams: 200,
    default_portion: '1 bowl palak paneer (200g)',
    per_100g: { calories: 146, protein_g: 7.6, carbs_g: 4.8, fat_g: 10.9, fiber_g: 2.7 },
    note: 'Pureed spinach gravy with paneer cubes tempered with garlic and mild spices.'
  },
  {
    key: 'vegetable_pulao',
    name: 'Vegetable Pulao',
    aliases: ['vegetable pulao', 'veg pulao', 'pulav', 'peas pulao'],
    cuisine: 'Indian',
    default_grams: 240,
    default_portion: '1 plate veg pulao (240g)',
    per_100g: { calories: 148, protein_g: 3.1, carbs_g: 25.6, fat_g: 3.6, fiber_g: 2.0 },
    note: 'Fragrant basmati rice cooked with mixed vegetables, whole spices, and ghee/oil.'
  },
  {
    key: 'biryani',
    name: 'Biryani',
    aliases: ['biryani', 'veg biryani', 'chicken biryani', 'hyderabadi biryani', 'dum biryani', 'mutton biryani', 'egg biryani'],
    cuisine: 'Indian',
    default_grams: 300,
    default_portion: '1 plate biryani (300g)',
    per_100g: { calories: 178, protein_g: 7.4, carbs_g: 22.8, fat_g: 6.2, fiber_g: 1.5 },
    note: 'Layered spiced rice cooked with aromatics, fried onions, and oil/ghee; meat/paneer variants increase protein & fat.'
  },
  {
    key: 'khichdi',
    name: 'Moong Dal Khichdi',
    aliases: ['khichdi', 'dal khichdi', 'pongal khichdi', 'vegetable khichdi'],
    cuisine: 'Indian',
    default_grams: 240,
    default_portion: '1 bowl khichdi (240g)',
    per_100g: { calories: 112, protein_g: 4.0, carbs_g: 18.4, fat_g: 2.4, fiber_g: 2.2 },
    note: 'Comforting one-pot rice and yellow lentil porridge with light cumin-ghee tempering.'
  },
  {
    key: 'steamed_rice',
    name: 'Steamed Basmati Rice',
    aliases: ['rice', 'steamed rice', 'white rice', 'basmati rice', 'chawal', 'boiled rice'],
    cuisine: 'Indian',
    default_grams: 180,
    default_portion: '1 bowl steamed rice (180g)',
    per_100g: { calories: 130, protein_g: 2.7, carbs_g: 28.2, fat_g: 0.3, fiber_g: 0.4 },
    note: 'Plain boiled/steamed white rice without added ghee.'
  },
  {
    key: 'raita',
    name: 'Cucumber / Boondi Raita',
    aliases: ['raita', 'curd', 'dahi', 'boondi raita', 'cucumber raita'],
    cuisine: 'Indian',
    default_grams: 100,
    default_portion: '1 katori raita (100g)',
    per_100g: { calories: 68, protein_g: 3.4, carbs_g: 5.5, fat_g: 3.6, fiber_g: 0.4 },
    note: 'Whipped yogurt with cucumber, roasted cumin, or boondi.'
  },

  // === INDIAN SNACKS, STREET FOOD & SWEETS ===
  {
    key: 'poha',
    name: 'Kanda / Batata Poha',
    aliases: ['poha', 'avalakki', 'kanda poha', 'chivda'],
    cuisine: 'Indian',
    default_grams: 180,
    default_portion: '1 bowl poha (180g)',
    per_100g: { calories: 142, protein_g: 2.9, carbs_g: 24.8, fat_g: 3.5, fiber_g: 1.8 },
    note: 'Flattened rice sautéed with onions, peanuts, mustard seeds, turmeric, and curry leaves.'
  },
  {
    key: 'samosa',
    name: 'Punjabi Samosa',
    aliases: ['samosa', 'aloo samosa', 'cocktail samosa'],
    cuisine: 'Indian Snack',
    default_grams: 100,
    default_portion: '2 medium samosas (100g)',
    per_100g: { calories: 276, protein_g: 4.5, carbs_g: 32.0, fat_g: 14.5, fiber_g: 2.8 },
    note: 'Deep-fried refined-flour pastry filled with spiced potatoes and green peas.'
  },
  {
    key: 'pakora',
    name: 'Onion / Vegetable Pakora (Bhajiya)',
    aliases: ['pakora', 'pakoda', 'bhajiya', 'mirchi bajji', 'onion pakora', 'paneer pakora'],
    cuisine: 'Indian Snack',
    default_grams: 100,
    default_portion: '1 plate pakoras (100g)',
    per_100g: { calories: 285, protein_g: 6.2, carbs_g: 26.5, fat_g: 17.2, fiber_g: 3.0 },
    note: 'Chickpea-flour battered vegetables deep-fried; oil retention depends on batter thickness.'
  },
  {
    key: 'dhokla',
    name: 'Khaman Dhokla',
    aliases: ['dhokla', 'khaman dhokla', 'khaman'],
    cuisine: 'Gujarati / Indian Snack',
    default_grams: 120,
    default_portion: '4 pieces dhokla (120g)',
    per_100g: { calories: 158, protein_g: 6.1, carbs_g: 24.2, fat_g: 4.0, fiber_g: 2.3 },
    note: 'Steamed fermented gram-flour savory cake finished with sweet-tangy mustard tempering.'
  },
  {
    key: 'pav_bhaji',
    name: 'Pav Bhaji',
    aliases: ['pav bhaji', 'bhaji pav'],
    cuisine: 'Indian Street Food',
    default_grams: 300,
    default_portion: '1 plate bhaji + 2 buttered pavs (300g)',
    per_100g: { calories: 185, protein_g: 4.4, carbs_g: 24.5, fat_g: 7.8, fiber_g: 2.6 },
    note: 'Spiced mashed vegetable curry topped with butter alongside toasted soft bread rolls.'
  },
  {
    key: 'pani_puri',
    name: 'Pani Puri (Golgappa)',
    aliases: ['pani puri', 'panipuri', 'golgappa', 'puchka'],
    cuisine: 'Indian Street Food',
    default_grams: 150,
    default_portion: '6 puris with spiced water & filling (150g)',
    per_100g: { calories: 145, protein_g: 2.6, carbs_g: 23.0, fat_g: 4.8, fiber_g: 1.9 },
    note: 'Crisp fried puris stuffed with potato-chickpea mix and mint-tamarind water.'
  },
  {
    key: 'vada_pav',
    name: 'Vada Pav',
    aliases: ['vada pav', 'wada pav', 'batata vada'],
    cuisine: 'Indian Street Food',
    default_grams: 150,
    default_portion: '1 vada pav (150g)',
    per_100g: { calories: 235, protein_g: 5.2, carbs_g: 33.4, fat_g: 9.0, fiber_g: 2.4 },
    note: 'Deep-fried spiced potato fritter inside soft pav bun with dry garlic & green chutneys.'
  },
  {
    key: 'jalebi',
    name: 'Jalebi',
    aliases: ['jalebi', 'imarti'],
    cuisine: 'Indian Sweet',
    default_grams: 80,
    default_portion: '2 medium jalebis (80g)',
    per_100g: { calories: 365, protein_g: 2.2, carbs_g: 62.0, fat_g: 12.0, fiber_g: 0.4 },
    note: 'Deep-fried fermented batter spirals soaked in sugar-saffron syrup.'
  },
  {
    key: 'gulab_jamun',
    name: 'Gulab Jamun',
    aliases: ['gulab jamun', 'kala jamun'],
    cuisine: 'Indian Sweet',
    default_grams: 90,
    default_portion: '2 pieces gulab jamun (90g)',
    per_100g: { calories: 325, protein_g: 4.4, carbs_g: 49.5, fat_g: 12.2, fiber_g: 0.3 },
    note: 'Fried khoya milk-solid dumplings steeped in cardamom-rose sugar syrup.'
  },
  {
    key: 'kheer',
    name: 'Rice Kheer / Payasam',
    aliases: ['kheer', 'payasam', 'rice kheer', 'seviyan kheer'],
    cuisine: 'Indian Sweet',
    default_grams: 160,
    default_portion: '1 bowl kheer (160g)',
    per_100g: { calories: 148, protein_g: 3.8, carbs_g: 22.5, fat_g: 4.8, fiber_g: 0.3 },
    note: 'Slow-simmered milk pudding sweetened with sugar and garnished with nuts.'
  },
  {
    key: 'laddu',
    name: 'Besan / Motichoor Laddu',
    aliases: ['laddu', 'ladoo', 'besan laddu', 'motichoor laddu', 'boondi laddu'],
    cuisine: 'Indian Sweet',
    default_grams: 60,
    default_portion: '1 medium laddu (60g)',
    per_100g: { calories: 425, protein_g: 7.2, carbs_g: 54.0, fat_g: 20.5, fiber_g: 2.4 },
    note: 'Roasted gram flour or sweet boondi spheres bound with ghee and sugar.'
  },
  {
    key: 'mysore_pak',
    name: 'Mysore Pak',
    aliases: ['mysore pak', 'ghee mysore pak'],
    cuisine: 'Karnataka / Indian Sweet',
    default_grams: 55,
    default_portion: '1 piece mysore pak (55g)',
    per_100g: { calories: 490, protein_g: 5.5, carbs_g: 48.0, fat_g: 31.0, fiber_g: 1.8 },
    note: 'Rich Karnataka fudge made from gram flour, sugar syrup, and generous pure ghee.'
  },

  // === COMMON INTERNATIONAL ITEMS ===
  {
    key: 'pizza',
    name: 'Pizza',
    aliases: ['pizza', 'margherita pizza', 'cheese pizza', 'pepperoni pizza', 'veg pizza'],
    cuisine: 'Italian / International',
    default_grams: 140,
    default_portion: '1 large slice (140g)',
    per_100g: { calories: 266, protein_g: 11.4, carbs_g: 33.3, fat_g: 9.8, fiber_g: 2.3 },
    note: 'Baked leavened crust with tomato sauce and mozzarella cheese.'
  },
  {
    key: 'burger',
    name: 'Burger',
    aliases: ['burger', 'cheeseburger', 'veg burger', 'chicken burger', 'hamburger'],
    cuisine: 'International',
    default_grams: 190,
    default_portion: '1 burger (190g)',
    per_100g: { calories: 254, protein_g: 12.6, carbs_g: 26.8, fat_g: 10.6, fiber_g: 1.6 },
    note: 'Toasted bun with patty, cheese/condiments, and lettuce/tomato.'
  },
  {
    key: 'pasta',
    name: 'Pasta',
    aliases: ['pasta', 'spaghetti', 'penne', 'alfredo pasta', 'arrabbiata pasta'],
    cuisine: 'Italian / International',
    default_grams: 240,
    default_portion: '1 bowl pasta (240g)',
    per_100g: { calories: 158, protein_g: 5.6, carbs_g: 25.0, fat_g: 3.9, fiber_g: 1.9 },
    note: 'Cooked wheat pasta; cream-based Alfredo increases fat compared to tomato sauce.'
  },
  {
    key: 'salad_bowl',
    name: 'Fresh Garden / Quinoa Salad Bowl',
    aliases: ['salad', 'quinoa bowl', 'wellness bowl', 'avocado salad', 'caesar salad'],
    cuisine: 'International',
    default_grams: 250,
    default_portion: '1 bowl (250g)',
    per_100g: { calories: 118, protein_g: 4.8, carbs_g: 11.2, fat_g: 6.4, fiber_g: 3.5 },
    note: 'Mixed greens, grains, and dressing; calories depend heavily on dressing & avocado/nuts.'
  }
];

/**
 * Look up a dish in INDIAN_NUTRITION_DATASET by canonical key or fuzzy dish name match.
 */
export function findIndianDatasetMatch(nameOrKey = '') {
  const q = String(nameOrKey).trim().toLowerCase();
  if (!q) return null;

  // 1. Exact canonical key match
  const byKey = INDIAN_NUTRITION_DATASET.find(entry => entry.key === q.replace(/\s+/g, '_'));
  if (byKey) return byKey;

  // 2. Exact name or alias match
  for (const entry of INDIAN_NUTRITION_DATASET) {
    if (entry.name.toLowerCase() === q) return entry;
    if (entry.aliases.some(a => a === q)) return entry;
  }

  // 3. Longest partial alias match
  let best = null;
  let bestScore = 0;
  for (const entry of INDIAN_NUTRITION_DATASET) {
    for (const alias of entry.aliases) {
      if (q.includes(alias) || alias.includes(q)) {
        const score = Math.min(q.length, alias.length);
        if (score > bestScore) {
          bestScore = score;
          best = entry;
        }
      }
    }
  }

  return bestScore >= 3 ? best : null;
}
