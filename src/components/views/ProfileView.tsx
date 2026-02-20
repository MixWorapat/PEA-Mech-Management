import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { api } from '../../services/api';
import { Button } from '../Button';
import { UserCircle, Edit3, Briefcase, Building } from 'lucide-react';

export const ProfileView: React.FC<{ user: User | null; onUpdate: (u: User) => void }> = ({ user, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [loading, setLoading] = useState(false);
  
    useEffect(() => {
      if (user) {
        setFormData({
          name: user.name,
          avatar: user.avatar,
          password: ''
        });
      }
    }, [user]);
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) return;
      setLoading(true);
      
      // Clean up empty password if not changed
      const dataToSend = { ...formData };
      if (!dataToSend.password) delete dataToSend.password;
  
      const res = await api.updateUser(user.id, dataToSend);
      
      if (res.status === 'success') {
         onUpdate({ ...user, ...dataToSend });
         setIsEditing(false);
         alert('บันทึกข้อมูลสำเร็จ');
      } else {
         alert(res.message || 'บันทึกไม่สำเร็จ');
      }
      setLoading(false);
    };
  
    if (!user) return null;
  
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
         <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                 <UserCircle className="text-indigo-600" /> ข้อมูลส่วนตัว
              </h2>
              <p className="text-slate-500 text-sm mt-1">จัดการข้อมูลบัญชีผู้ใช้งานของคุณ</p>
            </div>
            {!isEditing && (
               <Button variant="secondary" onClick={() => setIsEditing(true)} icon={<Edit3 size={16}/>}>แก้ไขข้อมูล</Button>
            )}
         </div>
  
         <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Header Banner */}
            <div className="h-32 bg-gradient-to-r from-indigo-500 to-blue-600 relative"></div>
            
            <div className="px-8 pb-8">
               <div className="relative -mt-12 mb-6 flex justify-between items-end">
                  <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
                     {user.avatar ? (
                        <img src={user.avatar} className="w-full h-full object-cover rounded-xl bg-slate-100" alt="Profile" />
                     ) : (
                        <div className="w-full h-full bg-indigo-50 text-indigo-500 flex items-center justify-center rounded-xl">
                           <UserCircle size={48}/>
                        </div>
                     )}
                  </div>
                  <div className="mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          user.role === 'Admin' ? 'bg-red-50 text-red-600 border-red-100' : 
                          (user.role === 'Manager' || user.role === 'Approver') ? 'bg-blue-50 text-blue-600 border-blue-100' :
                          'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                         {user.role}
                      </span>
                  </div>
               </div>
  
               {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="col-span-1 md:col-span-2">
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">ชื่อ - นามสกุล</label>
                           <input 
                              type="text" 
                              value={formData.name || ''} 
                              onChange={e => setFormData({...formData, name: e.target.value})}
                              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                              required
                           />
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">รูปโปรไฟล์ (Image URL)</label>
                           <input 
                              type="text" 
                              value={formData.avatar || ''} 
                              onChange={e => setFormData({...formData, avatar: e.target.value})}
                              placeholder="https://..."
                              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                           />
                           <p className="text-[10px] text-slate-400 mt-1">ใส่ลิงก์รูปภาพที่ต้องการแสดง</p>
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">รหัสผ่านใหม่</label>
                           <input 
                              type="password" 
                              value={formData.password || ''} 
                              onChange={e => setFormData({...formData, password: e.target.value})}
                              placeholder="เว้นว่างหากไม่ต้องการเปลี่ยน"
                              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                           />
                        </div>
                     </div>
                     
                     <div className="pt-4 flex gap-3 justify-end border-t border-slate-100">
                        <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>ยกเลิก</Button>
                        <Button type="submit" isLoading={loading}>บันทึกการเปลี่ยนแปลง</Button>
                     </div>
                  </form>
               ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">ชื่อ - นามสกุล</p>
                        <p className="text-lg font-semibold text-slate-800">{user.name}</p>
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">รหัสพนักงาน</p>
                        <p className="text-lg font-semibold text-slate-800 font-num tracking-wide">{user.id}</p>
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">ตำแหน่ง</p>
                        <div className="flex items-center gap-2">
                           <Briefcase size={18} className="text-slate-400"/>
                           <p className="font-medium text-slate-700">{user.position || '-'}</p>
                        </div>
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">แผนก / สังกัด</p>
                        <div className="flex items-center gap-2">
                           <Building size={18} className="text-slate-400"/>
                           <p className="font-medium text-slate-700">{user.dept}</p>
                        </div>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
    );
};
