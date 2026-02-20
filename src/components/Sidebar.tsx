import React from 'react';
import { User } from '../types';
import { Zap, ChevronLeft, LayoutDashboard, ListTodo, Clock, AlertCircle, CheckCircle2, XCircle, Users, UserCircle, LogOut } from 'lucide-react';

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
    {collapsed && (
      <div className="hidden md:hidden group-hover:md:block absolute left-[calc(100%+8px)] px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md whitespace-nowrap z-50 shadow-xl">
        {label}
      </div>
    )}
  </button>
);

interface SidebarProps {
  user: User | null;
  view: string;
  setView: (view: any) => void;
  isCollapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  jobTab: string;
  setJobTab: (tab: any) => void;
  handleLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  user, view, setView, isCollapsed, setCollapsed, 
  isMobileOpen, setMobileOpen, jobTab, setJobTab, handleLogout 
}) => {
  return (
    <aside 
      className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-100 flex flex-col shadow-2xl md:shadow-none transition-all duration-300 ease-in-out
        ${isCollapsed ? 'md:w-20' : 'md:w-64'}
        ${isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
      `}
    >
      <div className="h-20 flex items-center px-5 border-b border-slate-50 relative shrink-0">
        <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
          <div className="w-10 h-10 min-w-[2.5rem] bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <Zap size={20} fill="currentColor" />
          </div>
          <div className={`transition-opacity duration-200 ${isCollapsed ? 'md:opacity-0 md:w-0 md:hidden' : 'opacity-100'}`}>
            <h1 className="font-bold text-slate-800 text-lg leading-tight">PEA Mech</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">Management System</p>
          </div>
        </div>
        <button 
          onClick={() => setCollapsed(!isCollapsed)}
          className="hidden md:flex absolute -right-3 top-7 w-7 h-7 bg-white border border-slate-200 rounded-full items-center justify-center text-slate-400 hover:text-indigo-600 shadow-sm transition-all z-50"
        >
          <ChevronLeft size={14} className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>
      
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto overflow-x-hidden">
        <NavItem 
          active={view === 'dashboard'} 
          onClick={() => { setView('dashboard'); setMobileOpen(false); }} 
          icon={<LayoutDashboard size={20} />} 
          label="ภาพรวมระบบ" 
          collapsed={isCollapsed} 
        />

        {/* Add Job Button - Sidebar Version */}
        <div className="my-2">
           <button
              onClick={() => alert('Coming Soon')}
              className={`group w-full flex items-center px-3.5 py-3 rounded-xl transition-all duration-200 relative
                 ${isCollapsed ? 'justify-center bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-indigo-600 text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300'}
              `}
              title="เพิ่มงาน"
           >
              <div className="w-6 h-6 flex items-center justify-center shrink-0">
                 <ListTodo size={20} />
              </div>
              <span className={`ml-3 font-semibold text-sm whitespace-nowrap transition-all duration-200 ${isCollapsed ? 'md:opacity-0 md:w-0 md:hidden' : 'opacity-100'}`}>
                 เพิ่มงาน
              </span>
              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="hidden md:hidden group-hover:md:block absolute left-[calc(100%+8px)] px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md whitespace-nowrap z-50 shadow-xl">
                  เพิ่มงาน
                </div>
              )}
           </button>
        </div>
        
        <div className="py-3 px-1">
          <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest ${isCollapsed ? 'md:hidden' : 'pl-2'}`}>
            จัดการงาน
          </span>
        </div>

        <NavItem 
          active={view === 'jobs' && jobTab === 'active'} 
          onClick={() => { setView('jobs'); setJobTab('active'); setMobileOpen(false); }} 
          icon={<Clock size={20} />} 
          label="งานปัจจุบัน" 
          collapsed={isCollapsed} 
        />

        <NavItem 
          active={view === 'jobs' && jobTab === 'pending'} 
          onClick={() => { setView('jobs'); setJobTab('pending'); setMobileOpen(false); }} 
          icon={<AlertCircle size={20} />} 
          label="งานรออนุมัติ" 
          collapsed={isCollapsed} 
        />

        <NavItem 
          active={view === 'jobs' && jobTab === 'closed'} 
          onClick={() => { setView('jobs'); setJobTab('closed'); setMobileOpen(false); }} 
          icon={<CheckCircle2 size={20} />} 
          label="งานเสร็จ" 
          collapsed={isCollapsed} 
        />

        <NavItem 
          active={view === 'jobs' && jobTab === 'cancelled'} 
          onClick={() => { setView('jobs'); setJobTab('cancelled'); setMobileOpen(false); }} 
          icon={<XCircle size={20} />} 
          label="งานยกเลิก" 
          collapsed={isCollapsed} 
        />

        {user?.role === 'Admin' && (
           <>
             <div className="py-3 px-1">
                <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest ${isCollapsed ? 'md:hidden' : 'pl-2'}`}>
                  ผู้ดูแลระบบ
                </span>
             </div>
             <NavItem 
                active={view === 'users'} 
                onClick={() => { setView('users'); setMobileOpen(false); }} 
                icon={<Users size={20} />} 
                label="จัดการผู้ใช้งาน" 
                collapsed={isCollapsed} 
             />
           </>
        )}
      </nav>

      <div className="p-4 border-t border-slate-100 bg-white shrink-0">
        <div 
          onClick={() => { setView('profile'); setMobileOpen(false); }}
          className="flex items-center gap-3 mb-2 px-2 py-2 overflow-hidden rounded-xl transition-colors hover:bg-slate-50 cursor-pointer"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="Profile" className="w-9 h-9 rounded-full object-cover border border-indigo-100 shadow-sm" />
          ) : (
            <div className="w-9 h-9 min-w-[2.25rem] rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <UserCircle size={20} />
            </div>
          )}
          <div className={`overflow-hidden transition-opacity duration-200 ${isCollapsed ? 'md:opacity-0 md:w-0' : 'opacity-100'}`}>
            <p className="text-sm font-bold text-slate-700 truncate w-32">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.role}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout} 
          className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-red-500 bg-white border border-red-100 hover:bg-red-50 rounded-xl transition-all overflow-hidden`}
        >
          <LogOut size={16} /> 
          <span className={`${isCollapsed ? 'md:hidden' : ''}`}>ออกจากระบบ</span>
        </button>
      </div>
    </aside>
  );
};
