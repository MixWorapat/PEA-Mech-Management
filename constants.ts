// Replace this URL with your actual Google Apps Script Web App URL after deployment
export const API_URL = 'https://script.google.com/macros/s/AKfycbwL17j3PQO5ExvgqrjuGjF-UoCCRi3cRDVER0YGaO4Xa17LJFh_1e80n-YSzJm1FFgA/exec';

export const DEPARTMENTS = ['ผซก.1', 'ผซก.2', 'ผทค.', 'ผซค.', 'ผพจ.', 'ผจส.'];

// Updated to match the specific logic in the prototype
export const STATUS_COLORS: Record<string, string> = {
  'ปิดงาน': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'เสร็จสิ้น': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'ระหว่างดำเนินการ': 'bg-amber-100 text-amber-700 border-amber-200',
  'รออนุมัติ': 'bg-purple-100 text-purple-700 border-purple-200',
  'รออนุมัติปิดงาน': 'bg-purple-100 text-purple-700 border-purple-200',
  'อนุมัติ': 'bg-purple-100 text-purple-700 border-purple-200',
  'ยกเลิก': 'bg-red-100 text-red-700 border-red-200',
  'default': 'bg-slate-100 text-slate-600 border-slate-200'
};

export const PENDING_TYPES = [
  { name: 'ตรวจสอบรายละเอียด', color: 'blue', icon: 'Search' },
  { name: 'จัดหาอะไหล่', color: 'orange', icon: 'Box' },
  { name: 'รอดำเนินการ', color: 'yellow', icon: 'Clock' },
  { name: 'ดำเนินการ', color: 'cyan', icon: 'Wrench' },
  { name: 'ปิดงาน', color: 'green', icon: 'CheckSquare' }
];