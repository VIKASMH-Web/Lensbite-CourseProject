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
  const [user, setUser] = useState(DEFAULT_USER);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState({ syncing: false, pending: 0 });
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);
    const handleSessionExpired = () => {
      setSessionExpired(true);
      setUser(DEFAULT_USER);
      setProfile(DEFAULT_PROFILE);
      setGoals(DEFAULT_GOALS);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('lensbite:session-expired', handleSessionExpired);

    checkUser();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('lensbite:session-expired', handleSessionExpired);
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
        setSessionExpired(false);
      }
    } catch (err) {
      if (err?.status === 401) {
        setUser(DEFAULT_USER);
        setProfile(DEFAULT_PROFILE);
        setGoals(DEFAULT_GOALS);
      } else {
        console.info('Using active demo profile (backend offline or unreachable)');
      }
    }
  };

  const login = async (email, password) => {
    const res = await api.auth.login(email, password);
    localStorage.setItem('lensbite_token', res.token);
    setSessionExpired(false);
    setUser(res.user);
    await checkUser();
    return res;
  };

  const loginDemoUser = async () => {
    localStorage.removeItem('lensbite_token');
    setSessionExpired(false);
    setUser(DEFAULT_USER);
    setProfile(DEFAULT_PROFILE);
    setGoals(DEFAULT_GOALS);
    await checkUser();
    return { user: DEFAULT_USER };
  };

  const register = async (userData) => {
    const res = await api.auth.register(userData);
    localStorage.setItem('lensbite_token', res.token);
    setSessionExpired(false);
    setUser(res.user);
    await checkUser();
    return res;
  };

  const logout = () => {
    localStorage.removeItem('lensbite_token');
    setSessionExpired(false);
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
      sessionExpired,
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
