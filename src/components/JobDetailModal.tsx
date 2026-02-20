import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Job, User } from '../types';
import { Loader2, FileText, X, Calendar, UserCircle, Building, Activity, MapPin, Box, AlertTriangle, Edit3 } from 'lucide-react';
import { STATUS_COLORS } from '../constants';
import { formatDate } from '../utils';

export const JobDetailModal: React.FC<{ jobId: string; initialJob: Job | null; user: User | null; onClose: () => void; onStatusChange: () => void }> = ({ jobId, initialJob, user, onClose, onStatusChange }) => {
    const [data, setData] = useState<any>(initialJob || null);
    const [loading, setLoading] = useState(!initialJob);
    const [detailsLoading, setDetailsLoading] = useState(true);
    const [fetchError, setFetchError] = useState(false);
    const [updating, setUpdating] = useState(false);
  
    const loadData = async () => {
      setFetchError(false);
      if (!initialJob) setLoading(true);
      setDetailsLoading(true);
      
      try {
        const res = await api.getJobDetail(jobId);
        if (res.status === 'success') {
          setData(res.data);
        } else {
          console.error("Fetch error:", res.message);
          setFetchError(true);
        }
      } catch (e) {
        console.error("Network error:", e);
        setFetchError(true);
      } finally {
        setLoading(false);
        setDetailsLoading(false);
      }
    };
  
    useEffect(() => {
      loadData();
    }, [jobId]);
  
    const handleStatusUpdate = async (newStatus: string) => {
      if (!newStatus) return;
      if (!confirm(`ยืนยันการเปลี่ยนสถานะเป็น "${newStatus}" ?`)) return;
  
      setUpdating(true);
      try {
        const res = await api.updateJobStatus(jobId, newStatus);
        if (res.status === 'success') {
          await loadData();
          onStatusChange();
        } else {
          alert(res.message || 'เกิดข้อผิดพลาดในการอัปเดตสถานะ');
        }
      } catch (e) {
        alert('Network Error');
      } finally {
        setUpdating(false);
      }
    };
  
    const canEdit = user && (user.role === 'Admin' || user.role === 'Approver' || user.role === 'Manager' || user.role === 'Dispatcher');
  
    if (!jobId) return null;
  
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in">
         <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
               <div>
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                     <FileText className="text-indigo-600" size={24}/> 
                     รายละเอียดงาน {jobId}
                  </h3>
               </div>
               <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition">
                  <X size={24} />
               </button>
            </div>
  
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
               {loading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                     <Loader2 size={40} className="animate-spin text-indigo-600 mb-4"/>
                     <p className="text-slate-400">กำลังโหลดข้อมูล...</p>
                  </div>
               ) : data ? (
                  <>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2 space-y-4">
                           <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                              <h4 className="text-xs font-bold text-indigo-500 uppercase mb-2">ชื่องาน / รายละเอียด</h4>
                              <p className="text-lg font-semibold text-slate-800">{data.desc}</p>
                              <p className="text-sm text-slate-500 mt-1">ประเภท: {data.jobType} | แผนก: {data.dept}</p>
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                 <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">วันที่รับแจ้ง</p>
                                 <div className="flex items-center gap-2 font-medium text-slate-700">
                                    <Calendar size={16} className="text-indigo-500"/> {formatDate(data.date)}
                                 </div>
                              </div>
                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 relative group">
                                 <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">สถานะปัจจุบัน</p>
                                 <div className="flex items-center justify-between">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border ${STATUS_COLORS[data.status] || STATUS_COLORS['default']}`}>
                                      {data.status}
                                    </span>
                                    {canEdit && (
                                      <div className="relative">
                                         <select 
                                            value="" 
                                            onChange={(e) => handleStatusUpdate(e.target.value)}
                                            disabled={updating}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                         >
                                            <option value="" disabled>เปลี่ยนสถานะ</option>
                                            <option value="รออนุมัติ">รออนุมัติ</option>
                                            <option value="ระหว่างดำเนินการ">ระหว่างดำเนินการ</option>
                                            <option value="เสร็จสิ้น">เสร็จสิ้น</option>
                                            <option value="ปิดงาน">ปิดงาน</option>
                                            <option value="ยกเลิก">ยกเลิก</option>
                                         </select>
                                         {updating ? (
                                           <Loader2 size={16} className="animate-spin text-slate-400"/>
                                         ) : (
                                           <div className="p-1 hover:bg-slate-200 rounded cursor-pointer text-slate-400 hover:text-indigo-600 transition" title="เปลี่ยนสถานะ">
                                              <Edit3 size={16} />
                                           </div>
                                         )}
                                      </div>
                                    )}
                                 </div>
                              </div>
                           </div>
                        </div>
                        
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                           <div>
                              <p className="text-[10px] uppercase text-slate-400 font-bold mb-2">ผู้ส่งงาน</p>
                              <div className="flex items-center gap-2">
                                 <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><Building size={16}/></div>
                                 <span className="text-sm font-medium">{data.sender}</span>
                              </div>
                           </div>
                           <div className="pt-3 border-t border-slate-100">
                              <p className="text-[10px] uppercase text-slate-400 font-bold mb-2">ผู้รับผิดชอบ</p>
                              <div className="flex items-center gap-2">
                                 {data.responsible?.avatar ? (
                                    <img src={data.responsible.avatar} className="w-8 h-8 rounded-full object-cover"/> 
                                 ) : (
                                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center"><UserCircle size={18}/></div>
                                 )}
                                 <div>
                                    <p className="text-sm font-bold text-slate-700">{data.responsible?.name || '-'}</p>
                                    <p className="text-[10px] text-slate-400">ID: {data.responsible?.id}</p>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
  
                     <div>
                        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                           <Activity size={18} className="text-orange-500"/> ประวัติการปฏิบัติงาน
                           {detailsLoading && !fetchError && <Loader2 size={16} className="animate-spin text-slate-400 ml-2" />}
                        </h4>
                        {fetchError ? (
                           <div className="text-center py-6 bg-red-50 rounded-xl border border-red-100 flex flex-col items-center gap-2">
                              <AlertTriangle size={24} className="text-red-400"/>
                              <span className="text-sm text-red-600 font-medium">โหลดข้อมูลไม่สำเร็จ</span>
                              <button onClick={loadData} className="text-xs text-indigo-600 hover:underline">ลองใหม่</button>
                           </div>
                        ) : detailsLoading && !data.operations ? (
                           <div className="text-center py-4 text-slate-400 text-xs animate-pulse">กำลังโหลดข้อมูลการปฏิบัติงาน...</div>
                        ) : data.operations && data.operations.length > 0 ? (
                           <div className="space-y-4">
                              {data.operations.map((op: any, i: number) => (
                                 <div key={i} className="flex gap-4 relative">
                                    <div className="flex flex-col items-center w-12 shrink-0">
                                       <div className="w-3 h-3 rounded-full bg-orange-400 ring-4 ring-orange-50 mb-1"></div>
                                       {i !== data.operations.length - 1 && <div className="w-0.5 flex-1 bg-slate-100 my-1"></div>}
                                    </div>
                                    <div className="pb-6 flex-1">
                                       <div className="flex flex-wrap gap-2 items-center text-xs text-slate-500 mb-1">
                                          <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{formatDate(op.date)}</span>
                                          <span className="flex items-center gap-1"><MapPin size={12}/> {op.location}</span>
                                       </div>
                                       <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                                          <p className="text-sm text-slate-700 mb-2">{op.detail}</p>
                                          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-50">
                                             <span className="text-[10px] font-bold text-slate-400 uppercase">ผู้ปฏิบัติงาน:</span>
                                             <div className="flex -space-x-2">
                                                {op.workers.map((w: any, idx: number) => (
                                                   <div key={idx} className="w-6 h-6 rounded-full border border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 overflow-hidden" title={w.name}>
                                                      {w.imgPath ? <img src={w.imgPath} className="w-full h-full object-cover"/> : w.name.charAt(0)}
                                                   </div>
                                                ))}
                                             </div>
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        ) : (
                           <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                              ยังไม่มีข้อมูลการปฏิบัติงาน
                           </div>
                        )}
                     </div>
  
                     <div>
                        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                           <Box size={18} className="text-blue-500"/> รายการเบิกอะไหล่
                           {detailsLoading && !fetchError && <Loader2 size={16} className="animate-spin text-slate-400 ml-2" />}
                        </h4>
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                           <table className="w-full text-sm text-left">
                              <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase">
                                 <tr>
                                    <th className="p-3 pl-4">วันที่</th>
                                    <th className="p-3">รายการ</th>
                                    <th className="p-3 text-center">จำนวน</th>
                                    <th className="p-3 text-right">ราคา/หน่วย</th>
                                    <th className="p-3 text-right pr-4">รวม</th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                 {fetchError ? (
                                    <tr><td colSpan={5} className="p-6 text-center text-red-500 text-xs">โหลดข้อมูลไม่สำเร็จ</td></tr>
                                 ) : detailsLoading && !data.parts ? (
                                    <tr><td colSpan={5} className="p-6 text-center text-slate-400 text-xs animate-pulse">กำลังโหลดข้อมูลอะไหล่...</td></tr>
                                 ) : data.parts && data.parts.length > 0 ? (
                                    data.parts.map((p: any, i: number) => (
                                       <tr key={i} className="hover:bg-slate-50">
                                          <td className="p-3 pl-4 text-slate-500 font-num">{formatDate(p.date)}</td>
                                          <td className="p-3 font-medium text-slate-700">{p.item}</td>
                                          <td className="p-3 text-center font-num">{p.qty}</td>
                                          <td className="p-3 text-right font-num">{Number(p.price).toLocaleString()}</td>
                                          <td className="p-3 text-right pr-4 font-bold text-slate-700 font-num">
                                             {(Number(p.qty) * Number(p.price)).toLocaleString()}
                                          </td>
                                       </tr>
                                    ))
                                 ) : (
                                    <tr><td colSpan={5} className="p-6 text-center text-slate-400">ไม่มีรายการเบิกอะไหล่</td></tr>
                                 )}
                              </tbody>
                              {data.parts && data.parts.length > 0 && (
                                 <tfoot className="bg-slate-50 font-bold text-slate-700">
                                    <tr>
                                       <td colSpan={4} className="p-3 text-right">รวมเป็นเงินทั้งสิ้น</td>
                                       <td className="p-3 text-right pr-4 text-indigo-600 font-num">
                                          {data.parts.reduce((acc: number, p: any) => acc + (Number(p.qty) * Number(p.price)), 0).toLocaleString()} บาท
                                       </td>
                                    </tr>
                                 </tfoot>
                              )}
                           </table>
                        </div>
                     </div>
                  </>
               ) : (
                  <div className="text-center text-red-500">ไม่พบข้อมูลงาน</div>
               )}
            </div>
         </div>
      </div>
    );
};
