import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, Invoice, Supplier, ActivityLog, ActivityType, AppNotification } from './types';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  products: Product[];
  invoices: Invoice[];
  suppliers: Supplier[];
  activityLogs: ActivityLog[];
  notifications: AppNotification[];
  isLoading: boolean;
  dbLoaded: boolean;
  isSyncing: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  saveData: () => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (supplier: Supplier) => void;
  deleteSupplier: (id: string) => void;
  addInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  addActivity: (type: ActivityType, details: string) => void;
  addNotification: (type: AppNotification['type'], message: string) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dbLoaded, setDbLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('electro_dark') === 'true');

  // Load data from Google Sheets when user logs in
  useEffect(() => {
    if (user && !dbLoaded) {
      fetchData();
    }
  }, [user, dbLoaded]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/data');
      if (!response.ok) throw new Error('Failed to fetch data');
      const data = await response.json();
      setProducts(data.products || []);
      setSuppliers(data.suppliers || []);
      setInvoices(data.invoices || []);
      setActivityLogs(data.activityLogs || []);
      setDbLoaded(true);
      addNotification('success', 'تم تحميل البيانات من Google Sheets');
    } catch (error) {
      console.error('Error loading data:', error);
      addNotification('error', 'فشل تحميل البيانات من Google Sheets. تأكد من إعداد المتغيرات البيئية.');
    } finally {
      setIsLoading(false);
    }
  };

  const syncCollection = async (type: string, data: any[]) => {
    setIsSyncing(true);
    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data })
      });
      if (!response.ok) throw new Error('Sync failed');
    } catch (error) {
      console.error(`Sync error for ${type}:`, error);
      addNotification('error', `فشل مزامنة ${type} مع Google Sheets`);
    } finally {
      setIsSyncing(false);
    }
  };

  // Debounced sync for products
  useEffect(() => {
    if (!dbLoaded) return;
    const timer = setTimeout(() => {
      syncCollection('Products', products);
    }, 2000);
    return () => clearTimeout(timer);
  }, [products]);

  // Debounced sync for suppliers
  useEffect(() => {
    if (!dbLoaded) return;
    const timer = setTimeout(() => {
      syncCollection('Suppliers', suppliers);
    }, 2000);
    return () => clearTimeout(timer);
  }, [suppliers]);

  // Debounced sync for invoices
  useEffect(() => {
    if (!dbLoaded) return;
    const timer = setTimeout(() => {
      syncCollection('Invoices', invoices);
    }, 2000);
    return () => clearTimeout(timer);
  }, [invoices]);

  // Debounced sync for activity logs
  useEffect(() => {
    if (!dbLoaded) return;
    const timer = setTimeout(() => {
      syncCollection('ActivityLogs', activityLogs);
    }, 2000);
    return () => clearTimeout(timer);
  }, [activityLogs]);

  useEffect(() => {
    const savedUser = localStorage.getItem('electro_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    localStorage.setItem('electro_dark', (!darkMode).toString());
  };

  const addNotification = (type: AppNotification['type'], message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [{ id, type, message, timestamp: new Date().toISOString() }, ...prev].slice(0, 5));
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const addActivity = (type: ActivityType, details: string) => {
    if (!user) return;
    const log: ActivityLog = {
      id: Date.now().toString(),
      userId: user.id,
      username: user.username,
      type,
      details,
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const saveData = () => {
    window.open('https://docs.google.com/spreadsheets/d/1mdpW-Zt_f5nw1tRMwDv3eunCzyzZ_TmTtandT6sTSZg/edit?usp=sharing', '_blank');
    addNotification('info', 'تم فتح رابط Google Sheets');
  };

  const addProduct = (p: Product) => {
    if (products.some(item => item.code === p.code)) {
      addNotification('error', 'كود المنتج موجود مسبقاً');
      return;
    }
    setProducts(prev => [...prev, p]);
    addActivity('PRODUCT_ADD', `إضافة منتج: ${p.name}`);
    addNotification('success', 'تمت إضافة المنتج');
  };

  const updateProduct = (p: Product) => {
    setProducts(prev => prev.map(item => item.id === p.id ? p : item));
    addActivity('PRODUCT_UPDATE', `تعديل منتج: ${p.name}`);
  };

  const deleteProduct = (id: string) => {
    const p = products.find(item => item.id === id);
    setProducts(prev => prev.filter(item => item.id !== id));
    addActivity('PRODUCT_DELETE', `حذف منتج: ${p?.name}`);
  };

  const addSupplier = (s: Supplier) => {
    setSuppliers(prev => [...prev, s]);
  };

  const updateSupplier = (s: Supplier) => {
    setSuppliers(prev => prev.map(item => item.id === s.id ? s : item));
  };

  const deleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(item => item.id !== id));
  };
  
  const addInvoice = (inv: Invoice) => {
    setInvoices(prev => [inv, ...prev]);

    // Update stock
    setProducts(prev => prev.map(p => {
      const item = inv.items.find(i => i.productId === p.id);
      if (item) {
        return {
          ...p,
          stock: inv.type === 'Sale' ? p.stock - item.quantity : p.stock + item.quantity
        };
      }
      return p;
    }));

    addActivity('INVOICE_CREATE', `إنشاء فاتورة ${inv.type === 'Sale' ? 'بيع' : 'شراء'}: ${inv.invoiceNumber}`);
    addNotification('success', 'تم حفظ الفاتورة وتحديث المخزون');
  };

  const deleteInvoice = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    setInvoices(prev => prev.filter(i => i.id !== id));
    addActivity('INVOICE_DELETE', `حذف فاتورة: ${inv?.invoiceNumber}`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('electro_user');
    addActivity('LOGIN', 'تسجيل خروج');
  };

  return (
    <AppContext.Provider value={{
      user, setUser, products, invoices, suppliers, activityLogs, notifications,
      isLoading, dbLoaded, isSyncing, darkMode, toggleDarkMode,
      saveData, addProduct, updateProduct, deleteProduct, 
      addSupplier, updateSupplier, deleteSupplier, addInvoice, deleteInvoice,
      addActivity, addNotification, logout
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
