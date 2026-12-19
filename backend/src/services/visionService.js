/**
 * Real Vision-AI Food Recognition Service
 *
 * Uses Google Gemini Vision (gemini-2.5-flash -> gemini-2.0-flash) as primary provider,
 * with optional Groq (llama-4-scout) and OpenAI (gpt-4o-mini) fallbacks.
 * Never returns fabricated/hardcoded predictions when no API key is configured.
 */

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
]);

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const PROVIDER_TIMEOUT_MS = 18000;

export class VisionServiceError extends Error {
  constructor(message, { status = 500, code = 'VISION_ERROR', details = null } = {}) {
    super(message);
    this.name = 'VisionServiceError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Inspect buffer magic bytes so renamed non-image files cannot bypass MIME checks.
 */
export function detectImageMimeFromBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  // GIF: GIF87a / GIF89a
  if (buffer.subarray(0, 4).toString('ascii') === 'GIF8') {
    return 'image/gif';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // HEIC / HEIF / AVIF ISO BMFF ftyp box
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    if (['heic', 'heix', 'hevc', 'hevx'].includes(brand)) return 'image/heic';
    if (['mif1', 'msf1', 'heif'].includes(brand)) return 'image/heif';
  }

  return null;
}

export function validateUploadedImage(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new VisionServiceError('Please select or capture a food photo to analyse.', {
      status: 400,
      code: 'NO_IMAGE_UPLOADED',
    });
  }

  if (file.buffer.length > MAX_IMAGE_BYTES) {
    throw new VisionServiceError('Image exceeds the 10 MB upload limit.', {
      status: 400,
      code: 'IMAGE_TOO_LARGE',
    });
  }

  const sniffedMime = detectImageMimeFromBuffer(file.buffer);
  const declaredMime = (file.mimetype || '').toLowerCase();

  if (!sniffedMime && !ALLOWED_MIME_TYPES.has(declaredMime)) {
    throw new VisionServiceError(
      'Unsupported or corrupted image file. Upload a JPG, PNG, WebP, GIF, or HEIC food photograph.',
      { status: 400, code: 'INVALID_IMAGE' }
    );
  }

  if (!sniffedMime) {
    throw new VisionServiceError(
      'The uploaded file is not a valid image (failed header verification).',
      { status: 400, code: 'INVALID_IMAGE' }
    );
  }

  return sniffedMime === 'image/jpg' ? 'image/jpeg' : sniffedMime;
}

function buildFoodAnalysisPrompt(mealHint = '') {
  const hintLine = mealHint ? `\nUser context hint (optional): ${mealHint}` : '';
  return `You are an expert culinary nutritionist and computer-vision food analyst specialising in Indian cuisine (South Indian, Karnataka heritage, North Indian, street snacks, sweets, tiffin platters, thalis) as well as packaged foods and international meals.

Carefully examine the ACTUAL uploaded image.${hintLine}

Rules:
1. First decide whether the image genuinely shows edible food or beverages (or packaged food with visible food/packaging). If it shows a person, landscape, document, blank wall, screenshot without food, electronics, pet, or random object, set "is_food": false and explain briefly in "non_food_reason". Do NOT invent food items for non-food photos.
2. Identify EVERY distinct served food dish visible on the plate, banana leaf, bowl, tiffin, or wrapper separately (for example: "Masala Dosa", "Sambar", "Coconut Chutney" or "Roti", "Dal Tadka", "Basmati Rice", "Paneer Butter Masala"). Never collapse a multi-dish thali or combo plate into one vague name. However, keep a single stuffed/filled dish intact as one item (for instance, call a Masala Dosa "Masala Dosa" rather than splitting the crepe and potato filling; similarly keep "Aloo Paratha" or "Samosa" as one dish).
3. Use clear, authentic dish names (prefer canonical regional names when appropriate: Masala Dosa, Plain Dosa, Rava Dosa, Mysore Masala Dosa, Idli, Medu Vada, Uttapam, Upma, Pongal, Bisi Bele Bath, Lemon Rice, Curd Rice, Sambar, Rasam, Akki Rotti, Ragi Mudde, Jolada Rotti, Ennegayi, Soppu Saaru, Roti, Chapati, Naan, Aloo Paratha, Dal Tadka, Dal Makhani, Rajma Chawal, Chole Bhature, Paneer Butter Masala, Palak Paneer, Vegetable Pulao, Biryani, Khichdi, Samosa, Pakora, Dhokla, Pav Bhaji, Pani Puri, Vada Pav, Jalebi, Gulab Jamun, Kheer, Laddu, Mysore Pak, Coconut Chutney, etc., or accurate international dish names).
4. Estimate a realistic visible serving weight in grams ("estimated_grams") and a human-readable portion description ("portion_description", e.g., "1 medium dosa (~180g)" or "1 katori (~150g)"). Account for visible oil/ghee sheen, coconut/cashew gravy richness, frying vs steaming, and plate proportions.
5. Also provide "fallback_per_100g" nutritional estimates (calories, protein_g, carbs_g, fat_g, fiber_g per 100g of the prepared dish) in case the dish is uncommon and not in the local reference dataset.

Return STRICT JSON matching this exact structure and nothing else:
{
  "is_food": boolean,
  "non_food_reason": string | null,
  "meal_name": string,
  "cuisine": string,
  "cooking_style": string,
  "dietary_flags": string[],
  "items": [
    {
      "name": string,
      "canonical_key": string,
      "estimated_grams": number,
      "portion_description": string,
      "preparation_notes": string,
      "confidence": number,
      "fallback_per_100g": {
        "calories": number,
        "protein_g": number,
        "carbs_g": number,
        "fat_g": number,
        "fiber_g": number
      }
    }
  ]
}`;
}

