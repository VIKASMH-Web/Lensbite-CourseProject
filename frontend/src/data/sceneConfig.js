/**
 * LensBite Storyboard Scene Configuration
 * 4 Chapters · 16 Scenes · Mapped to 280 EZ3 Image Sequence Frames
 * Each scene occupies exactly 6.25% (0.0625) of the scroll progress (17.5 frames).
 */

export const SCENE_CONFIG = [
  // CHAPTER 1: DISCOVER ("Every Indian Meal Has a Story.") [Frames 1 - 70]
  {
    id: 's01',
    sceneNumber: 'SCENE 01',
    chapter: 1,
    chapterTitle: 'DISCOVER',
    chapterSubtitle: 'Every Indian Meal Has a Story.',
    duration: '0s – 2s',
    frameRange: [1, 18],
    range: [0.0000, 0.0625],
    title: 'A traditional thali emerges from the darkness.',
    description: 'A traditional bronze thali platter gently surfaces under focused ambient light.'
  },
  {
    id: 's02',
    sceneNumber: 'SCENE 02',
    chapter: 1,
    chapterTitle: 'DISCOVER',
    chapterSubtitle: 'Every Indian Meal Has a Story.',
    duration: '2s – 4s',
    frameRange: [19, 35],
    range: [0.0625, 0.1250],
    title: 'The thali comes into focus with rich, real textures.',
    description: 'Fresh bowls of fragrant dal, sabzi, basmati rice, roti, and balanced salads.'
  },
  {
    id: 's03',
    sceneNumber: 'SCENE 03',
    chapter: 1,
    chapterTitle: 'DISCOVER',
    chapterSubtitle: 'Every Indian Meal Has a Story.',
    duration: '4s – 6s',
    frameRange: [36, 53],
    range: [0.1250, 0.1875],
    title: 'Close-up on the food — dal, vegetables, roti and fresh ingredients.',
    description: 'Golden yellow dal poured with precision, rich textures, and fresh culinary herbs.'
  },
  {
    id: 's04',
    sceneNumber: 'SCENE 04',
    chapter: 1,
    chapterTitle: 'DISCOVER',
    chapterSubtitle: 'Every Indian Meal Has a Story.',
    duration: '6s – 8s',
    frameRange: [54, 70],
    range: [0.1875, 0.2500],
    title: 'The meal feels alive, inviting you to explore further.',
    description: 'Delicate steam rises from the warm rice garnished with fresh coriander.'
  },

  // CHAPTER 2: EXPLORE ("Look Beyond What's on Your Plate.") [Frames 71 - 140]
  {
    id: 's05',
    sceneNumber: 'SCENE 05',
    chapter: 2,
    chapterTitle: 'EXPLORE',
    chapterSubtitle: "Look Beyond What's on Your Plate.",
    duration: '8s – 10s',
    frameRange: [71, 88],
    range: [0.2500, 0.3125],
    title: 'The thali gently deconstructs.',
    description: 'The thali bowls and dishes elevate in three-dimensional space.'
  },
  {
    id: 's06',
    sceneNumber: 'SCENE 06',
    chapter: 2,
    chapterTitle: 'EXPLORE',
    chapterSubtitle: "Look Beyond What's on Your Plate.",
    duration: '10s – 12s',
    frameRange: [89, 105],
    range: [0.3125, 0.3750],
    title: 'Core ingredients float — rice, lentils, wheat and vegetables.',
    description: 'Uncooked basmati grains, golden toor dal, whole wheat grains, and diced vegetables suspend in air.'
  },
  {
    id: 's07',
    sceneNumber: 'SCENE 07',
    chapter: 2,
    chapterTitle: 'EXPLORE',
    chapterSubtitle: "Look Beyond What's on Your Plate.",
    duration: '12s – 14s',
    frameRange: [106, 123],
    range: [0.3750, 0.4375],
    title: 'Indian spices join the scene — turmeric, chilli, cumin and coriander.',
    description: 'Vibrant spice powders and seeds float gracefully into orbit.'
  },
  {
    id: 's08',
    sceneNumber: 'SCENE 08',
    chapter: 2,
    chapterTitle: 'EXPLORE',
    chapterSubtitle: "Look Beyond What's on Your Plate.",
    duration: '14s – 16s',
    frameRange: [124, 140],
    range: [0.4375, 0.5000],
    title: 'A complete Indian food universe comes to life.',
    description: 'Harmonious orbital field of traditional ingredients and aromatic spices.'
  },

  // CHAPTER 3: UNDERSTAND ("Every Ingredient Contributes Something.") [Frames 141 - 210]
  {
    id: 's09',
    sceneNumber: 'SCENE 09',
    chapter: 3,
    chapterTitle: 'UNDERSTAND',
    chapterSubtitle: 'Every Ingredient Contributes Something.',
    duration: '16s – 18s',
    frameRange: [141, 158],
    range: [0.5000, 0.5625],
    title: 'Ingredients reveal their nutritional roles.',
    description: 'Lentils (Dal) — Rich source of Protein, Dietary Fibre, and Bioavailable Iron.',
    panelType: 'ingredient',
    targetIngredientId: 'lentils'
  },
  {
    id: 's10',
    sceneNumber: 'SCENE 10',
    chapter: 3,
    chapterTitle: 'UNDERSTAND',
    chapterSubtitle: 'Every Ingredient Contributes Something.',
    duration: '18s – 20s',
    frameRange: [159, 175],
    range: [0.5625, 0.6250],
    title: 'Nutritional information appears for each ingredient.',
    description: 'Wheat (Roti) — Complex Carbohydrates, Digestive Fibre, and Sustained Energy.',
    panelType: 'ingredient',
    targetIngredientId: 'wheat'
  },
  {
    id: 's11',
    sceneNumber: 'SCENE 11',
    chapter: 3,
    chapterTitle: 'UNDERSTAND',
    chapterSubtitle: 'Every Ingredient Contributes Something.',
    duration: '20s – 22s',
    frameRange: [176, 193],
    range: [0.6250, 0.6875],
    title: 'The meal is analysed into complete nutrition data.',
    description: 'Meal Breakdown — Macro balance across Calories, Protein, Carbs, Fat, and Fibre.',
    panelType: 'donut_breakdown'
  },
  {
    id: 's12',
    sceneNumber: 'SCENE 12',
    chapter: 3,
    chapterTitle: 'UNDERSTAND',
    chapterSubtitle: 'Every Ingredient Contributes Something.',
    duration: '22s – 24s',
    frameRange: [194, 210],
    range: [0.6875, 0.7500],
    title: 'Ingredients transform into a stream of nutritional intelligence.',
    description: 'Bio-nutritional data particles stream dynamically into digital intelligence.'
  },

  // CHAPTER 4: EXPERIENCE ("Meet LensBite.") [Frames 211 - 280]
  {
    id: 's13',
    sceneNumber: 'SCENE 13',
    chapter: 4,
    chapterTitle: 'EXPERIENCE',
    chapterSubtitle: 'Meet LensBite.',
    duration: '24s – 26s',
    frameRange: [211, 228],
    range: [0.7500, 0.8125],
    title: 'The nutrition data forms a smartphone.',
    description: 'Glowing nutritional streams converge into a sleek smartphone silhouette.'
  },
  {
    id: 's14',
    sceneNumber: 'SCENE 14',
    chapter: 4,
    chapterTitle: 'EXPERIENCE',
    chapterSubtitle: 'Meet LensBite.',
    duration: '26s – 28s',
    frameRange: [229, 245],
    range: [0.8125, 0.8750],
    title: "LensBite's food scanner identifies the meal.",
    description: 'Intelligent camera viewfinder detects thali dishes, portion sizes, and ingredients.',
    screenTab: 'scanner'
  },
  {
    id: 's15',
    sceneNumber: 'SCENE 15',
    chapter: 4,
    chapterTitle: 'EXPERIENCE',
    chapterSubtitle: 'Meet LensBite.',
    duration: '28s – 30s',
    frameRange: [246, 263],
    range: [0.8750, 0.9375],
    title: 'A personalised nutrition dashboard with key insights.',
    description: '548 kcal total intake with Protein (24g), Carbs (72g), Fat (16g), and Fibre (8g).',
    screenTab: 'dashboard'
  },
  {
    id: 's16',
    sceneNumber: 'SCENE 16',
    chapter: 4,
    chapterTitle: 'EXPERIENCE',
    chapterSubtitle: 'Meet LensBite.',
    duration: '30s – 32s',
    frameRange: [264, 280],
    range: [0.9375, 1.0000],
    title: 'The final brand reveal and call to action.',
    description: 'LensBite · Eat Smart. Live Better. Explore LensBite.',
    screenTab: 'brand_cta'
  }
];

export function getSceneAtProgress(progress) {
  const p = Math.max(0, Math.min(0.9999, progress));
  return SCENE_CONFIG.find(s => p >= s.range[0] && p < s.range[1]) || SCENE_CONFIG[0];
}
