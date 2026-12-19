import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Plus,
  Sparkles,
  Scale,
  Trash2,
  X,
  Info,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';

const SAMPLE_INDIAN_DISHES = [
  { label: 'Masala Dosa', path: '/assets/food/masala-dosa.jpg', filename: 'masala-dosa.jpg' },
  { label: 'Idli Sambar', path: '/assets/food/idli-sambar.jpg', filename: 'idli-sambar.jpg' },
  { label: 'Traditional Thali', path: '/assets/food/traditional-thali.jpg', filename: 'traditional-thali.jpg' },
];

const round1 = (val) => Math.round((Number(val) || 0) * 10) / 10;

function recalculateItemFromGrams(item, newGrams) {
  const safeGrams = Math.max(1, Math.min(2500, Math.round(Number(newGrams) || 1)));
  const factor = safeGrams / 100;
  const base = item.per_100g || {
    calories: item.estimated_grams ? (item.calories / item.estimated_grams) * 100 : 0,
    protein_g: item.estimated_grams ? (item.protein_g / item.estimated_grams) * 100 : 0,
    carbs_g: item.estimated_grams ? (item.carbs_g / item.estimated_grams) * 100 : 0,
    fat_g: item.estimated_grams ? (item.fat_g / item.estimated_grams) * 100 : 0,
    fiber_g: item.estimated_grams ? ((item.fiber_g || 0) / item.estimated_grams) * 100 : 0,
  };

  return {
    ...item,
    per_100g: base,
    estimated_grams: safeGrams,
    serving_size: `${safeGrams}g (adjusted)`,
    calories: Math.round((Number(base.calories) || 0) * factor),
    protein_g: round1((Number(base.protein_g) || 0) * factor),
    carbs_g: round1((Number(base.carbs_g) || 0) * factor),
    fat_g: round1((Number(base.fat_g) || 0) * factor),
    fiber_g: round1((Number(base.fiber_g) || 0) * factor),
  };
}

