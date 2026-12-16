import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { purgeCache } from '@netlify/cache';
import { INITIAL_SEEDS } from './seed-data.mjs';

export const STORE_NAME = 'daram-cms';
export const CONTENT_KEYS = ['home', 'teachers', 'stories', 'gallery', 'questions', 'schedule', 'popup', 'settings'];
export const COOKIE_NAME = 'daram_cms_session';
export const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours

export function getEnv(name) {
  try {
    if (typeof Netlify !== 'undefined' && Netlify.env && typeof Netlify.env.get === 'function') {
      const val = Netlify.env.get(name);
      if (val !== undefined && val !== '') return val;
    }
  } catch {
    // Fallback to process.env
  }
  return process.env[name] || '';
}

export function getCmsStore() {
  return getStore({ name: STORE_NAME, consistency: 'strong' });
}

export function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input), 'utf8').digest('hex');
}

export function timingSafeEqualHex(aHex, bHex) {
  const a = Buffer.from(String(aHex || ''), 'utf8');
  const b = Buffer.from(String(bHex || ''), 'utf8');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getAuthConfig() {
  const adminId = getEnv('DARAM_ADMIN_ID').trim();
  const passHashEnv = getEnv('DARAM_ADMIN_PASS_HASH').trim().toLowerCase();
  const plainPassEnv = getEnv('DARAM_ADMIN_PASSWORD');
  const sessionSecret = getEnv('DARAM_SESSION_SECRET').trim();

  const effectivePassHash = passHashEnv || (plainPassEnv ? sha256Hex(plainPassEnv) : '');
  const configured = Boolean(adminId && effectivePassHash && sessionSecret && sessionSecret.length >= 16);

  return {
    configured,
    adminId,
    passHash: effectivePassHash,
    sessionSecret
  };
}

export function signSessionToken(adminId, secret) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: adminId,
    iat: now,
    exp: now + SESSION_TTL_SEC,
    nonce: crypto.randomBytes(8).toString('hex')
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token, secret, expectedAdminId) {
  if (!token || !secret || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || !payload.exp || payload.exp < now) return null;
    if (expectedAdminId && payload.sub !== expectedAdminId) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function buildSessionCookie(token, reqUrl) {
  const isSecure = String(reqUrl || '').startsWith('https://');
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL_SEC}`
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearSessionCookie(reqUrl) {
  const isSecure = String(reqUrl || '').startsWith('https://');
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0'
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...extraHeaders
    }
  });
}

export function requireAdmin(req, { mutating = false } = {}) {
  const auth = getAuthConfig();
  if (!auth.configured) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'SETUP_REQUIRED', message: 'Netlify 환경변수(DARAM_ADMIN_ID, DARAM_ADMIN_PASSWORD, DARAM_SESSION_SECRET) 설정이 필요합니다.' },
        503
      )
    };
  }

  if (mutating) {
    const csrfHeader = req.headers.get('x-daram-cms');
    if (csrfHeader !== '1') {
      return {
        ok: false,
        response: jsonResponse({ error: 'CSRF_BLOCKED', message: '잘못된 요청 헤더입니다.' }, 403)
      };
    }
    const origin = req.headers.get('origin');
    if (origin) {
      const reqOrigin = new URL(req.url).origin;
      if (origin !== reqOrigin) {
        return {
          ok: false,
          response: jsonResponse({ error: 'ORIGIN_MISMATCH', message: '허용되지 않은 출처의 요청입니다.' }, 403)
        };
      }
    }
  }

  const cookies = parseCookies(req.headers.get('cookie') || '');
  const token = cookies[COOKIE_NAME];
  const session = verifySessionToken(token, auth.sessionSecret, auth.adminId);
  if (!session) {
    return {
      ok: false,
      response: jsonResponse({ error: 'UNAUTHORIZED', message: '관리자 로그인이 필요합니다.' }, 401)
    };
  }

  return { ok: true, actor: session.sub, session };
}

export function normalizeInstagramUrl(raw) {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (/^(www\.)?instagram\.com\//i.test(val)) return `https://${val}`;
  const handle = val.replace(/^@+/, '').replace(/\/+$/, '');
  if (/^[a-zA-Z0-9._]{1,40}$/.test(handle)) {
    return `https://www.instagram.com/${handle}/`;
  }
  return val;
}

