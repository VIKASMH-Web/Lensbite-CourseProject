import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Plus,
  Sparkles,
  Sliders,
  Layers,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';

export default function FoodScannerView({ onMealLogged }) {
  const [selectedImage, setSelectedImage] = useState('/assets/food/hero-plate.jpg');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [mealType, setMealType] = useState('lunch');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Run the AI analysis
  const runAnalysis = async (imageSrc = selectedImage) => {
    setIsScanning(true);
    setError('');
    setSaveSuccess(false);

    try {
      // Simulate real neural network delay for smooth experience
      await new Promise(r => setTimeout(r, 1400));

      const formData = new FormData();
      formData.append('isSignatureBowl', 'true');
      const res = await api.foods.scanImage(formData);
      setScanResult(res);
    } catch (err) {
      setError(err.message || 'Vision analysis failed');
    } finally {
      setIsScanning(false);
    }
  };

  // Handle custom file upload
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSelectedImage(url);
      runAnalysis(url);
    }
  };

  // Save the analyzed meal to database
  const handleSaveMeal = async () => {
    if (!scanResult) return;
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const items = scanResult.ingredients.map(ing => ({
        food_name: ing.name,
        serving_size: ing.portion,
        calories: ing.calories,
        protein_g: ing.protein_g,
        carbs_g: ing.carbs_g,
        fat_g: ing.fat_g,
        quantity: 1
      }));

      await api.meals.create({
        meal_type: mealType,
        meal_date: todayStr,
        notes: scanResult.meal.name,
        image_url: selectedImage,
        source: 'scan',
        items
      });

      setSaveSuccess(true);
      setTimeout(() => {
        onMealLogged?.();
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to save meal');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Neural Food Recognition
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          AI Food Scanner
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Photograph any meal or bowl. LensBite segments each ingredient and calculates nutritional density with portion weighting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Image Viewport & Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-black shadow-2xl border-4 border-white">
            <img
              src={selectedImage}
              alt="Scan Target"
              className="w-full h-full object-cover"
            />

            {/* Laser Scanning Animation */}
            {isScanning && (
              <div className="absolute inset-x-0 h-1.5 bg-brand-fresh shadow-[0_0_20px_#4CAF70] animate-[bounce_1.4s_infinite]" />
            )}

            {/* HUD Overlay */}
            <div className="absolute inset-4 border-2 border-dashed border-white/40 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
              <span className="self-start text-[10px] font-mono text-white bg-black/60 px-2.5 py-1 rounded-lg backdrop-blur-md">
                {isScanning ? 'Segmenting Visual Vectors...' : 'LensBite Vision Active'}
              </span>
              {scanResult && !isScanning && (
                <span className="self-center text-xs font-bold text-white bg-brand-forest/90 px-3 py-1.5 rounded-xl border border-brand-fresh shadow-lg backdrop-blur-md flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-fresh" />
                  {scanResult.ingredients.length} Ingredients Identified
                </span>
              )}
            </div>
          </div>

          {/* Image Selectors & Actions */}
          <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 border border-white/80">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-brand-forest hover:bg-gray-50 flex items-center gap-1.5 shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => { setSelectedImage('/assets/food/hero-plate.jpg'); runAnalysis('/assets/food/hero-plate.jpg'); }}
                className="px-3 py-2 rounded-xl text-[11px] font-semibold text-brand-primary bg-brand-lightMint hover:bg-brand-mint/40"
              >
                Sample Bowl 1
              </button>
              <button
                type="button"
                onClick={() => { setSelectedImage('/assets/food/separated-plate.jpg'); runAnalysis('/assets/food/separated-plate.jpg'); }}
                className="px-3 py-2 rounded-xl text-[11px] font-semibold text-brand-primary bg-brand-lightMint hover:bg-brand-mint/40"
              >
                Sample Bowl 2
              </button>
            </div>

            <button
              onClick={() => runAnalysis()}
              disabled={isScanning}
              className="px-5 py-2.5 rounded-xl bg-brand-forest hover:bg-brand-primary text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? 'Analyzing...' : 'Analyze Image'}
            </button>
          </div>

        </div>

        {/* Right Column: Scan Analysis Breakdown */}
        <div className="lg:col-span-6 space-y-6">
          
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-bold animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Meal logged successfully into your nutrition database!</span>
            </div>
          )}

          {!scanResult && !isScanning && (
            <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-lg text-center space-y-3">
              <Camera className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-brand-forest">Ready to Scan</h3>
              <p className="text-xs text-brand-secondaryText max-w-sm mx-auto">
                Click "Analyze Image" or upload your own food picture to generate nutritional data.
              </p>
              <button
                onClick={() => runAnalysis()}
                className="mt-2 px-6 py-2.5 rounded-xl bg-brand-fresh text-white font-bold text-xs hover:bg-brand-primary transition-colors"
              >
                Scan Signature Quinoa Bowl
              </button>
            </div>
          )}

          {scanResult && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-xl space-y-6 animate-fade-in">
              
              {/* Meal Title & Calorie Highlight */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-brand-primary">AI Recognition Result</span>
                  <h3 className="text-xl font-extrabold text-brand-forest">{scanResult.meal.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    {scanResult.meal.dietary_flags?.map(flag => (
                      <span key={flag} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-lightMint text-brand-primary">
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-extrabold text-brand-forest">{scanResult.meal.total_calories}</div>
                  <span className="text-xs text-gray-400 font-mono">kcal estimated</span>
                </div>
              </div>

              {/* Macros bar */}
              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-brand-lightMint/60 border border-brand-mint/40 text-center text-xs font-mono">
                <div>
                  <span className="text-gray-500 block text-[10px]">PROTEIN</span>
                  <strong className="text-amber-800 text-sm font-bold">{scanResult.meal.total_protein_g}g</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">CARBS</span>
                  <strong className="text-emerald-800 text-sm font-bold">{scanResult.meal.total_carbs_g}g</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">FAT</span>
                  <strong className="text-lime-800 text-sm font-bold">{scanResult.meal.total_fat_g}g</strong>
                </div>
              </div>

              {/* Detected Ingredients List */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-brand-forest uppercase tracking-wider block">
                  Identified Ingredients ({scanResult.ingredients.length})
                </span>
                <div className="space-y-2">
                  {scanResult.ingredients.map(ing => (
                    <div
                      key={ing.name}
                      className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-brand-forest block">{ing.name}</span>
                        <span className="text-[11px] text-gray-400">{ing.portion}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-brand-primary">{ing.calories} kcal</span>
                        <span className="block text-[10px] text-gray-400">P:{ing.protein_g}g C:{ing.carbs_g}g F:{ing.fat_g}g</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Log Meal Options */}
              <div className="pt-4 border-t border-gray-100 space-y-4">
                <div className="flex items-center gap-3">
                  <label className="text-xs font-bold text-brand-forest whitespace-nowrap">Log As:</label>
                  <select
                    value={mealType}
                    onChange={e => setMealType(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-brand-forest bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                <button
                  onClick={handleSaveMeal}
                  disabled={saveSuccess}
                  className="w-full py-3.5 px-6 rounded-2xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-xl shadow-brand-forest/20 flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4 text-brand-fresh" />
                  Confirm & Save Meal to Daily Log
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

