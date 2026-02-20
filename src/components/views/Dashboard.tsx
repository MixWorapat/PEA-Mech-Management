import React, { useMemo } from 'react';
import { User, Job } from '../../types';
import { Button } from '../Button';
import { StatCard } from '../StatCard';
import { Loader2, RefreshCw, Calendar, CheckCircle2, Clock, LayoutDashboard, PieChart as PieChartIcon, Table2 } from 'lucide-react';
import { STATUS_COLORS, DEPARTMENTS } from '../../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const Dashboard: React.FC<{ user: User | null; jobs: Job[]; loading: boolean; onRefresh: () => void }> = ({ user, jobs, loading, onRefresh }) => {
    // Compute stats locally from props
    const stats = useMemo(() => {
      // Filter logic based on user role
      let filtered = jobs;
      if (user && user.role !== 'Admin' && user.role !== 'Approver' && user.role !== 'Dispatcher' && user.role !== 'Manager') {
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
  
    if (loading && jobs.length === 0) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  
    return (
      <div className="space-y-6 animate-slide-up">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">ภาพรวมระบบ</h2>
            <p className="text-slate-500 text-sm mt-1">สรุปสถานะการดำเนินงานซ่อมบำรุง</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="secondary" onClick={onRefresh} icon={<RefreshCw size={14} className={loading ? 'animate-spin' : ''} />}>
               {loading ? 'Updating...' : 'Update'}
             </Button>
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