export function isSafeUrl(val) {
  if (!val || typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  if (/^(https?:\/\/|tel:|mailto:|#|\/|[a-zA-Z0-9_\-\.\/]+\.html)/i.test(trimmed)) return true;
  if (trimmed.startsWith('images/') || trimmed.startsWith('/api/media-file/')) return true;
  return false;
}

export function validateUrlsDeep(node, pathStr = 'root') {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      const err = validateUrlsDeep(node[i], `${pathStr}[${i}]`);
      if (err) return err;
    }
    return null;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === 'instagramUrl' && typeof v === 'string') {
      node[k] = normalizeInstagramUrl(v);
    }
    const checkVal = node[k];
    if (typeof checkVal === 'string' && /(url|link|href|image|photo)/i.test(k) && !/(alt|label|text|title|caption|position|mode|style|color|tone)$/i.test(k)) {
      if (!isSafeUrl(checkVal)) {
        return `허용되지 않는 링크 또는 경로 형식입니다 (${k}: ${checkVal.slice(0, 50)})`;
      }
    } else if (checkVal && typeof checkVal === 'object') {
      const err = validateUrlsDeep(checkVal, `${pathStr}.${k}`);
      if (err) return err;
    }
  }
  return null;
}

export function cloneSeed(key) {
  const seed = INITIAL_SEEDS[key] || {};
  return JSON.parse(JSON.stringify(seed));
}

export async function getLiveWithMeta(store, key) {
  const entry = await store.getWithMetadata(`live/${key}`, { type: 'json' });
  if (entry === null || !entry.data) {
    return {
      data: cloneSeed(key),
      etag: 'seed',
      metadata: { seeded: true, updatedAt: INITIAL_SEEDS[key]?.updatedAt || new Date().toISOString() }
    };
  }
  return {
    data: entry.data,
    etag: entry.etag || '',
    metadata: entry.metadata || {}
  };
}

export async function getDraftWithMeta(store, key) {
  const entry = await store.getWithMetadata(`draft/${key}`, { type: 'json' });
  if (entry === null || !entry.data) return null;
  return {
    data: entry.data,
    etag: entry.etag || '',
    metadata: entry.metadata || {}
  };
}

export async function listBackups(store, key) {
  const { blobs } = await store.list({ prefix: `backups/${key}/` });
  const sorted = (blobs || []).sort((a, b) => b.key.localeCompare(a.key));
  return sorted.map((b) => {
    const file = b.key.split('/').pop() || '';
    const ts = file.replace(/\.json$/, '');
    return { key: b.key, ts };
  });
}

export async function createBackupAndPrune(store, key, previousLiveData, actor) {
  if (!previousLiveData) return;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupKey = `backups/${key}/${ts}.json`;
  await store.setJSON(backupKey, {
    backedUpAt: new Date().toISOString(),
    backedUpBy: actor,
    key,
    data: previousLiveData
  });

  const all = await listBackups(store, key);
  if (all.length > 10) {
    const stale = all.slice(10);
    for (const item of stale) {
      await store.delete(item.key);
    }
  }
}

export async function appendAuditLog(store, actor, action, target, detail = '') {
  try {
    const existing = (await store.get('logs/audit', { type: 'json' })) || [];
    const list = Array.isArray(existing) ? existing : [];
    list.unshift({
      ts: new Date().toISOString(),
      actor,
      action,
      target,
      detail: String(detail || '').slice(0, 200)
    });
    await store.setJSON('logs/audit', list.slice(0, 100));
  } catch {
    // Non-fatal audit logging
  }
}

export async function purgeCmsCache(tags = ['daram-public']) {
  try {
    await purgeCache({ tags });
  } catch {
    // Safe no-op in local environment without purge token
  }
}

export function collectMediaReferences(doc, label, refsMap) {
  if (!doc) return;
  const jsonStr = JSON.stringify(doc);
  const regex = /\/api\/media-file\/([a-zA-Z0-9_\-\.]+)/g;
  let match;
  while ((match = regex.exec(jsonStr)) !== null) {
    const id = match[1];
    if (!refsMap.has(id)) refsMap.set(id, new Set());
    refsMap.get(id).add(label);
  }
}

// ==================== SCHEDULE YEAR/MONTH PERMANENT ARCHIVE ====================
// Stored under `schedule-archives/{YYYY-MM}` — never pruned (separate from backups/schedule/ which keeps 10)
export const SCHEDULE_ARCHIVE_PREFIX = 'schedule-archives/';
export const SCHEDULE_ARCHIVE_INDEX_KEY = 'schedule-archives/index';
export const SCHEDULE_STYLES_KEY = 'schedule-styles/presets';

