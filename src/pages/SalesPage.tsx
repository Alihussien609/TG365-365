import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Search, Trash2, ShoppingCart, Package, User, Calendar, Hash, Tag, FileText, Percent } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Invoice, InvoiceItem, Product } from '../types';
import { cn } from '../lib/utils';

export const SalesPage: React.FC = () => {
  const { products, addInvoice, user, addNotification } = useApp();
  const [invoiceNumber, setInvoiceNumber] = useState(`SLS-${Date.now().toString().slice(-6)}`);
  const [customerName, setCustomerName] = useState('عميل نقدي');
  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [discount, setDiscount] = useState(0);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      addNotification('error', 'المنتج غير متوفر في المخزون');
      return;
    }
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        addNotification('warning', 'الكمية المطلوبة تتجاوز المتاح في المخزون');
        return;
      }
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        price: product.salePrice,
        total: product.salePrice
      }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, qty: number) => {
    const product = products.find(p => p.id === productId);
    if (!product || qty <= 0) return;
    if (qty > product.stock) {
      addNotification('warning', 'الكمية المطلوبة تتجاوز المتاح في المخزون');
      return;
    }
    setCart(cart.map(item => 
      item.productId === productId 
        ? { ...item, quantity: qty, total: qty * item.price }
        : item
    ));
  };

  const calculateSubtotal = () => cart.reduce((sum, item) => sum + item.total, 0);
  const calculateTotal = () => calculateSubtotal() - discount;

  const handleSaveInvoice = () => {
    if (cart.length === 0) {
      addNotification('error', 'الفاتورة فارغة');
      return;
    }

    const subtotal = calculateSubtotal();
    const total = calculateTotal();

    const invoice: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
      invoiceNumber,
      type: 'Sale',
      date: new Date().toISOString(),
      entityId: 'customer',
      entityName: customerName,
      items: cart,
      subtotal,
      discount,
      total,
      sellerId: user?.id || 'system'
    };

    addInvoice(invoice);
    setCart([]);
    setCustomerName('عميل نقدي');
    setDiscount(0);
    setInvoiceNumber(`SLS-${Date.now().toString().slice(-6)}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-bold text-slate-600 dark:text-slate-400">رقم الفاتورة:</span>
            <span className="text-sm font-mono dark:text-white">{invoiceNumber}</span>
          </div>
          <div className="w-px h-4 bg-slate-200 dark:bg-slate-800"></div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-bold text-slate-600 dark:text-slate-400">التاريخ:</span>
            <span className="text-sm dark:text-white">{new Date().toLocaleDateString('ar-EG')}</span>
          </div>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => window.print()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 px-6 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            طباعة الفاتورة
          </button>
          <button
            onClick={handleSaveInvoice}
            className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-sky-100 dark:shadow-none flex items-center gap-2"
          >
            <ShoppingCart className="w-5 h-5" />
            إتمام عملية البيع
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Product Selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="ابحث عن منتج بالاسم أو الكود..."
                  className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none dark:text-white"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={product.stock <= 0}
                  className={cn(
                    "flex flex-col p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-slate-400 transition-all text-right group relative",
                    product.stock <= 0 && "opacity-50 grayscale cursor-not-allowed"
                  )}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-slate-100 transition-colors">
                      <Package className="w-5 h-5 text-slate-600" />
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-1 rounded-full",
                      product.stock > 10 ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                    )}>
                      متاح: {product.stock}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 dark:text-white truncate w-full">{product.name}</h4>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-slate-400 font-mono">{product.code}</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{product.salePrice} ج.م</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cart & Customer */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 dark:text-white">
              <User className="w-5 h-5 text-slate-600" />
              بيانات العميل
            </h3>
            <input
              type="text"
              placeholder="اسم العميل..."
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none dark:text-white"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[450px]">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 dark:text-white">
              <ShoppingCart className="w-5 h-5 text-slate-600" />
              سلة المبيعات
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {cart.map(item => (
                <div key={item.productId} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-sm text-slate-800 dark:text-white">{item.productName}</span>
                    <button onClick={() => removeFromCart(item.productId)} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        className="w-16 px-2 py-1 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                      />
                      <span className="text-xs text-slate-400">× {item.price}</span>
                    </div>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{item.total} ج.م</span>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
                  <ShoppingCart className="w-12 h-12 mb-2" />
                  <p>السلة فارغة</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">المجموع:</span>
                <span className="font-bold text-slate-800 dark:text-white">{calculateSubtotal()} ج.م</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Percent className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-400">الخصم:</span>
                </div>
                <input
                  type="number"
                  className="w-24 px-2 py-1 text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white font-bold"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                />
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-white">الإجمالي:</span>
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{calculateTotal()} ج.م</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
