import React, { useEffect, useState } from 'react';
import { User, Shield, CheckCircle2, Save, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const DIETARY_OPTIONS = [
  'Vegetarian', 'Vegan', 'Gluten Free', 'Dairy Free', 'Keto / Low Carb', 'Paleo', 'High Protein', 'Nut Free'
];

const ALLERGEN_OPTIONS = [
  'Peanuts', 'Tree Nuts', 'Shellfish', 'Dairy / Lactose', 'Gluten / Wheat', 'Soy', 'Eggs', 'Fish'
];

export default function ProfileSettingsView() {
  const { user, profile, goals, refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [age, setAge] = useState(28);
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [activity, setActivity] = useState('moderate');
  const [calories, setCalories] = useState(2150);
  const [protein, setProtein] = useState(110);
  const [carbs, setCarbs] = useState(240);
  const [fat, setFat] = useState(65);
  const [water, setWater] = useState(2500);
  const [preferences, setPreferences] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (user) setName(user.name || '');
    if (profile) {
      setAge(profile.age || 28);
      setHeightCm(profile.height_cm || 175);
      setWeightKg(profile.weight_kg || 70);
      setActivity(profile.activity_level || 'moderate');
    }
    if (goals) {
      setCalories(goals.daily_calories || 2150);
      setProtein(goals.protein_g || 110);
      setCarbs(goals.carbs_g || 240);
      setFat(goals.fat_g || 65);
      setWater(goals.water_ml || 2500);
    }
    loadPreferences();
  }, [user, profile, goals]);

  const loadPreferences = async () => {
    try {
      const p = await api.profile.get();
      setPreferences(p.preferences || []);
      setAllergens(p.allergens?.map(a => a.allergen) || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePref = (pref) => {
    setPreferences(prev =>
      prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
    );
  };

  const handleToggleAllergen = (al) => {
    setAllergens(prev =>
      prev.includes(al) ? prev.filter(a => a !== al) : [...prev, al]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.profile.update({
        name,
        age: parseInt(age, 10),
        height_cm: parseFloat(heightCm),
        weight_kg: parseFloat(weightKg),
        activity_level: activity,
        daily_calories: parseInt(calories, 10),
        protein_g: parseFloat(protein),
        carbs_g: parseFloat(carbs),
        fat_g: parseFloat(fat),
        water_ml: parseInt(water, 10),
        preferences,
        allergens
      });
      await refreshProfile();
      setSuccessMsg('Profile and nutritional targets saved successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2">
          <User className="w-3.5 h-3.5" />
          Settings & Preferences
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          Profile & Nutrition Targets
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Configure personal biometrics, daily caloric allowances, dietary protocols, and allergen alerts.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Biometrics Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-4">
          <h3 className="text-base font-bold text-brand-forest">Personal Biometrics</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Activity Level</label>
              <select
                value={activity}
                onChange={e => setActivity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary bg-white"
              >
                <option value="sedentary">Sedentary (Desk work)</option>
                <option value="light">Light Activity (1-3 days/wk)</option>
                <option value="moderate">Moderate Activity (3-5 days/wk)</option>
                <option value="active">Active (6-7 days/wk)</option>
                <option value="very_active">Very Active / Athlete</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Age</label>
              <input
                type="number"
                value={age}
                onChange={e => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Height (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={e => setHeightCm(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Weight (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Nutritional Targets Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-4">
          <h3 className="text-base font-bold text-brand-forest">Daily Macro & Hydration Goals</h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Calories (kcal)</label>
              <input
                type="number"
                value={calories}
                onChange={e => setCalories(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold text-brand-forest"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Protein (g)</label>
              <input
                type="number"
                value={protein}
                onChange={e => setProtein(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold text-amber-700"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Carbs (g)</label>
              <input
                type="number"
                value={carbs}
                onChange={e => setCarbs(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold text-emerald-700"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Fat (g)</label>
              <input
                type="number"
                value={fat}
                onChange={e => setFat(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold text-lime-700"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Water (ml)</label>
              <input
                type="number"
                value={water}
                onChange={e => setWater(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold text-blue-700"
              />
            </div>
          </div>
        </div>

        {/* Dietary Preferences & Allergens (Section 9) */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-brand-forest">Dietary Preferences</h3>
            <p className="text-xs text-brand-secondaryText mt-0.5">
              Filter recipe recommendations and personalize meal feedback.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {DIETARY_OPTIONS.map(pref => {
                const isSelected = preferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => handleTogglePref(pref)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-brand-forest text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <h3 className="text-base font-bold text-brand-forest flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Allergen Flags
            </h3>
            <p className="text-xs text-brand-secondaryText mt-0.5">
              LensBite alerts you when logged meals or barcodes match flagged ingredients.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {ALLERGEN_OPTIONS.map(al => {
                const isSelected = allergens.includes(al);
                return (
                  <button
                    key={al}
                    type="button"
                    onClick={() => handleToggleAllergen(al)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {al}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 px-6 rounded-2xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-xl shadow-brand-forest/20 flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4 text-brand-fresh" />
          Save Changes & Update Goals
        </button>

      </form>

    </div>
  );
}