const ARCHIVE_FIELDS = [
  'yearMonth',
  'monthLabel',
  'visible',
  'hoursWeekday',
  'hoursWeekend',
  'hoursNote',
  'weekdayMatrix',
  'weekendSchedule',
  'exportStyle',
  'calendarNotes',
  'memo',
  'publishedAt',
  'updatedAt',
  'updatedBy'
];

export function isValidYearMonth(ym) {
  if (typeof ym !== 'string') return false;
  const m = ym.match(/^(\d{4})-(\d{2})$/);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  return year >= 2000 && year <= 2100 && month >= 1 && month <= 12;
}

function countWeekdayClasses(sch) {
  let n = 0;
  for (const block of Array.isArray(sch?.weekdayMatrix) ? sch.weekdayMatrix : []) {
    for (const row of Array.isArray(block?.rows) ? block.rows : []) {
      for (const cell of Object.values(row?.cells || {})) {
        if (cell && cell.title) n++;
      }
    }
  }
  return n;
}

function countWeekendClasses(sch) {
  let n = 0;
  for (const day of Array.isArray(sch?.weekendSchedule) ? sch.weekendSchedule : []) {
    n += (Array.isArray(day?.sessions) ? day.sessions : []).filter((s) => s && s.title).length;
  }
  return n;
}

export function buildScheduleArchiveDoc(sch, { yearMonth, actor, publishedAt } = {}) {
  const ym = yearMonth || sch?.yearMonth;
  const out = {};
  for (const f of ARCHIVE_FIELDS) {
    if (sch && sch[f] !== undefined) out[f] = JSON.parse(JSON.stringify(sch[f]));
  }
  out.yearMonth = ym;
  out.monthLabel = `${Number(ym.slice(5, 7))}월`;
  if (!Array.isArray(out.weekdayMatrix)) out.weekdayMatrix = [];
  if (!Array.isArray(out.weekendSchedule)) out.weekendSchedule = [];
  if (!out.calendarNotes || typeof out.calendarNotes !== 'object' || Array.isArray(out.calendarNotes)) out.calendarNotes = {};
  out.memo = String(out.memo || '').slice(0, 1000);
  if (publishedAt !== undefined) out.publishedAt = publishedAt;
  out.updatedAt = new Date().toISOString();
  if (actor) out.updatedBy = actor;
  return out;
}

export function buildScheduleArchiveIndexEntry(doc) {
  const ym = doc.yearMonth;
  return {
    yearMonth: ym,
    year: Number(ym.slice(0, 4)),
    month: Number(ym.slice(5, 7)),
    monthLabel: doc.monthLabel || `${Number(ym.slice(5, 7))}월`,
    weekdayClassCount: countWeekdayClasses(doc),
    weekendClassCount: countWeekendClasses(doc),
    hasCustomStyle: Boolean(doc.exportStyle && typeof doc.exportStyle === 'object' && Object.keys(doc.exportStyle).length),
    memo: String(doc.memo || '').slice(0, 140),
    updatedAt: doc.updatedAt || null,
    publishedAt: doc.publishedAt || null
  };
}

export async function readScheduleArchiveIndex(store) {
  const raw = await store.get(SCHEDULE_ARCHIVE_INDEX_KEY, { type: 'json' });
  const list = Array.isArray(raw) ? raw.filter((x) => x && isValidYearMonth(x.yearMonth)) : [];
  return list.sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));
}

export async function getScheduleArchive(store, ym) {
  if (!isValidYearMonth(ym)) return null;
  return store.get(`${SCHEDULE_ARCHIVE_PREFIX}${ym}`, { type: 'json' });
}

export async function saveScheduleArchive(store, sch, { yearMonth, actor, publishedAt } = {}) {
  const ym = yearMonth || sch?.yearMonth;
  if (!isValidYearMonth(ym)) throw new Error('INVALID_YEAR_MONTH');
  const existing = await getScheduleArchive(store, ym);
  const doc = buildScheduleArchiveDoc(sch, {
    yearMonth: ym,
    actor,
    publishedAt: publishedAt !== undefined ? publishedAt : existing?.publishedAt || sch?.publishedAt || null
  });
  await store.setJSON(`${SCHEDULE_ARCHIVE_PREFIX}${ym}`, doc);

  const index = await readScheduleArchiveIndex(store);
  const next = index.filter((x) => x.yearMonth !== ym);
  next.push(buildScheduleArchiveIndexEntry(doc));
  next.sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));
  await store.setJSON(SCHEDULE_ARCHIVE_INDEX_KEY, next);
  return doc;
}

