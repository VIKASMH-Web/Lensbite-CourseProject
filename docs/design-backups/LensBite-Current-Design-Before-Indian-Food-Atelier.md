# Backup Record: LensBite-Current-Design-Before-Indian-Food-Atelier

- **Backup Name**: `LensBite-Current-Design-Before-Indian-Food-Atelier`
- **Creation Timestamp**: `2026-11-09T18:19:30+05:30`
- **Git Branch**: `backup/lensbite-current-design`
- **Verification Status**: Verified (Restorable via Git commit)

---

## 1. Existing Routes & Navigation Architecture

| Route | Label / View | Description |
|---|---|---|
| `/` | **Home** | Full-screen (100vw, 100vh) EZ3 280-frame scroll-scrubbed plate deconstruction |
| `/about` | **About** | Food-first nutrition philosophy, portion balancing, anti-inflammatory food science |
| `/features` | **Features** | Complete scanner capabilities, interactive feature portals |
| `/how-it-works`| **How It Works** | 4-step walkthrough: scan, analyze, decompose, integrate |
| `/technology` | **Technology** | 3D rendering architecture, createImageBitmap memory buffers, telemetry |
| `/library` | **Nutrition Library** | Interactive ThreeUI 3D Bookshelf with 7 LensBite volumes |
| `/dashboard` | **Health Suite** | Complete interactive app dashboard: meals, macros, daily analytics |
| `/scanner` | **Food Scanner** | Direct app entry into camera meal analysis & portion detector |
| `/meals` | **My Meals** | Direct app entry into daily food journal & meal logging |
| `/nutrition` | **Nutrition Science**| Direct app entry into macronutrient & micronutrient telemetry |
| `/hydration` | **Stay Hydrated** | Direct app entry into fluid intake & hydration goal tracker |
| `/fasting` | **Fasting Journal** | Direct app entry into circadian intermittent fasting intervals |
| `/recipes` | **Recipe Collection**| Direct app entry into whole-food recipe discovery & builder |
| `/history` | **Food Diary** | Direct app entry into longitudinal meal archive & exportable reports |

---

## 2. Existing Major Components

- **`FullScreenHeroScroll.jsx`**:
  - High-performance canvas runner decoding all 280 Ultra HD frames (`ez3`) via `createImageBitmap` off the main thread.
  - Mutable ref architecture with zero React `setState` during scroll.
  - Fast-fade curve clearing hero copy (*"Eat Smart. Live Better."*) within the first ~10–12% of scroll progress.
- **`UserCursor.jsx`**:
  - React Bits Pro live collaborator cursor with pulsing `"LensBite"` name tag pill.
  - Butter-smooth LERP / spring physics and velocity-driven direction-aware tilt.
  - Automatic coarse pointer / mobile touch device bypass.
- **`Navigation12.jsx`**:
  - Solid pill top navigation bar (`bg-white border border-brand-forest/15 shadow-md`) with sliding active indicator.
  - Contact page removed; Nutrition Library permanently added.
- **`LibraryPage.jsx`**:
  - Exact `CompleteShelfLandingPage` from `@designcodeio/threeui` and Three.js r165.
  - 7 interactive hardcovers representing the 7 LensBite capabilities.
  - Direct deep-linking from 3D book inspection into the live application modules.
- **`AppLayout.jsx` & Health Suite Views**:
  - Full application frame hosting `FoodScannerView`, `MealLogView`, `NutritionAnalyticsView`, `HydrationView`, `FastingView`, `RecipeBuilderView`, `FoodHistoryView`.

---

## 3. Asset Locations & Integrity

- **EZ3 Sequence**: `frontend/public/assets/sequences/ez3/` (All 280 frames: `ezgif-frame-001.jpg` to `ezgif-frame-280.jpg`, 3840×2160, 31.4 MB).
- **ThreeUI Canonical Source**: `frontend/public/landing-pages/complete-shelf-v2.canonical.html` (SHA-256: `606f200fed8602c243f40a11c8c364f0e625c57f80e7c97dc76419da207f198e`).
- **ThreeUI Transformed Shelf**: `frontend/public/landing-pages/complete-shelf-v2.html` (LensBite 7-book nutrition library).
- **Three.js r165 Vendor Bundle**: `frontend/public/vendor/three165/` (Local offline Three.js module and addons).
- **Registered Source Files**:
  - `frontend/src/shaders/landing-pages/LandingPages.tsx` (SHA-256: `4d379461ad00eb4de7900df312878035383de7e1ed4e13283b8143a2eea9d30a`)
  - `frontend/src/shaders/landing-pages/LandingPageFrame.tsx` (SHA-256: `61de2cc50888aac4ac5557420b07fa47ed3543bb57c1e0055fafdefa53dbaa78`)
  - `frontend/src/shaders/threeui.css` (SHA-256: `efe4447139f1358dd8e9be68edf6fa46cbefbd1de423a4d6c439ca61d2c8eccf`)

---

## 4. Visual Verification Screenshots

- **Desktop Homepage (1440x900)**: `docs/design-backups/screenshots/desktop_home.png`
- **Mobile Homepage (390x844)**: `docs/design-backups/screenshots/mobile_home.png`
- **Desktop Nutrition Library (1440x900)**: `docs/design-backups/screenshots/desktop_library.png`
- **Mobile Nutrition Library (390x844)**: `docs/design-backups/screenshots/mobile_library.png`
- **Desktop Dashboard (1440x900)**: `docs/design-backups/screenshots/desktop_dashboard.png`
- **Mobile Dashboard (390x844)**: `docs/design-backups/screenshots/mobile_dashboard.png`

---

## 5. How to Restore

To restore this exact state at any time, run:

```bash
git checkout backup/lensbite-current-design
```

Or to restore files onto the current working branch:

```bash
git restore --source=backup/lensbite-current-design .
```
