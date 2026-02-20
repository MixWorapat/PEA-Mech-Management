
/**
 * PEA Mechanical Job Management System - Backend API
 * Supports React Frontend via doGet/doPost
 */

// Spreadsheet ID ของคุณ
const SPREADSHEET_ID = '128p2wrkeCBJR4--kuTpxdBY8zP1qlJG9bCMrjFA52II';

// ตั้งค่าชื่อ Sheet และ Column ให้ตรงกับไฟล์ Google Sheet
const DB_CONFIG = {
  SHEET_NAMES: {
    USERS: 'Account',
    JOBS: 'งาน_กบค.', 
    OPERATIONS: 'การออกปฏิบัติงาน',
    PARTS: 'เบิกอะไหล่'
  },
  COLUMNS: {
    USERS: { 
      ID: 'รหัสพนักงาน', 
      PASS: 'Password', 
      NAME: 'ชื่อ-นามสกุล', 
      ROLE: 'Level', 
      DEPT: 'แผนก', 
      POS: 'ตำแหน่ง', 
      IMG: 'รูปภาพ' 
    },
    JOBS: { 
      ID: 'เลขงาน', 
      DESC: 'รายละเอียด', 
      JOB_TYPE: 'ประเภทงาน', 
      PENDING_TYPE: 'ประเภทงานค้าง', 
      PENDING_DESC: 'รายละเอียดงานค้าง', 
      DATE_RECV: 'วันที่รับงาน', 
      DURATION: 'ระยะเวลางานค้าง (เดือน)', 
      SENDER: 'ผู้ส่งงาน', 
      RESPONSIBLE: 'ผู้รับผิดชอบงาน', 
      STATUS: 'สถานะ', 
      APPROVER: 'ผู้อนุมัติ', 
      CLOSE_DATE: 'วันที่ปิดงาน', 
      DEPT: 'แผนก', 
      ATTACH: 'เอกสารแนบ' 
    },
    OPERATIONS: { 
      ID: 'ปฏิบัติงาน_ID', 
      JOB_ID: 'เลขงาน',    
      SEQ: 'ครั้งที่',
      WORKER: 'ผู้ออกปฏิบัติงาน', 
      START_DATE: 'วันที่ออกปฏิบัติงาน',
      END_DATE: 'วันที่กลับจากปฏิบัติงาน',
      LOCATION: 'สถานที่ปฏิบัติงาน', 
      REMARK: 'หมายเหตุ' 
    },
    PARTS: { 
      ID: 'ID',           
      JOB_ID: 'เลขงาน',    
      ITEM: 'รายการอะไหล่', 
      QTY: 'จำนวน', 
      PRICE: 'ราคา', 
      DATE: 'วันที่เบิก' 
    }
  }
};

// --- CORE UTILS ---

function _getDb() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/**
 * อ่านข้อมูลจาก Sheet และแปลงเป็น Array of Objects
 */
function _getDataAsObjects(sheetName) {
  try {
    const ss = _getDb();
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) return [];
    
    // Trim headers เพื่อป้องกันปัญหาชื่อคอลัมน์มีเว้นวรรค
    const headers = data[0].map(h => String(h || '').trim());
    const rows = data.slice(1);
    
    return rows.map(row => {
      let obj = {};
      headers.forEach((header, index) => {
        if (header) {
          // Trim ค่าข้อมูลในแต่ละเซลล์ด้วย
          obj[header] = index < row.length ? String(row[index] || '').trim() : ''; 
        }
      });
      return obj;
    });
  } catch (e) {
    Logger.log("Error reading " + sheetName + ": " + e.toString());
    return [];
  }
}

function _getCachedUsers() {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'USERS_DATA_V1';
  const cached = cache.get(cacheKey);
  if (cached) return JSON.parse(cached);
  const users = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.USERS);
  if (users.length > 0) { try { cache.put(cacheKey, JSON.stringify(users), 600); } catch(e) {} }
  return users;
}

// --- API HANDLERS ---

function doPost(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    const result = handleRequest(action, params);
    return createJsonResponse(result);
  } catch (error) { 
    return createJsonResponse({ status: 'error', message: error.toString() }); 
  }
}

