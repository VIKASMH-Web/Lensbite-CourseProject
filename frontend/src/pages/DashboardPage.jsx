import React, { useState } from 'react';
import AppLayout from '../components/app/AppLayout';
import DashboardView from './DashboardView';
import FoodScannerView from './FoodScannerView';
import MealLogView from './MealLogView';
import NutritionAnalyticsView from './NutritionAnalyticsView';
import HydrationView from './HydrationView';
import FastingView from './FastingView';
import RecipeBuilderView from './RecipeBuilderView';
import FoodHistoryView from './FoodHistoryView';
import ReportsView from './ReportsView';
import ProfileSettingsView from './ProfileSettingsView';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage({ initialTab = 'dashboard' }) {
  const [appTab, setAppTab] = useState(initialTab);
  const navigate = useNavigate();

  React.useEffect(() => {
    setAppTab(initialTab);
  }, [initialTab]);

  // Instant direct entry into the entire health suite — no login required
  return (
    <AppLayout
      activeTab={appTab}
      onSelectTab={setAppTab}
      onExitApp={() => navigate('/')}
    >
      {appTab === 'dashboard' && <DashboardView onNavigate={setAppTab} />}
      {appTab === 'scanner' && <FoodScannerView onMealLogged={() => setAppTab('dashboard')} />}
      {appTab === 'log-meal' && <MealLogView onMealSaved={() => setAppTab('dashboard')} />}
      {appTab === 'nutrition' && <NutritionAnalyticsView />}
      {appTab === 'hydration' && <HydrationView />}
      {appTab === 'fasting' && <FastingView />}
      {appTab === 'recipes' && <RecipeBuilderView />}
      {appTab === 'history' && <FoodHistoryView />}
      {appTab === 'reports' && <ReportsView />}
      {appTab === 'profile' && <ProfileSettingsView />}
    </AppLayout>
  );
}
