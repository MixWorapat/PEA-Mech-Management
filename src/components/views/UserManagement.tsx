import React, { useState, useEffect, useMemo } from 'react';
import { User } from '../../types';
import { api } from '../../services/api';
import { Button } from '../Button';
import { Users, UserPlus, Shield, BadgeCheck, UserCog, Search, Filter, MoreVertical, X, UserCircle, Briefcase, Building, Loader2 } from 'lucide-react';
import { DEPARTMENTS } from '../../constants';

export const UserManagement: React.FC = () => {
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
      <div className="space-y-6 animate-slide-up">
         {/* ... existing user management content ... */}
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
               <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in">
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