export default function FoodScannerView({ onMealLogged }) {
  const [previewUrl, setPreviewUrl] = useState('/assets/food/masala-dosa.jpg');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedAssetPath, setSelectedAssetPath] = useState('/assets/food/masala-dosa.jpg');
  const [mealHint, setMealHint] = useState('');

  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [editableItems, setEditableItems] = useState([]);
  const [mealType, setMealType] = useState('lunch');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [scannerStatus, setScannerStatus] = useState(null);

  // Camera state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const fileInputRef = useRef(null);
  const mobileCameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.foods
      .scanStatus()
      .then((status) => {
        if (active) setScannerStatus(status);
      })
      .catch(() => {
        // Non-blocking status check
      });

    return () => {
      active = false;
      stopCameraStream();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
    setIsCameraOpen(false);
  };

  const replaceObjectPreviewUrl = (blobOrFile) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    const url = URL.createObjectURL(blobOrFile);
    objectUrlRef.current = url;
    setPreviewUrl(url);
    return url;
  };

  const mealTotals = useMemo(() => {
    const items = editableItems || [];
    return {
      total_grams: items.reduce((s, it) => s + (Number(it.estimated_grams) || 0), 0),
      calories: items.reduce((s, it) => s + (Number(it.calories) || 0), 0),
      protein_g: round1(items.reduce((s, it) => s + (Number(it.protein_g) || 0), 0)),
      carbs_g: round1(items.reduce((s, it) => s + (Number(it.carbs_g) || 0), 0)),
      fat_g: round1(items.reduce((s, it) => s + (Number(it.fat_g) || 0), 0)),
      fiber_g: round1(items.reduce((s, it) => s + (Number(it.fiber_g) || 0), 0)),
    };
  }, [editableItems]);

  const runAnalysis = async (fileOverride = null) => {
    setError(null);
    setSaveSuccess(false);
    setIsScanning(true);

    try {
      let fileToUpload = fileOverride || selectedFile;

      // If no File object is stored yet (e.g., initial sample preview), fetch the actual image file bytes
      if (!fileToUpload && selectedAssetPath) {
        const assetRes = await fetch(selectedAssetPath);
        if (!assetRes.ok) {
          throw new Error('Could not load the selected sample image.');
        }
        const blob = await assetRes.blob();
        const filename = selectedAssetPath.split('/').pop() || 'food-sample.jpg';
        fileToUpload = new File([blob], filename, { type: blob.type || 'image/jpeg' });
        setSelectedFile(fileToUpload);
      }

      if (!fileToUpload) {
        throw new Error('Please upload a food photo or capture one with your camera first.');
      }

      const formData = new FormData();
      formData.append('image', fileToUpload);
      if (mealHint.trim()) {
        formData.append('mealHint', mealHint.trim());
      }

      const res = await api.foods.scanImage(formData);
      const detected = res.items || res.ingredients || [];

      setScanResult(res);
      setEditableItems(
        detected.map((item, idx) => ({
          ...item,
          _uid: `${item.canonical_key || item.name}-${idx}`,
          base_estimated_grams: item.estimated_grams || 150,
        }))
      );
    } catch (err) {
      setScanResult(null);
      setEditableItems([]);
      setError({
        message: err.message || 'Vision analysis failed. Please try another food photo.',
        code: err.code || 'VISION_ERROR',
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileSelected = (file, autoAnalyze = true) => {
    if (!file) return;
    stopCameraStream();
    replaceObjectPreviewUrl(file);
    setSelectedFile(file);
    setSelectedAssetPath(null);
    setScanResult(null);
    setEditableItems([]);
    setError(null);
    setSaveSuccess(false);

    if (autoAnalyze) {
      runAnalysis(file);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelected(file, true);
    }
    e.target.value = '';
  };

  const handleSelectSample = async (sample) => {
    stopCameraStream();
    setError(null);
    setSaveSuccess(false);
    setPreviewUrl(sample.path);
    setSelectedAssetPath(sample.path);
    setSelectedFile(null);
    setScanResult(null);
    setEditableItems([]);

    try {
      const response = await fetch(sample.path);
      if (!response.ok) throw new Error('Unable to load sample dish image');
      const blob = await response.blob();
      const file = new File([blob], sample.filename, { type: blob.type || 'image/jpeg' });
      setSelectedFile(file);
      await runAnalysis(file);
    } catch (err) {
      setError({ message: err.message || 'Failed to load sample image', code: 'SAMPLE_ERROR' });
    }
  };

  const openCamera = async () => {
    setCameraError('');
    setError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Fallback to native mobile camera file input
      mobileCameraInputRef.current?.click();
      return;
    }

    try {
      setIsCameraOpen(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch (err) {
      stopCameraStream();
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission was blocked. Allow camera access or use Upload Photo.'
          : 'Live camera preview is unavailable on this device. Opening file/camera picker instead.'
      );
      mobileCameraInputRef.current?.click();
    }
  };

  const capturePhotoFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError('Failed to capture camera frame.');
          return;
        }
        const capturedFile = new File([blob], `camera-meal-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        handleFileSelected(capturedFile, true);
      },
      'image/jpeg',
      0.92
    );
  };

  const updateItemGrams = (uid, nextGrams) => {
    setEditableItems((prev) =>
      prev.map((item) => (item._uid === uid ? recalculateItemFromGrams(item, nextGrams) : item))
    );
  };

  const removeItem = (uid) => {
    setEditableItems((prev) => prev.filter((item) => item._uid !== uid));
  };

  const handleSaveMeal = async () => {
    if (!scanResult || editableItems.length === 0 || isSaving) return;
    setIsSaving(true);
    setError(null);

    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const items = editableItems.map((ing) => ({
        food_item_id: ing.food_item_id || null,
        food_name: ing.name,
        serving_size: ing.serving_size || `${ing.estimated_grams}g (est.)`,
        calories: ing.calories,
        protein_g: ing.protein_g,
        carbs_g: ing.carbs_g,
        fat_g: ing.fat_g,
        fiber_g: ing.fiber_g || 0,
        quantity: 1,
      }));

      // Avoid storing ephemeral blob: URLs in Neon PostgreSQL
      const persistentImageUrl =
        selectedAssetPath && selectedAssetPath.startsWith('/') ? selectedAssetPath : null;

      await api.meals.create({
        meal_type: mealType,
        meal_date: todayStr,
        notes: `${scanResult.meal.name} (${mealTotals.total_grams}g est.)`,
        image_url: persistentImageUrl,
        source: 'scan',
        scan_id: scanResult.scan_id || null,
        items,
      });

      setSaveSuccess(true);
      setTimeout(() => {
        onMealLogged?.();
      }, 1000);
    } catch (err) {
      setError({ message: err.message || 'Failed to save meal to database', code: 'SAVE_ERROR' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Real Vision AI · Indian & Global Cuisine
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
            AI Food Scanner
          </h2>
          <p className="text-sm text-brand-secondaryText mt-1">
            Upload or capture any plate, tiffin, thali, or packaged meal. LensBite identifies each dish, estimates regional Indian nutrition, and lets you adjust serving weights before saving.
          </p>
        </div>

        {scannerStatus && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-semibold border self-start ${
              scannerStatus.configured
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                scannerStatus.configured ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {scannerStatus.configured
              ? `Vision Ready (${scannerStatus.primary_provider})`
              : 'Vision API Key Required'}
          </div>
        )}
      </div>

      {scannerStatus && !scannerStatus.configured && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">AI Vision Provider Not Configured</p>
            <p>
              To analyse live food photos, add <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">GEMINI_API_KEY</code> to <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">backend/.env</code> (free tier available from Google AI Studio) and restart the backend server.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Viewport, Camera & Upload Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-black shadow-2xl border-4 border-white">
            {isCameraOpen ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3 px-4">
                  <button
                    type="button"
                    onClick={capturePhotoFromCamera}
                    disabled={!cameraReady}
                    className="px-5 py-2.5 rounded-full bg-brand-fresh hover:bg-brand-primary text-white text-xs font-bold shadow-lg flex items-center gap-2 disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                    Capture & Analyze
                  </button>
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    className="p-2.5 rounded-full bg-black/70 text-white hover:bg-black"
                    aria-label="Close camera"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <img
                  src={previewUrl}
                  alt="Uploaded or selected food scan target"
                  className="w-full h-full object-cover"
                />

                {isScanning && (
                  <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px] flex flex-col items-center justify-center gap-3">
                    <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-fresh shadow-[0_0_20px_#4CAF70] animate-pulse" />
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                    <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1.5 rounded-full">
                      Analysing photo with Vision AI...
                    </span>
                  </div>
                )}

                <div className="absolute inset-4 border-2 border-dashed border-white/35 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                  <span className="self-start text-[10px] font-mono text-white bg-black/60 px-2.5 py-1 rounded-lg backdrop-blur-md">
                    {isScanning
                      ? 'Inspecting dishes & portions...'
                      : selectedFile
                      ? `Ready: ${selectedFile.name}`
                      : 'Select or upload a food photo'}
                  </span>
                  {scanResult && !isScanning && (
                    <span className="self-center text-xs font-bold text-white bg-brand-forest/90 px-3 py-1.5 rounded-xl border border-brand-fresh shadow-lg backdrop-blur-md flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-fresh" />
                      {editableItems.length} Dish{editableItems.length === 1 ? '' : 'es'} Identified
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          {cameraError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              {cameraError}
            </div>
          )}

          {/* Upload & Camera Actions */}
          <div className="glass-panel p-4 rounded-2xl space-y-3 border border-white/80">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isScanning}
                  className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-brand-forest hover:bg-gray-50 flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Photo
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={openCamera}
                  disabled={isScanning}
                  className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-brand-forest hover:bg-gray-50 flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Use Camera
                </button>
                <input
                  ref={mobileCameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                onClick={() => runAnalysis()}
                disabled={isScanning}
                className="px-5 py-2.5 rounded-xl bg-brand-forest hover:bg-brand-primary text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'Analyzing...' : 'Analyze Image'}
              </button>
            </div>

            {/* Optional context hint */}
            <div>
              <input
                type="text"
                value={mealHint}
                onChange={(e) => setMealHint(e.target.value)}
                placeholder="Optional note (e.g., homemade ghee roast, 2 rotis with moong dal)"
                maxLength={120}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/90 text-xs text-brand-forest placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            {/* Real Indian Food Sample Photos */}
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-gray-500">Test samples:</span>
              {SAMPLE_INDIAN_DISHES.map((sample) => (
                <button
                  key={sample.path}
                  type="button"
                  disabled={isScanning}
                  onClick={() => handleSelectSample(sample)}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-semibold text-brand-primary bg-brand-lightMint hover:bg-brand-mint/40 disabled:opacity-50"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Scan Analysis Breakdown */}
        <div className="lg:col-span-6 space-y-6">
          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <div className="space-y-1">
                <p className="font-bold">
                  {error.code === 'NOT_FOOD_IMAGE'
                    ? 'Non-Food Image Detected'
                    : error.code === 'AI_VISION_NOT_CONFIGURED'
                    ? 'Vision AI Key Missing'
                    : 'Scan Could Not Complete'}
                </p>
                <p>{error.message}</p>
              </div>
            </div>
          )}

          {saveSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-bold animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Meal saved to your Neon PostgreSQL meal history!</span>
            </div>
          )}

          {!scanResult && !isScanning && (
            <div className="glass-panel p-8 rounded-3xl border border-white/80 shadow-lg text-center space-y-3">
              <Camera className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-brand-forest">Ready for Real Photo Analysis</h3>
              <p className="text-xs text-brand-secondaryText max-w-sm mx-auto">
                Upload a photograph of any Indian dish, thali, snack, or packaged meal, use your camera, or choose one of the Indian sample dishes.
              </p>
              <button
                type="button"
                onClick={() => runAnalysis()}
                className="mt-2 px-6 py-2.5 rounded-xl bg-brand-fresh text-white font-bold text-xs hover:bg-brand-primary transition-colors"
              >
                Analyze Selected Photo
              </button>
            </div>
          )}

          {scanResult && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 shadow-xl space-y-5 animate-fade-in">
              {/* Meal Title & Calorie Highlight */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-brand-primary">
                    {scanResult.cuisine || 'Vision AI Recognition'} · {scanResult.provider}
                  </span>
                  <h3 className="text-xl font-extrabold text-brand-forest">{scanResult.meal.name}</h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Est. combined weight: {mealTotals.total_grams}g
                    {scanResult.cooking_style ? ` · ${scanResult.cooking_style}` : ''}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {scanResult.dietary_flags?.map((flag) => (
                      <span
                        key={flag}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-lightMint text-brand-primary"
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-3xl font-extrabold text-brand-forest">{mealTotals.calories}</div>
                  <span className="text-xs text-gray-400 font-mono">kcal (est.)</span>
                </div>
              </div>

              {/* Combined Macros bar including Fiber */}
              <div className="grid grid-cols-4 gap-2 p-3.5 rounded-2xl bg-brand-lightMint/60 border border-brand-mint/40 text-center text-xs font-mono">
                <div>
                  <span className="text-gray-500 block text-[10px]">PROTEIN</span>
                  <strong className="text-amber-800 text-sm font-bold">{mealTotals.protein_g}g</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">CARBS</span>
                  <strong className="text-emerald-800 text-sm font-bold">{mealTotals.carbs_g}g</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">FAT</span>
                  <strong className="text-lime-800 text-sm font-bold">{mealTotals.fat_g}g</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">FIBRE</span>
                  <strong className="text-teal-800 text-sm font-bold">{mealTotals.fiber_g}g</strong>
                </div>
              </div>

              {/* Estimate Notice */}
              {scanResult.nutrition_disclaimer && (
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-[11px] text-brand-secondaryText flex items-start gap-2">
                  <Scale className="w-3.5 h-3.5 text-brand-primary shrink-0 mt-0.5" />
                  <span>{scanResult.nutrition_disclaimer}</span>
                </div>
              )}

              {/* Detected Dishes with Interactive Portion Controls */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-brand-forest uppercase tracking-wider block">
                  Identified Dishes & Portion Weights ({editableItems.length})
                </span>

                {editableItems.length === 0 ? (
                  <p className="text-xs text-gray-500 py-3 text-center">
                    All items removed. Re-analyze the photo or upload a new image.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {editableItems.map((ing) => (
                      <div
                        key={ing._uid}
                        className="p-3.5 rounded-xl bg-white border border-gray-100 shadow-sm space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-brand-forest">{ing.name}</span>
                              {ing.confidence && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-mono">
                                  {Math.round(ing.confidence * 100)}%
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-gray-500 block">
                              {ing.portion_description}
                            </span>
                            <span className="text-[10px] text-brand-primary/80 block mt-0.5">
                              Source: {ing.nutrition_source}
                            </span>
                          </div>

                          <div className="text-right font-mono shrink-0">
                            <span className="font-bold text-brand-primary text-sm">{ing.calories} kcal</span>
                            <span className="block text-[10px] text-gray-500">
                              P:{ing.protein_g}g · C:{ing.carbs_g}g · F:{ing.fat_g}g · Fib:{ing.fiber_g}g
                            </span>
                          </div>
                        </div>

                        {/* Serving Weight Adjustment Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                          <div className="flex items-center gap-1.5">
                            <label className="text-[11px] text-gray-500 font-semibold">Portion (g):</label>
                            <input
                              type="number"
                              min="5"
                              max="2500"
                              step="5"
                              value={ing.estimated_grams}
                              onChange={(e) => updateItemGrams(ing._uid, e.target.value)}
                              className="w-20 px-2 py-1 rounded-lg border border-gray-200 text-xs font-mono font-bold text-brand-forest focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            />
                            {[0.5, 1, 1.5, 2].map((mult) => (
                              <button
                                key={mult}
                                type="button"
                                onClick={() =>
                                  updateItemGrams(ing._uid, Math.round(ing.base_estimated_grams * mult))
                                }
                                className="px-2 py-1 rounded-md bg-gray-100 hover:bg-brand-lightMint text-[10px] font-semibold text-brand-forest"
                              >
                                {mult}x
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(ing._uid)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Remove item"
                            aria-label={`Remove ${ing.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Log Meal Options */}
              <div className="pt-4 border-t border-gray-100 space-y-4">
                <div className="flex items-center gap-3">
                  <label className="text-xs font-bold text-brand-forest whitespace-nowrap">Log As:</label>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-brand-forest bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleSaveMeal}
                  disabled={saveSuccess || isSaving || editableItems.length === 0}
                  className="w-full py-3.5 px-6 rounded-2xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-xl shadow-brand-forest/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 text-brand-fresh" />
                  )}
                  {isSaving ? 'Saving to Meal History...' : 'Confirm & Save Meal to Daily Log'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
