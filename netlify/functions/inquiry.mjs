import crypto from 'node:crypto';
import { getCmsStore, jsonResponse, sha256Hex } from '../lib/cms-lib.mjs';

export default async (req, context) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'BAD_JSON', message: '잘못된 요청 형식입니다.' }, 400);
  }

  const name = String(body.name || '').trim().slice(0, 60);
  const phone = String(body.phone || '').trim().slice(0, 40);
  const program = String(body.program || '방문 상담 예약').trim().slice(0, 80);
  const date = String(body.date || '').trim().slice(0, 30);
  const time = String(body.time || '').trim().slice(0, 60);
  const level = String(body.level || '').trim().slice(0, 80);
  const notes = String(body.notes || '').trim().slice(0, 800);
  const rawRefId = String(body.refId || '').trim().slice(0, 40);

  if (!name || !phone) {
    return jsonResponse({ error: 'MISSING_FIELDS', message: '성함과 연락처를 입력해 주세요.' }, 400);
  }

  const store = getCmsStore();

  // Lightweight IP rate limit: max 10 submissions per 10 minutes
  const ipHash = sha256Hex(context.ip || 'unknown').slice(0, 20);
  const rlKey = `inquiries/rl_${ipHash}`;
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  let attempts = [];
  try {
    const rl = await store.get(rlKey, { type: 'json' });
    attempts = Array.isArray(rl?.attempts) ? rl.attempts.filter((t) => now - t < windowMs) : [];
  } catch {
    attempts = [];
  }

  if (attempts.length >= 10) {
    return jsonResponse({ error: 'RATE_LIMITED', message: '잠시 후 다시 시도해 주세요.' }, 429);
  }

  attempts.push(now);
  try {
    await store.setJSON(rlKey, { attempts });
  } catch {
    // Non-fatal
  }

  const nowIso = new Date().toISOString();
  const id = `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const refId = rawRefId || `DHY-${nowIso.slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`;

  const entry = {
    id,
    refId,
    name,
    phone,
    program,
    date,
    time,
    level,
    notes,
    status: 'new',
    memo: '',
    createdAt: nowIso
  };

  let existing = [];
  try {
    const raw = await store.get('inquiries/list', { type: 'json' });
    if (Array.isArray(raw)) existing = raw;
  } catch {
    existing = [];
  }

  existing.unshift(entry);
  await store.setJSON('inquiries/list', existing.slice(0, 500));

  return jsonResponse({ ok: true, id, refId, createdAt: nowIso }, 201);
};

export const config = {
  path: '/api/public/inquiry'
};
