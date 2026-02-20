import React, { useState, useEffect, useMemo } from 'react';
import { api } from './services/api';
import { User, Job } from './types';
import { Menu } from 'lucide-react';
import { calculateDuration } from './utils';

// Components
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { JobDetailModal } from './components/JobDetailModal';
import { Dashboard } from './components/views/Dashboard';
import { JobList } from './components/views/JobList';
import { UserManagement } from './components/views/UserManagement';
import { ProfileView } from './components/views/ProfileView';

// --- MAIN APP ---
const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [view, setView] = useState<'login' | 'dashboard' | 'jobs' | 'users' | 'profile'>('login');
    // State to track specific job tab from sidebar
    const [jobTab, setJobTab] = useState<'active' | 'pending' | 'closed' | 'cancelled'>('active');
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    
    // Lifted State for Data Caching
    const [globalJobs, setGlobalJobs] = useState<Job[]>([]);
    const [globalJobsLoading, setGlobalJobsLoading] = useState(false);
    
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
  
    // Fetch Jobs Logic
    const fetchGlobalJobs = async () => {
      setGlobalJobsLoading(true);
      try {
        const res = await api.getAllJobs();
        if (res.status === 'success' && res.data) {
          // Pre-calculate duration to save repetitive processing
          const processed = res.data.map(j => ({
            ...j,
            duration: calculateDuration(j.date, j.closeDate, j.status).toString()
          }));
          setGlobalJobs(processed);
        }
      } catch (e) {
        console.error("Failed to fetch jobs");
      } finally {
        setGlobalJobsLoading(false);
      }
    };
  
    // Fetch data when user logs in or is present
    useEffect(() => {
      if (user) {
        fetchGlobalJobs();
      }
    }, [user]);
  
    const handleLogin = (u: User) => {
      setUser(u);
      localStorage.setItem('pea_mech_user', JSON.stringify(u));
      setView('dashboard');
    };
  
    const handleLogout = () => {
      setUser(null);
      localStorage.removeItem('pea_mech_user');
      setGlobalJobs([]); // Clear cache on logout
      setView('login');
    };
  
    const handleUserUpdate = (updatedUser: User) => {
      setUser(updatedUser);
      localStorage.setItem('pea_mech_user', JSON.stringify(updatedUser));
    };
  
    const selectedJob = useMemo(() => {
      return globalJobs.find(j => j.id === selectedJobId) || null;
    }, [globalJobs, selectedJobId]);
  
    if (view === 'login') return <LoginPage onLogin={handleLogin} />;
  
    return (
      <div className="flex h-screen bg-slate-50 overflow-hidden font-sans relative">
        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/50 z-30 md:hidden backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
  
        {/* Sidebar */}
        <Sidebar 
          user={user}
          view={view}
          setView={setView}
          isCollapsed={isSidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          isMobileOpen={isMobileMenuOpen}
          setMobileOpen={setMobileMenuOpen}
          jobTab={jobTab}
          setJobTab={setJobTab}
          handleLogout={handleLogout}
        />
  
        {/* Main Content Area */}
        <main className={`flex-1 flex flex-col min-w-0 bg-slate-50/50 transition-all duration-300 ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
          {/* Mobile Header */}
          <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between md:hidden sticky top-0 z-20">
             <div className="flex items-center gap-3">
               <button onClick={() => setMobileMenuOpen(true)} className="text-slate-500 hover:text-indigo-600 transition">
                 <Menu size={24} />
               </button>
               <span className="font-bold text-lg text-slate-700">PEA Mech</span>
             </div>
          </header>
  
          <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
            {view === 'dashboard' && <Dashboard user={user} jobs={globalJobs} loading={globalJobsLoading} onRefresh={fetchGlobalJobs} />}
            {view === 'jobs' && <JobList user={user} defaultTab={jobTab} onJobClick={setSelectedJobId} jobs={globalJobs} loading={globalJobsLoading} onRefresh={fetchGlobalJobs} />}
            {view === 'users' && <UserManagement />}
            {view === 'profile' && <ProfileView user={user} onUpdate={handleUserUpdate} />}
          </div>
        </main>
  
        {/* Job Detail Modal - Rendered at root to avoid stacking context issues */}
        {selectedJobId && (
          <JobDetailModal 
            jobId={selectedJobId} 
            initialJob={selectedJob} // Pass the job object from state
            user={user} 
            onClose={() => setSelectedJobId(null)} 
            onStatusChange={fetchGlobalJobs} 
          />
        )}
      </div>
    );
};

export default App;
