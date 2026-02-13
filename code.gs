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
    JOBS: 'งาน_กบค.', // อัปเดตตามที่แจ้ง
    OPERATIONS: 'การออกปฏิบัติงาน',
    PARTS: 'เบิกอะไหล่'
  },
  COLUMNS: {
    // ชื่อหัวคอลัมน์ใน Sheet [Account]
    USERS: { 
      ID: 'รหัสพนักงาน', 
      PASS: 'Password', 
      NAME: 'ชื่อ-นามสกุล', 
      ROLE: 'Level', 
      DEPT: 'แผนก', 
      POS: 'ตำแหน่ง', 
      IMG: 'รูปภาพ' 
    },
    // ชื่อหัวคอลัมน์ใน Sheet [งาน_กบค.]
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
    // ชื่อหัวคอลัมน์ใน Sheet [การออกปฏิบัติงาน]
    OPERATIONS: { 
      JOB_ID: 'เลขงาน', 
      DATE: 'วันที่ปฏิบัติงาน', 
      WORKER: 'ผู้ปฏิบัติงาน', 
      LOCATION: 'สถานที่', 
      DETAIL: 'รายละเอียดการซ่อม' 
    },
    // ชื่อหัวคอลัมน์ใน Sheet [เบิกอะไหล่]
    PARTS: { 
      JOB_ID: 'เลขงาน', 
      ITEM: 'รายการอะไหล่', 
      QTY: 'จำนวน', 
      PRICE: 'ราคา', 
      DATE: 'วันที่เบิก' 
    }
  }
};

// --- API DISPATCHER (ส่วนรับคำสั่งจากหน้าเว็บ) ---

function doPost(e) {
  const lock = LockService.getScriptLock();
  // รอ Lock สูงสุด 10 วินาที เพื่อป้องกันการบันทึกชนกัน
  if (lock.tryLock(10000)) {
    try {
      const jsonString = e.postData.contents;
      const params = JSON.parse(jsonString);
      const action = params.action;
      let result = {};

      switch (action) {
        case 'login':
          result = loginUser(params.username, params.pass);
          break;
        case 'getAllJobs':
          result = getAllJobs();
          break;
        case 'getJobDetail':
          result = getJobDetailWithRelations(params.jobId);
          break;
        case 'updateJobStatus':
          result = updateJobStatus(params.jobId, params.status);
          break;
        case 'getAllUsers':
          result = getAllUsers();
          break;
        case 'updateUser':
          result = updateUser(params.userId, params.data);
          break;
        case 'createJob':
          result = createNewJob(params.data);
          break;
        default:
          result = { status: 'error', message: 'Unknown action: ' + action };
      }

      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);

    } catch (error) {
      return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
        .setMimeType(ContentService.MimeType.JSON);
    } finally {
      lock.releaseLock();
    }
  } else {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Server is busy, please try again.' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ status: 'ready', message: 'PEA Mech API is running correctly.' }))
      .setMimeType(ContentService.MimeType.JSON);
}

// --- CORE FUNCTIONS (ฟังก์ชันหลักในการอ่าน/เขียน Sheet) ---

function _getDb() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function _getDataAsObjects(sheetName) {
  try {
    const ss = _getDb();
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      Logger.log("Sheet not found: " + sheetName);
      return [];
    }
    
    const data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) return []; // ถ้ามีแค่หัวตาราง หรือไม่มีข้อมูล
    
    const headers = data[0].map(h => h.trim());
    const rows = data.slice(1);
    
    return rows.map(row => {
      let obj = {};
      headers.forEach((header, index) => {
        // ป้องกันกรณี row สั้นกว่า header
        obj[header] = index < row.length ? row[index] : ''; 
      });
      return obj;
    });
  } catch (e) {
    Logger.log("Error reading " + sheetName + ": " + e.toString());
    return [];
  }
}

// ฟังก์ชันช่วยดึงข้อมูล User พร้อมรูป (Cache เพื่อความเร็ว)
function _getCachedUsers() {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'USERS_DATA_V1';
  const cached = cache.get(cacheKey);
  
  if (cached) return JSON.parse(cached);
  
  const users = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.USERS);
  // Cache ไว้ 10 นาที (600 วินาที)
  if (users.length > 0) {
    try {
      cache.put(cacheKey, JSON.stringify(users), 600); 
    } catch(e) {}
  }
  return users;
}

function _clearUserCache() {
  CacheService.getScriptCache().remove('USERS_DATA_V1');
}

// --- BUSINESS LOGIC (ตรรกะการทำงาน) ---

