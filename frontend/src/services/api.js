const API_BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('lensbite_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Offline queue management
const OFFLINE_QUEUE_KEY = 'lensbite_offline_queue';

export function getOfflineQueue() {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function queueOfflineAction(action) {
  const queue = getOfflineQueue();
  queue.push({ ...action, timestamp: new Date().toISOString() });
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

export async function processOfflineQueue() {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { processed: 0 };

  const remaining = [];
  let processed = 0;

  for (const item of queue) {
    try {
      if (item.type === 'LOG_MEAL') {
        await api.meals.create(item.data);
        processed++;
      } else if (item.type === 'LOG_HYDRATION') {
        await api.hydration.log(item.data);
        processed++;
      }
    } catch {
      remaining.push(item);
    }
  }

  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
  return { processed, remaining: remaining.length };
}

export const api = {
  auth: {
    async register(data) {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Registration failed');
      return json;
    },
    async login(email, password) {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Login failed');
      return json;
    },
    async me() {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getHeaders()
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch user');
      return json;
    }
  },

  profile: {
    async get() {
      const res = await fetch(`${API_BASE}/profile`, { headers: getHeaders() });
      return res.json();
    },
    async update(data) {
      const res = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return res.json();
    }
  },

  foods: {
    async search(query, category) {
      const params = new URLSearchParams();
      if (query) params.append('search', query);
      if (category) params.append('category', category);
      const res = await fetch(`${API_BASE}/foods?${params.toString()}`, { headers: getHeaders() });
      return res.json();
    },
    async scanImage(formData) {
      const token = localStorage.getItem('lensbite_token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/foods/scan`, {
        method: 'POST',
        headers,
        body: formData
      });
      return res.json();
    },
    async lookupBarcode(barcode) {
      const res = await fetch(`${API_BASE}/foods/barcode`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ barcode })
      });
      return res.json();
    },
    async parseVoice(transcript) {
      const res = await fetch(`${API_BASE}/foods/voice`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ transcript })
      });
      return res.json();
    }
  },

  meals: {
    async list(params = {}) {
      const q = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/meals?${q}`, { headers: getHeaders() });
      return res.json();
    },
    async create(mealData) {
      try {
        const res = await fetch(`${API_BASE}/meals`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(mealData)
        });
        if (!res.ok) throw new Error('Network error');
        return await res.json();
      } catch (err) {
        if (!navigator.onLine) {
          queueOfflineAction({ type: 'LOG_MEAL', data: mealData });
          return { offline: true, message: 'Saved to offline queue. Will sync automatically.' };
        }
        throw err;
      }
    },
    async delete(id) {
      const res = await fetch(`${API_BASE}/meals/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return res.json();
    }
  },

  nutrition: {
    async daily(date) {
      const q = date ? `?date=${date}` : '';
      const res = await fetch(`${API_BASE}/nutrition/daily${q}`, { headers: getHeaders() });
      return res.json();
    },
    async weekly() {
      const res = await fetch(`${API_BASE}/nutrition/weekly`, { headers: getHeaders() });
      return res.json();
    },
    async monthly() {
      const res = await fetch(`${API_BASE}/nutrition/monthly`, { headers: getHeaders() });
      return res.json();
    }
  },

  hydration: {
    async get(date) {
      const q = date ? `?date=${date}` : '';
      const res = await fetch(`${API_BASE}/hydration${q}`, { headers: getHeaders() });
      return res.json();
    },
    async log(data) {
      try {
        const res = await fetch(`${API_BASE}/hydration`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(data)
        });
        return await res.json();
      } catch (err) {
        if (!navigator.onLine) {
          queueOfflineAction({ type: 'LOG_HYDRATION', data });
          return { offline: true, message: 'Saved to offline queue' };
        }
        throw err;
      }
    },
    async delete(id) {
      const res = await fetch(`${API_BASE}/hydration/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return res.json();
    }
  },

  fasting: {
    async get() {
      const res = await fetch(`${API_BASE}/fasting`, { headers: getHeaders() });
      return res.json();
    },
    async start(schedule_type, target_hours) {
      const res = await fetch(`${API_BASE}/fasting/start`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ schedule_type, target_hours })
      });
      return res.json();
    },
    async end() {
      const res = await fetch(`${API_BASE}/fasting/end`, {
        method: 'POST',
        headers: getHeaders()
      });
      return res.json();
    }
  },

  recipes: {
    async list(params = {}) {
      const q = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/recipes?${q}`, { headers: getHeaders() });
      return res.json();
    },
    async create(data) {
      const res = await fetch(`${API_BASE}/recipes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return res.json();
    },
    async calculate(ingredients) {
      const res = await fetch(`${API_BASE}/recipes/calculate`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ ingredients })
      });
      return res.json();
    },
    async toggleBookmark(id) {
      const res = await fetch(`${API_BASE}/recipes/${id}/bookmark`, {
        method: 'POST',
        headers: getHeaders()
      });
      return res.json();
    }
  },

  reports: {
    async summary() {
      const res = await fetch(`${API_BASE}/reports/summary`, { headers: getHeaders() });
      return res.json();
    }
  }
};

