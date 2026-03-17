import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, User as UserIcon, Lock, Zap, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../AppContext';
import { HARDCODED_USERS } from '../authConfig';

export const LoginPage: React.FC = () => {
  const { setUser } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Trim and normalize inputs
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedPassword = password.trim();

    const foundUser = HARDCODED_USERS.find(u => 
      u.username.trim().toLowerCase() === normalizedUsername && 
      u.password === normalizedPassword
    );

    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('electro_user', JSON.stringify(foundUser));
      setError('');
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100"
      >
        <div className="bg-sky-400 p-8 text-white text-center relative overflow-hidden">
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl backdrop-blur-sm mb-4">
              <Zap className="w-8 h-8 text-yellow-400" fill="currentColor" />
            </div>
            <h1 className="text-3xl font-bold font-display">ElectroManager</h1>
            <p className="text-slate-300 mt-2">نظام إدارة الأدوات الكهربائية</p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        </div>

        <div className="p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-slate-800">تسجيل الدخول</h2>
              <p className="text-slate-500 mt-1">يرجى إدخال بيانات الاعتماد الخاصة بك</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <UserIcon className="w-4 h-4" /> اسم المستخدم
              </label>
              <input 
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all"
                placeholder="أدخل اسم المستخدم"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <Lock className="w-4 h-4" /> كلمة المرور
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-100"
              >
                {error}
              </motion.p>
            )}

            <button 
              type="submit"
              className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-sky-100 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" /> تسجيل الدخول
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
