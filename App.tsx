import React, { useState, useEffect, useMemo } from 'react';
import { api } from './services/api';
import { User, Job } from './types';
import { Button } from './components/Button';
import { StatCard } from './components/StatCard';
import { 
  Loader2, LogOut, LayoutDashboard, ListTodo, Users, UserCircle, 
  Search, RefreshCw, Zap, Menu, ChevronLeft, Calendar, Building, 
  CheckCircle2, AlertCircle, Clock, CheckSquare, Box, Wrench, XCircle,
  Filter, ArrowRight, Table2, PieChart as PieChartIcon, Save,
  ArrowUp, ArrowDown, ArrowUpDown, UserPlus, Shield, Briefcase, MoreVertical, X,
  BadgeCheck, UserCog
} from 'lucide-react';
import { STATUS_COLORS, DEPARTMENTS } from './constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// --- UTILS ---
const formatDate = (dateStr: string) => {
  if (!dateStr || dateStr === '-') return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const year = d.getFullYear() < 2400 ? d.getFullYear() + 543 : d.getFullYear();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${year}`;
  } catch { return dateStr; }
};

const calculateDuration = (startDateStr: string, endDateStr: string, status: string) => {
  const parseDate = (d: string) => {
    try { return new Date(d); } catch { return null; }
  };
  const start = parseDate(startDateStr);
  if (!start || isNaN(start.getTime())) return 0;
  
  let end = new Date();
  if (status.includes('ปิด') || status.includes('เสร็จ')) {
    const closed = parseDate(endDateStr);
    if (closed && !isNaN(closed.getTime())) end = closed;
  }

  let months = (end.getFullYear() - start.getFullYear()) * 12;
  months -= start.getMonth();
  months += end.getMonth();
  return Math.max(0, months);
};

// --- MAIN APP ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'dashboard' | 'jobs' | 'users' | 'profile'>('login');
  // State to track specific job tab from sidebar
  const [jobTab, setJobTab] = useState<'active' | 'pending' | 'closed' | 'cancelled'>('active');
  
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initial Load
  useEffect(() => {
    const saved = localStorage.getItem('pea_mech_user');
    if (saved) {
      setUser(JSON.parse(saved));
      setView('dashboard');
    }
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('pea_mech_user', JSON.stringify(u));
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('pea_mech_user');
    setView('login');
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('pea_mech_user', JSON.stringify(updatedUser));
  };

  if (view === 'login') return <LoginPage onLogin={handleLogin} />;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-30 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-100 flex flex-col shadow-2xl md:shadow-none transition-all duration-300 ease-in-out
          ${isSidebarCollapsed ? 'md:w-20' : 'md:w-72'}
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="h-20 flex items-center px-5 border-b border-slate-50 relative shrink-0">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <div className="w-10 h-10 min-w-[2.5rem] bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Zap size={20} fill="currentColor" />
            </div>
            <div className={`transition-opacity duration-200 ${isSidebarCollapsed ? 'md:opacity-0 md:w-0 md:hidden' : 'opacity-100'}`}>
              <h1 className="font-bold text-slate-800 text-lg leading-tight">PEA Mech</h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide">Management System</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
            className="hidden md:flex absolute -right-3 top-7 w-7 h-7 bg-white border border-slate-200 rounded-full items-center justify-center text-slate-400 hover:text-indigo-600 shadow-sm transition-all z-50"
          >
            <ChevronLeft size={14} className={`transition-transform duration-300 ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
        
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto overflow-x-hidden">
          <NavItem 
            active={view === 'dashboard'} 
            onClick={() => { setView('dashboard'); setMobileMenuOpen(false); }} 
            icon={<LayoutDashboard size={20} />} 
            label="ภาพรวมระบบ" 
            collapsed={isSidebarCollapsed} 
          />
          
          <div className="py-3 px-1">
            <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest ${isSidebarCollapsed ? 'md:hidden' : 'pl-2'}`}>
              จัดการงาน
            </span>
          </div>

          <NavItem 
            active={view === 'jobs' && jobTab === 'active'} 
            onClick={() => { setView('jobs'); setJobTab('active'); setMobileMenuOpen(false); }} 
            icon={<Clock size={20} />} 
            label="งานปัจจุบัน" 
            collapsed={isSidebarCollapsed} 
          />

          <NavItem 
            active={view === 'jobs' && jobTab === 'pending'} 
            onClick={() => { setView('jobs'); setJobTab('pending'); setMobileMenuOpen(false); }} 
            icon={<AlertCircle size={20} />} 
            label="งานรออนุมัติ" 
            collapsed={isSidebarCollapsed} 
          />

          <NavItem 
            active={view === 'jobs' && jobTab === 'closed'} 
            onClick={() => { setView('jobs'); setJobTab('closed'); setMobileMenuOpen(false); }} 
            icon={<CheckCircle2 size={20} />} 
            label="งานเสร็จ" 
            collapsed={isSidebarCollapsed} 
          />

          <NavItem 
            active={view === 'jobs' && jobTab === 'cancelled'} 
            onClick={() => { setView('jobs'); setJobTab('cancelled'); setMobileMenuOpen(false); }} 
            icon={<XCircle size={20} />} 
            label="งานยกเลิก" 
            collapsed={isSidebarCollapsed} 
          />

          {user?.role === 'Admin' && (
             <>
               <div className="py-3 px-1">
                  <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest ${isSidebarCollapsed ? 'md:hidden' : 'pl-2'}`}>
                    ผู้ดูแลระบบ
                  </span>
               </div>
               <NavItem 
                  active={view === 'users'} 
                  onClick={() => { setView('users'); setMobileMenuOpen(false); }} 
                  icon={<Users size={20} />} 
                  label="จัดการผู้ใช้งาน" 
                  collapsed={isSidebarCollapsed} 
               />
             </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100 bg-white shrink-0">
          <div 
            onClick={() => { setView('profile'); setMobileMenuOpen(false); }}
            className="flex items-center gap-3 mb-2 px-2 py-2 overflow-hidden rounded-xl transition-colors hover:bg-slate-50 cursor-pointer"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile" className="w-9 h-9 rounded-full object-cover border border-indigo-100 shadow-sm" />
            ) : (
              <div className="w-9 h-9 min-w-[2.25rem] rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <UserCircle size={20} />
              </div>
            )}
            <div className={`overflow-hidden transition-opacity duration-200 ${isSidebarCollapsed ? 'md:opacity-0 md:w-0' : 'opacity-100'}`}>
              <p className="text-sm font-bold text-slate-700 truncate w-32">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-red-500 bg-white border border-red-100 hover:bg-red-50 rounded-xl transition-all overflow-hidden`}
          >
            <LogOut size={16} /> 
            <span className={`${isSidebarCollapsed ? 'md:hidden' : ''}`}>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 flex flex-col min-w-0 bg-slate-50/50 transition-all duration-300 ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-72'}`}>
        {/* Mobile Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between md:hidden sticky top-0 z-20">
           <div className="flex items-center gap-3">
             <button onClick={() => setMobileMenuOpen(true)} className="text-slate-500 hover:text-indigo-600 transition">
               <Menu size={24} />
             </button>
             <span className="font-bold text-lg text-slate-700">PEA Mech</span>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          {view === 'dashboard' && <Dashboard user={user} />}
          {view === 'jobs' && <JobList user={user} defaultTab={jobTab} />}
          {view === 'users' && <UserManagement />}
          {view === 'profile' && <ProfileView user={user} onUpdate={handleUserUpdate} />}
        </div>
      </main>
    </div>
  );
};

// --- SUB COMPONENTS ---

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; collapsed: boolean }> = ({ active, onClick, icon, label, collapsed }) => (
  <button 
    onClick={onClick}
    title={label}
    className={`w-full flex items-center px-3.5 py-3 rounded-xl transition-all duration-200 group relative
      ${active ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'}
      ${collapsed ? 'justify-center px-0' : ''}
    `}
  >
    <div className={`w-6 h-6 flex items-center justify-center shrink-0 ${active ? '' : 'group-hover:scale-110 transition-transform'}`}>
      {icon}
    </div>
    <span className={`ml-3 font-medium text-sm whitespace-nowrap transition-opacity ${collapsed ? 'md:opacity-0 md:hidden' : 'opacity-100'}`}>
      {label}
    </span>
    {/* Tooltip for collapsed state */}
    {collapsed && (
      <div className="hidden md:hidden group-hover:md:block absolute left-[calc(100%+8px)] px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md whitespace-nowrap z-50 shadow-xl">
        {label}
      </div>
    )}
  </button>
);

