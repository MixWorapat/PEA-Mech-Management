import React, { useState } from 'react';
import { api } from '../services/api';
import { User } from '../types';
import { Button } from './Button';
import { Zap } from 'lucide-react';

export const LoginPage: React.FC<{ onLogin: (u: User) => void }> = ({ onLogin }) => {
  const [id, setId] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await api.login(id, pass);
    setLoading(false);
    if (res.status === 'success' && res.user) {
      onLogin(res.user);
    } else {
      alert(res.message || 'เข้าสู่ระบบไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 relative overflow-hidden animate-fade-in">
      <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-3xl animate-pulse"></div>
      <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-blue-200/30 blur-3xl animate-pulse"></div>

      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-2xl shadow-xl w-full max-w-md border border-white/50 relative z-10 animate-scale-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-200">
            <Zap className="text-white w-8 h-8" fill="currentColor" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">ระบบบริหารงานเครื่องกล</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1.5">รหัสพนักงาน</label>
            <input type="text" value={id} onChange={e => setId(e.target.value)} className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none transition font-num" placeholder="Employee ID" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1.5">รหัสผ่าน</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none transition" placeholder="••••••••" required />
          </div>
          <div className="flex items-center justify-between">
             <label className="flex items-center text-sm text-slate-600 cursor-pointer">
                <input type="checkbox" className="mr-2 w-4 h-4 rounded text-indigo-600 border-gray-300 focus:ring-indigo-500" /> 
                จดจำรหัสผ่าน
             </label>
          </div>
          <Button type="submit" className="w-full py-3 text-base shadow-lg" isLoading={loading}>เข้าสู่ระบบ</Button>
        </form>
        <div className="mt-6 text-center">
           <button onClick={() => onLogin({id:'99',name:'Demo Admin', role:'Admin', dept:'ผซก.1', position:'Dev', avatar:''})} className="text-xs text-indigo-500 hover:underline">Demo Login</button>
        </div>
      </div>
    </div>
  );
};
