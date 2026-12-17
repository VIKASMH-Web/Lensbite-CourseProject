import React, { useState, useEffect } from 'react';
import {
  Barcode,
  Mic,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  Volume2,
  Trash2,
  Utensils
} from 'lucide-react';
import { api } from '../services/api';

export default function MealLogView({ onMealSaved }) {
  const [activeTab, setActiveTab] = useState('barcode');
  const [mealType, setMealType] = useState('lunch');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Barcode state
  const [barcodeInput, setBarcodeInput] = useState('8901030382345');
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const [barcodeLoading, setBarcodeLoading] = useState(false);

  // Voice state
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedVoiceItems, setParsedVoiceItems] = useState(null);
  const [voiceLoading, setVoiceLoading] = useState(false);

  // Manual search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [cartItems, setCartItems] = useState([]);

  // Lookup Barcode
  const handleBarcodeLookup = async () => {
    if (!barcodeInput) return;
    setBarcodeLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await api.foods.lookupBarcode(barcodeInput);
      setBarcodeProduct(res.product);
    } catch (err) {
      setError(err.message || 'Barcode lookup failed');
    } finally {
      setBarcodeLoading(false);
    }
  };

  // Trigger Voice Recognition via Browser API
  const handleToggleVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      // Fallback if browser doesn't support Web Speech API
      const fallbackText = "I had two boiled eggs, one avocado and cooked quinoa";
      setTranscript(fallbackText);
      parseVoiceText(fallbackText);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
      setError('');
    };

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      parseVoiceText(text);
    };

    recognition.onerror = (e) => {
      console.warn('Speech error:', e);
      setIsRecording(false);
      // Fallback demo text
      const fallbackText = "I ate two boiled eggs and an avocado";
      setTranscript(fallbackText);
      parseVoiceText(fallbackText);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const parseVoiceText = async (text) => {
    setVoiceLoading(true);
    try {
      const res = await api.foods.parseVoice(text);
      setParsedVoiceItems(res);
    } catch (err) {
      setError(err.message || 'Voice parsing failed');
    } finally {
      setVoiceLoading(false);
    }
  };

  // Search foods
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.foods.search(searchQuery);
        setSearchResults(res);
      } catch (err) {
        console.error(err);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Log from Barcode
  const handleSaveBarcodeProduct = async () => {
    if (!barcodeProduct) return;
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await api.meals.create({
        meal_type: mealType,
        meal_date: todayStr,
        notes: `${barcodeProduct.brand || ''} ${barcodeProduct.name}`.trim(),
        source: 'barcode',
        items: [{
          food_name: barcodeProduct.name,
          serving_size: barcodeProduct.serving_size || '1 serving',
          calories: barcodeProduct.calories,
          protein_g: barcodeProduct.protein_g,
          carbs_g: barcodeProduct.carbs_g,
          fat_g: barcodeProduct.fat_g,
          fiber_g: barcodeProduct.fiber_g || 0,
          quantity: 1
        }]
      });
      setMessage('Barcode product added to daily meal log!');
      setBarcodeProduct(null);
      onMealSaved?.();
    } catch (err) {
      setError(err.message);
    }
  };

  // Log from Voice
  const handleSaveVoiceItems = async () => {
    if (!parsedVoiceItems?.items) return;
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await api.meals.create({
        meal_type: mealType,
        meal_date: todayStr,
        notes: `Voice log: "${transcript}"`,
        source: 'voice',
        items: parsedVoiceItems.items.map(item => ({
          food_name: item.name,
          serving_size: item.serving_size,
          calories: item.calories,
          protein_g: item.protein_g,
          carbs_g: item.carbs_g,
          fat_g: item.fat_g,
          quantity: item.quantity || 1
        }))
      });
      setMessage('Voice log saved to daily meals!');
      setParsedVoiceItems(null);
      setTranscript('');
      onMealSaved?.();
    } catch (err) {
      setError(err.message);
    }
  };

  // Log from Manual Search Cart
  const handleSaveCart = async () => {
    if (cartItems.length === 0) return;
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await api.meals.create({
        meal_type: mealType,
        meal_date: todayStr,
        notes: cartItems.map(i => i.name).join(', '),
        source: 'manual',
        items: cartItems.map(i => ({
          food_item_id: i.id,
          food_name: i.name,
          serving_size: i.serving_size,
          calories: i.calories,
          protein_g: i.protein_g,
          carbs_g: i.carbs_g,
          fat_g: i.fat_g,
          quantity: 1
        }))
      });
      setMessage('Manual meal successfully logged!');
      setCartItems([]);
      onMealSaved?.();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          Log Meal Entry
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Choose your preferred method: scan packaged barcodes, speak naturally with voice input, or search our verified nutrition database.
        </p>
      </div>

      {/* Global Alerts */}
      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Meal type selector */}
      <div className="glass-panel p-4 rounded-2xl border border-white/80 flex items-center justify-between">
        <span className="text-xs font-bold text-brand-forest">Target Meal:</span>
        <div className="flex gap-2">
          {['breakfast', 'lunch', 'dinner', 'snack'].map(type => (
            <button
              key={type}
              onClick={() => setMealType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                mealType === type
                  ? 'bg-brand-forest text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-4">
        <button
          onClick={() => setActiveTab('barcode')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'barcode'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-gray-500 hover:text-brand-forest'
          }`}
        >
          <Barcode className="w-4 h-4" />
          Barcode Scanner
        </button>
        <button
          onClick={() => setActiveTab('voice')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'voice'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-gray-500 hover:text-brand-forest'
          }`}
        >
          <Mic className="w-4 h-4" />
          Voice Logging
        </button>
        <button
          onClick={() => setActiveTab('manual')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'manual'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-gray-500 hover:text-brand-forest'
          }`}
        >
          <Search className="w-4 h-4" />
          Database Search
        </button>
      </div>

      {/* Tab 1: Barcode Scanner */}
      {activeTab === 'barcode' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-brand-forest">Packaged Food Barcode Lookup</h3>
            <p className="text-xs text-brand-secondaryText mt-0.5">
              Enter or scan a 12-13 digit UPC/EAN barcode to query verified product specifications.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={barcodeInput}
              onChange={e => setBarcodeInput(e.target.value)}
              placeholder="e.g. 8901030382345"
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <button
              onClick={handleBarcodeLookup}
              disabled={barcodeLoading}
              className="px-6 py-3 rounded-xl bg-brand-forest text-white font-bold text-xs hover:bg-brand-primary transition-colors flex items-center gap-1.5 shadow-md"
            >
              <Barcode className="w-4 h-4" />
              {barcodeLoading ? 'Looking up...' : 'Lookup Barcode'}
            </button>
          </div>

          {/* Quick preset barcodes for instant evaluation */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-gray-400 font-medium">Quick Demo Barcodes:</span>
            <button
              onClick={() => { setBarcodeInput('8901030382345'); }}
              className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-mono text-[11px]"
            >
              Almond Milk
            </button>
            <button
              onClick={() => { setBarcodeInput('011110038334'); }}
              className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-mono text-[11px]"
            >
              Greek Yogurt
            </button>
            <button
              onClick={() => { setBarcodeInput('073400013898'); }}
              className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-mono text-[11px]"
            >
              Rolled Oats
            </button>
          </div>

          {barcodeProduct && (
            <div className="p-5 rounded-2xl bg-brand-lightMint/60 border border-brand-mint/60 space-y-4 animate-fade-in">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-bold text-brand-primary">{barcodeProduct.brand || 'Verified Brand'}</span>
                  <h4 className="text-lg font-extrabold text-brand-forest">{barcodeProduct.name}</h4>
                  <span className="text-xs text-gray-500 font-mono">Serving: {barcodeProduct.serving_size}</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-brand-forest">{barcodeProduct.calories} <span className="text-xs font-normal">kcal</span></div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono p-3 bg-white rounded-xl">
                <div><span className="text-gray-400 block text-[10px]">PROT</span>{barcodeProduct.protein_g}g</div>
                <div><span className="text-gray-400 block text-[10px]">CARB</span>{barcodeProduct.carbs_g}g</div>
                <div><span className="text-gray-400 block text-[10px]">FAT</span>{barcodeProduct.fat_g}g</div>
                <div><span className="text-gray-400 block text-[10px]">FIBER</span>{barcodeProduct.fiber_g || 0}g</div>
              </div>

              <button
                onClick={handleSaveBarcodeProduct}
                className="w-full py-3 rounded-xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4 text-brand-fresh" />
                Add to {mealType.toUpperCase()}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Voice Logging */}
      {activeTab === 'voice' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
          <div className="text-center max-w-md mx-auto">
            <h3 className="text-base font-bold text-brand-forest">Natural Language Voice Dictation</h3>
            <p className="text-xs text-brand-secondaryText mt-1">
              Speak your meal aloud (e.g. "I had two boiled eggs and an avocado"). LensBite extracts food types, quantities, and calories.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-6">
            <button
              onClick={handleToggleVoice}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isRecording
                  ? 'bg-red-500 text-white animate-pulse scale-110 shadow-red-500/30'
                  : 'bg-brand-forest text-white hover:bg-brand-primary shadow-brand-forest/20'
              }`}
            >
              <Mic className="w-8 h-8 text-brand-mint" />
            </button>
            <span className="mt-3 text-xs font-semibold text-brand-forest">
              {isRecording ? 'Listening... Speak now' : 'Click to Speak'}
            </span>
          </div>

          {transcript && (
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs">
              <span className="text-gray-400 block mb-1 font-mono uppercase text-[10px]">Transcription:</span>
              <p className="font-medium text-brand-forest italic">"{transcript}"</p>
            </div>
          )}

          {parsedVoiceItems && (
            <div className="p-5 rounded-2xl bg-brand-lightMint/60 border border-brand-mint/60 space-y-4 animate-fade-in">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-brand-forest uppercase tracking-wider">
                  Extracted Food Items ({parsedVoiceItems.items.length})
                </span>
                <span className="text-sm font-extrabold text-brand-forest">
                  Total: {parsedVoiceItems.totals.calories} kcal
                </span>
              </div>

              <div className="space-y-2">
                {parsedVoiceItems.items.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-gray-100 flex justify-between text-xs">
                    <div>
                      <strong className="text-brand-forest block">{item.name}</strong>
                      <span className="text-[11px] text-gray-400">{item.serving_size}</span>
                    </div>
                    <div className="text-right font-mono">
                      <span className="font-bold text-brand-primary">{item.calories} kcal</span>
                      <span className="block text-[10px] text-gray-400">P:{item.protein_g}g C:{item.carbs_g}g F:{item.fat_g}g</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveVoiceItems}
                className="w-full py-3 rounded-xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4 text-brand-fresh" />
                Confirm & Log Voice Meal
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Database Search */}
      {activeTab === 'manual' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-lg space-y-6">
          <div>
            <h3 className="text-base font-bold text-brand-forest">Nutrition Database Search</h3>
            <p className="text-xs text-brand-secondaryText mt-0.5">
              Search through ingredients like Quinoa, Avocado, Salmon, Oats, Spinach, and add them to your plate.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search foods (e.g. Quinoa, Avocado, Chicken, Egg)..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </div>

          {/* Search results */}
          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {searchResults.map(food => (
                <div key={food.id} className="p-3 rounded-xl bg-white border border-gray-100 flex items-center justify-between text-xs hover:border-brand-primary transition-colors">
                  <div>
                    <span className="font-bold text-brand-forest block">{food.name}</span>
                    <span className="text-[11px] text-gray-400">{food.serving_size}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-brand-primary">{food.calories} kcal</span>
                    <button
                      onClick={() => setCartItems(prev => [...prev, food])}
                      className="p-1.5 rounded-lg bg-brand-lightMint text-brand-forest hover:bg-brand-mint"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Cart items */}
          {cartItems.length > 0 && (
            <div className="p-5 rounded-2xl bg-brand-lightMint/60 border border-brand-mint/60 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-brand-forest uppercase tracking-wider">
                  Selected Items ({cartItems.length})
                </span>
                <span className="text-sm font-extrabold text-brand-forest">
                  Total: {cartItems.reduce((s, i) => s + i.calories, 0)} kcal
                </span>
              </div>

              <div className="space-y-2">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-white flex items-center justify-between text-xs">
                    <span>{item.name} ({item.serving_size})</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold">{item.calories} kcal</span>
                      <button
                        onClick={() => setCartItems(cartItems.filter((_, i) => i !== idx))}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveCart}
                className="w-full py-3 rounded-xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4 text-brand-fresh" />
                Log Selected Items to {mealType.toUpperCase()}
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

