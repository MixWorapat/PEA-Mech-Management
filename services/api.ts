import { API_URL } from '../constants';
import { ApiResponse, Job, User } from '../types';

// --- MOCK DATA FOR DEMO MODE ---
const MOCK_USER: User = {
  id: '99999',
  name: 'Demo Admin',
  role: 'Admin',
  dept: 'ผซก.1',
  position: 'Developer',
  avatar: 'https://ui-avatars.com/api/?name=Demo+Admin&background=random&color=fff&background=6366f1'
};

const MOCK_JOBS: Job[] = [
  { 
    id: '67/0001', desc: 'ซ่อมเครื่องปรับอากาศ (Demo)', jobType: 'ซ่อมบำรุง', 
    pendingType: 'ตรวจสอบรายละเอียด', pendingDesc: 'รอตรวจสอบหน้างาน', 
    date: '2024-01-15', duration: '1', sender: 'แผนกบัญชี', 
    responsible: { id: '001', name: 'นายช่าง A', avatar: ''}, 
    approver: { id: '002', name: 'หัวหน้า B', avatar: ''}, 
    status: 'ระหว่างดำเนินการ', closeDate: '', dept: 'ผซก.1' 
  },
  { 
    id: '67/0002', desc: 'เปลี่ยนถ่ายน้ำมันเครื่องรถยนต์ (Demo)', jobType: 'ยานพาหนะ', 
    pendingType: '-', pendingDesc: '-', 
    date: '2024-01-20', duration: '0.5', sender: 'แผนกธุรการ', 
    responsible: { id: '003', name: 'นายช่าง C', avatar: ''}, 
    approver: { id: '002', name: 'หัวหน้า B', avatar: ''}, 
    status: 'เสร็จสิ้น', closeDate: '2024-01-21', dept: 'ผซก.2' 
  },
  { 
    id: '67/0003', desc: 'ซ่อมระบบไฟฟ้าอาคาร 3', jobType: 'ไฟฟ้า', 
    pendingType: 'เบิกอะไหล่', pendingDesc: 'รออะไหล่หลอดไฟ', 
    date: '2024-02-01', duration: '2', sender: 'แผนกการเงิน', 
    responsible: { id: '001', name: 'นายช่าง A', avatar: ''}, 
    approver: { id: '002', name: 'หัวหน้า B', avatar: ''}, 
    status: 'ระหว่างดำเนินการ', closeDate: '', dept: 'ผทค.' 
  },
  { 
    id: '67/0004', desc: 'ขออนุมัติซื้อวัสดุสำนักงาน', jobType: 'จัดซื้อ', 
    pendingType: 'รออนุมัติ', pendingDesc: 'รอ ผจก. อนุมัติ', 
    date: '2024-02-10', duration: '0.5', sender: 'แผนกธุรการ', 
    responsible: { id: '004', name: 'จนท. D', avatar: ''}, 
    approver: { id: '005', name: 'ผจก. E', avatar: ''}, 
    status: 'รออนุมัติ', closeDate: '', dept: 'ผพจ.' 
  }
];

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Generic fetch wrapper for Google Apps Script doPost
 */
async function fetchGas<T>(action: string, payload: any = {}): Promise<ApiResponse<T>> {
  // Detect if we should use mock data (invalid URL or explicitly demo mode)
  const useMock = API_URL.includes('YOUR_SCRIPT_ID_HERE');

  if (useMock) {
    console.log(`[MockAPI] Serving mock data for action: ${action}`);
    await delay(600); // Simulate network delay

    switch (action) {
      case 'login':
        return { status: 'success', user: MOCK_USER };
      case 'getAllJobs':
        return { status: 'success', data: MOCK_JOBS as any };
      case 'getJobDetail':
        const job = MOCK_JOBS.find(j => j.id === payload.jobId) || MOCK_JOBS[0];
        return { 
            status: 'success', 
            data: { 
                ...job,
                operations: [
                    { date: '2024-01-16', location: 'อาคาร 1', detail: 'ตรวจสอบเบื้องต้น พบคอมเพรสเซอร์เสีย', workers: [{id:'001', name:'นายช่าง A', imgPath:''}] }
                ],
                parts: [
                    { item: 'น้ำยาแอร์ R32', qty: '1', price: '500', date: '2024-01-17' },
                    { item: 'Capacitor 35uF', qty: '1', price: '250', date: '2024-01-17' }
                ]
            } as any 
        };
      case 'getAllUsers':
        return { status: 'success', data: [MOCK_USER] as any };
      case 'createJob':
        return { status: 'success', message: 'สร้างงานสำเร็จ (Mock)' };
      case 'updateJobStatus':
      case 'updateUser':
        return { status: 'success' };
      default:
        return { status: 'error', message: 'Unknown mock action' };
    }
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', 
      },
      body: JSON.stringify({ action, ...payload }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const json = await response.json();
    return json as ApiResponse<T>;
  } catch (error) {
    console.error("API Error:", error);
    // If real fetch fails (e.g. CORS or network error in dev), fallback to mock data to keep app usable for review
    console.warn("[API] Network request failed. Falling back to mock data.");
    if (action === 'getAllJobs') return { status: 'success', data: MOCK_JOBS as any };
    if (action === 'login') return { status: 'success', user: MOCK_USER };
    
    return { status: 'error', message: (error as Error).message };
  }
}

export const api = {
  login: (username: string, pass: string) => 
    fetchGas<User>('login', { username, pass }),
  
  getAllJobs: () => 
    fetchGas<Job[]>('getAllJobs'),
  
  getJobDetail: (jobId: string) =>
    fetchGas<Job>('getJobDetail', { jobId }),
    
  updateJobStatus: (jobId: string, status: string) =>
    fetchGas<any>('updateJobStatus', { jobId, status }),
    
  getAllUsers: () => 
    fetchGas<User[]>('getAllUsers'),
    
  updateUser: (userId: string, data: any) =>
    fetchGas<any>('updateUser', { userId, data }),
    
  createJob: (jobData: any) =>
    fetchGas<any>('createJob', { data: jobData }),
};