function handleRequest(action, params) {
  switch (action) {
    case 'login': return loginUser(params.username, params.pass);
    case 'getAllJobs': return getAllJobs();
    case 'getJobDetail': return getJobDetailWithRelations(params.jobId);
    case 'updateJobStatus': return updateJobStatus(params.jobId, params.status);
    case 'updateJobDetails': return updateJobDetails(params.jobId, params.data);
    case 'getAllUsers': return getAllUsers();
    case 'updateUser': return updateUser(params.userId, params.data);
    case 'createJob': return createNewJob(params.data);
    default: return { status: 'error', message: 'Unknown action' };
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// --- BUSINESS LOGIC ---

function loginUser(username, password) {
  const users = _getCachedUsers(); 
  const COLS = DB_CONFIG.COLUMNS.USERS;
  const foundUser = users.find(u => u[COLS.ID] === String(username) && u[COLS.PASS] === String(password));
  
  if (foundUser) {
    let systemRole = 'Staff';
    const level = String(foundUser[COLS.ROLE] || '').toLowerCase();
    const dept = foundUser[COLS.DEPT];
    if (level.includes('admin')) systemRole = 'Admin';
    else if (level.includes('manager') || level.includes('หัวหน้า')) systemRole = 'Approver';
    return { status: 'success', user: { id: foundUser[COLS.ID], name: foundUser[COLS.NAME], role: systemRole, dept, position: foundUser[COLS.POS], avatar: foundUser[COLS.IMG] } };
  }
  return { status: 'error', message: 'รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง' };
}

function getAllJobs() {
  const rawJobs = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.JOBS);
  const rawUsers = _getCachedUsers();
  const COLS = DB_CONFIG.COLUMNS.JOBS;
  const USER_COLS = DB_CONFIG.COLUMNS.USERS;
  
  const userMap = {};
  rawUsers.forEach(u => { 
    userMap[u[USER_COLS.ID]] = { name: u[USER_COLS.NAME], avatar: u[USER_COLS.IMG] }; 
  });

  const jobs = rawJobs.filter(j => j[COLS.ID]).map(job => {
    const respId = String(job[COLS.RESPONSIBLE] || '').trim();
    return {
      id: job[COLS.ID], 
      desc: job[COLS.DESC], 
      jobType: job[COLS.JOB_TYPE],
      pendingType: job[COLS.PENDING_TYPE] || '-', 
      pendingDesc: job[COLS.PENDING_DESC] || '-',
      date: job[COLS.DATE_RECV], 
      duration: job[COLS.DURATION] || '0',
      sender: job[COLS.SENDER], 
      status: job[COLS.STATUS] || 'รอดำเนินการ',
      closeDate: job[COLS.CLOSE_DATE], 
      dept: job[COLS.DEPT],
      responsible: { id: respId, name: userMap[respId]?.name || respId || '-', avatar: userMap[respId]?.avatar }
    };
  });
  return { status: 'success', data: jobs.reverse() };
}

/**
 * แก้ไข: ฟังก์ชันดึงรายละเอียดงานพร้อมข้อมูลที่เกี่ยวข้อง (Operations & Parts)
 */
function getJobDetailWithRelations(jobId) {
  try {
    const targetId = String(jobId).trim();
    const rawJobs = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.JOBS);
    const JOB_COLS = DB_CONFIG.COLUMNS.JOBS;
    const rawJob = rawJobs.find(j => String(j[JOB_COLS.ID]).trim() === targetId);
    
    if (!rawJob) return { status: 'error', message: 'ไม่พบข้อมูลงาน: ' + targetId };

    const rawUsers = _getCachedUsers();
    const USER_COLS = DB_CONFIG.COLUMNS.USERS;
    const userMap = {};
    rawUsers.forEach(u => { 
      userMap[String(u[USER_COLS.ID]).trim()] = { name: u[USER_COLS.NAME], avatar: u[USER_COLS.IMG] }; 
    });

    const respId = String(rawJob[JOB_COLS.RESPONSIBLE] || '').trim();

    const job = {
      id: rawJob[JOB_COLS.ID], 
      desc: rawJob[JOB_COLS.DESC], 
      jobType: rawJob[JOB_COLS.JOB_TYPE],
      pendingType: rawJob[JOB_COLS.PENDING_TYPE] || '-', 
      pendingDesc: rawJob[JOB_COLS.PENDING_DESC] || '-',
      date: rawJob[JOB_COLS.DATE_RECV], 
      duration: rawJob[JOB_COLS.DURATION] || '0',
      sender: rawJob[JOB_COLS.SENDER], 
      status: rawJob[JOB_COLS.STATUS] || 'รอดำเนินการ',
      closeDate: rawJob[JOB_COLS.CLOSE_DATE], 
      dept: rawJob[JOB_COLS.DEPT],
      responsible: { 
        id: respId, 
        name: userMap[respId]?.name || respId || '-', 
        avatar: userMap[respId]?.avatar 
      }
    };

    // ดึงข้อมูลการปฏิบัติงาน (Operations)
    const OP_COLS = DB_CONFIG.COLUMNS.OPERATIONS;
    const rawOps = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.OPERATIONS);
    const ops = rawOps
      .filter(op => String(op[OP_COLS.JOB_ID]).trim() === targetId)
      .map(op => {
        // จัดการรายชื่อผู้ปฏิบัติงาน (รองรับกรณีเป็น CSV หรือชื่อเดียว)
        const workerIds = (op[OP_COLS.WORKER] || '').split(',').map(s => s.trim()).filter(s => s);
        const workers = workerIds.map(wid => ({ 
          id: wid, 
          name: userMap[wid]?.name || wid, 
          imgPath: userMap[wid]?.avatar || '' 
        }));

        return { 
          id: op[OP_COLS.ID], 
          seq: op[OP_COLS.SEQ], 
          startDate: op[OP_COLS.START_DATE], 
          endDate: op[OP_COLS.END_DATE], 
          workers: workers, 
          location: op[OP_COLS.LOCATION], 
          remark: op[OP_COLS.REMARK] 
        };
      });

    // ดึงข้อมูลอะไหล่ (Parts)
    const PART_COLS = DB_CONFIG.COLUMNS.PARTS;
    const rawPartsData = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.PARTS);
    const parts = rawPartsData
      .filter(p => String(p[PART_COLS.JOB_ID]).trim() === targetId)
      .map(p => ({ 
        id: p[PART_COLS.ID], 
        item: p[PART_COLS.ITEM], 
        qty: parseFloat(p[PART_COLS.QTY]) || 0, 
        price: parseFloat(p[PART_COLS.PRICE]) || 0, 
        date: p[PART_COLS.DATE] 
      }));
    
    return { 
      status: 'success', 
      data: { ...job, operations: ops, parts: parts } 
    };
  } catch (e) { 
    return { status: 'error', message: e.toString() }; 
  }
}

