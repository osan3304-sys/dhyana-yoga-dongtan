import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';
import {
  appendAuditLog,
  cloneSeed,
  collectMediaReferences,
  CONTENT_KEYS,
  createBackupAndPrune,
  deleteScheduleArchive,
  exportAllScheduleArchives,
  getScheduleArchive,
  isValidYearMonth,
  readScheduleArchiveIndex,
  sanitizeExportStyle,
  sanitizeStylePresets,
  saveScheduleArchive,
  SCHEDULE_STYLES_KEY,
  getAuthConfig,
  getCmsStore,
  getDraftWithMeta,
  getLiveWithMeta,
  jsonResponse,
  listBackups,
  purgeCmsCache,
  requireAdmin,
  sha256Hex,
  timingSafeEqualHex,
  validateUrlsDeep
} from '../lib/cms-lib.mjs';

const VISION_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash'];

const STYLE_ANALYSIS_PROMPT = `You are a senior graphic designer analyzing a reference image of a calendar, timetable or poster for a premium yoga studio in Korea (Dhyana Yoga Dongtan).
Extract its visual style so a timetable PNG can be re-rendered in the same mood. Respond ONLY with a JSON object of this exact shape:
{
  "name": string (short Korean preset name, e.g. "웜 베이지 미니멀"),
  "layout": "editorial" | "grid" | "monthly-calendar"  (monthly-calendar if the image is a month calendar with date cells; grid if it is a bordered table; otherwise editorial),
  "bgMode": "solid" | "hanji" | "linen" | "gradient"  (hanji = warm paper grain, linen = woven fabric texture, gradient = soft gradient),
  "bgOverlayOpacity": number 0..0.85,
  "colors": { "bg": hex, "bgAlt": hex, "ink": hex (main text), "sub": hex (secondary text), "accent": hex (time / highlight), "line": hex (dividers), "cardBg": hex (cells / cards), "weekendAccent": hex, "aura1": hex, "aura2": hex },
  "typography": { "headerFont": "serif" | "sans", "bodyFont": "sans" | "serif", "headerAlign": "left" | "center" },
  "headerSubtitle": string (Korean, <= 20 chars, e.g. "디야나요가 정규수련"),
  "centerQuote": string (Korean, calm one-line quote, <= 40 chars),
  "footerNote": string (Korean, <= 60 chars),
  "showYearInHeader": boolean,
  "analysisSummary": string (2-3 Korean sentences describing the detected palette, texture, typography and layout)
}
All colors must be 6-digit hex like #A47161. Ensure ink has strong contrast against bg for legibility.`;

async function analyzeStyleWithGemini({ imageBase64, mimeType, hint }) {
  const ai = new GoogleGenAI({});
  const parts = [
    { inlineData: { mimeType, data: imageBase64 } },
    { text: `${STYLE_ANALYSIS_PROMPT}${hint ? `\n\n관리자 요청 메모: ${String(hint).slice(0, 300)}` : ''}` }
  ];
  let lastErr = null;
  for (const model of VISION_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: { responseMimeType: 'application/json', temperature: 0.3 }
      });
      const text = String(response.text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
      const parsed = JSON.parse(text);
      return { model, style: parsed };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('AI_UNAVAILABLE');
}

const BUILTIN_IMAGES = [
  { url: 'images/director-portrait.jpg', name: '프로필 · 도연 원장 세로 화보' },
  { url: 'images/teacher-jihee.jpg', name: '프로필 · 최지희 선생님 후굴 화보' },
  { url: 'images/teacher-sangil.jpg', name: '프로필 · 박상일 선생님 후굴 화보' },
  { url: 'images/teacher-suye.jpg', name: '프로필 · 오수예 선생님 수련 화보' },
  { url: 'images/teacher-hyeonbi.jpg', name: '프로필 · 현비 선생님 수련 화보' },
  { url: 'images/teacher-m.jpg', name: '프로필 · M 선생님 아쉬탕가 수련' },
  { url: 'images/hero-studio-watch-removed.jpg', name: '메인 히어로 마이솔 핸즈온' },
  { url: 'images/director-kapotasana.jpg', name: '브랜드 철학 등 뒤 합장' },
  { url: 'images/mysore-hands-on.jpg', name: '1:1 마이솔 후굴 교정' },
  { url: 'images/mysore-adjust.jpg', name: '아쉬탕가 정렬 교정' },
  { url: 'images/program-mysore.jpg', name: '프로그램 마이솔' },
  { url: 'images/program-hatha.jpg', name: '프로그램 하타' },
  { url: 'images/mudra-stillness.jpg', name: '프로그램 인요가·명상' },
  { url: 'images/promo-dawn.jpg', name: '소식 · 장기수련 이벤트' },
  { url: 'images/promo-bazaar.jpg', name: '소식 · 연말 바자회' },
  { url: 'images/concierge-tea.jpg', name: '방문 상담 다담' },
  { url: 'images/timetable-default.png', name: '기본 정규 시간표 이미지' },
  { url: 'images/naver-studio-hall.jpg', name: '갤러리 · 메인 수련실 전경' },
  { url: 'images/naver-kapotasana-bw.jpg', name: '갤러리 · 카포타사나 흑백' },
  { url: 'images/naver-mudra-hands.jpg', name: '갤러리 · 무드라 손끝' },
  { url: 'images/naver-updog-class.jpg', name: '갤러리 · 업독 그룹 수련' },
  { url: 'images/naver-warrior-flow.jpg', name: '갤러리 · 전사 자세' },
  { url: 'images/naver-lounge-arch.jpg', name: '갤러리 · 라운지 아치' },
  { url: 'images/naver-forward-fold.jpg', name: '갤러리 · 파스치모타나사나' },
  { url: 'images/naver-wheel-backbend.jpg', name: '갤러리 · 우르드바 다누라사나' },
  { url: 'images/naver-feet-alignment.jpg', name: '갤러리 · 발끝 정렬' },
  { url: 'images/naver-twist-balance.jpg', name: '갤러리 · 트위스트 그룹' },
  { url: 'images/naver-workshop-gather.jpg', name: '갤러리 · 스페셜 워크숍' },
  { url: 'images/naver-savasana-rest.jpg', name: '갤러리 · 사바아사나' },
  { url: 'images/naver-portrait-ekapada.jpg', name: '갤러리 · 세로 집중 흑백' },
  { url: 'images/naver-portrait-lotus.jpg', name: '갤러리 · 세로 좌법 균형' },
  { url: 'images/naver-portrait-twist.jpg', name: '갤러리 · 세로 트위스트' },
  { url: 'images/footer-bg.jpg', name: '푸터 기본 배경' },
  { url: 'images/og-image.jpg', name: '카카오톡 공유 대표 OG 이미지' }
];