export function extractJsonObject(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new VisionServiceError('AI vision provider returned an empty response.', {
      status: 502,
      code: 'AI_INVALID_RESPONSE',
    });
  }

  let cleaned = rawText.trim();
  const fencedMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    cleaned = fencedMatch[1].trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        // fall through
      }
    }
  }

  throw new VisionServiceError('AI vision response could not be parsed as structured JSON.', {
    status: 502,
    code: 'AI_INVALID_RESPONSE',
  });
}

function clampNumber(val, min, max, fallback = 0) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function normalizeVisionAnalysis(parsed, { provider, model }) {
  if (!parsed || typeof parsed !== 'object') {
    throw new VisionServiceError('AI vision returned an invalid payload.', {
      status: 502,
      code: 'AI_INVALID_RESPONSE',
    });
  }

  if (parsed.is_food === false) {
    throw new VisionServiceError(
      parsed.non_food_reason ||
        'No food or beverage was detected in this photo. Please upload a clear image of a meal or packaged food.',
      {
        status: 422,
        code: 'NOT_FOOD_IMAGE',
        details: { non_food_reason: parsed.non_food_reason || null },
      }
    );
  }

  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
  const items = rawItems
    .filter((item) => item && typeof item.name === 'string' && item.name.trim().length > 0)
    .map((item) => {
      const fb = item.fallback_per_100g || {};
      const confidence = clampNumber(item.confidence, 0, 1, 0.78);
      return {
        name: item.name.trim(),
        canonical_key: String(item.canonical_key || item.name)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, ''),
        estimated_grams: Math.round(clampNumber(item.estimated_grams, 5, 2500, 150)),
        portion_description: String(item.portion_description || 'Estimated serving').trim(),
        preparation_notes: String(item.preparation_notes || '').trim(),
        confidence: Number(confidence.toFixed(2)),
        fallback_per_100g: {
          calories: clampNumber(fb.calories, 0, 950, 160),
          protein_g: clampNumber(fb.protein_g, 0, 100, 5),
          carbs_g: clampNumber(fb.carbs_g, 0, 100, 20),
          fat_g: clampNumber(fb.fat_g, 0, 100, 6),
          fiber_g: clampNumber(fb.fiber_g, 0, 60, 2),
        },
      };
    });

  if (items.length === 0) {
    throw new VisionServiceError(
      'Could not identify specific food items in this photograph. Try a clearer, well-lit angle.',
      { status: 422, code: 'NO_FOOD_ITEMS_DETECTED' }
    );
  }

  return {
    is_food: true,
    meal_name: String(parsed.meal_name || items.map((i) => i.name).join(' & ')).trim(),
    cuisine: String(parsed.cuisine || 'Indian / General').trim(),
    cooking_style: String(parsed.cooking_style || 'Prepared meal').trim(),
    dietary_flags: Array.isArray(parsed.dietary_flags)
      ? parsed.dietary_flags.map((f) => String(f).trim()).filter(Boolean)
      : [],
    items,
    provider,
    model,
  };
}