function updateJobStatus(jobId, newStatus) {
  const ss = _getDb();
  const sheet = ss.getSheetByName(DB_CONFIG.SHEET_NAMES.JOBS);
  const data = sheet.getDataRange().getDisplayValues();
  const headers = data[0].map(h => h.trim());
  const COLS = DB_CONFIG.COLUMNS.JOBS;
  const idCol = headers.indexOf(COLS.ID);
  const statusCol = headers.indexOf(COLS.STATUS);
  const closeCol = headers.indexOf(COLS.CLOSE_DATE);
  
  if (idCol === -1 || statusCol === -1) return { status: 'error', message: 'Config error' };
  for (let i = 1; i < data.length; i++) {
    if (data[i][idCol].trim() === String(jobId).trim()) {
      sheet.getRange(i + 1, statusCol + 1).setValue(newStatus);
      if ((newStatus === 'ปิดงาน' || newStatus === 'เสร็จสิ้น') && closeCol > -1) {
        sheet.getRange(i + 1, closeCol + 1).setValue(new Date());
      }
      return { status: 'success' };
    }
  }
  return { status: 'error', message: 'Job not found' };
}

function updateJobDetails(jobId, updatedData) {
  const ss = _getDb();
  const sheet = ss.getSheetByName(DB_CONFIG.SHEET_NAMES.JOBS);
  const data = sheet.getDataRange().getDisplayValues();
  const headers = data[0].map(h => h.trim());
  const COLS = DB_CONFIG.COLUMNS.JOBS;
  const idCol = headers.indexOf(COLS.ID);
  
  let row = -1;
  for (let i = 1; i < data.length; i++) { 
    if (data[i][idCol].trim() === String(jobId).trim()) { 
      row = i + 1; 
      break; 
    } 
  }
  if (row === -1) return { status: 'error', message: 'Job not found' };
  
  // Mapping key จาก Frontend ไปยัง Header ใน Google Sheet
  const map = { 
    desc: COLS.DESC, 
    jobType: COLS.JOB_TYPE, 
    dept: COLS.DEPT, 
    sender: COLS.SENDER, 
    pendingType: COLS.PENDING_TYPE, 
    pendingDesc: COLS.PENDING_DESC,
    responsible: COLS.RESPONSIBLE // ส่งมาเป็น ID
  };

  for (const [key, colName] of Object.entries(map)) {
    if (updatedData[key] !== undefined) {
      const idx = headers.indexOf(colName);
      if (idx > -1) sheet.getRange(row, idx + 1).setValue(updatedData[key]);
    }
  }
  return { status: 'success' };
}