function loginUser(username, password) {
  try {
    const users = _getCachedUsers(); 
    const COLS = DB_CONFIG.COLUMNS.USERS;
    
    // ค้นหา User ที่รหัสและรหัสผ่านตรงกัน (ตัดช่องว่างหน้าหลัง)
    const foundUser = users.find(u => 
      String(u[COLS.ID] || '').trim() === String(username).trim() && 
      String(u[COLS.PASS] || '').trim() === String(password).trim()
    );
    
    if (foundUser) {
      let systemRole = 'Staff';
      const level = String(foundUser[COLS.ROLE] || '').toLowerCase();
      const dept = String(foundUser[COLS.DEPT] || '');

      // แปลง Level ใน Sheet ให้เป็น Role ของระบบ
      if (level.includes('admin')) systemRole = 'Admin';
      else if (level.includes('manager') || level.includes('หัวหน้า')) systemRole = 'Approver';
      else if (dept === 'ผจส.') systemRole = 'Dispatcher'; // ตัวอย่าง: ผจส. เป็นคนจ่ายงาน

      return { 
        status: 'success', 
        user: {
          id: foundUser[COLS.ID],
          name: foundUser[COLS.NAME],
          role: systemRole, 
          dept: dept,
          position: foundUser[COLS.POS],
          avatar: foundUser[COLS.IMG] || '' // ใช้ URL รูปตรงๆ จาก Sheet
        }
      };
    }
    return { status: 'error', message: 'รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง' };
  } catch (e) {
    return { status: 'error', message: 'Login Error: ' + e.toString() };
  }
}

function getAllJobs() {
  try {
    const rawJobs = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.JOBS);
    const rawUsers = _getCachedUsers();
    const COLS = DB_CONFIG.COLUMNS.JOBS;
    const USER_COLS = DB_CONFIG.COLUMNS.USERS;

    // สร้าง Map User ไว้ดึงชื่อ/รูป จากรหัสพนักงาน
    const userMap = {};
    rawUsers.forEach(u => {
      const uid = String(u[USER_COLS.ID] || '').trim();
      if(uid) userMap[uid] = { name: u[USER_COLS.NAME], avatar: u[USER_COLS.IMG] };
    });

    const jobs = rawJobs.map(job => {
      // ผู้รับผิดชอบ
      const respId = String(job[COLS.RESPONSIBLE] || '').trim();
      let respObj = { id: respId, name: respId || '-', avatar: null };
      if(userMap[respId]) {
        respObj.name = userMap[respId].name;
        respObj.avatar = userMap[respId].avatar;
      }

      // ผู้อนุมัติ
      const appId = String(job[COLS.APPROVER] || '').trim();
      let appObj = { id: appId, name: appId || '-', avatar: null };
      if(userMap[appId]) {
        appObj.name = userMap[appId].name;
        appObj.avatar = userMap[appId].avatar;
      }

      return {
        id: String(job[COLS.ID] || '-'),                 
        desc: String(job[COLS.DESC] || ''),
        jobType: String(job[COLS.JOB_TYPE] || '-'),
        pendingType: String(job[COLS.PENDING_TYPE] || '-'),
        pendingDesc: String(job[COLS.PENDING_DESC] || '-'),
        date: String(job[COLS.DATE_RECV] || ''),
        duration: String(job[COLS.DURATION] || '-'),
        sender: String(job[COLS.SENDER] || '-'),
        responsible: respObj,
        approver: appObj,
        status: String(job[COLS.STATUS] || 'รอดำเนินการ'),
        closeDate: String(job[COLS.CLOSE_DATE] || ''),
        dept: String(job[COLS.DEPT] || '-'),
      };
    });

    // กรองแถวว่างออก และเรียงลำดับล่าสุดขึ้นก่อน
    const validJobs = jobs.filter(j => j.id !== '-' && j.id !== '');
    return { status: 'success', data: validJobs.reverse() };
  } catch (e) {
    return { status: 'error', message: 'Data Error: ' + e.message };
  }
}

function getJobDetailWithRelations(jobId) {
  try {
    const rawOps = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.OPERATIONS);
    const rawParts = _getDataAsObjects(DB_CONFIG.SHEET_NAMES.PARTS);
    const rawUsers = _getCachedUsers();
    const OP_COLS = DB_CONFIG.COLUMNS.OPERATIONS;
    const PART_COLS = DB_CONFIG.COLUMNS.PARTS;
    const USER_COLS = DB_CONFIG.COLUMNS.USERS;
    
    const userMap = {};
    rawUsers.forEach(u => {
      const uid = String(u[USER_COLS.ID] || '').trim();
      if(uid) userMap[uid] = { name: u[USER_COLS.NAME], avatar: u[USER_COLS.IMG] };
    });

    // กรอง Operations ตาม Job ID
    const ops = rawOps.filter(op => String(op[OP_COLS.JOB_ID]) === String(jobId))
      .map(op => {
        // รองรับผู้ปฏิบัติงานหลายคน คั่นด้วย ,
        const workerRaw = String(op[OP_COLS.WORKER] || '');
        const workerIds = workerRaw.split(',').map(s => s.trim());
        const workers = workerIds.map(wid => {
           if(userMap[wid]) return { id: wid, name: userMap[wid].name, imgPath: userMap[wid].avatar };
           return { id: wid, name: wid, imgPath: '' };
        });
        return { 
          date: op[OP_COLS.DATE], 
          workers: workers, 
          location: op[OP_COLS.LOCATION], 
          detail: op[OP_COLS.DETAIL] 
        };
      });

    // กรอง Parts ตาม Job ID
    const parts = rawParts.filter(p => String(p[PART_COLS.JOB_ID]) === String(jobId))
      .map(p => ({ 
        item: p[PART_COLS.ITEM], 
        qty: p[PART_COLS.QTY], 
        price: p[PART_COLS.PRICE], 
        date: p[PART_COLS.DATE] 
      }));
    
    return { status: 'success', data: { operations: ops, parts: parts } };
  } catch (e) {
    return { status: 'success', data: { operations: [], parts: [] } };
  }
}

