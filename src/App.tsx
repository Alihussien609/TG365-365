import React, { useState } from 'react';
import { AppProvider, useApp } from './AppContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './components/DashboardLayout';
import { DashboardHome } from './pages/DashboardHome';
import { InventoryPage } from './pages/InventoryPage';
import { SalesPage } from './pages/SalesPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { SuppliersPage } from './pages/SuppliersPage';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { SettingsPage } from './pages/SettingsPage';

const MainApp = () => {
  const { user, dbLoaded, isLoading } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user) {
    return <LoginPage />;
  }

  if (!dbLoaded || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 font-bold">جاري تحميل البيانات من Google Sheets...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <DashboardHome />}
      {activeTab === 'inventory' && <InventoryPage />}
      {activeTab === 'sales' && <SalesPage />}
      {activeTab === 'purchases' && <PurchasesPage />}
      {activeTab === 'invoices' && <InvoicesPage />}
      {activeTab === 'suppliers' && <SuppliersPage />}
      {activeTab === 'activity' && <ActivityLogPage />}
      {activeTab === 'settings' && <SettingsPage />}
    </DashboardLayout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
