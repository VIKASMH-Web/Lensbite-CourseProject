const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

function getHeaders(extraHeaders = {}, includeJsonContentType = true) {
  const token = localStorage.getItem('lensbite_token');
  const headers = { ...extraHeaders };
  if (includeJsonContentType && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function apiFetch(endpoint, options = {}) {
  const { isFormData = false, headers: customHeaders = {}, ...rest } = options;
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...rest,
    headers: getHeaders(customHeaders, !isFormData)
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    const hadToken = Boolean(localStorage.getItem('lensbite_token'));
    if (hadToken) {
      localStorage.removeItem('lensbite_token');
      window.dispatchEvent(
        new CustomEvent('lensbite:session-expired', {
          detail: { message: data.error || 'Session expired. Please sign in again.' }
        })
      );
    }
    const err = new Error(data.error || 'Authentication required');
    err.status = 401;
    err.code = data.code || 'UNAUTHORIZED';
    throw err;
  }

  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code || null;
    err.details = data.details || null;
    throw err;
  }

  return data;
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
    register(data) {
      return apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    login(email, password) {
      return apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    },
    me() {
      return apiFetch('/auth/me');
    },
    deleteAccount() {
      return apiFetch('/auth/account', {
        method: 'DELETE'
      });
    }
  },

  profile: {
    get() {
      return apiFetch('/profile');
    },
    update(data) {
      return apiFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    }
  },

  foods: {
    search(query, category) {
      const params = new URLSearchParams();
      if (query) params.append('search', query);
      if (category) params.append('category', category);
      return apiFetch(`/foods?${params.toString()}`);
    },
    scanStatus() {
      return apiFetch('/foods/scan-status');
    },
    scanImage(formData) {
      return apiFetch('/foods/scan', {
        method: 'POST',
        isFormData: true,
        body: formData
      });
    },
    lookupBarcode(barcode) {
      return apiFetch('/foods/barcode', {
        method: 'POST',
        body: JSON.stringify({ barcode })
      });
    },
    parseVoice(transcript) {
      return apiFetch('/foods/voice', {
        method: 'POST',
        body: JSON.stringify({ transcript })
      });
    }
  },

  meals: {
    list(params = {}) {
      const q = new URLSearchParams(params).toString();
      return apiFetch(`/meals?${q}`);
    },
    async create(mealData) {
      try {
        return await apiFetch('/meals', {
          method: 'POST',
          body: JSON.stringify(mealData)
        });
      } catch (err) {
        if (!navigator.onLine) {
          queueOfflineAction({ type: 'LOG_MEAL', data: mealData });
          return { offline: true, message: 'Saved to offline queue. Will sync automatically.' };
        }
        throw err;
      }
    },
    update(id, mealData) {
      return apiFetch(`/meals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(mealData)
      });
    },
    delete(id) {
      return apiFetch(`/meals/${id}`, {
        method: 'DELETE'
      });
    }
  },

  nutrition: {
    daily(date) {
      const q = date ? `?date=${date}` : '';
      return apiFetch(`/nutrition/daily${q}`);
    },
    weekly() {
      return apiFetch('/nutrition/weekly');
    },
    monthly() {
      return apiFetch('/nutrition/monthly');
    }
  },

  hydration: {
    get(date) {
      const q = date ? `?date=${date}` : '';
      return apiFetch(`/hydration${q}`);
    },
    async log(data) {
      try {
        return await apiFetch('/hydration', {
          method: 'POST',
          body: JSON.stringify(data)
        });
      } catch (err) {
        if (!navigator.onLine) {
          queueOfflineAction({ type: 'LOG_HYDRATION', data });
          return { offline: true, message: 'Saved to offline queue' };
        }
        throw err;
      }
    },
    update(id, data) {
      return apiFetch(`/hydration/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    delete(id) {
      return apiFetch(`/hydration/${id}`, {
        method: 'DELETE'
      });
    }
  },

  fasting: {
    get() {
      return apiFetch('/fasting');
    },
    start(schedule_type, target_hours) {
      return apiFetch('/fasting/start', {
        method: 'POST',
        body: JSON.stringify({ schedule_type, target_hours })
      });
    },
    end() {
      return apiFetch('/fasting/end', {
        method: 'POST'
      });
    },
    update(id, data) {
      return apiFetch(`/fasting/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    delete(id) {
      return apiFetch(`/fasting/${id}`, {
        method: 'DELETE'
      });
    }
  },

  recipes: {
    list(params = {}) {
      const q = new URLSearchParams(params).toString();
      return apiFetch(`/recipes?${q}`);
    },
    create(data) {
      return apiFetch('/recipes', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    update(id, data) {
      return apiFetch(`/recipes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    delete(id) {
      return apiFetch(`/recipes/${id}`, {
        method: 'DELETE'
      });
    },
    calculate(ingredients) {
      return apiFetch('/recipes/calculate', {
        method: 'POST',
        body: JSON.stringify({ ingredients })
      });
    },
    toggleBookmark(id) {
      return apiFetch(`/recipes/${id}/bookmark`, {
        method: 'POST'
      });
    }
  },

  reports: {
    summary() {
      return apiFetch('/reports/summary');
    }
  }
};
