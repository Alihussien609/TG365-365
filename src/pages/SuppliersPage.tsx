import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Users, Phone, Mail, MapPin, Package } from 'lucide-react';
import { useApp } from '../AppContext';
import { Supplier } from '../types';

export const SuppliersPage: React.FC = () => {
  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useApp();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const filteredSuppliers = suppliers.filter(s => 
    s.companyName.toLowerCase().includes(search.toLowerCase()) || 
    s.contactPerson.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const supplierData: Supplier = {
      id: editingSupplier?.id || Date.now().toString(),
      companyName: formData.get('companyName') as string,
      contactPerson: formData.get('contactPerson') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      address: formData.get('address') as string,
      suppliedProducts: formData.get('suppliedProducts') as string,
      paymentTerms: formData.get('paymentTerms') as string,
    };

    if (editingSupplier) {
      updateSupplier(supplierData);
    } else {
      addSupplier(supplierData);
    }
    setIsModalOpen(false);
    setEditingSupplier(null);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text"
            placeholder="البحث عن مورد أو جهة اتصال..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-12 pl-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none"
          />
        </div>
        
        <button 
          onClick={() => {
            setEditingSupplier(null);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-sky-500 text-white rounded-2xl font-bold shadow-lg shadow-sky-100 hover:bg-sky-600 transition-all"
        >
          <Plus className="w-5 h-5" /> إضافة مورد جديد
        </button>
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredSuppliers.map(supplier => (
          <div key={supplier.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setEditingSupplier(supplier);
                    setIsModalOpen(true);
                  }}
                  className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => deleteSupplier(supplier.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold text-slate-800 mb-1">{supplier.companyName}</h3>
            <p className="text-sm text-slate-500 mb-4 font-medium">{supplier.contactPerson}</p>

            <div className="space-y-3 border-t border-slate-50 pt-4">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{supplier.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{supplier.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{supplier.address}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Package className="w-4 h-4 text-slate-400" />
                <span>المنتجات: {supplier.suppliedProducts}</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-50 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">شروط الدفع</span>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold">
                {supplier.paymentTerms}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredSuppliers.length === 0 && (
        <div className="py-20 text-center">
          <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400">لم يتم العثور على موردين</p>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="bg-sky-400 p-6 text-white">
              <h3 className="text-xl font-bold">{editingSupplier ? 'تعديل مورد' : 'إضافة مورد جديد'}</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-sm font-bold text-slate-700">اسم الشركة</label>
                  <input name="companyName" defaultValue={editingSupplier?.companyName} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">جهة الاتصال</label>
                  <input name="contactPerson" defaultValue={editingSupplier?.contactPerson} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">رقم الهاتف</label>
                  <input name="phone" defaultValue={editingSupplier?.phone} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-sm font-bold text-slate-700">البريد الإلكتروني</label>
                  <input name="email" type="email" defaultValue={editingSupplier?.email} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-sm font-bold text-slate-700">العنوان</label>
                  <input name="address" defaultValue={editingSupplier?.address} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">المنتجات الموردة</label>
                  <input name="suppliedProducts" defaultValue={editingSupplier?.suppliedProducts} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">شروط الدفع</label>
                  <input name="paymentTerms" defaultValue={editingSupplier?.paymentTerms} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-sky-500 text-white font-bold py-3 rounded-xl hover:bg-sky-600 transition-all">حفظ</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