export async function deleteScheduleArchive(store, ym) {
  if (!isValidYearMonth(ym)) return false;
  await store.delete(`${SCHEDULE_ARCHIVE_PREFIX}${ym}`);
  const index = await readScheduleArchiveIndex(store);
  await store.setJSON(SCHEDULE_ARCHIVE_INDEX_KEY, index.filter((x) => x.yearMonth !== ym));
  return true;
}

export async function exportAllScheduleArchives(store) {
  const index = await readScheduleArchiveIndex(store);
  const items = [];
  for (const entry of index) {
    const doc = await getScheduleArchive(store, entry.yearMonth);
    if (doc) items.push(doc);
  }
  return items;
}

// ==================== TIMETABLE EXPORT STYLE SANITIZER ====================
const STYLE_LAYOUTS = ['editorial', 'grid', 'monthly-calendar'];
const STYLE_BG_MODES = ['solid', 'hanji', 'linen', 'gradient', 'image'];
const STYLE_COLOR_KEYS = ['bg', 'bgAlt', 'ink', 'sub', 'accent', 'line', 'cardBg', 'weekendAccent', 'aura1', 'aura2'];
export const DEFAULT_EXPORT_COLORS = {
  bg: '#EFECE4',
  bgAlt: '#E6E1D6',
  ink: '#3A4A40',
  sub: '#5A635C',
  accent: '#A47161',
  line: '#B4887A',
  cardBg: '#F7F5EF',
  weekendAccent: '#3A6B62',
  aura1: '#F6B394',
  aura2: '#8AD4C6'
};

export function sanitizeHexColor(val, fallback) {
  const s = String(val ?? '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toUpperCase();
  }
  return fallback;
}

function cleanText(val, max) {
  return String(val ?? '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F]/g, ' ')
    .trim()
    .slice(0, max);
}

export function sanitizeExportStyle(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const colorsIn = src.colors && typeof src.colors === 'object' ? src.colors : {};
  const colors = {};
  for (const k of STYLE_COLOR_KEYS) colors[k] = sanitizeHexColor(colorsIn[k], DEFAULT_EXPORT_COLORS[k]);
  const typoIn = src.typography && typeof src.typography === 'object' ? src.typography : {};
  const opacity = Number(src.bgOverlayOpacity);
  const bgImageUrl = cleanText(src.bgImageUrl, 400);
  return {
    name: cleanText(src.name, 60) || '맞춤 디자인',
    layout: STYLE_LAYOUTS.includes(src.layout) ? src.layout : 'editorial',
    bgMode: STYLE_BG_MODES.includes(src.bgMode) ? src.bgMode : 'hanji',
    bgImageUrl: bgImageUrl && isSafeUrl(bgImageUrl) && !/^(tel|mailto):/i.test(bgImageUrl) ? bgImageUrl : '',
    bgOverlayOpacity: Number.isFinite(opacity) ? Math.min(0.85, Math.max(0, Math.round(opacity * 100) / 100)) : 0.55,
    colors,
    typography: {
      headerFont: typoIn.headerFont === 'sans' ? 'sans' : 'serif',
      bodyFont: typoIn.bodyFont === 'serif' ? 'serif' : 'sans',
      headerAlign: typoIn.headerAlign === 'center' ? 'center' : 'left'
    },
    headerSubtitle: cleanText(src.headerSubtitle, 60),
    centerQuote: cleanText(src.centerQuote, 120),
    footerNote: cleanText(src.footerNote, 160),
    showYearInHeader: Boolean(src.showYearInHeader),
    weekStart: src.weekStart === 'mon' ? 'mon' : 'sun',
    analysisSummary: cleanText(src.analysisSummary, 600)
  };
}

export function sanitizeStylePresets(raw) {
  const list = Array.isArray(raw) ? raw : [];
  return list
    .filter((p) => p && typeof p === 'object' && p.style)
    .slice(0, 50)
    .map((p) => ({
      id: /^[a-zA-Z0-9_-]{1,40}$/.test(String(p.id || '')) ? String(p.id) : crypto.randomBytes(6).toString('hex'),
      name: cleanText(p.name, 60) || '이름 없는 디자인',
      style: sanitizeExportStyle(p.style),
      updatedAt: p.updatedAt || new Date().toISOString()
    }));
}
