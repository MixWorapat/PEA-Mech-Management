
export const formatDate = (dateStr: string) => {
  if (!dateStr || dateStr === '-') return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const year = d.getFullYear() < 2400 ? d.getFullYear() + 543 : d.getFullYear();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${year}`;
  } catch { return dateStr; }
};

export const calculateDuration = (startDateStr: string, endDateStr: string, status: string) => {
  const parseDate = (d: string) => {
    try { return new Date(d); } catch { return null; }
  };
  const start = parseDate(startDateStr);
  if (!start || isNaN(start.getTime())) return 0;
  
  let end = new Date();
  if (status.includes('ปิด') || status.includes('เสร็จ')) {
    const closed = parseDate(endDateStr);
    if (closed && !isNaN(closed.getTime())) end = closed;
  }

  let months = (end.getFullYear() - start.getFullYear()) * 12;
  months -= start.getMonth();
  months += end.getMonth();
  return Math.max(0, months);
};