function getAllUsers() {
  const users = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.USERS);
  const COLS = DB_CONFIG.COLUMNS.USERS;
  return { status: 'success', data: users.map(u => ({ id: u[COLS.ID], password: u[COLS.PASS], name: u[COLS.NAME], role: u[COLS.ROLE], dept: u[COLS.DEPT], position: u[COLS.POS], avatar: u[COLS.IMG] })) };
}

function updateUser(userId, updatedData) {
  const ss = _getDb();
  const sheet = ss.getSheetByName(DB_CONFIG.SHEET_NAMES.USERS);
  const data = sheet.getDataRange().getDisplayValues();
  const headers = data[0].map(h => h.trim());
  const COLS = DB_CONFIG.COLUMNS.USERS;
  const idCol = headers.indexOf(COLS.ID);
  
  let row = -1;
  for (let i = 1; i < data.length; i++) { if (data[i][idCol].trim() === String(userId).trim()) { row = i + 1; break; } }
  if (row === -1) return { status: 'error', message: 'User not found' };
  
  const map = { name: COLS.NAME, role: COLS.ROLE, dept: COLS.DEPT, position: COLS.POS, password: COLS.PASS, img: COLS.IMG };
  for (const [key, colName] of Object.entries(map)) {
    if (updatedData[key] !== undefined) {
      const idx = headers.indexOf(colName);
      if (idx > -1) sheet.getRange(row, idx + 1).setValue(updatedData[key]);
    }
  }
  CacheService.getScriptCache().remove('USERS_DATA_V1');
  return { status: 'success' };
}

function createNewJob(formData) {
  try {
    const ss = _getDb();
    const sheet = ss.getSheetByName(DB_CONFIG.SHEET_NAMES.JOBS);
    const lastRow = sheet.getLastRow();
    const year = (new Date().getFullYear() + 543).toString().substr(2);
    const newId = `${year}/${(lastRow).toString().padStart(4, '0')}`;
    
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => h.trim());
    const COLS = DB_CONFIG.COLUMNS.JOBS;
    
    const newRow = headers.map(h => {
      if (h === COLS.ID) return newId;
      if (h === COLS.STATUS) return formData.status || 'ระหว่างดำเนินการ';
      if (h === COLS.DATE_RECV) return new Date(); 
      if (h === COLS.DEPT) return formData.dept || '';
      if (h === COLS.SENDER) return formData.sender || '';
      if (h === COLS.DESC) return formData.desc || '';
      if (h === COLS.JOB_TYPE) return formData.jobType || '';
      if (h === COLS.RESPONSIBLE) return formData.responsibleId || '';
      if (h === COLS.APPROVER) return formData.approverId || '';
      return ''; 
    });
    
    sheet.appendRow(newRow);
    return { status: 'success', newJobId: newId };
  } catch (e) {
    return { status: 'error', message: e.toString() };
  }
}
