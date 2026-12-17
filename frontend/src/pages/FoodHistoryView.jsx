import React, { useEffect, useState } from 'react';
import { History, Calendar, Trash2, Utensils, Flame, Sparkles, Filter } from 'lucide-react';
import { api } from '../services/api';

export default function FoodHistoryView() {
  const [meals, setMeals] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMeals();
  }, [selectedDate]);

  const loadMeals = async () => {
    setLoading(true);
    try {
      const res = await api.meals.list({ date: selectedDate });
      setMeals(res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this meal log?')) return;
    try {
      await api.meals.delete(id);
      loadMeals();
    } catch (err) {
      console.error(err);
    }
  };

  const totalDayCals = meals.reduce((s, m) => s + (m.total_calories || 0), 0);
  const totalDayP = meals.reduce((s, m) => s + (m.total_protein_g || 0), 0);
  const totalDayC = meals.reduce((s, m) => s + (m.total_carbs_g || 0), 0);
  const totalDayF = meals.reduce((s, m) => s + (m.total_fat_g || 0), 0);

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Header & Date Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2">
            <History className="w-3.5 h-3.5" />
            Nutritional Archive
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
            Food History & Log
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-forest" />
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-brand-forest bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          />
        </div>
      </div>

      {/* Daily Summary Banner for selected date */}
      <div className="glass-panel p-6 rounded-3xl border border-white/80 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs text-gray-400 font-mono">DATE: {selectedDate}</span>
          <div className="text-2xl font-black text-brand-forest mt-0.5">
            {totalDayCals} <span className="text-sm font-normal text-gray-500">kcal total consumed</span>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs font-mono">
          <div><span className="text-gray-400 block text-[10px]">PROTEIN</span><strong className="text-amber-800">{Math.round(totalDayP)}g</strong></div>
          <div><span className="text-gray-400 block text-[10px]">CARBS</span><strong className="text-emerald-800">{Math.round(totalDayC)}g</strong></div>
          <div><span className="text-gray-400 block text-[10px]">FAT</span><strong className="text-lime-800">{Math.round(totalDayF)}g</strong></div>
        </div>
      </div>

      {/* Meals list */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 rounded-full border-4 border-brand-mint border-t-brand-primary animate-spin" />
        </div>
      ) : meals.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border border-white/80 shadow-lg text-center space-y-2">
          <Utensils className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-brand-forest">No meals found for this date</h3>
          <p className="text-xs text-brand-secondaryText max-w-sm mx-auto">
            Log breakfast, lunch, dinner, or snacks to populate your daily nutrition breakdown.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {meals.map(meal => (
            <div key={meal.id} className="glass-panel p-6 rounded-3xl border border-white/80 shadow-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-forest text-brand-mint flex items-center justify-center font-bold text-xs uppercase">
                    {meal.meal_type[0]}
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-brand-forest capitalize">{meal.meal_type}</h4>
                    <span className="text-[11px] text-gray-400">{meal.notes || `${meal.items?.length || 0} items`}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right font-mono">
                    <span className="text-lg font-black text-brand-forest">{meal.total_calories} kcal</span>
                    <span className="block text-[10px] text-brand-primary font-sans capitalize">{meal.source} logged</span>
                  </div>
                  <button
                    onClick={() => handleDelete(meal.id)}
                    title="Delete log"
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Items in meal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {meal.items?.map((item, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white border border-gray-100 flex justify-between">
                    <div>
                      <span className="font-semibold text-brand-forest block">{item.food_name}</span>
                      <span className="text-[10px] text-gray-400">{item.serving_size}</span>
                    </div>
                    <span className="font-mono font-bold text-brand-primary">{item.calories} kcal</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

