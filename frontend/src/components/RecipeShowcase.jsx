import React, { useState } from 'react';
import { ChefHat, Clock, Flame, Filter, Bookmark, ArrowRight, Heart } from 'lucide-react';

const RECIPES_DATA = [
  {
    id: 'r1',
    name: 'Signature Quinoa Wellness Bowl',
    image: '/assets/food/hero-plate.jpg',
    category: 'bowl',
    dietary: 'Vegetarian, Gluten-Free',
    prepTime: '25 min',
    servings: '1 bowl',
    calories: 399,
    protein: '16g',
    carbs: '39g',
    fat: '22g',
    badge: 'Signature Plate'
  },
  {
    id: 'r2',
    name: 'Grilled Herb Chicken & Greens',
    image: '/assets/food/separated-plate.jpg',
    category: 'high-protein',
    dietary: 'High Protein, Gluten-Free',
    prepTime: '20 min',
    servings: '1 plate',
    calories: 350,
    protein: '38g',
    carbs: '12g',
    fat: '16g',
    badge: 'Muscle Recovery'
  },
  {
    id: 'r3',
    name: 'Wild Atlantic Salmon & Sweet Potato',
    image: '/assets/food/bowl-perspective.jpg',
    category: 'high-protein',
    dietary: 'High Protein, Omega-3',
    prepTime: '35 min',
    servings: '1 serving',
    calories: 420,
    protein: '28g',
    carbs: '30g',
    fat: '18g',
    badge: 'Anti-Inflammatory'
  }
];

export default function RecipeShowcase({ onOpenRecipeApp }) {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all'
    ? RECIPES_DATA
    : RECIPES_DATA.filter(r => r.category === filter || r.dietary.toLowerCase().includes(filter));

  return (
    <section id="recipes" className="py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-3">
              <ChefHat className="w-3.5 h-3.5" />
              Nutrient-Dense Recipes
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-brand-forest tracking-tight">
              Discover Meals That Fit Your Goals.
            </h2>
            <p className="text-sm sm:text-base text-brand-secondaryText mt-2 max-w-xl">
              Calculated whole-food recipes designed for balanced glycemic index, sustained energy, and complete micronutrient profiles.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 mt-6 md:mt-0">
            {['all', 'high-protein', 'vegetarian', 'gluten-free'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  filter === f
                    ? 'bg-brand-forest text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f.replace('-', ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Recipe Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filtered.map(recipe => (
            <div
              key={recipe.id}
              className="glass-panel rounded-3xl overflow-hidden border border-gray-100 shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-brand-forest">
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold tracking-wider">
                  {recipe.badge}
                </div>
                <div className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-md text-brand-forest hover:text-red-500 transition-colors">
                  <Bookmark className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-brand-primary font-medium mb-1">
                    <Clock className="w-3.5 h-3.5" /> {recipe.prepTime}
                    <span>•</span>
                    <span>{recipe.dietary}</span>
                  </div>
                  <h3 className="text-lg font-bold text-brand-forest line-clamp-1">{recipe.name}</h3>
                </div>

                {/* Macro breakdown */}
                <div className="grid grid-cols-4 gap-2 py-3 border-y border-gray-100 text-center font-mono">
                  <div>
                    <div className="text-[10px] text-gray-400">CAL</div>
                    <div className="text-xs font-bold text-brand-forest">{recipe.calories}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400">PROT</div>
                    <div className="text-xs font-bold text-brand-forest">{recipe.protein}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400">CARB</div>
                    <div className="text-xs font-bold text-brand-forest">{recipe.carbs}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400">FAT</div>
                    <div className="text-xs font-bold text-brand-forest">{recipe.fat}</div>
                  </div>
                </div>

                <button
                  onClick={onOpenRecipeApp}
                  className="w-full py-2.5 rounded-xl bg-brand-lightMint text-brand-forest font-bold text-xs hover:bg-brand-forest hover:text-white transition-colors flex items-center justify-center gap-1.5"
                >
                  View Ingredients & Build
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={onOpenRecipeApp}
            className="px-8 py-4 rounded-2xl bg-brand-forest text-white text-xs font-bold tracking-wide hover:bg-brand-primary transition-colors shadow-lg"
          >
            Open Interactive Recipe Builder & Nutrition Calculator
          </button>
        </div>

      </div>
    </section>
  );
}

