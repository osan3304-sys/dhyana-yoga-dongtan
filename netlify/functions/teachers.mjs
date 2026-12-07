import crypto from 'node:crypto';
import {
  appendAuditLog,
  createBackupAndPrune,
  getCmsStore,
  getLiveWithMeta,
  isSafeUrl,
  jsonResponse,
  normalizeInstagramUrl,
  purgeCmsCache,
  requireAdmin
} from '../lib/cms-lib.mjs';

function sanitizeTeacher(input, fallbackOrder = 1) {
  const nameKo = String(input?.nameKo ?? '').trim();
  const nameEn = String(input?.nameEn ?? '').trim().toUpperCase();
  const bio = String(input?.bio ?? '').trim().slice(0, 30);
  const instagramUrl = normalizeInstagramUrl(input?.instagramUrl ?? '');
  const photoUrl = String(input?.photoUrl || input?.image || 'images/director-portrait.jpg').trim();
  const position = String(input?.position || 'center top').trim();
  const monochrome = input?.monochrome !== false;
  const order = Number(input?.order) > 0 ? Number(input.order) : fallbackOrder;
  const visible = input?.visible !== false && input?.published !== false;
  const id = String(input?.id || `teacher-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`).trim();

  if (!nameKo || !nameEn) {
    return { error: '한글 이름과 영문 이름은 필수 입력 항목입니다.' };
  }
  if (!isSafeUrl(instagramUrl)) {
    return { error: '유효하지 않은 인스타그램 주소입니다.' };
  }
  if (!isSafeUrl(photoUrl)) {
    return { error: '유효하지 않은 프로필 이미지 경로입니다.' };
  }

  return {
    data: {
      id,
      nameKo,
      nameEn,
      bio,
      instagramUrl,
      photoUrl,
      position,
      monochrome,
      order,
      visible
    }
  };
}

export default async (req, context) => {
  const store = getCmsStore();
  const url = new URL(req.url);
  const paramId = context.params?.id || url.searchParams.get('id') || '';

  // 1. GET /api/teachers — Public CDN-cached read
  if (req.method === 'GET') {
    const live = await getLiveWithMeta(store, 'teachers');
    const items = Array.isArray(live.data?.items)
      ? [...live.data.items].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999))
      : [];

    return new Response(
      JSON.stringify({
        updatedAt: live.data?.updatedAt || new Date().toISOString().slice(0, 10),
        items
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate',
          'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=3600, stale-while-revalidate=86400',
          'Netlify-Cache-Tag': 'daram-public,daram-teachers'
        }
      }
    );
  }

  // Mutating operations require verified admin cookie + CSRF header
  const authCheck = requireAdmin(req, { mutating: true });
  if (!authCheck.ok) return authCheck.response;
  const actor = authCheck.actor;

  const currentLive = await getLiveWithMeta(store, 'teachers');
  const currentItems = Array.isArray(currentLive.data?.items) ? [...currentLive.data.items] : [];

  // 2. POST /api/teachers — Create teacher OR replace ordered list
  if (req.method === 'POST') {
    const body = await req.json();
    let nextItems = [];

    if (Array.isArray(body?.items)) {
      for (let i = 0; i < body.items.length; i++) {
        const res = sanitizeTeacher(body.items[i], i + 1);
        if (res.error) return jsonResponse({ error: 'VALIDATION_ERROR', message: res.error }, 400);
        nextItems.push(res.data);
      }
    } else {
      const res = sanitizeTeacher(body, currentItems.length + 1);
      if (res.error) return jsonResponse({ error: 'VALIDATION_ERROR', message: res.error }, 400);
      nextItems = [...currentItems, res.data];
    }

    nextItems.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
    nextItems.forEach((item, idx) => {
      item.order = idx + 1;
    });

    const nowIso = new Date().toISOString();
    const nextDoc = { updatedAt: nowIso.slice(0, 10), items: nextItems };
    await createBackupAndPrune(store, 'teachers', currentLive.data, actor);
    await store.setJSON('live/teachers', nextDoc, { metadata: { updatedAt: nowIso, updatedBy: actor } });
    await store.delete('draft/teachers');
    await purgeCmsCache(['daram-public', 'daram-teachers']);
    await appendAuditLog(store, actor, 'TEACHERS_SAVE', 'teachers', `선생님 목록 저장 (${nextItems.length}명)`);

    return jsonResponse({ ok: true, items: nextItems });
  }

  // 3. PUT /api/teachers (or /api/teachers/:id) — Update single teacher
  if (req.method === 'PUT') {
    const body = await req.json();
    const targetId = paramId || body?.id || '';
    const idx = currentItems.findIndex((x) => x.id === targetId);
    if (idx === -1) {
      return jsonResponse({ error: 'NOT_FOUND', message: '수정할 선생님 정보를 찾을 수 없습니다.' }, 404);
    }

    const res = sanitizeTeacher({ ...currentItems[idx], ...body, id: targetId }, idx + 1);
    if (res.error) return jsonResponse({ error: 'VALIDATION_ERROR', message: res.error }, 400);

    currentItems[idx] = res.data;
    currentItems.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
    currentItems.forEach((item, i) => {
      item.order = i + 1;
    });

    const nowIso = new Date().toISOString();
    const nextDoc = { updatedAt: nowIso.slice(0, 10), items: currentItems };
    await createBackupAndPrune(store, 'teachers', currentLive.data, actor);
    await store.setJSON('live/teachers', nextDoc, { metadata: { updatedAt: nowIso, updatedBy: actor } });
    await store.delete('draft/teachers');
    await purgeCmsCache(['daram-public', 'daram-teachers']);
    await appendAuditLog(store, actor, 'TEACHER_UPDATE', targetId, `${res.data.nameKo} (${res.data.nameEn}) 수정`);

    return jsonResponse({ ok: true, teacher: res.data, items: currentItems });
  }

  // 4. DELETE /api/teachers/:id (or ?id=...) — Delete teacher
  if (req.method === 'DELETE') {
    if (!paramId) {
      return jsonResponse({ error: 'MISSING_ID', message: '삭제할 선생님 ID가 필요합니다.' }, 400);
    }
    const target = currentItems.find((x) => x.id === paramId);
    const nextItems = currentItems.filter((x) => x.id !== paramId);
    if (nextItems.length === currentItems.length) {
      return jsonResponse({ error: 'NOT_FOUND', message: '삭제할 선생님 정보를 찾을 수 없습니다.' }, 404);
    }
    nextItems.forEach((item, i) => {
      item.order = i + 1;
    });

    const nowIso = new Date().toISOString();
    const nextDoc = { updatedAt: nowIso.slice(0, 10), items: nextItems };
    await createBackupAndPrune(store, 'teachers', currentLive.data, actor);
    await store.setJSON('live/teachers', nextDoc, { metadata: { updatedAt: nowIso, updatedBy: actor } });
    await store.delete('draft/teachers');
    await purgeCmsCache(['daram-public', 'daram-teachers']);
    await appendAuditLog(store, actor, 'TEACHER_DELETE', paramId, `${target?.nameKo || paramId} 삭제`);

    return jsonResponse({ ok: true, items: nextItems });
  }

  return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
};

export const config = {
  path: ['/api/teachers', '/api/teachers/:id']
};