function createNewJob(formData) {
  try {
    const ss = _getDb();
    const sheet = ss.getSheetByName(DB_CONFIG.SHEET_NAMES.JOBS);
    const COLS = DB_CONFIG.COLUMNS.JOBS;
    
    // สร้างเลขงานอัตโนมัติ (ปี/ลำดับ) เช่น 67/0045
    const lastRow = sheet.getLastRow();
    const year = (new Date().getFullYear() + 543).toString().substr(2);
    // นับจำนวนแถวข้อมูลจริง (ลบหัวตาราง)
    const newId = `${year}/${(lastRow).toString().padStart(4, '0')}`;
    
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => h.trim());
    const newRow = headers.map(h => {
      if (h === COLS.ID) return newId;
      if (h === COLS.STATUS) return 'ระหว่างดำเนินการ';
      if (h === COLS.DATE_RECV) return new Date(); // ใส่วันที่ปัจจุบัน
      if (h === COLS.DEPT) return formData.dept;
      if (h === COLS.SENDER) return formData.sender;
      if (h === COLS.DESC) return formData.desc;
      return ''; // คอลัมน์อื่นๆ เว้นว่างไว้
    });
    
    sheet.appendRow(newRow);
    return { status: 'success', message: 'สร้างงานสำเร็จ', newJobId: newId };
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
  
  const idColIndex = headers.indexOf(COLS.ID);
  const statusColIndex = headers.indexOf(COLS.STATUS);
  const closeDateIndex = headers.indexOf(COLS.CLOSE_DATE);
  
  if (idColIndex === -1) return { status: 'error', message: 'หาคอลัมน์เลขงานไม่เจอ' };

  // ค้นหาแถวที่ตรงกับ Job ID
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idColIndex]) === String(jobId)) {
      // อัปเดตสถานะ
      sheet.getRange(i + 1, statusColIndex + 1).setValue(newStatus);
      // ถ้าสถานะเป็นปิดงาน ให้ลงวันที่ปิดด้วย
      if (newStatus === 'ปิดงาน' && closeDateIndex > -1) {
        sheet.getRange(i + 1, closeDateIndex + 1).setValue(new Date());
      }
      return { status: 'success' };
    }
  }
  return { status: 'error', message: 'ไม่พบเลขงานนี้ในระบบ' };
}

function getAllUsers() {
  try {
    const rawUsers = _getCachedUsers();
    const COLS = DB_CONFIG.COLUMNS.USERS;
    
    const users = rawUsers.map(u => ({
      id: String(u[COLS.ID] || ''),
      password: String(u[COLS.PASS] || ''),
      name: String(u[COLS.NAME] || ''),
      role: String(u[COLS.ROLE] || 'User'),
      dept: String(u[COLS.DEPT] || ''),
      position: String(u[COLS.POS] || ''),
      avatar: u[COLS.IMG]
    }));
    return { status: 'success', data: users };
  } catch (e) {
    return { status: 'error', message: e.toString() };
  }
}

function updateUser(userId, updatedData) {
  try {
    const ss = _getDb();
    const sheet = ss.getSheetByName(DB_CONFIG.SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getDisplayValues();
    const headers = data[0].map(h => h.trim());
    const COLS = DB_CONFIG.COLUMNS.USERS;
    
    const idIndex = headers.indexOf(COLS.ID);
    if (idIndex === -1) return { status: 'error', message: 'หาคอลัมน์รหัสพนักงานไม่เจอ' };
    
    let rowIndex = -1;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][idIndex]) === String(userId)) {
        rowIndex = i + 1;
        break;
      }
    }
    
    if (rowIndex === -1) return { status: 'error', message: 'ไม่พบผู้ใช้นี้' };
    
    // Map ข้อมูลจาก Frontend ให้ตรงกับชื่อคอลัมน์ใน Sheet
    const mapFields = {
      name: COLS.NAME, 
      role: COLS.ROLE, 
      dept: COLS.DEPT,
      position: COLS.POS, 
      password: COLS.PASS, 
      img: COLS.IMG // กรณีส่งเป็น Link มาตรงๆ
    };
    
    // วนลูปอัปเดตเฉพาะค่าที่มีการส่งมา
    for (const [key, colName] of Object.entries(mapFields)) {
      if (updatedData[key] !== undefined && updatedData[key] !== null) {
        const colIndex = headers.indexOf(colName);
        if (colIndex > -1) sheet.getRange(rowIndex, colIndex + 1).setValue(updatedData[key]);
      }
    }
    
    _clearUserCache(); // ล้าง Cache เพื่อให้ข้อมูลอัปเดตทันที
    return { status: 'success' };
  } catch (e) {
    return { status: 'error', message: e.toString() };
  }
}