function verifyImageMagicBytes(buf, mime) {
  if (!buf || buf.length < 12) return false;
  if (mime === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === 'image/webp') {
    const riff = buf.slice(0, 4).toString('ascii') === 'RIFF';
    const webp = buf.slice(8, 12).toString('ascii') === 'WEBP';
    return riff && webp;
  }
  return false;
}

async function scanAllMediaUsage(store) {
  const refsMap = new Map();
  for (const key of CONTENT_KEYS) {
    const [live, draft] = await Promise.all([
      getLiveWithMeta(store, key),
      getDraftWithMeta(store, key)
    ]);
    collectMediaReferences(live?.data, `공개:${key}`, refsMap);
    if (draft?.data) collectMediaReferences(draft.data, `임시:${key}`, refsMap);
  }
  return refsMap;
}

export default async (req, context) => {
  const action = context.params?.action || '';
  const isMutating = req.method !== 'GET';
  const authCheck = requireAdmin(req, { mutating: isMutating });
  if (!authCheck.ok) return authCheck.response;

  const actor = authCheck.actor;
  const store = getCmsStore();
  const url = new URL(req.url);

  // 1. Dashboard Overview
  if (action === 'overview' && req.method === 'GET') {
    const sections = {};
    for (const key of CONTENT_KEYS) {
      const [live, draft, backups] = await Promise.all([
        getLiveWithMeta(store, key),
        getDraftWithMeta(store, key),
        listBackups(store, key)
      ]);
      sections[key] = {
        updatedAt: live.metadata?.updatedAt || live.data?.updatedAt || '-',
        seeded: Boolean(live.metadata?.seeded),
        hasDraft: Boolean(draft),
        draftUpdatedAt: draft?.metadata?.updatedAt || null,
        backupCount: backups.length,
        itemCount: Array.isArray(live.data?.items) ? live.data.items.length : null
      };
    }

    const mediaIndex = (await store.get('media/index', { type: 'json' })) || [];
    const mediaList = Array.isArray(mediaIndex) ? mediaIndex : [];
    const totalBytes = mediaList.reduce((acc, m) => acc + (Number(m.size) || 0), 0);
    const auditLogs = ((await store.get('logs/audit', { type: 'json' })) || []).slice(0, 100);

    let passwordOverride = { active: false, updatedAt: null, updatedBy: null };
    try {
      const cred = await store.get('auth/credentials', { type: 'json' });
      if (cred && typeof cred.passHash === 'string' && /^[a-f0-9]{64}$/i.test(cred.passHash)) {
        passwordOverride = {
          active: true,
          updatedAt: cred.updatedAt || null,
          updatedBy: cred.updatedBy || null
        };
      }
    } catch {
      // Non-fatal
    }

    let inquiryStats = { total: 0, unread: 0 };
    try {
      const inqList = (await store.get('inquiries/list', { type: 'json' })) || [];
      if (Array.isArray(inqList)) {
        inquiryStats = {
          total: inqList.length,
          unread: inqList.filter((x) => !x.status || x.status === 'new').length
        };
      }
    } catch {
      // Non-fatal
    }

    let analytics = {
      todayViews: 0,
      todayUniques: 0,
      weekViews: 0,
      monthViews: 0,
      totalViews: 0,
      last14Days: [],
      deviceSplit: { pc: 0, mobile: 0 },
      topPages: [],
      topReferrers: []
    };
    try {
      const aDoc = (await store.get('analytics/daily', { type: 'json' })) || { days: {}, totalViews: 0 };
      const daysObj = aDoc && typeof aDoc.days === 'object' ? aDoc.days : {};
      const nowKst = Date.now() + 9 * 60 * 60 * 1000;
      const getKeyOffset = (daysAgo) => new Date(nowKst - daysAgo * 86400000).toISOString().slice(0, 10);
      const todayKey = getKeyOffset(0);
      const todayEntry = daysObj[todayKey] || {};

      let weekViews = 0;
      let monthViews = 0;
      let pcTotal = 0;
      let mobileTotal = 0;
      const pageTotals = {};
      const refTotals = {};

      for (let i = 0; i < 30; i++) {
        const k = getKeyOffset(i);
        const d = daysObj[k];
        if (!d) continue;
        const v = Number(d.views) || 0;
        monthViews += v;
        if (i < 7) weekViews += v;
        pcTotal += Number(d.pc) || 0;
        mobileTotal += Number(d.mobile) || 0;
        for (const [pk, pv] of Object.entries(d.pages || {})) {
          pageTotals[pk] = (pageTotals[pk] || 0) + (Number(pv) || 0);
        }
        for (const [rk, rv] of Object.entries(d.referrers || {})) {
          refTotals[rk] = (refTotals[rk] || 0) + (Number(rv) || 0);
        }
      }

      const last14Days = [];
      for (let i = 13; i >= 0; i--) {
        const k = getKeyOffset(i);
        const d = daysObj[k] || {};
        last14Days.push({
          date: k,
          label: k.slice(5).replace('-', '/'),
          views: Number(d.views) || 0,
          uniques: Number(d.uniques) || 0
        });
      }

      analytics = {
        todayViews: Number(todayEntry.views) || 0,
        todayUniques: Number(todayEntry.uniques) || 0,
        weekViews,
        monthViews,
        totalViews: Number(aDoc.totalViews) || monthViews,
        last14Days,
        deviceSplit: { pc: pcTotal, mobile: mobileTotal },
        topPages: Object.entries(pageTotals)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([path, views]) => ({ path, views })),
        topReferrers: Object.entries(refTotals)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([source, views]) => ({ source, views }))
      };
    } catch {
      // Non-fatal
    }

    return jsonResponse({
      adminId: actor,
      sections,
      mediaCount: mediaList.length,
      mediaTotalBytes: totalBytes,
      auditLogs,
      passwordOverride,
      inquiryStats,
      analytics
    });
  }

  // 2. Read Single Content Key (live + draft + backups)
  if (action === 'content' && req.method === 'GET') {
    const key = url.searchParams.get('key') || '';
    if (!CONTENT_KEYS.includes(key)) {
      return jsonResponse({ error: 'INVALID_KEY', message: '유효하지 않은 콘텐츠 키입니다.' }, 400);
    }

    const [live, draft, backups] = await Promise.all([
      getLiveWithMeta(store, key),
      getDraftWithMeta(store, key),
      listBackups(store, key)
    ]);

    return jsonResponse({
      key,
      live: live.data,
      liveEtag: live.etag,
      liveMeta: live.metadata,
      draft: draft ? draft.data : null,
      draftEtag: draft ? draft.etag : null,
      draftMeta: draft ? draft.metadata : null,
      hasDraft: Boolean(draft),
      backups
    });
  }

  // 3. Read Specific Backup Payload (for preview/diff)
  if (action === 'backup-detail' && req.method === 'GET') {
    const key = url.searchParams.get('key') || '';
    const ts = url.searchParams.get('ts') || '';
    if (!CONTENT_KEYS.includes(key) || !ts) {
      return jsonResponse({ error: 'BAD_PARAMS' }, 400);
    }
    const snap = await store.get(`backups/${key}/${ts}.json`, { type: 'json' });
    if (!snap) return jsonResponse({ error: 'NOT_FOUND' }, 404);
    return jsonResponse(snap);
  }

  // 4. Save Draft (does NOT affect live public site)
  if (action === 'draft' && req.method === 'POST') {
    const body = await req.json();
    const key = body.key || '';
    const data = body.data;
    const expectedDraftEtag = body.expectedDraftEtag || '';

    if (!CONTENT_KEYS.includes(key) || !data || typeof data !== 'object') {
      return jsonResponse({ error: 'BAD_PAYLOAD', message: '잘못된 저장 데이터입니다.' }, 400);
    }

    const urlErr = validateUrlsDeep(data);
    if (urlErr) return jsonResponse({ error: 'INVALID_URL', message: urlErr }, 400);

    if (expectedDraftEtag) {
      const existingDraft = await getDraftWithMeta(store, key);
      if (existingDraft && existingDraft.etag && existingDraft.etag !== expectedDraftEtag) {
        return jsonResponse(
          { error: 'CONFLICT', message: '다른 창에서 임시저장본이 먼저 수정되었습니다. 새로고침 후 확인해 주세요.' },
          409
        );
      }
    }

    const nowIso = new Date().toISOString();
    data.updatedAt = nowIso.slice(0, 10);
    const writeRes = await store.setJSON(`draft/${key}`, data, {
      metadata: { updatedAt: nowIso, updatedBy: actor }
    });

    await appendAuditLog(store, actor, 'DRAFT_SAVE', key, `${key} 임시저장`);
    return jsonResponse({
      ok: true,
      draftEtag: writeRes?.etag || '',
      updatedAt: nowIso
    });
  }

  // 5. Discard Draft
  if (action === 'discard-draft' && req.method === 'POST') {
    const body = await req.json();
    const key = body.key || '';
    if (!CONTENT_KEYS.includes(key)) {
      return jsonResponse({ error: 'INVALID_KEY' }, 400);
    }
    await store.delete(`draft/${key}`);
    await appendAuditLog(store, actor, 'DRAFT_DISCARD', key, `${key} 임시저장 취소`);
    return jsonResponse({ ok: true });
  }

  // 6. Publish to Live (auto-backup previous live -> keep 10 -> update live -> delete draft -> purge CDN)
  if (action === 'publish' && req.method === 'POST') {
    const body = await req.json();
    const key = body.key || '';
    const data = body.data;
    const expectedLiveEtag = body.expectedLiveEtag || '';

    if (!CONTENT_KEYS.includes(key) || !data || typeof data !== 'object') {
      return jsonResponse({ error: 'BAD_PAYLOAD', message: '잘못된 공개 데이터입니다.' }, 400);
    }

    const urlErr = validateUrlsDeep(data);
    if (urlErr) return jsonResponse({ error: 'INVALID_URL', message: urlErr }, 400);

    const currentLive = await getLiveWithMeta(store, key);
    if (
      expectedLiveEtag &&
      expectedLiveEtag !== 'seed' &&
      currentLive.etag !== 'seed' &&
      currentLive.etag &&
      currentLive.etag !== expectedLiveEtag
    ) {
      return jsonResponse(
        { error: 'CONFLICT', message: '다른 관리자가 먼저 공개본을 변경했습니다. 새로고침 후 다시 시도해 주세요.' },
        409
      );
    }

    await createBackupAndPrune(store, key, currentLive.data, actor);

    const nowIso = new Date().toISOString();
    data.updatedAt = nowIso.slice(0, 10);

    // Schedule: never lose a month — archive previous live month (if not archived yet) before overwrite
    let archivedYearMonth = null;
    if (key === 'schedule') {
      if (data.yearMonth !== undefined && data.yearMonth !== '' && !isValidYearMonth(data.yearMonth)) {
        return jsonResponse({ error: 'INVALID_YEAR_MONTH', message: '적용 연·월 형식(YYYY-MM)이 올바르지 않습니다.' }, 400);
      }
      if (data.exportStyle) data.exportStyle = sanitizeExportStyle(data.exportStyle);
      try {
        const prev = currentLive.data;
        if (!currentLive.metadata?.seeded && prev && isValidYearMonth(prev.yearMonth) && prev.yearMonth !== data.yearMonth) {
          const prevArchived = await getScheduleArchive(store, prev.yearMonth);
          if (!prevArchived) {
            await saveScheduleArchive(store, prev, {
              yearMonth: prev.yearMonth,
              actor,
              publishedAt: currentLive.metadata?.updatedAt || null
            });
          }
        }
      } catch {
        // Non-fatal: previous month archive failure must not block publish
      }
    }

    const writeRes = await store.setJSON(`live/${key}`, data, {
      metadata: { updatedAt: nowIso, updatedBy: actor }
    });
    await store.delete(`draft/${key}`);
    await purgeCmsCache(['daram-public', `daram-${key}`]);
    await appendAuditLog(store, actor, 'PUBLISH', key, `${key} 홈페이지 실제 공개 반영`);

    if (key === 'schedule' && isValidYearMonth(data.yearMonth)) {
      try {
        await saveScheduleArchive(store, data, { yearMonth: data.yearMonth, actor, publishedAt: nowIso });
        archivedYearMonth = data.yearMonth;
      } catch {
        // Non-fatal
      }
    }

    const backups = await listBackups(store, key);
    return jsonResponse({
      ok: true,
      liveEtag: writeRes?.etag || '',
      updatedAt: nowIso,
      backups,
      archivedYearMonth
    });
  }

  // 7. Reset to Factory Seed (into Draft for safe preview)
  if (action === 'reset-default' && req.method === 'POST') {
    const body = await req.json();
    const key = body.key || '';
    if (!CONTENT_KEYS.includes(key)) {
      return jsonResponse({ error: 'INVALID_KEY' }, 400);
    }
    const seedData = cloneSeed(key);
    const nowIso = new Date().toISOString();
    const writeRes = await store.setJSON(`draft/${key}`, seedData, {
      metadata: { updatedAt: nowIso, updatedBy: actor }
    });
    await appendAuditLog(store, actor, 'RESET_SEED', key, `${key} 초기 기본값을 임시저장본으로 불러옴`);
    return jsonResponse({ ok: true, draft: seedData, draftEtag: writeRes?.etag || '' });
  }

  // 8. Restore Previous Backup Version (into Live or Draft)
  if (action === 'restore' && req.method === 'POST') {
    const body = await req.json();
    const key = body.key || '';
    const ts = body.ts || '';
    const mode = body.mode === 'publish' ? 'publish' : 'draft';

    if (!CONTENT_KEYS.includes(key) || !ts) {
      return jsonResponse({ error: 'BAD_PARAMS' }, 400);
    }

    const snap = await store.get(`backups/${key}/${ts}.json`, { type: 'json' });
    if (!snap || !snap.data) {
      return jsonResponse({ error: 'NOT_FOUND', message: '선택한 백업 버전을 찾을 수 없습니다.' }, 404);
    }

    const nowIso = new Date().toISOString();
    if (mode === 'publish') {
      const currentLive = await getLiveWithMeta(store, key);
      await createBackupAndPrune(store, key, currentLive.data, actor);
      const writeRes = await store.setJSON(`live/${key}`, snap.data, {
        metadata: { updatedAt: nowIso, updatedBy: actor, restoredFrom: ts }
      });
      await store.delete(`draft/${key}`);
      await purgeCmsCache(['daram-public', `daram-${key}`]);
      await appendAuditLog(store, actor, 'RESTORE_PUBLISH', key, `${ts} 버전으로 즉시 복원 공개`);
      return jsonResponse({ ok: true, data: snap.data, liveEtag: writeRes?.etag || '' });
    }

    const writeRes = await store.setJSON(`draft/${key}`, snap.data, {
      metadata: { updatedAt: nowIso, updatedBy: actor, restoredFrom: ts }
    });
    await appendAuditLog(store, actor, 'RESTORE_DRAFT', key, `${ts} 버전을 임시저장본으로 복원`);
    return jsonResponse({ ok: true, data: snap.data, draftEtag: writeRes?.etag || '' });
  }

  // 9. Media List + Usage Reference Tracking
  if (action === 'media' && req.method === 'GET') {
    const rawList = (await store.get('media/index', { type: 'json' })) || [];
    const uploaded = Array.isArray(rawList) ? rawList : [];
    const usageMap = await scanAllMediaUsage(store);

    const items = uploaded.map((m) => ({
      ...m,
      usedIn: Array.from(usageMap.get(m.id) || [])
    }));

    return jsonResponse({
      uploaded: items,
      builtin: BUILTIN_IMAGES
    });
  }

  // 10. Media Upload (Base64 JSON after client Canvas WebP/JPEG optimization)
  if (action === 'media' && req.method === 'POST') {
    const body = await req.json();
    const mime = String(body.mime || '').toLowerCase();
    const allowedMimes = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
    if (!allowedMimes[mime]) {
      return jsonResponse({ error: 'UNSUPPORTED_TYPE', message: 'JPG, PNG, WEBP 이미지만 업로드할 수 있습니다.' }, 400);
    }

    const b64 = String(body.base64 || '').replace(/^data:image\/[a-z+]+;base64,/i, '');
    if (!b64) {
      return jsonResponse({ error: 'EMPTY_FILE', message: '업로드할 파일 데이터가 없습니다.' }, 400);
    }

    const buf = Buffer.from(b64, 'base64');
    if (buf.length > 4.5 * 1024 * 1024) {
      return jsonResponse({ error: 'FILE_TOO_LARGE', message: '최적화 후 이미지 용량은 4.5MB 이하여야 합니다.' }, 413);
    }

    if (!verifyImageMagicBytes(buf, mime)) {
      return jsonResponse({ error: 'CORRUPT_IMAGE', message: '유효한 이미지 파일 형식이 아닙니다.' }, 400);
    }

    const ext = allowedMimes[mime];
    const id = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const originalName = String(body.name || id).slice(0, 80);
    const width = Number(body.width) || 0;
    const height = Number(body.height) || 0;

    const arrayBuf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    await store.set(`media/${id}`, arrayBuf, {
      metadata: { mime, originalName, width, height, uploadedBy: actor }
    });

    const rawList = (await store.get('media/index', { type: 'json' })) || [];
    const list = Array.isArray(rawList) ? rawList : [];
    const entry = {
      id,
      url: `/api/media-file/${id}`,
      name: originalName,
      mime,
      size: buf.length,
      width,
      height,
      uploadedAt: new Date().toISOString()
    };
    list.unshift(entry);
    await store.setJSON('media/index', list);
    await appendAuditLog(store, actor, 'MEDIA_UPLOAD', id, `${originalName} (${Math.round(buf.length / 1024)}KB)`);

    return jsonResponse({ ok: true, media: entry });
  }

  // 11. Media Delete (strictly blocks if currently referenced in live or draft!)
  if (action === 'media' && req.method === 'DELETE') {
    const id = url.searchParams.get('id') || '';
    if (!id) return jsonResponse({ error: 'MISSING_ID' }, 400);

    const usageMap = await scanAllMediaUsage(store);
    const refs = Array.from(usageMap.get(id) || []);
    if (refs.length > 0) {
      return jsonResponse(
        {
          error: 'MEDIA_IN_USE',
          message: `현재 사용 중인 이미지는 삭제할 수 없습니다. 사용 위치: ${refs.join(', ')}`,
          usedIn: refs
        },
        409
      );
    }

    await store.delete(`media/${id}`);
    const rawList = (await store.get('media/index', { type: 'json' })) || [];
    const nextList = (Array.isArray(rawList) ? rawList : []).filter((m) => m.id !== id);
    await store.setJSON('media/index', nextList);
    await purgeCmsCache([`media-${id}`]);
    await appendAuditLog(store, actor, 'MEDIA_DELETE', id, '미사용 미디어 삭제');

    return jsonResponse({ ok: true });
  }

  // 12. Full Client Netlify Account Migration Export
  if (action === 'export' && req.method === 'GET') {
    const live = {};
    const draft = {};
    for (const key of CONTENT_KEYS) {
      const l = await getLiveWithMeta(store, key);
      const d = await getDraftWithMeta(store, key);
      live[key] = l.data;
      if (d?.data) draft[key] = d.data;
    }

    const mediaIndex = (await store.get('media/index', { type: 'json' })) || [];
    const mediaFiles = [];
    for (const m of Array.isArray(mediaIndex) ? mediaIndex : []) {
      const bin = await store.get(`media/${m.id}`, { type: 'arrayBuffer' });
      if (bin) {
        mediaFiles.push({
          id: m.id,
          mime: m.mime,
          base64: Buffer.from(bin).toString('base64')
        });
      }
    }

    const inquiries = (await store.get('inquiries/list', { type: 'json' })) || [];
    const scheduleArchives = await exportAllScheduleArchives(store);
    const scheduleStyles = (await store.get(SCHEDULE_STYLES_KEY, { type: 'json' })) || [];

    await appendAuditLog(store, actor, 'EXPORT_BUNDLE', 'system', '클라이언트 이관용 전체 백업 패키지 내보내기');
    return jsonResponse({
      cms: 'DARAM CMS 1.0 — Netlify Edition',
      exportedAt: new Date().toISOString(),
      live,
      draft,
      inquiries: Array.isArray(inquiries) ? inquiries : [],
      mediaIndex,
      mediaFiles,
      scheduleArchives,
      scheduleStyles: Array.isArray(scheduleStyles) ? scheduleStyles : []
    });
  }

  // 13. Full Client Netlify Account Migration Import
  if (action === 'import' && req.method === 'POST') {
    const pkg = await req.json();
    if (!pkg || !pkg.live || typeof pkg.live !== 'object') {
      return jsonResponse({ error: 'INVALID_PACKAGE', message: '유효한 DARAM CMS 백업 파일이 아닙니다.' }, 400);
    }

    const nowIso = new Date().toISOString();
    for (const key of CONTENT_KEYS) {
      if (pkg.live[key]) {
        const err = validateUrlsDeep(pkg.live[key]);
        if (err) return jsonResponse({ error: 'INVALID_URL', message: err }, 400);
        await store.setJSON(`live/${key}`, pkg.live[key], {
          metadata: { updatedAt: nowIso, updatedBy: actor, imported: true }
        });
      }
      if (pkg.draft?.[key]) {
        await store.setJSON(`draft/${key}`, pkg.draft[key], {
          metadata: { updatedAt: nowIso, updatedBy: actor, imported: true }
        });
      }
    }

    if (Array.isArray(pkg.inquiries)) {
      await store.setJSON('inquiries/list', pkg.inquiries.slice(0, 500));
    }
    if (Array.isArray(pkg.mediaIndex)) {
      await store.setJSON('media/index', pkg.mediaIndex);
    }
    if (Array.isArray(pkg.mediaFiles)) {
      for (const f of pkg.mediaFiles) {
        if (!f.id || !f.base64 || !/^[a-zA-Z0-9_\-\.]+$/.test(f.id)) continue;
        const buf = Buffer.from(f.base64, 'base64');
        const arrayBuf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
        await store.set(`media/${f.id}`, arrayBuf, { metadata: { mime: f.mime || 'image/webp' } });
      }
    }

    if (Array.isArray(pkg.scheduleArchives)) {
      for (const doc of pkg.scheduleArchives) {
        if (!doc || typeof doc !== 'object' || !isValidYearMonth(doc.yearMonth)) continue;
        if (validateUrlsDeep(doc)) continue;
        if (doc.exportStyle) doc.exportStyle = sanitizeExportStyle(doc.exportStyle);
        await saveScheduleArchive(store, doc, {
          yearMonth: doc.yearMonth,
          actor: doc.updatedBy || actor,
          publishedAt: doc.publishedAt || null
        });
      }
    }
    if (Array.isArray(pkg.scheduleStyles)) {
      await store.setJSON(SCHEDULE_STYLES_KEY, sanitizeStylePresets(pkg.scheduleStyles));
    }

    await purgeCmsCache(['daram-public', 'daram-media']);
    await appendAuditLog(store, actor, 'IMPORT_BUNDLE', 'system', '전체 백업 패키지 가져오기 및 복원 완료');

    return jsonResponse({ ok: true });
  }

  // 14. Admin Password Hash Instant Apply (stored privately in Blobs auth/credentials)
  if (action === 'password' && req.method === 'POST') {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON', message: '잘못된 요청 형식입니다.' }, 400);
    }

    const auth = getAuthConfig();
    let currentEffectiveHash = auth.passHash;
    try {
      const existingCred = await store.get('auth/credentials', { type: 'json' });
      if (existingCred && typeof existingCred.passHash === 'string' && /^[a-f0-9]{64}$/i.test(existingCred.passHash)) {
        currentEffectiveHash = existingCred.passHash.toLowerCase();
      }
    } catch {
      // Fallback to env var hash
    }

    if (body.resetToEnv === true) {
      try {
        await store.delete('auth/credentials');
      } catch {
        // Ignore if not set
      }
      await appendAuditLog(store, actor, 'PASSWORD_RESET', 'auth', 'Netlify 환경변수 기본 비밀번호로 복원');
      return jsonResponse({ ok: true, reset: true });
    }

    const currentPassword = String(body.currentPassword || '');
    if (!currentPassword) {
      return jsonResponse(
        { error: 'CURRENT_PASSWORD_REQUIRED', message: '보안을 위해 현재 비밀번호를 입력해 주세요.' },
        400
      );
    }
    const currentInputHash = sha256Hex(currentPassword);
    if (!timingSafeEqualHex(currentInputHash, currentEffectiveHash)) {
      return jsonResponse(
        { error: 'CURRENT_PASSWORD_MISMATCH', message: '현재 비밀번호가 일치하지 않습니다.' },
        403
      );
    }

    const passHash = String(body.passHash || '').trim().toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(passHash)) {
      return jsonResponse(
        { error: 'INVALID_HASH', message: '올바른 SHA-256 해시값(64자리)을 먼저 생성해 주세요.' },
        400
      );
    }

    const nowIso = new Date().toISOString();
    await store.setJSON('auth/credentials', {
      passHash,
      updatedAt: nowIso,
      updatedBy: actor
    });
    await appendAuditLog(store, actor, 'PASSWORD_CHANGE', 'auth', '관리자 비밀번호 SHA-256 해시 즉시 반영');
    return jsonResponse({ ok: true, updatedAt: nowIso });
  }

  // 15. Visit Consultation Inquiries Management
  if (action === 'inquiries' && req.method === 'GET') {
    const [rawList, liveSettings] = await Promise.all([
      store.get('inquiries/list', { type: 'json' }),
      getLiveWithMeta(store, 'settings')
    ]);
    const items = Array.isArray(rawList) ? rawList : [];
    return jsonResponse({
      items,
      inquiryEmail: liveSettings?.data?.inquiryEmail || 'osan3304@gmail.com'
    });
  }

  if (action === 'inquiry-update' && req.method === 'POST') {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON' }, 400);
    }
    const id = String(body.id || '').trim();
    if (!id) return jsonResponse({ error: 'MISSING_ID' }, 400);

    const allowedStatuses = ['new', 'contacted', 'done'];
    const rawList = (await store.get('inquiries/list', { type: 'json' })) || [];
    const list = Array.isArray(rawList) ? rawList : [];
    const target = list.find((x) => x.id === id);
    if (!target) return jsonResponse({ error: 'NOT_FOUND', message: '상담 신청 내역을 찾을 수 없습니다.' }, 404);

    if (body.status && allowedStatuses.includes(body.status)) {
      target.status = body.status;
    }
    if (body.memo !== undefined) {
      target.memo = String(body.memo || '').slice(0, 500);
    }
    target.updatedAt = new Date().toISOString();

    await store.setJSON('inquiries/list', list);
    await appendAuditLog(store, actor, 'INQUIRY_UPDATE', target.refId || id, `${target.name} 상담 상태/메모 수정 (${target.status})`);
    return jsonResponse({ ok: true, item: target });
  }

  if (action === 'inquiry-delete' && req.method === 'DELETE') {
    const id = url.searchParams.get('id') || '';
    if (!id) return jsonResponse({ error: 'MISSING_ID' }, 400);

    const rawList = (await store.get('inquiries/list', { type: 'json' })) || [];
    const list = Array.isArray(rawList) ? rawList : [];
    const found = list.find((x) => x.id === id);
    const nextList = list.filter((x) => x.id !== id);
    await store.setJSON('inquiries/list', nextList);
    await appendAuditLog(store, actor, 'INQUIRY_DELETE', found?.refId || id, `${found?.name || id} 상담 신청 삭제`);
    return jsonResponse({ ok: true });
  }

  if (action === 'inquiry-email' && req.method === 'POST') {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON' }, 400);
    }
    const email = String(body.email || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: 'INVALID_EMAIL', message: '올바른 이메일 주소를 입력해 주세요.' }, 400);
    }

    const currentSettings = await getLiveWithMeta(store, 'settings');
    const nextSettings = { ...(currentSettings.data || {}), inquiryEmail: email };
    const nowIso = new Date().toISOString();
    nextSettings.updatedAt = nowIso.slice(0, 10);

    await store.setJSON('live/settings', nextSettings, {
      metadata: { updatedAt: nowIso, updatedBy: actor }
    });
    const existingDraft = await getDraftWithMeta(store, 'settings');
    if (existingDraft && existingDraft.data && typeof existingDraft.data === 'object') {
      const nextDraft = { ...existingDraft.data, inquiryEmail: email, updatedAt: nowIso.slice(0, 10) };
      await store.setJSON('draft/settings', nextDraft, {
        metadata: { updatedAt: nowIso, updatedBy: actor }
      });
    }
    await purgeCmsCache(['daram-public', 'daram-settings']);
    await appendAuditLog(store, actor, 'INQUIRY_EMAIL', 'settings', `상담 접수 수신 이메일 변경 → ${email}`);
    return jsonResponse({ ok: true, inquiryEmail: email });
  }

  // 16. Schedule Year/Month Permanent Archive
  if (action === 'schedule-archives' && req.method === 'GET') {
    const [index, live] = await Promise.all([readScheduleArchiveIndex(store), getLiveWithMeta(store, 'schedule')]);
    const activeYearMonth = isValidYearMonth(live.data?.yearMonth) ? live.data.yearMonth : null;
    return jsonResponse({ activeYearMonth, items: index });
  }

  if (action === 'schedule-archive' && req.method === 'GET') {
    const ym = url.searchParams.get('ym') || '';
    if (!isValidYearMonth(ym)) return jsonResponse({ error: 'INVALID_YEAR_MONTH', message: '연·월 형식(YYYY-MM)이 올바르지 않습니다.' }, 400);
    const doc = await getScheduleArchive(store, ym);
    if (!doc) return jsonResponse({ error: 'NOT_FOUND', message: `${ym} 보관 시간표가 없습니다.` }, 404);
    return jsonResponse(doc);
  }

  if (action === 'schedule-archive-save' && req.method === 'POST') {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON' }, 400);
    }
    const data = body.data;
    const ym = body.yearMonth || data?.yearMonth || '';
    if (!isValidYearMonth(ym) || !data || typeof data !== 'object') {
      return jsonResponse({ error: 'BAD_PAYLOAD', message: '보관할 연·월(YYYY-MM)과 시간표 데이터가 필요합니다.' }, 400);
    }
    const urlErr = validateUrlsDeep(data);
    if (urlErr) return jsonResponse({ error: 'INVALID_URL', message: urlErr }, 400);
    if (data.exportStyle) data.exportStyle = sanitizeExportStyle(data.exportStyle);
    const doc = await saveScheduleArchive(store, data, { yearMonth: ym, actor });
    await appendAuditLog(store, actor, 'ARCHIVE_SAVE', 'schedule', `${ym} 시간표 보관함 저장 (공개본 변경 없음)`);
    const items = await readScheduleArchiveIndex(store);
    return jsonResponse({ ok: true, doc, items });
  }

  if (action === 'schedule-archive' && req.method === 'DELETE') {
    const ym = url.searchParams.get('ym') || '';
    if (!isValidYearMonth(ym)) return jsonResponse({ error: 'INVALID_YEAR_MONTH' }, 400);
    const live = await getLiveWithMeta(store, 'schedule');
    if (live.data?.yearMonth === ym) {
      return jsonResponse(
        { error: 'ACTIVE_MONTH', message: '현재 홈페이지에 공개 중인 월의 보관본은 삭제할 수 없습니다.' },
        409
      );
    }
    await deleteScheduleArchive(store, ym);
    await appendAuditLog(store, actor, 'ARCHIVE_DELETE', 'schedule', `${ym} 보관 시간표 삭제`);
    const items = await readScheduleArchiveIndex(store);
    return jsonResponse({ ok: true, items });
  }

  // 17. Timetable Download Design Presets
  if (action === 'schedule-styles' && req.method === 'GET') {
    const raw = (await store.get(SCHEDULE_STYLES_KEY, { type: 'json' })) || [];
    return jsonResponse({ items: sanitizeStylePresets(raw) });
  }

  if (action === 'schedule-styles' && req.method === 'POST') {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON' }, 400);
    }
    const raw = (await store.get(SCHEDULE_STYLES_KEY, { type: 'json' })) || [];
    let list = sanitizeStylePresets(raw);
    if (body.op === 'delete') {
      const id = String(body.id || '');
      list = list.filter((p) => p.id !== id);
      await store.setJSON(SCHEDULE_STYLES_KEY, list);
      await appendAuditLog(store, actor, 'STYLE_DELETE', 'schedule', `시간표 디자인 프리셋 삭제 (${id})`);
      return jsonResponse({ ok: true, items: list });
    }
    if (!body.style || typeof body.style !== 'object') {
      return jsonResponse({ error: 'BAD_PAYLOAD', message: '저장할 디자인 데이터가 없습니다.' }, 400);
    }
    const urlErr = validateUrlsDeep(body.style);
    if (urlErr) return jsonResponse({ error: 'INVALID_URL', message: urlErr }, 400);
    const style = sanitizeExportStyle(body.style);
    const name = String(body.name || style.name || '맞춤 디자인').replace(/[<>]/g, '').trim().slice(0, 60);
    const id = /^[a-zA-Z0-9_-]{1,40}$/.test(String(body.id || '')) ? String(body.id) : `p${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
    const entry = { id, name, style: { ...style, name }, updatedAt: new Date().toISOString() };
    const idx = list.findIndex((p) => p.id === id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    list = list.slice(0, 50);
    await store.setJSON(SCHEDULE_STYLES_KEY, list);
    await appendAuditLog(store, actor, 'STYLE_SAVE', 'schedule', `시간표 디자인 프리셋 저장 (${name})`);
    return jsonResponse({ ok: true, item: entry, items: list });
  }

  // 18. AI Vision Timetable Style Analysis (Netlify AI Gateway · Gemini)
  if (action === 'analyze-timetable-style' && req.method === 'POST') {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON' }, 400);
    }
    const mimeType = String(body.mimeType || '').toLowerCase();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      return jsonResponse({ error: 'UNSUPPORTED_TYPE', message: 'JPG, PNG, WEBP 이미지만 분석할 수 있습니다.' }, 400);
    }
    const imageBase64 = String(body.imageBase64 || '').replace(/^data:image\/[a-z+]+;base64,/i, '');
    if (!imageBase64) return jsonResponse({ error: 'EMPTY_FILE', message: '분석할 이미지가 없습니다.' }, 400);
    const buf = Buffer.from(imageBase64, 'base64');
    if (buf.length > 4 * 1024 * 1024) {
      return jsonResponse({ error: 'FILE_TOO_LARGE', message: '분석용 이미지는 4MB 이하여야 합니다.' }, 413);
    }
    if (!verifyImageMagicBytes(buf, mimeType)) {
      return jsonResponse({ error: 'CORRUPT_IMAGE', message: '유효한 이미지 파일 형식이 아닙니다.' }, 400);
    }

    try {
      const { model, style } = await analyzeStyleWithGemini({ imageBase64, mimeType, hint: body.hint });
      const clean = sanitizeExportStyle({ ...style, bgImageUrl: '' });
      if (clean.bgMode === 'image') clean.bgMode = 'hanji';
      await appendAuditLog(store, actor, 'AI_STYLE_ANALYZE', 'schedule', `참고 이미지 디자인 AI 분석 (${model})`);
      return jsonResponse({ ok: true, model, style: clean });
    } catch (err) {
      return jsonResponse({
        ok: false,
        fallbackSuggested: true,
        message: 'AI 디자인 분석을 사용할 수 없어 브라우저 색상 추출로 대체합니다.',
        detail: String(err?.message || '').slice(0, 160)
      });
    }
  }

  return jsonResponse({ error: 'UNKNOWN_ACTION' }, 404);
};

export const config = {
  path: '/api/admin/:action'
};
