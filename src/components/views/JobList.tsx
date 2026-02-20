import React, { useState, useEffect, useMemo } from 'react';
import { User, Job } from '../../types';
import { Clock, AlertCircle, CheckCircle2, XCircle, Search, Filter, LayoutGrid, ArrowUp, ArrowDown, ArrowUpDown, Box, Wrench, CheckSquare, Loader2, Calendar, Building, UserCircle, ChevronLeft } from 'lucide-react';
import { STATUS_COLORS, DEPARTMENTS } from '../../constants';
import { formatDate } from '../../utils';

export const JobList: React.FC<{ user: User | null; defaultTab: 'active' | 'pending' | 'closed' | 'cancelled'; onJobClick: (id: string) => void; jobs: Job[]; loading: boolean; onRefresh: () => void }> = ({ user, defaultTab, onJobClick, jobs, loading, onRefresh }) => {
    const [tab, setTab] = useState<'active' | 'pending' | 'closed' | 'cancelled'>(defaultTab);
    const [scorecardFilter, setScorecardFilter] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [deptFilter, setDeptFilter] = useState<string>('all');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
    
    // Sync internal tab state with prop change
    useEffect(() => {
      setTab(defaultTab);
      setScorecardFilter(null); // Reset filter when switching main tabs
    }, [defaultTab]);
  
    // Determine permissions
    const canFilterDept = useMemo(() => {
      if (!user) return false;
      // Check for privileged roles
      return ['Admin', 'Manager', 'Approver', 'Dispatcher'].some(role => user.role.includes(role));
    }, [user]);
  
    // Initialize filter based on permission
    useEffect(() => {
      if (user) {
        if (['Admin', 'Manager', 'Approver', 'Dispatcher'].some(role => user.role.includes(role))) {
          setDeptFilter('all');
        } else {
          setDeptFilter(user.dept);
        }
      }
    }, [user]);
  
    const filteredJobs = useMemo(() => {
      let filtered = jobs;
      
      // 1. Department Filter Logic
      if (canFilterDept) {
         // If user is privileged, they can see 'all' or specific dept
         if (deptFilter !== 'all') {
            filtered = filtered.filter(j => j.dept === deptFilter);
         }
      } else if (user) {
         // Regular users can ONLY see their own department
         filtered = filtered.filter(j => j.dept === user.dept);
      }
  
      // 2. Search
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
    }, [jobs, user, tab, scorecardFilter, search, sortConfig, deptFilter, canFilterDept]);
  
    const scorecardCounts = useMemo(() => {
       let contextJobs = jobs;
       
       // Apply the same department context logic
       if (canFilterDept) {
          if (deptFilter !== 'all') {
             contextJobs = contextJobs.filter(j => j.dept === deptFilter);
          }
       } else if (user) {
          contextJobs = contextJobs.filter(j => j.dept === user.dept);
       }
       
       const activeJobs = contextJobs.filter(j => j.status.includes('ระหว่าง'));
       const counts: Record<string, number> = {};
       ['ตรวจสอบ', 'อะไหล่', 'รอ', 'ดำเนินการ', 'ปิดงาน'].forEach(key => {
          counts[key] = activeJobs.filter(j => (j.pendingType || '').includes(key)).length;
       });
       return counts;
    }, [jobs, user, deptFilter, canFilterDept]);
  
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
  
    const currentTabInfo = {
       'active': { title: 'งานปัจจุบัน', desc: 'รายการงานที่อยู่ระหว่างดำเนินการ' },
       'pending': { title: 'งานรออนุมัติ', desc: 'รายการงานที่รอการอนุมัติหรือตรวจสอบ' },
       'closed': { title: 'ประวัติงานเสร็จ', desc: 'รายการงานที่ดำเนินการเสร็จสิ้นแล้ว' },
       'cancelled': { title: 'งานยกเลิก', desc: 'รายการงานที่ถูกยกเลิก' }
    }[tab];
  
    return (
      <div className="space-y-6 animate-slide-up" key={tab}>
        {/* Department Filter Bar (New Design) */}
        {canFilterDept && (
          <div className="flex flex-col gap-2 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm animate-fade-in">
             <div className="flex items-center gap-2 mb-1">
                <Filter size={14} className="text-indigo-600"/>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">กรองข้อมูลตามแผนก</span>
             </div>
             <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
                <button 
                   onClick={() => setDeptFilter('all')}
                   className={`flex items-center px-4 py-2 rounded-full text-sm font-semibold transition-all border whitespace-nowrap shadow-sm
                      ${deptFilter === 'all' 
                         ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-100 shadow-indigo-200' 
                         : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'}
                   `}
                >
                   <LayoutGrid size={14} className="mr-2"/> ทั้งหมด
                </button>
                {DEPARTMENTS.map(d => (
                   <button 
                      key={d}
                      onClick={() => setDeptFilter(d)}
                      className={`flex items-center px-4 py-2 rounded-full text-sm font-semibold transition-all border whitespace-nowrap shadow-sm
                         ${deptFilter === d 
                            ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-100 shadow-indigo-200' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'}
                      `}
                   >
                      {d}
                   </button>
                ))}
             </div>
          </div>
        )}
  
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
          </div>
        </div>
  
        {/* Internal Tabs */}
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
  
        {/* Scorecards */}
        {tab === 'active' && (
           <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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
                {loading && jobs.length === 0 ? (
                  <tr><td colSpan={10} className="p-12 text-center"><Loader2 className="animate-spin inline text-indigo-600" /></td></tr>
                ) : filteredJobs.length === 0 ? (
                   <tr><td colSpan={10} className="p-12 text-center text-slate-400 italic">ไม่พบข้อมูลตามเงื่อนไข</td></tr>
                ) : filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 transition cursor-pointer group" onClick={() => onJobClick(job.id)}>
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
