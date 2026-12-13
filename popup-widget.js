/* ==========================================================================
   DARAM CMS 1.0 — Visitor Notice Popup Widget (Shared: Home + Subpages)
   · Layout modes: card (image + text) / image (image-only poster) / text
   · Position modes: center modal / bottom-right / bottom-left floating
   · "N일간 보지 않기" (1 / 3 / 7 days) via localStorage, ESC to close
   · Subpages auto-fetch /api/public/popup when showOnSubpages is true
   ========================================================================== */
(function () {
  if (window.DaramPopup) return;

  const STYLE_ID = 'daramPopupWidgetStyle';
  const ROOT_ID = 'daramPopupWidgetRoot';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function dismissKey(popup) {
    return `daram_popup_hide_${popup.id || 'default'}`;
  }

  function isDismissed(popup) {
    try {
      const raw = localStorage.getItem(dismissKey(popup));
      if (!raw) return false;
      // Backward compatibility: legacy value stored as YYYY-MM-DD (today only)
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw === todayStr();
      const until = Number(raw);
      return Number.isFinite(until) && Date.now() < until;
    } catch {
      return false;
    }
  }

  function setDismissed(popup) {
    try {
      const days = Math.max(1, Math.min(30, Number(popup.dismissDays) || 1));
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      end.setDate(end.getDate() + (days - 1));
      localStorage.setItem(dismissKey(popup), String(end.getTime()));
    } catch {
      // Ignore storage errors (private mode)
    }
  }

  function isWithinPeriod(popup) {
    if (!popup || !popup.enabled) return false;
    const today = todayStr();
    if (popup.startDate && today < popup.startDate) return false;
    if (popup.endDate && today > popup.endDate) return false;
    return true;
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .dpw-root{position:fixed;inset:0;z-index:70;display:flex;padding:16px;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR",-apple-system,sans-serif;word-break:keep-all;}
      .dpw-root[data-pos="center"]{align-items:center;justify-content:center;background:rgba(0,0,0,.66);}
      .dpw-root[data-pos="bottom-right"]{inset:auto 0 0 auto;align-items:flex-end;justify-content:flex-end;pointer-events:none;}
      .dpw-root[data-pos="bottom-left"]{inset:auto auto 0 0;align-items:flex-end;justify-content:flex-start;pointer-events:none;}
      .dpw-box{pointer-events:auto;background:#fff;color:#111;border:1px solid #141414;width:100%;max-width:440px;max-height:calc(100dvh - 32px);display:flex;flex-direction:column;overflow:hidden;animation:dpwIn .42s cubic-bezier(.22,1,.36,1) both;}
      .dpw-root[data-pos^="bottom"] .dpw-box{max-width:360px;box-shadow:0 18px 40px rgba(0,0,0,.18);}
      .dpw-root[data-layout="image"] .dpw-box{max-width:420px;}
      @keyframes dpwIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
      .dpw-img{display:block;background:#111;overflow:hidden;flex-shrink:1;min-height:0;}
      .dpw-img img{display:block;width:100%;height:100%;max-height:300px;object-fit:cover;}
      .dpw-root[data-layout="image"] .dpw-img img{max-height:min(70dvh,620px);object-fit:contain;background:#111;}
      .dpw-body{padding:24px 24px 22px;overflow-y:auto;}
      .dpw-label{margin:0 0 10px;font-size:10.5px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#767676;}
      .dpw-title{margin:0;font-size:21px;font-weight:700;line-height:1.38;letter-spacing:-.02em;color:#111;}
      .dpw-text{margin:10px 0 0;font-size:13.5px;font-weight:400;line-height:1.8;color:#525252;white-space:pre-line;}
      .dpw-cta{margin-top:18px;display:flex;align-items:center;justify-content:center;gap:8px;height:46px;background:#141414;color:#fff;font-size:13px;font-weight:700;letter-spacing:.06em;text-decoration:none;border:1px solid #141414;transition:background .15s ease,color .15s ease;}
      .dpw-cta:hover{background:#fff;color:#141414;}
      .dpw-foot{flex-shrink:0;border-top:1px solid #E2E2E2;background:#F6F6F6;padding:0 6px 0 16px;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:46px;font-size:12px;}
      .dpw-foot button{background:none;border:0;cursor:pointer;font:inherit;padding:12px 10px;color:#666;}
      .dpw-foot button:hover{color:#111;}
      .dpw-foot .dpw-close{font-weight:700;color:#111;margin-left:auto;}
      .dpw-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border:0;background:rgba(17,17,17,.62);color:#fff;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;}
      .dpw-box{position:relative;}
      @media (max-width:520px){
        .dpw-root{padding:12px;}
        .dpw-root[data-pos^="bottom"]{inset:auto 0 0 0;justify-content:center;}
        .dpw-root[data-pos^="bottom"] .dpw-box{max-width:none;}
        .dpw-title{font-size:19px;}
        .dpw-body{padding:20px 20px 18px;}
      }
    `;
    document.head.appendChild(st);
  }

  function close() {
    const root = document.getElementById(ROOT_ID);
    if (root) root.remove();
    // Legacy markup on index.html (kept hidden; widget replaces it)
    const legacy = document.getElementById('daramMainPopup');
    if (legacy) {
      legacy.classList.add('hidden');
      legacy.classList.remove('flex');
    }
    document.removeEventListener('keydown', onKeydown);
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close();
  }

  function render(popup, { forceShow = false } = {}) {
    if (!popup) return;
    close();
    if (!forceShow) {
      if (!isWithinPeriod(popup)) return;
      if (isDismissed(popup)) return;
    }

    ensureStyle();

    const layout = ['card', 'image', 'text'].includes(popup.layoutMode) ? popup.layoutMode : 'card';
    const pos = ['center', 'bottom-right', 'bottom-left'].includes(popup.positionMode) ? popup.positionMode : 'center';
    const hasImg = Boolean(popup.image) && layout !== 'text';
    const hasLink = popup.linkVisible !== false && Boolean(popup.linkUrl);
    const isExt = /^https?:\/\//i.test(popup.linkUrl || '');
    const days = Math.max(1, Math.min(30, Number(popup.dismissDays) || 1));
    const dismissLabel = days === 1 ? '오늘 하루 보지 않기' : `${days}일간 보지 않기`;
    const mode = window.__daramPhotoMode || 'mono';
    const isMono =
      mode === 'force-color'
        ? false
        : popup.monochrome === false
          ? false
          : popup.monochrome === true
            ? true
            : mode !== 'color';
    const imgFilter = isMono ? 'filter:grayscale(1);' : 'filter:none;';
    const targetAttr = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';

    const imgInner = `<img src="${esc(popup.image)}" alt="${esc(popup.imageAlt || popup.title || '공지 팝업')}" data-mono="${isMono ? 'on' : 'off'}" style="${imgFilter}" />`;
    const imgHtml = hasImg
      ? layout === 'image' && hasLink
        ? `<a class="dpw-img" href="${esc(popup.linkUrl)}"${targetAttr}>${imgInner}</a>`
        : `<div class="dpw-img">${imgInner}</div>`
      : '';

    const bodyHtml =
      layout === 'image' && hasImg
        ? ''
        : `<div class="dpw-body">
            ${popup.label ? `<p class="dpw-label">${esc(popup.label)}</p>` : ''}
            <h3 class="dpw-title" id="dpwTitle">${esc(popup.title || '')}</h3>
            ${popup.body ? `<p class="dpw-text">${esc(popup.body)}</p>` : ''}
            ${hasLink ? `<a class="dpw-cta" href="${esc(popup.linkUrl)}"${targetAttr}><span>${esc(popup.linkText || '자세히 보기')}</span><span aria-hidden="true">→</span></a>` : ''}
          </div>`;

    const root = document.createElement('div');
    root.id = ROOT_ID;
    root.className = 'dpw-root';
    root.dataset.pos = pos;
    root.dataset.layout = layout;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', pos === 'center' ? 'true' : 'false');
    root.setAttribute('aria-label', popup.title || '공지 팝업');
    root.setAttribute('data-lenis-prevent', '');
    root.innerHTML = `
      <div class="dpw-box">
        ${layout === 'image' && hasImg ? `<button type="button" class="dpw-x" data-dpw-close aria-label="닫기">✕</button>` : ''}
        ${imgHtml}
        ${bodyHtml}
        <div class="dpw-foot">
          ${popup.dismissTodayEnabled === false ? '' : `<button type="button" data-dpw-dismiss>${esc(dismissLabel)}</button>`}
          <button type="button" class="dpw-close" data-dpw-close>닫기</button>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-dpw-close]').forEach((b) => b.addEventListener('click', close));
    const dBtn = root.querySelector('[data-dpw-dismiss]');
    if (dBtn) {
      dBtn.addEventListener('click', () => {
        setDismissed(popup);
        close();
      });
    }
    if (pos === 'center') {
      root.addEventListener('click', (e) => {
        if (e.target === root) close();
      });
    }
    document.addEventListener('keydown', onKeydown);
    document.body.appendChild(root);
  }

  async function autoInitSubpage() {
    const isSub = Boolean(document.body && document.body.dataset.subpage);
    if (!isSub) return;
    if (new URLSearchParams(window.location.search).get('preview') === '1') return;
    let popup = null;
    try {
      const res = await fetch('/api/public/popup');
      if (res.ok) popup = await res.json();
    } catch {
      // ignore
    }
    if (!popup) {
      try {
        const r2 = await fetch('data/popup.json', { cache: 'no-store' });
        if (r2.ok) popup = await r2.json();
      } catch {
        // ignore
      }
    }
    if (popup && popup.showOnSubpages) render(popup);
  }

  function trackPublicVisit() {
    try {
      if (new URLSearchParams(window.location.search).get('preview') === '1') return;
      if (window.location.pathname.includes('admin.html')) return;
      if (window.__daramVisitTracked) return;
      window.__daramVisitTracked = true;

      const payload = JSON.stringify({
        path: window.location.pathname || '/',
        ref: document.referrer || '',
        vw: window.innerWidth || 0
      });
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/public/visit', blob);
      } else {
        fetch('/api/public/visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true
        }).catch(() => {});
      }
    } catch {
      // Non-fatal analytics beacon
    }
  }

  window.DaramPopup = { render, close, isDismissed };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      autoInitSubpage();
      trackPublicVisit();
    });
  } else {
    autoInitSubpage();
    trackPublicVisit();
  }
})();
