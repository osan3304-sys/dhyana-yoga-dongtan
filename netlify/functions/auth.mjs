import {
  appendAuditLog,
  buildClearSessionCookie,
  buildSessionCookie,
  COOKIE_NAME,
  getAuthConfig,
  getCmsStore,
  jsonResponse,
  parseCookies,
  sha256Hex,
  signSessionToken,
  timingSafeEqualHex,
  verifySessionToken
} from '../lib/cms-lib.mjs';

export default async (req, context) => {
  const action = context.params?.action || '';
  const auth = getAuthConfig();

  if (action === 'session' && req.method === 'GET') {
    if (!auth.configured) {
      return jsonResponse({
        authenticated: false,
        setupRequired: true
      });
    }
    const cookies = parseCookies(req.headers.get('cookie') || '');
    const session = verifySessionToken(cookies[COOKIE_NAME], auth.sessionSecret, auth.adminId);
    if (!session) {
      return jsonResponse({ authenticated: false, setupRequired: false });
    }
    return jsonResponse({
      authenticated: true,
      setupRequired: false,
      adminId: session.sub,
      expiresAt: session.exp
    });
  }

  if (action === 'login' && req.method === 'POST') {
    if (!auth.configured) {
      return jsonResponse(
        {
          error: 'SETUP_REQUIRED',
          message: 'Netlify 환경변수(DARAM_ADMIN_ID, DARAM_ADMIN_PASSWORD, DARAM_SESSION_SECRET)를 먼저 등록해 주세요.'
        },
        503
      );
    }

    const csrf = req.headers.get('x-daram-cms');
    if (csrf !== '1') {
      return jsonResponse({ error: 'CSRF_BLOCKED', message: '잘못된 요청입니다.' }, 403);
    }

    const store = getCmsStore();
    const ipHash = sha256Hex(context.ip || 'unknown').slice(0, 20);
    const rlKey = `auth/rl_${ipHash}`;
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;

    let rl = null;
    try {
      rl = await store.get(rlKey, { type: 'json' });
    } catch {
      rl = null;
    }

    const attempts = Array.isArray(rl?.attempts)
      ? rl.attempts.filter((t) => now - t < windowMs)
      : [];

    if (attempts.length >= 8) {
      return jsonResponse(
        { error: 'RATE_LIMITED', message: '로그인 시도가 너무 많습니다. 10분 후 다시 시도해 주세요.' },
        429
      );
    }

    let body = {};
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'BAD_JSON', message: '잘못된 입력입니다.' }, 400);
    }

    const inputId = String(body.id || '').trim();
    const inputPass = String(body.password || '');
    const inputIdHash = sha256Hex(inputId);
    const expectedIdHash = sha256Hex(auth.adminId);
    const inputPassHash = sha256Hex(inputPass);

    let effectivePassHash = auth.passHash;
    try {
      const overrideCred = await store.get('auth/credentials', { type: 'json' });
      if (overrideCred && typeof overrideCred.passHash === 'string' && /^[a-f0-9]{64}$/i.test(overrideCred.passHash)) {
        effectivePassHash = overrideCred.passHash.toLowerCase();
      }
    } catch {
      // Fallback to env var hash
    }

    const idOk = timingSafeEqualHex(inputIdHash, expectedIdHash);
    const passOk = timingSafeEqualHex(inputPassHash, effectivePassHash);

    if (!idOk || !passOk) {
      attempts.push(now);
      try {
        await store.setJSON(rlKey, { attempts });
      } catch {
        // Ignore rate-limit write error
      }
      return jsonResponse(
        { error: 'INVALID_CREDENTIALS', message: '관리자 아이디 또는 비밀번호가 일치하지 않습니다.' },
        401
      );
    }

    try {
      await store.delete(rlKey);
      await appendAuditLog(store, auth.adminId, 'LOGIN', 'auth', '관리자 로그인 성공');
    } catch {
      // Non-fatal
    }

    const token = signSessionToken(auth.adminId, auth.sessionSecret);
    return jsonResponse(
      { ok: true, adminId: auth.adminId },
      200,
      { 'Set-Cookie': buildSessionCookie(token, req.url) }
    );
  }

  if (action === 'logout' && req.method === 'POST') {
    return jsonResponse(
      { ok: true },
      200,
      { 'Set-Cookie': buildClearSessionCookie(req.url) }
    );
  }

  return jsonResponse({ error: 'NOT_FOUND' }, 404);
};

export const config = {
  path: '/api/auth/:action'
};
