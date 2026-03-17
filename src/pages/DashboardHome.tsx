import React from 'react';
import { useApp } from '../AppContext';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Users, 
  AlertTriangle, 
  ShoppingCart,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const StatCard: React.FC<{ 
  title: string; 
  value: string | number; 
  icon: React.ElementType; 
  trend?: string; 
  trendType?: 'up' | 'down';
  color: string;
}> = ({ title, value, icon: Icon, trend, trendType, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-2xl", color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          trendType === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
        )}>
          {trendType === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </div>
      )}
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold mb-1">{title}</h3>
    <p className="text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
  </div>
);

export const DashboardHome: React.FC = () => {
  const { products, invoices, suppliers, darkMode } = useApp();

  const salesInvoices = invoices.filter(i => i.type === 'Sale');
  const purchaseInvoices = invoices.filter(i => i.type === 'Purchase');

  const totalSales = salesInvoices.reduce((sum, i) => sum + i.total, 0);
  const totalPurchases = purchaseInvoices.reduce((sum, i) => sum + i.total, 0);
  const lowStockCount = products.filter(p => p.stock <= (p.minStock || 5)).length;

  // Prepare chart data (last 7 days)
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const chartData = last7Days.map(date => {
    const daySales = salesInvoices
      .filter(i => i.date.startsWith(date))
      .reduce((sum, i) => sum + i.total, 0);
    const dayPurchases = purchaseInvoices
      .filter(i => i.date.startsWith(date))
      .reduce((sum, i) => sum + i.total, 0);
    
    return {
      name: new Date(date).toLocaleDateString('ar-EG', { weekday: 'short' }),
      sales: daySales,
      purchases: dayPurchases
    };
  });

  // Best selling products
  const productSalesMap: Record<string, { name: string, qty: number }> = {};
  salesInvoices.forEach(inv => {
    inv.items.forEach(item => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { name: item.productName, qty: 0 };
      }
      productSalesMap[item.productId].qty += item.quantity;
    });
  });

  const bestSellers = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Category distribution
  const categories: Record<string, number> = {};
  products.forEach(p => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });
  const categoryData = Object.entries(categories).map(([name, value]) => ({ name, value }));

  const COLORS = ['#1e293b', '#10b981', '#64748b', '#ef4444', '#475569'];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="إجمالي المبيعات" 
          value={`${totalSales.toLocaleString()} ج.م`} 
          icon={TrendingUp} 
          trend="+12%" 
          trendType="up"
          color="bg-sky-500"
        />
        <StatCard 
          title="إجمالي المشتريات" 
          value={`${totalPurchases.toLocaleString()} ج.م`} 
          icon={TrendingDown} 
          trend="+5%" 
          trendType="up"
          color="bg-sky-400"
        />
        <StatCard 
          title="عدد المنتجات" 
          value={products.length} 
          icon={Package} 
          color="bg-emerald-600"
        />
        <StatCard 
          title="تنبيهات المخزون" 
          value={lowStockCount} 
          icon={AlertTriangle} 
          trend={lowStockCount > 0 ? "تحتاج انتباه" : "مستقر"}
          trendType={lowStockCount > 0 ? "down" : "up"}
          color="bg-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Sales Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">حركة المبيعات والمشتريات</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-sky-500 rounded-full"></div>
                <span className="text-xs text-slate-500">المبيعات</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-slate-400 rounded-full"></div>
                <span className="text-xs text-slate-500">المشتريات</span>
              </div>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#1e293b" : "#f1f5f9"} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    backgroundColor: darkMode ? '#0f172a' : '#fff',
                    color: darkMode ? '#fff' : '#000'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#0ea5e9" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="purchases" 
                  stroke="#94a3b8" 
                  strokeWidth={3}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-8">توزيع الفئات</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {categoryData.map((cat, idx) => (
              <div key={cat.name} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="text-sm text-slate-600 dark:text-slate-400">{cat.name}</span>
                </div>
                <span className="text-sm font-bold dark:text-white">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Best Sellers & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">أفضل المنتجات مبيعاً</h3>
          <div className="space-y-4">
            {bestSellers.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white">{item.name}</p>
                    <p className="text-xs text-slate-400">تم بيع {item.qty} قطعة</p>
                  </div>
                </div>
                <div className="text-slate-600 font-bold">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
            ))}
            {bestSellers.length === 0 && <p className="text-center text-slate-400 py-10">لا توجد بيانات مبيعات بعد</p>}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">حالة المخزون</h3>
          <div className="space-y-6">
            {products.slice(0, 5).map(p => (
              <div key={p.id} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-300">{p.name}</span>
                  <span className="text-slate-400">{p.stock} / 200</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((p.stock / 200) * 100, 100)}%` }}
                    className={cn(
                      "h-full rounded-full",
                      p.stock < 10 ? "bg-red-500" : "bg-sky-500"
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
