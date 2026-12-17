import React, { useEffect, useState } from 'react';
import { ChefHat, Plus, Trash2, Bookmark, CheckCircle2, Flame, Clock, Sparkles } from 'lucide-react';
import { api } from '../services/api';

const AVAILABLE_INGREDIENTS = [
  { name: 'Sliced Avocado', calories: 160, protein_g: 2, carbs_g: 9, fat_g: 15, unit: '100g' },
  { name: 'Boiled Egg', calories: 78, protein_g: 6, carbs_g: 1, fat_g: 5, unit: '1 egg (50g)' },
  { name: 'Cherry Tomatoes', calories: 18, protein_g: 1, carbs_g: 4, fat_g: 0, unit: '100g' },
  { name: 'Baby Spinach', calories: 23, protein_g: 3, carbs_g: 4, fat_g: 0, unit: '100g' },
  { name: 'Cooked Quinoa', calories: 120, protein_g: 4, carbs_g: 21, fat_g: 2, unit: '100g' },
  { name: 'Grilled Chicken Breast', calories: 165, protein_g: 31, carbs_g: 0, fat_g: 4, unit: '100g' },
  { name: 'Baked Salmon', calories: 208, protein_g: 20, carbs_g: 0, fat_g: 13, unit: '100g' },
  { name: 'Baked Sweet Potato', calories: 90, protein_g: 2, carbs_g: 21, fat_g: 0, unit: '100g' },
  { name: 'Greek Yogurt', calories: 59, protein_g: 10, carbs_g: 4, fat_g: 0, unit: '100g' },
  { name: 'Blueberries', calories: 57, protein_g: 1, carbs_g: 14, fat_g: 0, unit: '100g' }
];

