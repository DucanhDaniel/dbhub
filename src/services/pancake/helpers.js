import { PANCAKE_REPORT_TEMPLATES_STRUCTURE } from './constants.js';

export function getPancakeTemplateConfigByName(name) {
  for (const group of PANCAKE_REPORT_TEMPLATES_STRUCTURE) {
    const found = group.templates.find(t => t.name === name || t.id === name);
    if (found) return found.config;
  }
  return null;
}

export function toUnixTimestamp(dateStr, endOfDay = false) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  if (endOfDay) d.setHours(23, 59, 59, 999);
  return Math.floor(d.getTime() / 1000);
}

export function formatGmt7(isoStr) {
  if (!isoStr) return "";
  const date = new Date(isoStr);
  if (isNaN(date.getTime())) return isoStr;
  
  // simple YYYY-MM-DD HH:mm:ss in GMT+7
  const pad = (n) => n.toString().padStart(2, '0');
  
  // Adjustment for GMT+7 if needed, but JS Date is usually UTC internally
  // We'll use Intl.DateTimeFormat for simplicity
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(date).replace('T', ' ');
}

export function sanitizeValue(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "boolean") return val ? "Yes" : "No";

  if (Array.isArray(val)) {
    return val.map(v => sanitizeValue(v))
              .filter(Boolean)
              .join(", ");
  }

  if (typeof val === "object") {
    return val.phone_number || val.captured
        || val.number || val.phone || val.value
        || val.text || val.name || val.id
        || val.fb_id || val.fb_name
        || JSON.stringify(val);
  }

  return String(val);
}

export function parseHour(hourStr) {
  if (!hourStr) return "";
  const str = String(hourStr);
  const [datePart, timePart] = str.split(" ");
  if (!datePart) return str;
  
  const parts = datePart.split("/");
  if (parts.length !== 3) return str;

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);

  if (timePart) {
    const [h, m] = timePart.split(":").map(Number);
    return new Date(year, month, day, h || 0, m || 0).toISOString();
  }

  return new Date(year, month, day).toISOString();
}

export function logPancake(taskId, step, status, details) {
    console.log(`[Pancake][${taskId}][${step}] ${status}: ${details}`);
}
