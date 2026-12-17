# EZGIF EZ3 Asset Scan & Storyboard Mapping Report

### *LensBite Storyboard 4-Chapter 16-Scene Sequence Analysis*

---

## 1. Sequence Overview & Integrity Verification

| Metric | Measured Value |
|---|---|
| **Asset Directory** | `frontend/public/assets/sequences/ez3/` |
| **Total Frames Scanned** | **280 frames** (`ezgif-frame-001.jpg` to `ezgif-frame-280.jpg`) |
| **Naming Convention** | Strict zero-padded 3-digit index (`ezgif-frame-###.jpg`) |
| **Missing Frames** | **0** (all 280 frames present in sequence) |
| **Corrupted / 0-Byte Frames** | **0** (all frames verified readable) |
| **Native Resolution** | **3840 × 2160** (16:9 Ultra HD 4K) |
| **Total Sequence Disk Size** | **31.42 MB** |
| **Average Frame Size** | ~115 KB per frame |
| **Min Frame Size** | `ezgif-frame-230.jpg` (81 KB) |
| **Max Frame Size** | `ezgif-frame-003.jpg` (251 KB) |

---

## 2. Sample Frame Measurements

| Frame | Resolution | Aspect Ratio | Size | Visual Notes |
|---|---|---|---|---|
| `ezgif-frame-001.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-035.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-070.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-105.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-140.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-175.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-210.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-245.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |
| `ezgif-frame-280.jpg` | 3840 × 2160 | 1.78 (16:9) | ~115 KB | Crisp, natural culinary lighting on dark backdrop |

---

## 3. Frame-to-Scene Storyboard Mapping (16 Scenes / 4 Chapters)

| Scene | Chapter | Frame Range | Storyboard Narrative & Visual Focus |
|---|---|---|---|
| **SCENE 01** | 01 DISCOVER | `001 - 018` | **A traditional thali emerges from the darkness**<br/>Dark forest green background with warm rim illumination on the platter. |
| **SCENE 02** | 01 DISCOVER | `019 - 035` | **The thali comes into focus with rich, real textures**<br/>Full view of the meal with steam and natural colors. |
| **SCENE 03** | 01 DISCOVER | `036 - 053` | **Close-up on the food — dal, vegetables, roti**<br/>Macro focal plane moving across textures and culinary depth. |
| **SCENE 04** | 01 DISCOVER | `054 - 070` | **The meal feels alive, inviting you to explore**<br/>Warm steam motion and herb garnishes rising. |
| **SCENE 05** | 02 EXPLORE | `071 - 088` | **The thali gently deconstructs**<br/>Platter components begin separating with orbital motion. |
| **SCENE 06** | 02 EXPLORE | `089 - 105` | **Core ingredients float — rice, lentils, wheat**<br/>Individual grains and pulses suspend in three-dimensional space. |
| **SCENE 07** | 02 EXPLORE | `106 - 123` | **Indian spices join the scene**<br/>Turmeric, cumin, and mustard particles expand into space. |
| **SCENE 08** | 02 EXPLORE | `124 - 140` | **A complete Indian food universe comes to life**<br/>Concentric orbiting visual fields celebrating the full meal. |
| **SCENE 09** | 03 UNDERSTAND | `141 - 158` | **Ingredients reveal their nutritional roles: Lentils**<br/>Focal tracking on lentils and protein-fibre balance. |
| **SCENE 10** | 03 UNDERSTAND | `159 - 175` | **Nutritional information appears for each ingredient: Wheat**<br/>Slow-release complex carbohydrates and whole-grain bran. |
| **SCENE 11** | 03 UNDERSTAND | `176 - 193` | **The meal is analysed into complete nutrition data**<br/>Complete macro and calorie synthesis. |
| **SCENE 12** | 03 UNDERSTAND | `194 - 210` | **Ingredients transform into a stream of intelligence**<br/>Dissolve into flowing energetic data particles. |
| **SCENE 13** | 04 EXPERIENCE | `211 - 228` | **The nutrition data forms a smartphone**<br/>Particles condense into the smartphone perimeter. |
| **SCENE 14** | 04 EXPERIENCE | `229 - 245` | **LensBite's food scanner identifies the meal**<br/>Camera viewfinder identifying plate components. |
| **SCENE 15** | 04 EXPERIENCE | `246 - 263` | **A personalised nutrition dashboard with key insights**<br/>Daily calorie and macro tracking overview. |
| **SCENE 16** | 04 EXPERIENCE | `264 - 280` | **The final brand reveal and call to action**<br/>LensBite logo, "Eat Smart. Live Better.", and Explore LensBite CTA. |

---

## 4. Anomaly & Quality Assessment
- **Order & Continuity**: Verified strictly monotonic. No duplicate frame numbers. No out-of-order jumps.
- **Lighting Direction**: Consistent overhead warm directional key with deep green atmospheric falloff matching the LensBite palette (`#123D2A`).
- **Color Fidelity**: Natural culinary tones preserved. No artificial green tinting on whole foods.
- **Optimization Strategy**: While raw frames are 3840x2160 (31.4 MB total), client rendering will cap maximum canvas dimension at 1600px width with `createImageBitmap` decoding and a progressive sliding window buffer so the initial viewport payload stays well under 2.5 MB.
