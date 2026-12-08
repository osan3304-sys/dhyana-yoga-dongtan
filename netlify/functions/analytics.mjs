import { getCmsStore, jsonResponse, sha256Hex } from '../lib/cms-lib.mjs';

function getKstDateKey() {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

function normalizePagePath(rawPath) {
  const p = String(rawPath || '/').split('?')[0].split('#')[0].trim();
  if (!p || p === '/index.html') return '/';
  return p.slice(0, 80);
}

function classifyReferrer(rawRef, host) {
  const ref = String(rawRef || '').trim();
  if (!ref) return '직접 방문';
  try {
    const u = new URL(ref);
    const h = u.hostname.toLowerCase();
    if (host && h === host.toLowerCase()) return '내부 이동';
    if (h.includes('naver.com') || h.includes('naver.me')) return '네이버';
    if (h.includes('instagram.com') || h.includes('l.instagram.com')) return '인스타그램';
    if (h.includes('google.')) return '구글';
    if (h.includes('kakao.com') || h.includes('daum.net')) return '카카오 · 다음';
    return h.replace(/^www\./, '').slice(0, 40);
  } catch {
    return '기타';
  }
}

export default async (req, context) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false }, 400);
  }

  const page = normalizePagePath(body.path);
  if (page.includes('admin.html')) {
    return jsonResponse({ ok: true, skipped: true });
  }

  const ua = req.headers.get('user-agent') || '';
  if (/bot|crawl|spider|lighthouse|headless|slurp|mediapartners/i.test(ua)) {
    return jsonResponse({ ok: true, bot: true });
  }

  const isMobile = /mobile|android|iphone|ipad|ipod/i.test(ua) || Number(body.vw) < 768;
  const reqHost = new URL(req.url).hostname;
  const referrer = classifyReferrer(body.ref, reqHost);
  const dayKey = getKstDateKey();
  const visitorHash = sha256Hex(`${dayKey}|${context.ip || 'x'}|${ua.slice(0, 80)}`).slice(0, 12);

  const store = getCmsStore();
  let doc = { days: {}, totalViews: 0 };
  try {
    const raw = await store.get('analytics/daily', { type: 'json' });
    if (raw && typeof raw === 'object' && raw.days && typeof raw.days === 'object') {
      doc = raw;
    }
  } catch {
    doc = { days: {}, totalViews: 0 };
  }

  const day = doc.days[dayKey] || {
    views: 0,
    uniques: 0,
    pc: 0,
    mobile: 0,
    pages: {},
    referrers: {},
    seen: []
  };

  day.views = (Number(day.views) || 0) + 1;
  if (isMobile) day.mobile = (Number(day.mobile) || 0) + 1;
  else day.pc = (Number(day.pc) || 0) + 1;

  day.pages = day.pages || {};
  day.pages[page] = (Number(day.pages[page]) || 0) + 1;

  day.referrers = day.referrers || {};
  if (referrer !== '내부 이동') {
    day.referrers[referrer] = (Number(day.referrers[referrer]) || 0) + 1;
  }

  day.seen = Array.isArray(day.seen) ? day.seen : [];
  if (!day.seen.includes(visitorHash)) {
    day.seen.push(visitorHash);
    if (day.seen.length > 2000) day.seen = day.seen.slice(-2000);
    day.uniques = (Number(day.uniques) || 0) + 1;
  }

  doc.days[dayKey] = day;
  doc.totalViews = (Number(doc.totalViews) || 0) + 1;

  // Keep most recent 35 days only (compact storage)
  const keys = Object.keys(doc.days).sort();
  if (keys.length > 35) {
    for (const oldKey of keys.slice(0, keys.length - 35)) {
      delete doc.days[oldKey];
    }
  }

  // Strip `seen` array from past days to keep JSON ultra-small
  for (const k of Object.keys(doc.days)) {
    if (k !== dayKey && Array.isArray(doc.days[k]?.seen)) {
      delete doc.days[k].seen;
    }
  }

  await store.setJSON('analytics/daily', doc);
  return jsonResponse({ ok: true });
};

export const config = {
  path: '/api/public/visit'
};
