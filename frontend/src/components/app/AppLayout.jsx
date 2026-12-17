import React, { useState } from 'react';
import {
  LayoutDashboard,
  Camera,
  PlusCircle,
  BarChart3,
  Droplet,
  Timer,
  ChefHat,
  History,
  FileText,
  User,
  Settings,
  LogOut,
  Leaf,
  Wifi,
  WifiOff,
  RefreshCw,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'scanner', label: 'AI Food Scanner', icon: Camera, badge: 'AI' },
  { id: 'log-meal', label: 'Log Meal', icon: PlusCircle },
  { id: 'nutrition', label: 'Nutrition & Trends', icon: BarChart3 },
  { id: 'hydration', label: 'Hydration', icon: Droplet },
  { id: 'fasting', label: 'Fasting Tracker', icon: Timer },
  { id: 'recipes', label: 'Recipe Builder', icon: ChefHat },
  { id: 'history', label: 'Food History', icon: History },
  { id: 'reports', label: 'PDF Reports', icon: FileText },
  { id: 'profile', label: 'Profile & Goals', icon: User },
];

export default function AppLayout({ activeTab, onSelectTab, onExitApp, children }) {
  const { user, profile, logout, isOnline, syncStatus } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-brand-lightMint/50 flex">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex w-64 bg-brand-forest text-white flex-col justify-between p-4 shrink-0 shadow-xl">
        <div className="space-y-6">
          {/* Brand header */}
          <div className="flex items-center justify-between px-2 pt-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-fresh flex items-center justify-center text-brand-forest shadow-md">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white">LensBite</span>
                <span className="block text-[9px] uppercase tracking-wider text-brand-mint font-semibold">
                  Health Suite
                </span>
              </div>
            </div>
          </div>

          {/* Sync indicator */}
          <div className="px-2">
            <div className={`p-2 rounded-xl text-[11px] font-mono flex items-center justify-between border ${
              isOnline ? 'bg-brand-primary/40 border-brand-fresh/30 text-brand-mint' : 'bg-amber-900/40 border-amber-500/40 text-amber-200'
            }`}>
              <div className="flex items-center gap-1.5">
                {isOnline ? <Wifi className="w-3.5 h-3.5 text-brand-fresh" /> : <WifiOff className="w-3.5 h-3.5 text-amber-400" />}
                <span>{isOnline ? 'Online Synced' : 'Offline Mode'}</span>
              </div>
              {syncStatus.syncing && <RefreshCw className="w-3 h-3 animate-spin text-brand-mint" />}
            </div>
          </div>

          {/* Nav List */}
          <nav className="space-y-1">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-fresh text-white shadow-md shadow-brand-fresh/20'
                      : 'text-brand-mint/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/30 font-mono text-brand-mint">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile & Exit */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-xs uppercase border border-brand-mint/40">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <div className="text-xs font-bold text-white truncate">{user?.name || 'User'}</div>
              <div className="text-[10px] text-brand-mint/70 truncate">{user?.email}</div>
            </div>
          </div>

          <div className="pt-1">
            <button
              onClick={onExitApp}
              className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white font-medium transition-colors text-center flex items-center justify-center gap-1.5"
            >
              <Leaf className="w-3.5 h-3.5 text-brand-fresh" />
              <span>Back to Website</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-700 hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-brand-forest capitalize">
                {NAV_ITEMS.find(n => n.id === activeTab)?.label || 'LensBite App'}
              </h1>
              <p className="text-xs text-brand-secondaryText">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectTab('scanner')}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-forest text-white text-xs font-semibold hover:bg-brand-primary transition-colors shadow-sm"
            >
              <Camera className="w-3.5 h-3.5 text-brand-fresh" />
              Scan Meal
            </button>
            <button
              onClick={() => onSelectTab('log-meal')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-fresh text-white text-xs font-semibold hover:bg-brand-primary transition-colors shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Log Meal
            </button>
          </div>
        </header>

        {/* View Content */}
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative w-72 bg-brand-forest text-white p-6 flex flex-col justify-between h-full z-10 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <span className="text-xl font-extrabold text-white">LensBite</span>
                <button onClick={() => setMobileSidebarOpen(false)} className="p-1 rounded-lg text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5 mt-6">
                {NAV_ITEMS.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { onSelectTab(item.id); setMobileSidebarOpen(false); }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold ${
                        isActive ? 'bg-brand-fresh text-white' : 'text-brand-mint/80 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-white/10">
              <button
                onClick={() => { onExitApp(); setMobileSidebarOpen(false); }}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center justify-center gap-2"
              >
                <Leaf className="w-4 h-4 text-brand-fresh" />
                <span>Back to Website</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

