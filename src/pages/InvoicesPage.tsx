import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Search, FileText, Trash2, Calendar, User, Hash, ArrowUpRight, ArrowDownLeft, Filter, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Invoice } from '../types';
import { cn } from '../lib/utils';

export const InvoicesPage: React.FC = () => {
  const { invoices, deleteInvoice, addNotification } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Sale' | 'Purchase'>('All');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.entityName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || inv.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="بحث برقم الفاتورة أو الاسم..."
              className="w-full pr-10 pl-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none dark:text-white font-bold"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
          >
            <option value="All">الكل</option>
            <option value="Sale">مبيعات</option>
            <option value="Purchase">مشتريات</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">النوع</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">رقم الفاتورة</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">الطرف الآخر</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">التاريخ</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">الإجمالي</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className={cn(
                      "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold",
                      inv.type === 'Sale' 
                        ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" 
                        : "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    )}>
                      {inv.type === 'Sale' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                      {inv.type === 'Sale' ? 'بيع' : 'شراء'}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm dark:text-slate-300">{inv.invoiceNumber}</td>
                  <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">{inv.entityName}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {new Date(inv.date).toLocaleDateString('ar-EG')}
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">{inv.total} ج.م</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setSelectedInvoice(inv)}
                        className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('هل أنت متأكد من حذف هذه الفاتورة؟ لن يتم استرجاع المخزون تلقائياً.')) {
                            deleteInvoice(inv.id);
                            addNotification('warning', 'تم حذف الفاتورة');
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-8 w-full max-w-3xl shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">تفاصيل الفاتورة</h3>
                  <p className="text-slate-400 font-mono">{selectedInvoice.invoiceNumber}</p>
                </div>
                <div className={cn(
                  "px-4 py-2 rounded-xl font-bold",
                  selectedInvoice.type === 'Sale' ? "bg-sky-500 text-white" : "bg-blue-500 text-white"
                )}>
                  {selectedInvoice.type === 'Sale' ? 'فاتورة بيع' : 'فاتورة شراء'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">الطرف الآخر</p>
                  <p className="font-bold text-slate-800 dark:text-white">{selectedInvoice.entityName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">التاريخ</p>
                  <p className="font-bold text-slate-800 dark:text-white">{new Date(selectedInvoice.date).toLocaleString('ar-EG')}</p>
                </div>
              </div>

              <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden mb-8">
                <table className="w-full text-right">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500">المنتج</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500">الكمية</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500">السعر</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {selectedInvoice.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm font-bold dark:text-white">{item.productName}</td>
                        <td className="px-4 py-3 text-sm dark:text-slate-300">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm dark:text-slate-300">{item.price} ج.م</td>
                        <td className="px-4 py-3 text-sm font-bold text-emerald-600 dark:text-emerald-400">{item.total} ج.م</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">المجموع:</span>
                    <span className="font-bold dark:text-white">{selectedInvoice.subtotal} ج.م</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">الخصم:</span>
                    <span className="font-bold text-red-500">-{selectedInvoice.discount} ج.م</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-lg font-bold dark:text-white">الإجمالي النهائي:</span>
                    <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{selectedInvoice.total} ج.م</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex gap-4">
                <button 
                  onClick={() => window.print()}
                  className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 py-4 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                >
                  طباعة
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="flex-1 bg-sky-500 text-white py-4 rounded-xl font-bold hover:bg-sky-600 transition-all"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
