import React from 'react';
import { Settings as SettingsIcon, Database, Shield, Info, Download, Save } from 'lucide-react';
import { useApp } from '../AppContext';

export const SettingsPage: React.FC = () => {
  const { user, saveData } = useApp();

  return (
    <div className="max-w-4xl space-y-8">
      {/* Profile Section */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-sky-100 dark:bg-sky-900/30 rounded-2xl text-sky-600 dark:text-sky-400">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">إعدادات الحساب</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-500">اسم المستخدم</label>
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium">
              {user?.username}
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-500">الصلاحية</label>
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium">
              {user?.role === 'Admin' ? 'مدير النظام' : 'موظف'}
            </div>
          </div>
        </div>
      </div>

      {/* Database Section */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-sky-100 dark:bg-sky-900/30 rounded-2xl text-sky-600 dark:text-sky-400">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">قاعدة البيانات (Excel)</h3>
        </div>
        
        <div className="space-y-6">
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">الملف الحالي</p>
            <p className="text-sm text-slate-500 font-mono">{localStorage.getItem('electro_excel_name')}</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <a 
              href="https://docs.google.com/spreadsheets/d/1mdpW-Zt_f5nw1tRMwDv3eunCzyzZ_TmTtandT6sTSZg/edit?usp=sharing"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-sky-100 dark:shadow-none flex items-center gap-2"
            >
              <Database className="w-4 h-4" />
              فتح قاعدة البيانات (Google Sheets)
            </a>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-sky-100 dark:bg-sky-900/30 rounded-2xl text-sky-600 dark:text-sky-400">
            <Info className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">حول النظام</h3>
        </div>
        
        <div className="space-y-4 text-slate-600 dark:text-slate-400">
          <p>نظام ElectroManager هو حل متكامل لإدارة محلات الأدوات الكهربائية، مصمم ليعمل بالكامل بدون إنترنت لضمان استمرارية العمل في جميع الظروف.</p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">الإصدار</p>
              <p className="font-bold text-slate-800 dark:text-white">1.0.0 Stable</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">المطور</p>
              <p className="font-bold text-slate-800 dark:text-white">Eng. Ali Hussien</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
