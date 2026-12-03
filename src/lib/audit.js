/**
 * audit.js — Studio Print Job Ledger & Daily Sales Audit Engine
 * Records every physical print and export transaction with customer counts,
 * sheet dimensions, timestamp, and revenue; exports to standard accounting CSV.
 */

const STORAGE_KEY = 'autofit_print_audit_log';
const MAX_LOGS = 500;

export function getAuditLogs() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn('Failed to load audit logs:', err);
    return [];
  }
}

function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function logPrintJob({
  jobType = 'Print',
  paperSize = 'Letter',
  customerCount = 1,
  totalPhotos = 1,
  grossRevenue = 0,
  netProfit = 0,
  currency = '₱'
} = {}) {
  const now = new Date();
  const dateStr = getLocalDateString(now);
  const timeStr = now.toTimeString().slice(0, 8);

  const newRecord = {
    id: `AF-${Date.now().toString().slice(-6)}`,
    timestamp: now.toISOString(),
    date: dateStr,
    time: timeStr,
    jobType,
    paperSize,
    customerCount: parseInt(customerCount, 10) || 1,
    totalPhotos: parseInt(totalPhotos, 10) || 1,
    grossRevenue: parseFloat(grossRevenue) || 0,
    netProfit: parseFloat(netProfit) || 0,
    currency: currency || '₱'
  };

  const current = getAuditLogs();
  current.unshift(newRecord);
  if (current.length > MAX_LOGS) current.pop();

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch (err) {
      console.warn('Failed to save audit log:', err);
    }
  }

  return newRecord;
}

export function removeAuditLog(id) {
  const updated = getAuditLogs().filter(l => l.id !== id);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.warn('Failed to update audit logs:', err);
    }
  }
  return updated;
}

export function clearAuditLogs() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function getTodaySalesSummary() {
  const logs = getAuditLogs();
  const today = getLocalDateString();
  const todayLogs = logs.filter(l => l.date === today);

  const totalJobs = todayLogs.length;
  const totalPhotos = todayLogs.reduce((acc, l) => acc + (l.totalPhotos || 0), 0);
  const totalRevenue = todayLogs.reduce((acc, l) => acc + (l.grossRevenue || 0), 0);
  const totalProfit = todayLogs.reduce((acc, l) => acc + (l.netProfit || 0), 0);
  const currency = todayLogs[0]?.currency || '₱';

  return {
    today,
    totalJobs,
    totalPhotos,
    totalRevenue,
    totalProfit,
    currency
  };
}

export function generateAuditCSV(records = null) {
  const list = records || getAuditLogs();
  const headers = [
    'Job ID',
    'Date',
    'Time',
    'Action / Type',
    'Paper Format',
    'Customers',
    'Photos Printed',
    'Currency',
    'Gross Revenue',
    'Net Profit'
  ];

  const rows = list.map(r => [
    `"${r.id}"`,
    `"${r.date}"`,
    `"${r.time}"`,
    `"${r.jobType}"`,
    `"${r.paperSize}"`,
    r.customerCount,
    r.totalPhotos,
    `"${r.currency}"`,
    r.grossRevenue.toFixed(2),
    r.netProfit.toFixed(2)
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

export function downloadAuditCSV(records = null, fileName = null) {
  const csvContent = generateAuditCSV(records);
  const today = getLocalDateString();
  const finalName = fileName || `autofit-daily-sales-${today}.csv`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', finalName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
