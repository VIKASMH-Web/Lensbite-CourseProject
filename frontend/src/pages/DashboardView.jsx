import React, { useEffect, useState } from 'react';
import {
  Flame,
  Activity,
  Droplet,
  Timer,
  Plus,
  Camera,
  Utensils,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function DashboardView({ onNavigate }) {
  const { user } = useAuth();
  const [dailyData, setDailyData] = useState(null);
  const [hydration, setHydration] = useState(null);
  const [fasting, setFasting] = useState(null);
  const [loading, setLoading] = useState(true);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [nData, hData, fData] = await Promise.all([
        api.nutrition.daily(todayStr),
        api.hydration.get(todayStr),
        api.fasting.get()
      ]);
      setDailyData(nData);
      setHydration(hData);
      setFasting(fData);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAddWater = async () => {
    try {
      await api.hydration.log({ amount_ml: 250, record_date: todayStr });
      const hData = await api.hydration.get(todayStr);
      setHydration(hData);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !dailyData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 rounded-full border-4 border-brand-mint border-t-brand-primary animate-spin" />
      </div>
    );
  }

  const consumedCals = Math.round(dailyData?.consumed?.calories || 0);
  const targetCals = dailyData?.goals?.daily_calories || 2150;
  const remainingCals = Math.max(0, targetCals - consumedCals);
  const calPercent = Math.min(100, Math.round((consumedCals / targetCals) * 100));

  const protein = dailyData?.consumed?.protein_g || 0;
  const proteinGoal = dailyData?.goals?.protein_g || 110;
  const carbs = dailyData?.consumed?.carbs_g || 0;
  const carbsGoal = dailyData?.goals?.carbs_g || 240;
  const fat = dailyData?.consumed?.fat_g || 0;
  const fatGoal = dailyData?.goals?.fat_g || 65;

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary bg-brand-lightMint px-3 py-1 rounded-full">
            Daily Intelligence Overview
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest mt-2">
            Good morning, {user?.name?.split(' ')[0] || 'Friend'}! 🌿
          </h2>
          <p className="text-sm text-brand-secondaryText mt-1">
            You're on track with your nutritional balance. Here is your real-time breakdown today.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('scanner')}
            className="px-5 py-3 rounded-2xl bg-brand-forest text-white text-xs font-bold hover:bg-brand-primary transition-all duration-200 shadow-md flex items-center gap-2"
          >
            <Camera className="w-4 h-4 text-brand-fresh" />
            AI Scanner
          </button>
          <button
            onClick={() => onNavigate('log-meal')}
            className="px-5 py-3 rounded-2xl bg-brand-fresh text-white text-xs font-bold hover:bg-brand-primary transition-all duration-200 shadow-md flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Log Meal
          </button>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Calorie Dial Card */}
        <div className="md:col-span-5 glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-forest uppercase tracking-wider">
              Calorie Balance
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-lightMint text-brand-primary">
              {calPercent}% of target
            </span>
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="88" cy="88" r="72" className="stroke-gray-100" strokeWidth="12" fill="transparent" />
                <circle
                  cx="88"
                  cy="88"
                  r="72"
                  className="stroke-brand-fresh transition-all duration-700"
                  strokeWidth="12"
                  strokeDasharray={2 * Math.PI * 72}
                  strokeDashoffset={2 * Math.PI * 72 * (1 - calPercent / 100)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute flex flex-col items-center text-center">
                <Flame className="w-5 h-5 text-brand-fresh mb-0.5" />
                <span className="text-3xl font-extrabold text-brand-forest">{consumedCals}</span>
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">kcal consumed</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100 text-center text-xs">
            <div>
              <span className="text-gray-400 block mb-0.5">Daily Goal</span>
              <span className="font-bold text-brand-forest text-sm">{targetCals} kcal</span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">Remaining</span>
              <span className="font-bold text-brand-primary text-sm">{remainingCals} kcal</span>
            </div>
          </div>
        </div>

        {/* Macronutrient Breakdown */}
        <div className="md:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-forest uppercase tracking-wider">
              Macronutrient Targets
            </span>
            <span className="text-xs text-brand-secondaryText">Real-time synthesis</span>
          </div>

          <div className="space-y-5">
            {/* Protein */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-amber-700">Protein</span>
                <span className="text-brand-forest">{Math.round(protein)}g / {proteinGoal}g</span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (protein / proteinGoal) * 100)}%` }}
                />
              </div>
            </div>

            {/* Carbs */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-emerald-700">Carbohydrates</span>
                <span className="text-brand-forest">{Math.round(carbs)}g / {carbsGoal}g</span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (carbs / carbsGoal) * 100)}%` }}
                />
              </div>
            </div>

            {/* Fat */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-lime-700">Healthy Fats</span>
                <span className="text-brand-forest">{Math.round(fat)}g / {fatGoal}g</span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-lime-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (fat / fatGoal) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick widgets row: Hydration & Fasting preview */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
            {/* Hydration quick */}
            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
                  <Droplet className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
                  Hydration
                </div>
                <div className="text-sm font-extrabold text-brand-forest mt-0.5">
                  {hydration?.current_ml || 0} / {hydration?.target_ml || 2500} ml
                </div>
              </div>
              <button
                onClick={handleQuickAddWater}
                title="Add 250ml"
                className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Fasting quick */}
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <Timer className="w-3.5 h-3.5" />
                  Fasting
                </div>
                <div className="text-sm font-extrabold text-brand-forest mt-0.5">
                  {fasting?.active_session ? `${fasting?.progress?.elapsed_hours || 0}h logged` : 'Schedule ready'}
                </div>
              </div>
              <button
                onClick={() => onNavigate('fasting')}
                className="text-xs font-bold text-amber-700 hover:text-amber-900"
              >
                View →
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Today's Meals Section */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-brand-forest">Today's Meals</h3>
            <p className="text-xs text-brand-secondaryText">Logged items for {todayStr}</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-bold text-brand-primary hover:text-brand-forest flex items-center gap-1"
          >
            View Food History <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {dailyData?.meals?.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
            <Utensils className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-brand-forest">No meals logged yet today</p>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              Scan a plate with AI vision, read a barcode, or use voice logging to add your first entry.
            </p>
            <button
              onClick={() => onNavigate('scanner')}
              className="mt-4 px-5 py-2.5 rounded-xl bg-brand-forest text-white text-xs font-bold hover:bg-brand-primary transition-colors"
            >
              Scan Signature Bowl Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyData?.meals?.map(meal => (
              <div key={meal.id} className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-lightMint flex items-center justify-center text-brand-forest font-bold text-xs capitalize">
                    {meal.meal_type[0]}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-brand-forest capitalize block">{meal.meal_type}</span>
                    <span className="text-[11px] text-gray-400">{meal.notes || `${meal.item_count || 1} items`}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-brand-forest">{meal.total_calories || 0} kcal</span>
                  <span className="block text-[10px] text-brand-primary capitalize">{meal.source} log</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

