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
