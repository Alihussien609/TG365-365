import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users,
  FileText,
  History,
  Settings, 
  LogOut, 
  Save,
  Zap,
  Moon,
  Sun,
  Bell,
  Truck
} from 'lucide-react';
import { useApp } from '../AppContext';
import { cn } from '../lib/utils';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
  variant?: 'default' | 'danger';
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, active, onClick, variant = 'default' }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-sky-500 text-white shadow-lg shadow-sky-100 dark:shadow-none" 
        : variant === 'danger' 
          ? "text-red-500 hover:bg-red-50" 
          : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-white" : variant === 'danger' ? "text-red-500" : "text-slate-400 group-hover:text-slate-800 dark:group-hover:text-white")} />
    <span className="font-medium">{label}</span>
  </button>
);

export const DashboardLayout: React.FC<{ children: React.ReactNode, activeTab: string, setActiveTab: (tab: string) => void }> = ({ children, activeTab, setActiveTab }) => {
  const { user, logout, darkMode, toggleDarkMode, notifications, isSyncing } = useApp();

  return (
    <div className={cn("flex h-screen overflow-hidden", darkMode ? "bg-slate-950" : "bg-slate-50")}>
      {/* Notifications Toast */}
      <div className="fixed top-4 left-4 z-[100] space-y-2 pointer-events-none">
        {notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className={cn(
              "px-6 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 pointer-events-auto",
              n.type === 'success' && "bg-emerald-600 text-white border-emerald-500",
              n.type === 'error' && "bg-rose-600 text-white border-rose-500",
              n.type === 'info' && "bg-slate-700 text-white border-slate-600",
              n.type === 'warning' && "bg-amber-600 text-white border-amber-500"
            )}
          >
            <Bell className="w-4 h-4" />
            <span className="font-bold text-sm">{n.message}</span>
          </motion.div>
        ))}
      </div>

      {/* Sidebar */}
      <aside className="w-72 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-sky-400 rounded-xl flex items-center justify-center shadow-lg shadow-sky-100 dark:shadow-none">
            <Zap className="w-6 h-6 text-yellow-400" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-slate-800 dark:text-white">ElectroManager</h1>
            <p className="text-xs text-slate-400">إدارة المحل الذكية</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="لوحة التحكم" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={Package} 
            label="المخزون" 
            active={activeTab === 'inventory'} 
            onClick={() => setActiveTab('inventory')} 
          />
          <SidebarItem 
            icon={Truck} 
            label="المشتريات" 
            active={activeTab === 'purchases'} 
            onClick={() => setActiveTab('purchases')} 
          />
          <SidebarItem 
            icon={ShoppingCart} 
            label="نقطة البيع (POS)" 
            active={activeTab === 'sales'} 
            onClick={() => setActiveTab('sales')} 
          />
          <SidebarItem 
            icon={Users} 
            label="الموردين" 
            active={activeTab === 'suppliers'} 
            onClick={() => setActiveTab('suppliers')} 
          />
          <SidebarItem 
            icon={FileText} 
            label="سجل الفواتير" 
            active={activeTab === 'invoices'} 
            onClick={() => setActiveTab('invoices')} 
          />
          <SidebarItem 
            icon={History} 
            label="سجل النشاطات" 
            active={activeTab === 'activity'} 
            onClick={() => setActiveTab('activity')} 
          />
          <SidebarItem 
            icon={Settings} 
            label="الإعدادات" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
        </nav>

        <div className="mt-auto space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between px-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                <span className="text-slate-800 dark:text-white font-bold">{user?.username[0].toUpperCase()}</span>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">{user?.username}</p>
                <p className="text-xs text-slate-400">{user?.role === 'Admin' ? 'مدير النظام' : 'موظف'}</p>
              </div>
            </div>
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <SidebarItem 
            icon={LogOut} 
            label="تسجيل الخروج" 
            variant="danger" 
            onClick={logout} 
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
              {activeTab === 'dashboard' && 'نظرة عامة'}
              {activeTab === 'inventory' && 'إدارة المخزون'}
              {activeTab === 'purchases' && 'إدارة المشتريات'}
              {activeTab === 'sales' && 'نقطة البيع (POS)'}
              {activeTab === 'suppliers' && 'إدارة الموردين'}
              {activeTab === 'invoices' && 'سجل الفواتير'}
              {activeTab === 'activity' && 'سجل النشاطات'}
              {activeTab === 'settings' && 'الإعدادات'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400">مرحباً بك مجدداً في نظام الإدارة</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2">
              {isSyncing ? (
                <>
                  <div className="w-2 h-2 bg-sky-500 rounded-full animate-ping"></div>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">جاري المزامنة...</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">مزامنة سحابية نشطة</span>
                </>
              )}
            </div>
          </div>
        </header>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
};