async function callGeminiVision({ base64Data, mimeType, prompt, apiKey }) {
  const models = [
    process.env.GEMINI_VISION_MODEL,
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.1-flash-lite',
    'gemini-3.8-flash',
  ].filter(Boolean);

  let lastError = null;

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.15,
        maxOutputTokens: 2000,
        responseMimeType: 'application/json',
      },
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const apiMessage = payload?.error?.message || `Gemini HTTP ${response.status}`;
        lastError = new VisionServiceError(`Gemini Vision error: ${apiMessage}`, {
          status: response.status === 429 ? 429 : 502,
          code: response.status === 429 ? 'AI_RATE_LIMITED' : 'AI_PROVIDER_ERROR',
        });
        if ([400, 404, 429, 503].includes(response.status)) {
          continue; // try next model on deprecation, overload, or rate limit
        }
        throw lastError;
      }

      const candidateText =
        payload?.candidates?.[0]?.content?.parts
          ?.filter((p) => p && p.thought !== true && typeof p.text === 'string')
          ?.map((p) => p.text)
          .join('\n') || '';

      if (!candidateText.trim()) {
        lastError = new VisionServiceError('Gemini returned no text output for this image.', {
          status: 502,
          code: 'AI_INVALID_RESPONSE',
        });
        continue;
      }

      return { parsed: extractJsonObject(candidateText), provider: 'google-gemini', model };
    } catch (err) {
      if (err instanceof VisionServiceError) {
        lastError = err;
        if (err.code === 'AI_RATE_LIMITED' || err.code === 'AI_INVALID_RESPONSE') {
          continue;
        }
        throw err;
      }
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
        lastError = new VisionServiceError('Vision AI request timed out. Please try again.', {
          status: 504,
          code: 'AI_TIMEOUT',
        });
        continue;
      }
      lastError = new VisionServiceError('Unable to reach Gemini Vision API.', {
        status: 502,
        code: 'AI_NETWORK_ERROR',
      });
    }
  }

  throw (
    lastError ||
    new VisionServiceError('Gemini Vision failed to analyse the image.', {
      status: 502,
      code: 'AI_PROVIDER_ERROR',
    })
  );
}

async function callOpenAICompatibleVision({
  base64Data,
  mimeType,
  prompt,
  apiKey,
  endpoint,
  model,
  provider,
}) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.15,
      max_tokens: 1600,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: { url: `data:${mimeType};base64,${base64Data}` },
            },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = payload?.error?.message || `${provider} HTTP ${response.status}`;
    throw new VisionServiceError(`${provider} Vision error: ${msg}`, {
      status: response.status === 429 ? 429 : 502,
      code: response.status === 429 ? 'AI_RATE_LIMITED' : 'AI_PROVIDER_ERROR',
    });
  }

  const content = payload?.choices?.[0]?.message?.content || '';
  return { parsed: extractJsonObject(content), provider, model };
}

export function getConfiguredVisionProviders() {
  const geminiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    '';
  const groqKey = process.env.GROQ_API_KEY || '';
  const openaiKey = process.env.OPENAI_API_KEY || '';

  const providers = [];
  if (geminiKey.trim()) {
    providers.push({ name: 'google-gemini', key: geminiKey.trim() });
  }
  if (groqKey.trim()) {
    providers.push({ name: 'groq', key: groqKey.trim() });
  }
  if (openaiKey.trim()) {
    providers.push({ name: 'openai', key: openaiKey.trim() });
  }
  return providers;
}

/**
 * Analyse an uploaded image buffer with a real Vision-AI model.
 */
export async function analyzeFoodImage({ buffer, mimetype, mealHint = '' }) {
  const validatedMime = validateUploadedImage({ buffer, mimetype });
  const providers = getConfiguredVisionProviders();

  if (providers.length === 0) {
    throw new VisionServiceError(
      'AI food recognition is not configured on this server. Add GEMINI_API_KEY (free tier at Google AI Studio: https://aistudio.google.com/apikey) to backend/.env and restart the backend.',
      {
        status: 503,
        code: 'AI_VISION_NOT_CONFIGURED',
        details: {
          requiredEnvVars: ['GEMINI_API_KEY'],
          optionalFallbacks: ['GROQ_API_KEY', 'OPENAI_API_KEY'],
        },
      }
    );
  }

  const prompt = buildFoodAnalysisPrompt(mealHint);
  const base64Data = buffer.toString('base64');
  let lastError = null;

  for (const provider of providers) {
    try {
      let rawResult;
      if (provider.name === 'google-gemini') {
        rawResult = await callGeminiVision({
          base64Data,
          mimeType: validatedMime,
          prompt,
          apiKey: provider.key,
        });
      } else if (provider.name === 'groq') {
        rawResult = await callOpenAICompatibleVision({
          base64Data,
          mimeType: validatedMime,
          prompt,
          apiKey: provider.key,
          endpoint: 'https://api.groq.com/openai/v1/chat/completions',
          model: process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct',
          provider: 'groq',
        });
      } else if (provider.name === 'openai') {
        rawResult = await callOpenAICompatibleVision({
          base64Data,
          mimeType: validatedMime,
          prompt,
          apiKey: provider.key,
          endpoint: 'https://api.openai.com/v1/chat/completions',
          model: process.env.OPENAI_VISION_MODEL || 'gpt-4o-mini',
          provider: 'openai',
        });
      }

      return normalizeVisionAnalysis(rawResult.parsed, {
        provider: rawResult.provider,
        model: rawResult.model,
      });
    } catch (err) {
      if (err instanceof VisionServiceError && err.code === 'NOT_FOOD_IMAGE') {
        throw err;
      }
      lastError = err;
    }
  }

  if (lastError instanceof VisionServiceError) {
    throw lastError;
  }

  throw new VisionServiceError('AI vision analysis failed unexpectedly.', {
    status: 502,
    code: 'AI_PROVIDER_ERROR',
  });
}