const LoginPage: React.FC<{ onLogin: (u: User) => void }> = ({ onLogin }) => {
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
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-3xl animate-pulse"></div>
      <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-blue-200/30 blur-3xl animate-pulse"></div>

      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-2xl shadow-xl w-full max-w-md border border-white/50 relative z-10">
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

// --- USER MANAGEMENT COMPONENT ---
const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    const res = await api.getAllUsers();
    if (res.status === 'success' && res.data) {
      setUsers(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.id.includes(search);
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const handleUpdateUser = async (updatedData: any) => {
    if (!editingUser) return;
    const res = await api.updateUser(editingUser.id, updatedData);
    if (res.status === 'success') {
      await fetchUsers();
      setEditingUser(null);
    } else {
      alert(res.message);
    }
  };

  // Stats
  const stats = useMemo(() => {
     return {
        total: users.length,
        admin: users.filter(u => u.role === 'Admin').length,
        manager: users.filter(u => u.role === 'Approver' || u.role === 'Manager').length,
        staff: users.filter(u => u.role === 'Staff' || u.role === 'User').length
     };
  }, [users]);

  return (
    <div className="space-y-6 animate-fade-in">
       {/* Header */}
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
             <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Users className="text-indigo-600" /> จัดการผู้ใช้งาน
             </h2>
             <p className="text-slate-500 text-sm mt-1">รายชื่อพนักงานและกำหนดสิทธิ์การใช้งานระบบ</p>
          </div>
          <Button icon={<UserPlus size={16}/>} onClick={() => alert('Add user feature pending')}>เพิ่มผู้ใช้งาน</Button>
       </div>

       {/* Stats Grid */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs font-bold text-slate-400 uppercase">ทั้งหมด</p>
                <p className="text-2xl font-bold text-slate-700">{stats.total}</p>
             </div>
             <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><Users size={20}/></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs font-bold text-red-400 uppercase">Admin</p>
                <p className="text-2xl font-bold text-red-700">{stats.admin}</p>
             </div>
             <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500"><Shield size={20}/></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs font-bold text-blue-400 uppercase">Manager</p>
                <p className="text-2xl font-bold text-blue-700">{stats.manager}</p>
             </div>
             <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><BadgeCheck size={20}/></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs font-bold text-emerald-400 uppercase">Staff</p>
                <p className="text-2xl font-bold text-emerald-700">{stats.staff}</p>
             </div>
             <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500"><UserCog size={20}/></div>
          </div>
       </div>

       {/* Toolbar */}
       <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative flex-1">
             <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
             <input 
               type="text" 
               placeholder="ค้นหาชื่อ หรือ รหัสพนักงาน..." 
               value={search}
               onChange={e => setSearch(e.target.value)}
               className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
             />
          </div>
          <div className="flex items-center gap-2">
             <Filter size={16} className="text-slate-400"/>
             <select 
               value={roleFilter}
               onChange={e => setRoleFilter(e.target.value)}
               className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
             >
                <option value="all">ทุกระดับ</option>
                <option value="Admin">Admin</option>
                <option value="Approver">Approver/Manager</option>
                <option value="Staff">Staff/User</option>
             </select>
          </div>
       </div>

       {/* Table */}
       <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm text-slate-600">
             <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-bold text-slate-500">
                <tr>
                   <th className="p-4 pl-6">พนักงาน</th>
                   <th className="p-4">ระดับ (Role)</th>
                   <th className="p-4">ตำแหน่ง / สังกัด</th>
                   <th className="p-4 text-right pr-6">จัดการ</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-100">
                {loading ? (
                   <tr><td colSpan={4} className="p-10 text-center"><Loader2 className="animate-spin inline text-indigo-600"/></td></tr>
                ) : filteredUsers.map(u => (
                   <tr key={u.id} className="hover:bg-slate-50 transition group">
                      <td className="p-4 pl-6">
                         <div className="flex items-center gap-3">
                            {u.avatar ? (
                               <img src={u.avatar} className="w-10 h-10 rounded-full object-cover shadow-sm border border-slate-200"/>
                            ) : (
                               <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center font-bold">
                                  {u.name.charAt(0)}
                               </div>
                            )}
                            <div>
                               <p className="font-bold text-slate-700">{u.name}</p>
                               <p className="text-xs text-slate-400 font-num">{u.id}</p>
                            </div>
                         </div>
                      </td>
                      <td className="p-4">
                         <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border
                            ${u.role === 'Admin' ? 'bg-red-50 text-red-700 border-red-100' : 
                              (u.role === 'Approver' || u.role === 'Manager') ? 'bg-blue-50 text-blue-700 border-blue-100' :
                              'bg-slate-100 text-slate-600 border-slate-200'}
                         `}>
                            {u.role === 'Admin' && <Shield size={12}/>}
                            {(u.role === 'Approver' || u.role === 'Manager') && <BadgeCheck size={12}/>}
                            {u.role}
                         </span>
                      </td>
                      <td className="p-4">
                         <div className="flex flex-col">
                            <span className="font-medium text-slate-700">{u.position}</span>
                            <span className="text-xs text-slate-400 flex items-center gap-1"><Building size={10}/> {u.dept}</span>
                         </div>
                      </td>
                      <td className="p-4 text-right pr-6">
                         <button 
                           onClick={() => setEditingUser(u)}
                           className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition"
                         >
                            <MoreVertical size={16} />
                         </button>
                      </td>
                   </tr>
                ))}
             </tbody>
          </table>
       </div>

       {/* Edit Modal */}
       {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                   <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                      <UserCog className="text-indigo-600"/> แก้ไขข้อมูลผู้ใช้งาน
                   </h3>
                   <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-red-500 transition"><X size={20}/></button>
                </div>
                <div className="p-6 space-y-4">
                   <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-md">
                         {editingUser.avatar ? <img src={editingUser.avatar} className="w-full h-full object-cover"/> : <UserCircle size={40} className="text-slate-300"/>}
                      </div>
                      <div>
                         <p className="font-bold text-lg text-slate-800">{editingUser.name}</p>
                         <p className="text-sm text-slate-500 font-num">ID: {editingUser.id}</p>
                      </div>
                   </div>
                   
                   <form id="editUserForm" onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as HTMLFormElement;
                      const data = {
                         name: (form.elements.namedItem('name') as HTMLInputElement).value,
                         role: (form.elements.namedItem('role') as HTMLSelectElement).value,
                         dept: (form.elements.namedItem('dept') as HTMLSelectElement).value,
                         position: (form.elements.namedItem('position') as HTMLInputElement).value,
                      };
                      handleUpdateUser(data);
                   }}>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">ชื่อ - นามสกุล</label>
                            <input name="name" defaultValue={editingUser.name} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" required/>
                         </div>
                         <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">ตำแหน่ง</label>
                            <input name="position" defaultValue={editingUser.position} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"/>
                         </div>
                         <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">แผนก</label>
                            <select name="dept" defaultValue={editingUser.dept} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                               {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                         </div>
                         <div className="col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">ระดับสิทธิ์ (Role)</label>
                            <div className="grid grid-cols-3 gap-2">
                               {['Admin', 'Approver', 'Staff'].map(r => (
                                  <label key={r} className={`
                                     flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all
                                     ${editingUser.role === r ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm ring-1 ring-indigo-500' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}
                                  `}>
                                     <input 
                                        type="radio" 
                                        name="role" 
                                        value={r} 
                                        defaultChecked={editingUser.role === r} 
                                        className="hidden" 
                                        onChange={(e) => setEditingUser({...editingUser, role: e.target.value as any})}
                                     />
                                     {r === 'Admin' && <Shield size={20} className="mb-1"/>}
                                     {r === 'Approver' && <BadgeCheck size={20} className="mb-1"/>}
                                     {r === 'Staff' && <UserCog size={20} className="mb-1"/>}
                                     <span className="text-xs font-bold">{r}</span>
                                  </label>
                               ))}
                            </div>
                         </div>
                      </div>
                   </form>
                </div>
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                   <Button variant="secondary" onClick={() => setEditingUser(null)}>ยกเลิก</Button>
                   <Button type="submit" form="editUserForm">บันทึก</Button>
                </div>
             </div>
          </div>
       )}
    </div>
  );
};

const Dashboard: React.FC<{ user: User | null }> = ({ user }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterYear, setFilterYear] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    const res = await api.getAllJobs();
    if (res.status === 'success' && res.data) {
      const processed = res.data.map(j => ({
        ...j,
        duration: calculateDuration(j.date, j.closeDate, j.status).toString()
      }));
      setJobs(processed);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  // Compute stats
  const stats = useMemo(() => {
    // Filter logic based on user role and selected year would go here
    let filtered = jobs;
    if (user && user.role !== 'Admin' && user.role !== 'Approver' && user.role !== 'Dispatcher') {
       filtered = jobs.filter(j => j.dept === user.dept);
    }

    const deptData: any = {};
    const aging = { lt3: 0, b36: 0, b612: 0, gt1: 0 };
    let received = 0, closed = 0, pending = 0;

    filtered.forEach(j => {
      const d = j.dept || 'Unknown';
      if (!deptData[d]) deptData[d] = { received: 0, closed: 0, pending: 0, aging: { lt3: 0, b36: 0, b612: 0, gt1: 0 } };
      
      deptData[d].received++;
      received++;

      if (j.status === 'ปิดงาน' || j.status.includes('เสร็จ')) {
        deptData[d].closed++;
        closed++;
      } else if (j.status.includes('ระหว่าง') || j.status.includes('รอ') || j.status.includes('อนุมัติ')) {
        deptData[d].pending++;
        pending++;
        const m = parseFloat(j.duration) || 0;
        if (m <= 2) { aging.lt3++; deptData[d].aging.lt3++; }
        else if (m <= 6) { aging.b36++; deptData[d].aging.b36++; }
        else if (m <= 12) { aging.b612++; deptData[d].aging.b612++; }
        else { aging.gt1++; deptData[d].aging.gt1++; }
      }
    });

    return { deptData, aging, totals: { received, closed, pending } };
  }, [jobs, user]);

  const chartData = Object.keys(stats.deptData).map(key => ({ name: key, ...stats.deptData[key] }));
  const agingData = [
    { name: '< 3 เดือน', value: stats.aging.lt3, color: '#4ade80' },
    { name: '3-6 เดือน', value: stats.aging.b36, color: '#facc15' },
    { name: '6-12 เดือน', value: stats.aging.b612, color: '#fb923c' },
    { name: '> 1 ปี', value: stats.aging.gt1, color: '#ef4444' },
  ];

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">ภาพรวมระบบ</h2>
          <p className="text-slate-500 text-sm mt-1">สรุปสถานะการดำเนินงานซ่อมบำรุง</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="secondary" onClick={fetchData} icon={<RefreshCw size={14} />}>Update</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="งานรับเข้า" value={stats.totals.received} icon={<Calendar />} gradient="bg-gradient-to-br from-indigo-500 to-indigo-600" />
        <StatCard title="งานเสร็จสิ้น" value={stats.totals.closed} icon={<CheckCircle2 />} gradient="bg-gradient-to-br from-emerald-500 to-emerald-600" />
        <StatCard title="งานค้าง" value={stats.totals.pending} icon={<Clock />} gradient="bg-gradient-to-br from-orange-400 to-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2"><LayoutDashboard size={16} className="text-indigo-500"/> ปริมาณงานแยกตามแผนก</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius:'8px', border:'none', boxShadow:'0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '10px'}}/>
                <Bar dataKey="received" name="งานเข้า" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="closed" name="เสร็จสิ้น" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="pending" name="คงค้าง" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2"><PieChartIcon size={16} className="text-orange-500"/> สัดส่วนอายุงานค้าง</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={agingData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {agingData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
         <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2"><Table2 size={18} className="text-indigo-500"/> รายละเอียดสถานะงาน</h3>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-sm text-left font-num">
               <thead>
                  <tr className="bg-slate-50/80 text-slate-600 border-b border-slate-200 uppercase text-[10px] tracking-wider">
                     <th className="p-3 pl-6 font-bold">แผนก</th>
                     <th className="p-3 text-center font-bold text-indigo-700 bg-indigo-50/50">งานเข้า</th>
                     <th className="p-3 text-center font-bold text-emerald-700 bg-emerald-50/50">งานเสร็จ</th>
                     <th className="p-3 text-center border-l border-slate-200 text-green-600">&lt; 3 ด.</th>
                     <th className="p-3 text-center text-yellow-600">3-6 ด.</th>
                     <th className="p-3 text-center text-orange-600">6-12 ด.</th>
                     <th className="p-3 text-center text-red-600">&gt; 1 ปี</th>
                     <th className="p-3 text-center font-bold text-orange-700 bg-orange-50/50 border-l border-slate-200">รวมค้าง</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 text-slate-600">
                  {DEPARTMENTS.map(dept => {
                     const d = stats.deptData[dept] || { received:0, closed:0, pending:0, aging:{ lt3:0, b36:0, b612:0, gt1:0 } };
                     return (
                        <tr key={dept} className="hover:bg-slate-50 transition">
                           <td className="p-3 pl-6 font-bold text-slate-700">{dept}</td>
                           <td className="p-3 text-center font-bold text-indigo-600 bg-indigo-50/30">{d.received}</td>
                           <td className="p-3 text-center font-bold text-emerald-600 bg-emerald-50/30">{d.closed}</td>
                           <td className="p-3 text-center border-l border-slate-100">{d.aging.lt3 || '-'}</td>
                           <td className="p-3 text-center">{d.aging.b36 || '-'}</td>
                           <td className="p-3 text-center">{d.aging.b612 || '-'}</td>
                           <td className="p-3 text-center text-red-500 font-medium">{d.aging.gt1 || '-'}</td>
                           <td className="p-3 text-center font-bold text-orange-600 bg-orange-50/30 border-l border-slate-100">{d.pending}</td>
                        </tr>
                     );
                  })}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

const JobList: React.FC<{ user: User | null; defaultTab: 'active' | 'pending' | 'closed' | 'cancelled' }> = ({ user, defaultTab }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'active' | 'pending' | 'closed' | 'cancelled'>(defaultTab);
  const [scorecardFilter, setScorecardFilter] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

  // Sync internal tab state with prop change
  useEffect(() => {
    setTab(defaultTab);
    setScorecardFilter(null); // Reset filter when switching main tabs
  }, [defaultTab]);

  useEffect(() => {
    setLoading(true);
    api.getAllJobs().then(res => {
      if (res.status === 'success' && res.data) {
         setJobs(res.data.map(j => ({...j, duration: calculateDuration(j.date, j.closeDate, j.status).toString()})));
      }
      setLoading(false);
    });
  }, []);

  const filteredJobs = useMemo(() => {
    let filtered = jobs;
    // 1. Filter by User Permission
    if (user && user.role !== 'Admin' && user.role !== 'Approver') {
       filtered = filtered.filter(j => j.dept === user.dept);
    }

    // 2. Filter by Search
    if (search) {
       const lower = search.toLowerCase();
       filtered = filtered.filter(j => j.id.toLowerCase().includes(lower) || j.desc.toLowerCase().includes(lower) || j.sender.toLowerCase().includes(lower));
    }

    // 3. Filter by Tab
    if (tab === 'active') {
       filtered = filtered.filter(j => j.status.includes('ระหว่าง') || (j.status.includes('อนุมัติ') && !j.status.includes('ปิด')));
       // 4. Sub-filter by Scorecard
       if (scorecardFilter) {
          filtered = filtered.filter(j => j.pendingType?.includes(scorecardFilter));
       }
    } else if (tab === 'pending') {
       filtered = filtered.filter(j => j.status.includes('ขออนุมัติ') || j.status.includes('รออนุมัติ'));
    } else if (tab === 'closed') {
       filtered = filtered.filter(j => j.status === 'ปิดงาน' || j.status.includes('เสร็จสิ้น'));
    } else if (tab === 'cancelled') {
       filtered = filtered.filter(j => j.status.includes('ยกเลิก'));
    }

    // 5. Sort
    if (sortConfig) {
       filtered = [...filtered].sort((a, b) => {
          let aValue: any = a[sortConfig.key as keyof Job];
          let bValue: any = b[sortConfig.key as keyof Job];

          // Handle special columns
          if (sortConfig.key === 'responsible') {
             aValue = a.responsible?.name || '';
             bValue = b.responsible?.name || '';
          } else if (sortConfig.key === 'approver') {
             aValue = a.approver?.name || '';
             bValue = b.approver?.name || '';
          } else if (sortConfig.key === 'duration') {
             aValue = parseFloat(a.duration) || 0;
             bValue = parseFloat(b.duration) || 0;
             return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
          } else if (sortConfig.key === 'date' || sortConfig.key === 'closeDate') {
             // Use timestamp for date comparison
             aValue = new Date(aValue || 0).getTime();
             bValue = new Date(bValue || 0).getTime();
             return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
          }

          // Default String comparison (Status, Desc, ID, etc.)
          const strA = String(aValue || '').toLowerCase();
          const strB = String(bValue || '').toLowerCase();
          
          if (sortConfig.direction === 'asc') {
             return strA.localeCompare(strB, 'th');
          } else {
             return strB.localeCompare(strA, 'th');
          }
       });
    }

    return filtered;
  }, [jobs, user, tab, scorecardFilter, search, sortConfig]);

  const scorecardCounts = useMemo(() => {
     const activeJobs = jobs.filter(j => j.status.includes('ระหว่าง'));
     const counts: Record<string, number> = {};
     ['ตรวจสอบ', 'อะไหล่', 'รอ', 'ดำเนินการ', 'ปิดงาน'].forEach(key => {
        counts[key] = activeJobs.filter(j => (j.pendingType || '').includes(key)).length;
     });
     return counts;
  }, [jobs]);

  const handleSort = (key: string) => {
     setSortConfig(current => ({
        key,
        direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
     }));
  };

  const SortHeader = ({ label, sortKey, className }: { label: string, sortKey: string, className?: string }) => (
    <th 
      className={`p-4 cursor-pointer hover:bg-slate-100 transition select-none group ${className || ''}`}
      onClick={() => handleSort(sortKey)}
    >
       <div className={`flex items-center gap-1 ${className?.includes('text-center') ? 'justify-center' : ''}`}>
          {label}
          {sortConfig.key === sortKey ? (
             sortConfig.direction === 'asc' ? <ArrowUp size={14} className="text-indigo-600"/> : <ArrowDown size={14} className="text-indigo-600"/>
          ) : (
             <ArrowUpDown size={14} className="text-slate-300 opacity-0 group-hover:opacity-100"/>
          )}
       </div>
    </th>
  );

  const ScoreCard = ({ title, icon: Icon, color, filterKey }: any) => {
     const count = scorecardCounts[filterKey] || 0;
     const isSelected = scorecardFilter === filterKey;
     const colorClasses: any = {
        blue: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-200',
        orange: 'bg-orange-50 text-orange-700 border-orange-200 ring-orange-200',
        yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200 ring-yellow-200',
        cyan: 'bg-cyan-50 text-cyan-700 border-cyan-200 ring-cyan-200',
        green: 'bg-green-50 text-green-700 border-green-200 ring-green-200',
     };
     
     return (
        <div 
           onClick={() => setScorecardFilter(isSelected ? null : filterKey)}
           className={`p-4 rounded-xl border shadow-sm transition cursor-pointer group flex flex-col justify-between select-none
              ${isSelected ? `${colorClasses[color]} ring-2` : 'bg-white border-slate-100 hover:bg-slate-50 hover:shadow-md'}
           `}
        >
           <div className="flex justify-between items-center mb-2">
              <span className={`text-xs font-bold uppercase tracking-wide truncate ${isSelected ? '' : 'text-slate-400'}`}>{title}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110 ${isSelected ? 'bg-white' : ''}`}>
                 <Icon size={16} />
              </div>
           </div>
           <h3 className="text-3xl font-bold font-num">{count}</h3>
        </div>
     );
  };

  // Define tab configuration for rendering title and header
  const tabConfig = {
     'active': { title: 'งานปัจจุบัน', desc: 'รายการงานที่อยู่ระหว่างดำเนินการ' },
     'pending': { title: 'งานรออนุมัติ', desc: 'รายการงานที่รอการอนุมัติหรือตรวจสอบ' },
     'closed': { title: 'ประวัติงานเสร็จ', desc: 'รายการงานที่ดำเนินการเสร็จสิ้นแล้ว' },
     'cancelled': { title: 'งานยกเลิก', desc: 'รายการงานที่ถูกยกเลิก' }
  };

  const currentTabInfo = tabConfig[tab];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
           <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800">{currentTabInfo.title}</h2>
              <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full border border-indigo-200 shadow-sm">{filteredJobs.length} รายการ</span>
           </div>
           <p className="text-slate-500 text-sm mt-1">{currentTabInfo.desc}</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
           <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input 
                 type="text" 
                 placeholder="ค้นหา..." 
                 value={search}
                 onChange={e => setSearch(e.target.value)}
                 className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm shadow-sm focus:ring-2 focus:ring-indigo-500"
              />
           </div>
           <Button onClick={() => alert('Coming Soon')} icon={<ListTodo size={16} />} className="hidden sm:flex">เพิ่มงาน</Button>
        </div>
      </div>

      {/* Internal Tabs - Kept for mobile/convenience but synced with sidebar */}
      <div className="overflow-x-auto pb-1 scrollbar-hide md:hidden">
         <div className="flex space-x-2">
            {[
               { id: 'active', label: 'งานปัจจุบัน', icon: Clock, color: 'text-yellow-600' },
               { id: 'pending', label: 'รออนุมัติ', icon: AlertCircle, color: 'text-purple-600' },
               { id: 'closed', label: 'งานเสร็จ', icon: CheckCircle2, color: 'text-green-600' },
               { id: 'cancelled', label: 'ยกเลิก', icon: XCircle, color: 'text-red-600' }
            ].map(t => (
               <button 
                  key={t.id}
                  onClick={() => { setTab(t.id as any); setScorecardFilter(null); }}
                  className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap
                     ${tab === t.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'}
                  `}
               >
                  <t.icon size={16} className={`mr-2 ${tab === t.id ? 'text-white' : t.color}`} />
                  {t.label}
               </button>
            ))}
         </div>
      </div>

      {/* Scorecards for Active Jobs */}
      {tab === 'active' && (
         <div className="grid grid-cols-2 md:grid-cols-5 gap-4 animate-fade-in">
            <ScoreCard title="ตรวจสอบ" icon={Search} color="blue" filterKey="ตรวจสอบ" />
            <ScoreCard title="อะไหล่" icon={Box} color="orange" filterKey="อะไหล่" />
            <ScoreCard title="รอ" icon={Clock} color="yellow" filterKey="รอ" />
            <ScoreCard title="ดำเนินการ" icon={Wrench} color="cyan" filterKey="ดำเนินการ" />
            <ScoreCard title="ปิดงาน" icon={CheckSquare} color="green" filterKey="ปิดงาน" />
         </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-bold text-slate-500">
              <tr>
                <SortHeader label="เลขงาน" sortKey="id" className="pl-6 sticky left-0 bg-slate-50 z-10" />
                <SortHeader label="รายละเอียด" sortKey="desc" />
                {tab === 'active' && <SortHeader label="สถานะย่อย" sortKey="pendingType" />}
                <SortHeader label="วันที่รับ" sortKey="date" />
                <SortHeader label="ระยะเวลา" sortKey="duration" className="text-center" />
                <SortHeader label="ผู้ส่ง" sortKey="sender" />
                <SortHeader label="ผู้รับผิดชอบ" sortKey="responsible" />
                <SortHeader label="สถานะ" sortKey="status" className="text-center" />
                {tab === 'closed' && <SortHeader label="วันที่ปิด" sortKey="closeDate" />}
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={10} className="p-12 text-center"><Loader2 className="animate-spin inline text-indigo-600" /></td></tr>
              ) : filteredJobs.length === 0 ? (
                 <tr><td colSpan={10} className="p-12 text-center text-slate-400 italic">ไม่พบข้อมูลตามเงื่อนไข</td></tr>
              ) : filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50 transition cursor-pointer group" onClick={() => alert(`Open details for ${job.id}`)}>
                  <td className="p-4 pl-6 sticky left-0 bg-white group-hover:bg-slate-50 z-10 border-r border-transparent group-hover:border-slate-100">
                     <span className="font-bold text-indigo-700 font-num text-sm">{job.id}</span>
                  </td>
                  <td className="p-4 max-w-xs truncate font-medium">{job.desc}</td>
                  
                  {tab === 'active' && (
                     <td className="p-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                           {job.pendingType || '-'}
                        </span>
                     </td>
                  )}

                  <td className="p-4 font-num text-slate-500">
                     <div className="flex items-center gap-1.5"><Calendar size={12}/> {formatDate(job.date)}</div>
                  </td>
                  <td className="p-4 text-center font-num">{job.duration} ด.</td>
                  <td className="p-4">
                     <div className="flex items-center gap-1.5"><Building size={12} className="text-slate-400"/> {job.sender}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {job.responsible.avatar ? <img src={job.responsible.avatar} className="w-6 h-6 rounded-full object-cover"/> : <div className="w-6 h-6 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center"><UserCircle size={14}/></div>}
                      <span className="truncate max-w-[120px]">{job.responsible.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border shadow-sm ${STATUS_COLORS[job.status] || STATUS_COLORS['default']}`}>
                      <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60"></div>
                      {job.status}
                    </span>
                  </td>
                  {tab === 'closed' && (
                     <td className="p-4 font-num text-slate-500">{formatDate(job.closeDate)}</td>
                  )}
                  <td className="p-4 text-slate-400">
                     <ChevronLeft size={16} className="rotate-180 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ProfileView: React.FC<{ user: User | null; onUpdate: (u: User) => void }> = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    avatar: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        position: user.position || '',
        avatar: user.avatar || '',
        password: ''
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setMsg(null);

    try {
      // Prepare payload for backend (backend expects 'img' for avatar)
      const payload: any = {
        name: formData.name,
        position: formData.position,
        img: formData.avatar
      };
      if (formData.password) payload.password = formData.password;

      const res = await api.updateUser(user.id, payload);
      
      if (res.status === 'success') {
        setMsg({ type: 'success', text: 'บันทึกข้อมูลเรียบร้อยแล้ว' });
        // Update local user object
        onUpdate({
          ...user,
          name: formData.name,
          position: formData.position,
          avatar: formData.avatar
          // password not stored in local User object usually
        });
      } else {
        setMsg({ type: 'error', text: res.message || 'เกิดข้อผิดพลาดในการบันทึก' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
       <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">ข้อมูลส่วนตัว</h2>
            <p className="text-slate-500 text-sm mt-1">จัดการข้อมูลบัญชีผู้ใช้งาน</p>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="md:col-span-1">
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center h-full">
                <div className="w-32 h-32 rounded-full p-1 border-2 border-dashed border-indigo-200 mb-4">
                   {formData.avatar ? (
                     <img src={formData.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                   ) : (
                     <div className="w-full h-full rounded-full bg-indigo-50 flex items-center justify-center text-indigo-400">
                        <UserCircle size={64} />
                     </div>
                   )}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-1">{user.name}</h3>
                <p className="text-slate-500 text-sm mb-4">{user.position}</p>
                <div className="w-full grid grid-cols-2 gap-2 mt-auto">
                   <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <p className="text-[10px] uppercase text-slate-400 font-bold">แผนก</p>
                      <p className="font-semibold text-slate-700">{user.dept}</p>
                   </div>
                   <div className="bg-indigo-50 p-2 rounded-lg border border-indigo-100">
                      <p className="text-[10px] uppercase text-indigo-400 font-bold">ระดับ</p>
                      <p className="font-semibold text-indigo-700">{user.role}</p>
                   </div>
                </div>
             </div>
          </div>

          {/* Edit Form */}
          <div className="md:col-span-2">
             <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h4 className="font-bold text-slate-700 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                   <Wrench size={18} className="text-indigo-500"/> แก้ไขข้อมูล
                </h4>
                
                <div className="space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">รหัสพนักงาน</label>
                         <input type="text" value={user.id} disabled className="w-full px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-num" />
                      </div>
                      <div>
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">แผนก / สังกัด</label>
                         <input type="text" value={user.dept} disabled className="w-full px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500" />
                      </div>
                   </div>

                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">ชื่อ - นามสกุล</label>
                      <input 
                        name="name" 
                        type="text" 
                        value={formData.name} 
                        onChange={handleChange}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                        required
                      />
                   </div>

                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">ตำแหน่ง</label>
                      <input 
                        name="position" 
                        type="text" 
                        value={formData.position} 
                        onChange={handleChange}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      />
                   </div>

                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">URL รูปโปรไฟล์</label>
                      <input 
                        name="avatar" 
                        type="text" 
                        value={formData.avatar} 
                        onChange={handleChange}
                        placeholder="https://example.com/my-photo.jpg"
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-sans text-sm"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">รองรับลิงก์รูปภาพโดยตรง (Direct Link)</p>
                   </div>

                   <div className="pt-4 mt-2 border-t border-slate-100">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">เปลี่ยนรหัสผ่าน <span className="text-slate-400 font-normal">(เว้นว่างหากไม่ต้องการเปลี่ยน)</span></label>
                      <input 
                        name="password" 
                        type="password" 
                        value={formData.password} 
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      />
                   </div>
                </div>

                <div className="mt-8 flex items-center justify-between">
                   <div className="h-6">
                      {msg && (
                         <div className={`flex items-center gap-2 text-sm font-medium ${msg.type === 'success' ? 'text-emerald-600' : 'text-red-500'} animate-fade-in`}>
                            {msg.type === 'success' ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>}
                            {msg.text}
                         </div>
                      )}
                   </div>
                   <Button type="submit" isLoading={loading} icon={<Save size={16}/>}>บันทึกการเปลี่ยนแปลง</Button>
                </div>
             </form>
          </div>
       </div>
    </div>
  );
};

export default App;