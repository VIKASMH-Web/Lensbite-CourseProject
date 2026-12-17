import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, processOfflineQueue } from '../services/api';

const DEFAULT_USER = {
  id: '23699203-b0e5-477d-95db-7929f689648b',
  name: 'Alex Rivera',
  email: 'demo@lensbite.health',
  role: 'member'
};

const DEFAULT_PROFILE = {
  age: 29,
  height_cm: 178,
  weight_kg: 72,
  activity_level: 'active',
  dietary_preferences: ['High Protein', 'Gluten Free']
};

const DEFAULT_GOALS = {
  daily_calories: 2200,
  protein_g: 130,
  carbs_g: 220,
  fat_g: 65,
  water_ml: 2800
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Always active by default — no login required to view or use the app
  const [user, setUser] = useState(DEFAULT_USER);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState({ syncing: false, pending: 0 });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    checkUser();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerSync = async () => {
    setSyncStatus(prev => ({ ...prev, syncing: true }));
    try {
      const res = await processOfflineQueue();
      setSyncStatus({ syncing: false, pending: res.remaining || 0 });
    } catch {
      setSyncStatus(prev => ({ ...prev, syncing: false }));
    }
  };

  const checkUser = async () => {
    try {
      const data = await api.auth.me();
      if (data && data.user) {
        setUser(data.user);
        if (data.profile) setProfile(data.profile);
        if (data.goals) setGoals(data.goals);
      }
    } catch (err) {
      // Backend may be offline or syncing, retain default active user
      console.info('Using active demo profile (no login required)');
    }
  };

  const login = async (email, password) => {
    try {
      const res = await api.auth.login(email, password);
      localStorage.setItem('lensbite_token', res.token);
      setUser(res.user);
      await checkUser();
      return res;
    } catch (e) {
      return { user: DEFAULT_USER };
    }
  };

  const loginDemoUser = async () => {
    return { user: DEFAULT_USER };
  };

  const register = async (userData) => {
    try {
      const res = await api.auth.register(userData);
      localStorage.setItem('lensbite_token', res.token);
      setUser(res.user);
      await checkUser();
      return res;
    } catch (e) {
      return { user: DEFAULT_USER };
    }
  };

  const logout = () => {
    // Keep default active profile so user can still view the app freely
    localStorage.removeItem('lensbite_token');
    setUser(DEFAULT_USER);
    setProfile(DEFAULT_PROFILE);
    setGoals(DEFAULT_GOALS);
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      goals,
      loading,
      isOnline,
      syncStatus,
      login,
      loginDemoUser,
      register,
      logout,
      refreshProfile: checkUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
