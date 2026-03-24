import { GOOGLE_ADS_REPORT_TEMPLATES_STRUCTURE } from "./constants.js";

/**
 * Lấy template config dựa trên tên
 */
export function getGoogleTemplateConfigByName(name) {
  for (const group of GOOGLE_ADS_REPORT_TEMPLATES_STRUCTURE) {
    const template = group.templates.find((t) => t.name === name);
    if (template) return template.config;
  }
  return null;
}

export function getByPath_(obj, dottedPath) {
  const parts = String(dottedPath).split('.');
  let cur = obj;
  for (let i = 0; i < parts.length; i++) {
    if (cur == null) return '';
    const key = parts[i];
    const k1 = key;
    const k2 = toCamel_(key);
    const k3 = toSnake_(key);
    if (cur.hasOwnProperty(k1)) { cur = cur[k1]; continue; }
    if (cur.hasOwnProperty(k2)) { cur = cur[k2]; continue; }
    if (cur.hasOwnProperty(k3)) { cur = cur[k3]; continue; }
    return '';
  }
  if (/\.id$/i.test(dottedPath)) {
    return typeof cur === 'string' ? cur.replace(/-/g, '') : cur;
  }
  return cur == null ? '' : cur;
}

export function parseSearchStreamMinimal_(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.flatMap(ch => Array.isArray(ch.results) ? ch.results : []);
    }
    if (parsed && Array.isArray(parsed.results)) {
      return parsed.results;
    }
  } catch (e) {
    const lines = String(raw).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const out = [];
    for (const line of lines) {
      try {
        const o = JSON.parse(line);
        if (o && Array.isArray(o.results)) out.push(...o.results);
      } catch (_) {}
    }
    return out;
  }
  return [];
}

export function uniqueKeepOrder_(arr) {
  const seen = new Set();
  const out = [];
  for (const x of arr) {
    const k = String(x);
    if (!seen.has(k)) { seen.add(k); out.push(k); }
  }
  return out;
}

export function sanitizeId_(v) {
  if (v == null) return '';
  return String(v).replace(/-/g, '').trim();
}

export function safeTruncate_(s, n) {
  if (!s) return '';
  return s.length > n ? s.slice(0, n) + '…' : s;
}

export function toCamel_(s) {
  return String(s).replace(/[_-](\w)/g, (_, c) => c.toUpperCase());
}

export function toSnake_(s) {
  return String(s).replace(/[A-Z]/g, c => '_' + c.toLowerCase()).replace(/^_/, '');
}