export default function RecipeBuilderView() {
  const [recipes, setRecipes] = useState([]);
  const [recipeName, setRecipeName] = useState('');
  const [description, setDescription] = useState('');
  const [prepTime, setPrepTime] = useState(15);
  const [cookTime, setCookTime] = useState(15);
  const [selectedIngredients, setSelectedIngredients] = useState([
    { ...AVAILABLE_INGREDIENTS[0], quantity: 1 },
    { ...AVAILABLE_INGREDIENTS[1], quantity: 1 },
    { ...AVAILABLE_INGREDIENTS[4], quantity: 1 }
  ]);
  const [calculatedTotals, setCalculatedTotals] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    loadRecipes();
  }, []);

  useEffect(() => {
    calculateNutrition();
  }, [selectedIngredients]);

  const loadRecipes = async () => {
    try {
      const res = await api.recipes.list();
      setRecipes(res || []);
    } catch (err) {
      console.error(err);
    }
  };

  const calculateNutrition = async () => {
    if (selectedIngredients.length === 0) {
      setCalculatedTotals(null);
      return;
    }
    try {
      const res = await api.recipes.calculate(selectedIngredients);
      setCalculatedTotals(res.totals);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddIngredient = (ing) => {
    setSelectedIngredients(prev => [...prev, { ...ing, quantity: 1 }]);
  };

  const handleRemoveIngredient = (index) => {
    setSelectedIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQty = (index, qty) => {
    const val = Math.max(0.25, parseFloat(qty) || 1);
    setSelectedIngredients(prev => prev.map((item, i) => i === index ? { ...item, quantity: val } : item));
  };

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    if (!recipeName || selectedIngredients.length === 0) return;

    try {
      await api.recipes.create({
        name: recipeName,
        description,
        prep_time_min: parseInt(prepTime, 10),
        cook_time_min: parseInt(cookTime, 10),
        servings: 1,
        total_calories: calculatedTotals?.total_calories || 0,
        total_protein_g: calculatedTotals?.total_protein_g || 0,
        total_carbs_g: calculatedTotals?.total_carbs_g || 0,
        total_fat_g: calculatedTotals?.total_fat_g || 0,
        category: 'custom',
        dietary_tags: 'Custom Plate',
        ingredients: selectedIngredients
      });

      setSuccessMsg('Recipe created and saved to your collection!');
      setRecipeName('');
      setDescription('');
      loadRecipes();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBookmark = async (id) => {
    try {
      await api.recipes.toggleBookmark(id);
      loadRecipes();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2">
          <ChefHat className="w-3.5 h-3.5" />
          Interactive Recipe Builder
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          Build & Calculate Custom Recipes
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Combine ingredients to automatically compute calories, protein, carbohydrates, and fats in real-time.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Builder Form + Live Macro Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Recipe Form */}
        <form onSubmit={handleSaveRecipe} className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
          <h3 className="text-base font-bold text-brand-forest">Recipe Profile</h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Recipe Name</label>
              <input
                type="text"
                required
                value={recipeName}
                onChange={e => setRecipeName(e.target.value)}
                placeholder="e.g. High-Protein Quinoa Power Bowl"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Short Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={2}
                placeholder="Nutrient-dense post-workout recovery plate..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Prep Time (min)</label>
                <input
                  type="number"
                  value={prepTime}
                  onChange={e => setPrepTime(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Cook Time (min)</label>
                <input
                  type="number"
                  value={cookTime}
                  onChange={e => setCookTime(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Selected Ingredients List */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <span className="text-xs font-bold text-brand-forest uppercase tracking-wider block">
              Selected Ingredients ({selectedIngredients.length})
            </span>

            {selectedIngredients.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white border border-gray-100 flex items-center justify-between text-xs">
                <div>
                  <strong className="text-brand-forest block">{item.name}</strong>
                  <span className="text-[10px] text-gray-400">Base: {item.unit}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-gray-400 font-mono">Qty:</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0.25"
                      value={item.quantity}
                      onChange={e => handleUpdateQty(idx, e.target.value)}
                      className="w-14 px-2 py-1 rounded-lg border border-gray-200 text-center font-mono text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(idx)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-2xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-lg shadow-brand-forest/20 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 text-brand-fresh" />
            Save Custom Recipe
          </button>
        </form>

        {/* Right: Real-time Live Macro Synthesis & Ingredient Palette */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Live Nutrition Gauge Card */}
          <div className="glass-panel p-6 rounded-3xl border border-white/80 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand-forest uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                Live Nutrition Total
              </span>
              <span className="text-2xl font-black text-brand-forest">
                {calculatedTotals?.total_calories || 0} <span className="text-xs font-normal text-gray-500">kcal</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono p-3 bg-brand-lightMint/60 rounded-xl">
              <div>
                <span className="text-gray-500 block text-[10px]">PROTEIN</span>
                <strong className="text-amber-800 text-sm">{calculatedTotals?.total_protein_g || 0}g</strong>
              </div>
              <div>
                <span className="text-gray-500 block text-[10px]">CARBS</span>
                <strong className="text-emerald-800 text-sm">{calculatedTotals?.total_carbs_g || 0}g</strong>
              </div>
              <div>
                <span className="text-gray-500 block text-[10px]">FAT</span>
                <strong className="text-lime-800 text-sm">{calculatedTotals?.total_fat_g || 0}g</strong>
              </div>
            </div>
          </div>

          {/* Quick Ingredient Palette */}
          <div className="glass-panel p-6 rounded-3xl border border-white/80 shadow-lg space-y-3">
            <span className="text-xs font-bold text-brand-forest uppercase tracking-wider block">
              Tap to Add Ingredients
            </span>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {AVAILABLE_INGREDIENTS.map(ing => (
                <button
                  key={ing.name}
                  type="button"
                  onClick={() => handleAddIngredient(ing)}
                  className="w-full p-2.5 rounded-xl bg-white hover:bg-brand-lightMint border border-gray-100 flex items-center justify-between text-xs text-left transition-colors"
                >
                  <span className="font-semibold text-brand-forest">{ing.name}</span>
                  <span className="font-mono text-brand-primary text-[11px] font-bold">
                    +{ing.calories} kcal
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Community & Saved Recipes */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
        <h3 className="text-xl font-bold text-brand-forest">Recipe Library</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recipes.map(recipe => (
            <div key={recipe.id} className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-brand-forest text-sm">{recipe.name}</h4>
                  <button
                    onClick={() => handleToggleBookmark(recipe.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      recipe.is_saved ? 'text-amber-500 bg-amber-50' : 'text-gray-400 hover:text-amber-500'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-brand-secondaryText line-clamp-2 mb-4">{recipe.description}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs font-mono">
                <span className="font-bold text-brand-forest">{recipe.total_calories} kcal</span>
                <span className="text-brand-primary font-medium">P:{recipe.total_protein_g}g C:{recipe.total_carbs_g}g</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

