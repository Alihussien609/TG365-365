import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { History, Search, User, Calendar, Clock, Tag, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export const ActivityLogPage: React.FC = () => {
  const { activityLogs } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = activityLogs.filter(log => 
    log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getIcon = (type: string) => {
    if (type.includes('ADD')) return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    if (type.includes('DELETE')) return <AlertCircle className="w-4 h-4 text-red-500" />;
    if (type.includes('UPDATE')) return <Info className="w-4 h-4 text-blue-500" />;
    return <Tag className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="بحث في السجلات..."
            className="w-full pr-10 pl-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredLogs.map((log) => (
            <div key={log.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {getIcon(log.type)}
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white">{log.details}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <User className="w-3 h-3" />
                      <span>{log.username}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Tag className="w-3 h-3" />
                      <span>{log.type}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(log.timestamp).toLocaleDateString('ar-EG')}</span>
                </div>
                <div className="w-px h-3 bg-slate-200 dark:bg-slate-700"></div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(log.timestamp).toLocaleTimeString('ar-EG')}</span>
                </div>
              </div>
            </div>
          ))}
          {filteredLogs.length === 0 && (
            <div className="py-20 text-center">
              <History className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400">لا توجد سجلات نشاط مطابقة</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
