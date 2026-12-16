/* ==========================================================================
   DARAM CMS 1.0 — Netlify Edition Admin Application
   · Extensible Plug-in Ready Module Registry (DARAM_MODULES)
   · Server Cookie Auth + CSRF Header + ETag Conflict Protection
   · Client Canvas WebP/JPEG Image Optimizer (< 1MB)
   · Real-Time postMessage Visual Editor (PC / Tablet / Mobile)
   ========================================================================== */

(function () {
  'use strict';

  // ==================== 1. EXTENSIBLE MODULE REGISTRY ====================
  const DARAM_MODULES = [
    {
      id: 'dashboard',
      group: 'OVERVIEW',
      title: '대시보드',
      contentKey: null,
      previewUrl: 'index.html'
    },
    {
      id: 'home',
      group: 'CONTENT',
      title: '메인 홈페이지 관리',
      contentKey: 'home',
      previewUrl: 'index.html'
    },
    {
      id: 'teachers',
      group: 'CONTENT',
      title: 'TEACHERS — 선생님 소개',
      contentKey: 'teachers',
      previewUrl: 'teachers.html'
    },
    {
      id: 'stories',
      group: 'CONTENT',
      title: 'STORIES — 소식·공지',
      contentKey: 'stories',
      previewUrl: 'stories.html'
    },
    {
      id: 'gallery',
      group: 'CONTENT',
      title: 'GALLERY — 사진 갤러리',
      contentKey: 'gallery',
      previewUrl: 'gallery.html'
    },
    {
      id: 'questions',
      group: 'CONTENT',
      title: 'QUESTIONS — FAQ',
      contentKey: 'questions',
      previewUrl: 'questions.html'
    },
    {
      id: 'schedule',
      group: 'STUDIO',
      title: '수련 시간표',
      contentKey: 'schedule',
      previewUrl: 'index.html#timetable'
    },
    {
      id: 'inquiries',
      group: 'STUDIO',
      title: '방문 상담 신청',
      contentKey: null,
      previewUrl: 'index.html#concierge'
    },
    {
      id: 'popup',
      group: 'STUDIO',
      title: '팝업 관리',
      contentKey: 'popup',
      previewUrl: 'index.html'
    },
    {
      id: 'media',
      group: 'STUDIO',
      title: '미디어 관리',
      contentKey: null,
      previewUrl: 'gallery.html'
    },
    {
      id: 'settings',
      group: 'SYSTEM',
      title: '환경설정',
      contentKey: 'settings',
      previewUrl: 'index.html#access'
    }
  ];

  const CONTENT_LABELS = {
    home: '메인 홈페이지',
    teachers: 'TEACHERS (선생님 소개)',
    stories: 'STORIES (소식·공지)',
    gallery: 'GALLERY (사진 갤러리)',
    questions: 'QUESTIONS (FAQ)',
    schedule: '수련 시간표',
    popup: '메인 팝업',
    settings: '환경설정 · 공통정보'
  };

  const HOME_SECTIONS = [
    { key: 'headerInfo', num: '01', label: '헤더 · 메뉴', scrollKey: 'hero' },
    { key: 'hero', num: '02', label: '메인 비주얼', scrollKey: 'hero' },
    { key: 'philosophy', num: '03', label: '브랜드 소개', scrollKey: 'philosophy' },
    { key: 'showcase', num: '04', label: '마이솔 쇼케이스', scrollKey: 'showcase' },
    { key: 'manifesto', num: '05', label: '매니페스토', scrollKey: 'manifesto' },
    { key: 'programs', num: '06', label: '수련 프로그램', scrollKey: 'programs' },
    { key: 'storiesSection', num: '07', label: '최근 소식', scrollKey: 'storiesSection' },
    { key: 'scheduleLink', num: '08', label: '수련 시간표', scrollKey: 'schedule' },
    { key: 'eightLimbs', num: '09', label: '아쉬탕가 8지', scrollKey: 'eightLimbs' },
    { key: 'concierge', num: '10', label: '방문 및 상담', scrollKey: 'concierge' },
    { key: 'location', num: '11', label: '오시는 길', scrollKey: 'location' },
    { key: 'footer', num: '12', label: '푸터', scrollKey: 'footer' }
  ];

  const OBJECT_POSITIONS = [
    { val: 'left top', label: '좌상' },
    { val: 'center top', label: '상단' },
    { val: 'right top', label: '우상' },
    { val: 'left center', label: '좌측' },
    { val: 'center center', label: '중앙' },
    { val: 'right center', label: '우측' },
    { val: 'left bottom', label: '좌하' },
    { val: 'center bottom', label: '하단' },
    { val: 'right bottom', label: '우하' }
  ];

  // ==================== 1-B. ARCHITECTURAL LINE ICON LIBRARY (24px grid, 1.7 stroke) ====================
  const ICON_PATHS = {
    dashboard: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    teachers: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    stories: '<path d="M4 4h12v16H6a2 2 0 0 1-2-2z"/><path d="M16 8h4v10a2 2 0 0 1-2 2h-2"/><line x1="7.5" y1="8" x2="12.5" y2="8"/><line x1="7.5" y1="12" x2="12.5" y2="12"/><line x1="7.5" y1="16" x2="11" y2="16"/>',
    gallery: '<rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m21 15-5-5L5 21"/>',
    questions: '<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4.5"/><line x1="12" y1="17.6" x2="12.01" y2="17.6"/>',
    schedule: '<rect x="3" y="4.5" width="18" height="16.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h2v2H8z"/>',
    inquiries: '<path d="M4 4h16v12H5.5L4 17.5V4z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="12.5" x2="13" y2="12.5"/>',
    popup: '<rect x="3" y="4" width="18" height="16"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="16.5" y1="6.5" x2="17.5" y2="6.5"/><line x1="7" y1="13.5" x2="14" y2="13.5"/><line x1="7" y1="16.5" x2="11" y2="16.5"/>',
    media: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="20.5" y1="20.5" x2="16" y2="16"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>',
    up: '<polyline points="18 15 12 9 6 15"/>',
    down: '<polyline points="6 9 12 15 18 9"/>',
    left: '<polyline points="15 18 9 12 15 6"/>',
    right: '<polyline points="9 18 15 12 9 6"/>',
    eye: '<path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 19.5C5.5 19.5 1.5 12 1.5 12a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.74A9.12 9.12 0 0 1 12 4.5c6.5 0 10.5 7.5 10.5 7.5a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1.5" y1="1.5" x2="22.5" y2="22.5"/>',
    instagram: '<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    folder: '<path d="M3 6h6l2 2.5h10V20H3z"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><polyline points="12 6.5 12 12 15.5 14"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><polyline points="3 3 3 8 8 8"/><polyline points="12 7 12 12 15 15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    copy: '<rect x="9" y="9" width="13" height="13"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    tone: '<circle cx="12" cy="12" r="9.5"/><path d="M12 2.5v19"/><path d="M12 2.5a9.5 9.5 0 0 1 0 19z" fill="currentColor" stroke="none"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><line x1="20.5" y1="20.5" x2="16" y2="16"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    megaphone: '<path d="M3 11v3a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.5 5.5a9 9 0 0 1 0 13"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="3" y1="10" x2="21" y2="10"/>',
    hash: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
    sparkle: '<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };

  function icon(name, extraClass = '') {
    const p = ICON_PATHS[name];
    if (!p) return '';
    return `<svg class="cms-svg ${extraClass}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  }

  // ==================== 2. GLOBAL RUNTIME STATE ====================
  const state = {
    authenticated: false,
    adminId: '',
    activeModuleId: 'dashboard',
    overview: null,
    // Current editable content key state
    contentKey: null,
    liveData: null,
    liveEtag: '',
    draftData: null,
    draftEtag: '',
    hasDraft: false,
    workingData: null,
    backups: [],
    isDirty: false,
    isBusy: false,
    // Visual Editor companion docs
    companion: {
      stories: null,
      schedule: null,
      settings: null
    },
    activeHomeSection: 'hero',
    activeHomeViewport: 'pc',
    activeProgramIdx: 0,
    storiesFilter: 'ALL',
    storiesQuery: '',
    galleryFilter: 'ALL',
    galleryQuery: '',
    questionsFilter: 'ALL',
    questionsQuery: '',
    showJsonLdPreview: false,
    mediaTab: 'uploaded',
    mediaUnusedOnly: false,
    mediaMaxDim: 1600,
    mediaCache: null,
    settingsTab: 'general',
    showThemeLivePreview: false,
    themePreviewViewport: 'pc',
    auditFilter: 'ALL',
    inquiriesQuery: '',
    inquiriesStatus: 'ALL',
    teachersView: 'list',
    teachersQuery: ''
  };

  // ==================== 3. UTILITIES & API CLIENT ====================
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj ?? {}));
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDateTime(iso) {
    if (!iso || iso === '-') return '-';
    const normalized = String(iso).replace(
      /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/,
      '$1T$2:$3:$4.$5Z'
    );
    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return String(iso);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd} ${hh}:${mi}`;
  }

  async function browserSha256Hex(text) {
    const data = new TextEncoder().encode(String(text));
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function showToast(message, type = 'info') {
    const stack = document.getElementById('cmsToastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'cms-toast';
    el.dataset.type = type;
    el.innerHTML = `<span class="cms-inline-icon" style="gap:9px;align-items:flex-start;">${icon(type === 'error' ? 'alert' : 'check')}<span>${escapeHtml(message)}</span></span>`;
    stack.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }

  function openConfirmModal({ title = '작업 확인', message = '', confirmText = '확인', danger = false }) {
    return new Promise((resolve) => {
      const overlay = document.getElementById('confirmModalOverlay');
      const titleEl = document.getElementById('confirmModalTitle');
      const msgEl = document.getElementById('confirmModalMessage');
      const cancelBtn = document.getElementById('confirmCancelBtn');
      const acceptBtn = document.getElementById('confirmAcceptBtn');

      titleEl.textContent = title;
      msgEl.textContent = message;
      acceptBtn.textContent = confirmText;
      acceptBtn.className = danger ? 'cms-btn cms-btn-danger' : 'cms-btn cms-btn-primary';
      overlay.hidden = false;

      const cleanup = (result) => {
        overlay.hidden = true;
        cancelBtn.onclick = null;
        acceptBtn.onclick = null;
        resolve(result);
      };

      cancelBtn.onclick = () => cleanup(false);
      acceptBtn.onclick = () => cleanup(true);
    });
  }

  async function cmsFetch(path, { method = 'GET', body = null } = {}) {
    const headers = {
      Accept: 'application/json',
      'X-Daram-CMS': '1'
    };
    const opts = {
      method,
      headers,
      credentials: 'same-origin'
    };
    if (body !== null) {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }

    const res = await fetch(path, opts);
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }

    if (!res.ok) {
      if (res.status === 401 && !path.includes('/api/auth/login') && !path.includes('/api/auth/session')) {
        const wasAuth = state.authenticated;
        state.authenticated = false;
        showLoginGate(false);
        const loginErr = document.getElementById('loginErrorMsg');
        if (loginErr && wasAuth) {
          loginErr.textContent = '로그인 유효시간(12시간)이 만료되었습니다. 다시 로그인해 주세요.';
          loginErr.hidden = false;
        }
      }
      const err = new Error(json.message || `요청 처리 중 오류가 발생했습니다 (${res.status})`);
      err.status = res.status;
      err.code = json.error || 'HTTP_ERROR';
      err.payload = json;
      throw err;
    }
    return json;
  }

  // ==================== 4. CANVAS IMAGE OPTIMIZER (< 1MB) ====================
  function loadFileAsImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('이미지를 읽을 수 없습니다. 손상되지 않은 JPG/PNG/WEBP 파일을 선택해 주세요.'));
      };
      img.src = url;
    });
  }

  async function optimizeImageFile(file, maxDim = 1600) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      throw new Error(`지원하지 않는 형식입니다 (${file.name}). JPG, PNG, WEBP만 업로드 가능합니다.`);
    }
    if (file.size > 18 * 1024 * 1024) {
      throw new Error(`원본 파일 용량이 너무 큽니다 (${file.name}). 18MB 이하 파일을 선택해 주세요.`);
    }

    const img = await loadFileAsImage(file);
    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;

    if (targetW > maxDim || targetH > maxDim) {
      if (targetW >= targetH) {
        targetH = Math.round((targetH * maxDim) / targetW);
        targetW = maxDim;
      } else {
        targetW = Math.round((targetW * maxDim) / targetH);
        targetH = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP for crisp quality under 1MB; fallback to JPEG if browser returns PNG data URL
    let mime = 'image/webp';
    let quality = 0.86;
    let dataUrl = canvas.toDataURL(mime, quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      dataUrl = canvas.toDataURL(mime, quality);
    }

    // Step down quality if output exceeds ~980KB (except lossless PNG fallback)
    while (dataUrl.length * 0.75 > 980 * 1024 && quality > 0.56 && mime !== 'image/png') {
      quality -= 0.1;
      dataUrl = canvas.toDataURL(mime, quality);
    }

    const cleanName = file.name.replace(/\.[^.]+$/, '');
    const ext = mime === 'image/webp' ? 'webp' : mime === 'image/png' ? 'png' : 'jpg';
    return {
      name: `${cleanName}.${ext}`,
      mime,
      width: targetW,
      height: targetH,
      base64: dataUrl.split(',')[1]
    };
  }

  async function uploadImageFiles(fileList, maxDim = 1600) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return [];
    const uploaded = [];
    for (let i = 0; i < files.length; i++) {
      showToast(`이미지 최적화 및 업로드 중 (${i + 1}/${files.length})...`);
      const optimized = await optimizeImageFile(files[i], maxDim);
      const res = await cmsFetch('/api/admin/media', {
        method: 'POST',
        body: optimized
      });
      if (res.media) uploaded.push(res.media);
    }
    state.mediaCache = null;
    showToast(`${uploaded.length}개 이미지가 업로드되었습니다.`);
    return uploaded;
  }

  // ==================== 5. MEDIA PICKER & IMAGE STUDIO WIDGET ====================
  async function fetchMediaCatalog(force = false) {
    if (state.mediaCache && !force) return state.mediaCache;
    const data = await cmsFetch('/api/admin/media');
    state.mediaCache = data;
    return data;
  }

  function openMediaPicker({ onSelect, maxDim = 1600 }) {
    const overlay = document.getElementById('mediaPickerOverlay');
    const bodyEl = document.getElementById('mediaPickerBody');
    const closeBtn = document.getElementById('closeMediaPickerBtn');
    overlay.hidden = false;

    let pickerTab = 'uploaded';
    let searchQuery = '';

    const close = () => {
      overlay.hidden = true;
    };
    closeBtn.onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    const renderPicker = async (forceRefresh = false) => {
      bodyEl.innerHTML = `<div class="cms-skeleton"></div>`;
      let catalog;
      try {
        catalog = await fetchMediaCatalog(forceRefresh);
      } catch (err) {
        bodyEl.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
        return;
      }

      const rawItems = pickerTab === 'uploaded' ? catalog.uploaded || [] : catalog.builtin || [];
      const items = searchQuery
        ? rawItems.filter((x) =>
            `${x.name || ''} ${x.url || ''}`.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : rawItems;

      bodyEl.innerHTML = `
        <div class="cms-stack">
          <div class="cms-dropzone" id="pickerDropzone">
            <input type="file" id="pickerFileInput" accept="image/jpeg,image/png,image/webp" hidden />
            <p class="cms-dropzone-title">+ 새 이미지 파일 선택 또는 여기에 끌어다 놓기</p>
            <p class="cms-dropzone-sub">자동으로 WebP 최적화(최대 ${maxDim}px) 후 업로드되어 즉시 선택됩니다.</p>
          </div>

          <div class="cms-row-between">
            <div class="cms-tabs">
              <button type="button" class="cms-tab ${pickerTab === 'uploaded' ? 'is-active' : ''}" data-ptab="uploaded">
                업로드 미디어 (${(catalog.uploaded || []).length})
              </button>
              <button type="button" class="cms-tab ${pickerTab === 'builtin' ? 'is-active' : ''}" data-ptab="builtin">
                스튜디오 기본 사진 (${(catalog.builtin || []).length})
              </button>
            </div>
            <input type="search" id="pickerSearchInput" value="${escapeHtml(searchQuery)}" placeholder="파일명 검색..." class="cms-input" style="max-width:220px;" />
          </div>

          ${
            items.length === 0
              ? `<div class="cms-empty">표시할 이미지가 없습니다. 위 영역을 클릭해 새 이미지를 업로드해 보세요.</div>`
              : `<div class="cms-media-grid">
                  ${items
                    .map(
                      (m) => `
                    <button type="button" class="cms-media-card" data-pick-url="${escapeHtml(m.url)}" style="text-align:left;cursor:pointer;padding:0;">
                      <div class="cms-media-thumb">
                        <img src="${escapeHtml(m.url)}" alt="${escapeHtml(m.name || '')}" loading="lazy" />
                      </div>
                      <div class="cms-media-card-body">
                        <strong style="font-size:12.5px;word-break:break-all;">${escapeHtml(m.name || m.id || '')}</strong>
                        ${
                          m.size
                            ? `<span class="cms-hint cms-tabular">${m.width ? `${m.width}×${m.height} · ` : ''}${formatBytes(m.size)}</span>`
                            : `<span class="cms-hint">${escapeHtml(m.url)}</span>`
                        }
                      </div>
                    </button>
                  `
                    )
                    .join('')}
                </div>`
          }
        </div>
      `;

      const dz = bodyEl.querySelector('#pickerDropzone');
      const fi = bodyEl.querySelector('#pickerFileInput');
      dz.onclick = () => fi.click();
      dz.ondragover = (e) => {
        e.preventDefault();
        dz.classList.add('is-dragover');
      };
      dz.ondragleave = () => dz.classList.remove('is-dragover');
      dz.ondrop = async (e) => {
        e.preventDefault();
        dz.classList.remove('is-dragover');
        if (e.dataTransfer?.files?.length) {
          try {
            const list = await uploadImageFiles([e.dataTransfer.files[0]], maxDim);
            if (list[0]) {
              onSelect(list[0].url);
              close();
            }
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      };
      fi.onchange = async () => {
        if (fi.files?.length) {
          try {
            const list = await uploadImageFiles([fi.files[0]], maxDim);
            if (list[0]) {
              onSelect(list[0].url);
              close();
            }
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      };

      bodyEl.querySelectorAll('[data-ptab]').forEach((btn) => {
        btn.onclick = () => {
          pickerTab = btn.dataset.ptab;
          renderPicker(false);
        };
      });

      const searchEl = bodyEl.querySelector('#pickerSearchInput');
      searchEl.oninput = () => {
        searchQuery = searchEl.value;
        renderPicker(false);
      };

      bodyEl.querySelectorAll('[data-pick-url]').forEach((card) => {
        card.onclick = () => {
          onSelect(card.dataset.pickUrl);
          close();
        };
      });
    };

    renderPicker(false);
  }

  function buildFilterCss(spec) {
    const parts = [];
    const isMono = spec.monochrome !== false;
    if (isMono) parts.push('grayscale(1)');
    const br = Number(spec.brightness ?? 100);
    const ct = Number(spec.contrast ?? 100);
    if (br !== 100) parts.push(`brightness(${(br / 100).toFixed(2)})`);
    if (ct !== 100) parts.push(`contrast(${(ct / 100).toFixed(2)})`);
    return parts.length ? parts.join(' ') : 'none';
  }

  function hexLuminance(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    const rgb = [0, 2, 4].map((i) => {
      const c = parseInt(clean.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function calcContrastRatio(hexA, hexB) {
    const l1 = hexLuminance(hexA);
    const l2 = hexLuminance(hexB);
    if (l1 === null || l2 === null) return 99;
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function mountSectionColorWidget(container, secObj, options, onChange) {
    if (!container || !secObj) return;
    const { isDark = false, title = '이 섹션 서체 컬러 개별 지정 (선택)' } = options || {};
    const bgRef = isDark ? '#141414' : '#F6F6F6';
    const defHeading = isDark ? '#FFFFFF' : '#111111';
    const defBody = isDark ? '#D4D4D4' : '#525252';
    const defAccent = isDark ? '#FFFFFF' : '#111111';

    const render = (keepOpen = false) => {
      const hc = String(secObj.headingColor || '').trim();
      const bc = String(secObj.bodyColor || '').trim();
      const ac = String(secObj.accentColor || '').trim();
      const hasAny = Boolean(hc || bc || ac);
      const lowContrast =
        (hc && calcContrastRatio(hc, bgRef) < 3.0) ||
        (bc && calcContrastRatio(bc, bgRef) < 3.0) ||
        (ac && calcContrastRatio(ac, bgRef) < 3.0);

      container.innerHTML = `
        <details ${hasAny || keepOpen ? 'open' : ''} style="border:1px solid #E2E2E2;background:#FAFAFA;padding:10px 12px;">
          <summary style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:700;color:#111111;list-style:none;">
            <span class="cms-inline-icon">${icon('tone')}<span>${escapeHtml(title)}</span></span>
            <span class="cms-tag ${hasAny ? 'cms-tag-dark' : 'cms-tag-muted'}">${hasAny ? '개별 컬러 적용됨' : '전역 테마 사용 중'}</span>
          </summary>
          <div class="cms-stack-sm" style="margin-top:10px;padding-top:10px;border-top:1px solid #E5E5E5;">
            <p class="cms-hint" style="margin:0;">비워두면 <strong>[환경설정 → 디자인 · 컬러 테마]</strong>의 전역 서체 컬러가 자동 적용됩니다.</p>
            <div class="cms-grid-3">
              <div class="cms-field">
                <label class="cms-label" style="font-size:11.5px;">제목 컬러</label>
                <div class="cms-row-gap">
                  <input type="color" data-sc-pick="headingColor" value="${escapeHtml(/^#[0-9a-fA-F]{6}$/.test(hc) ? hc : defHeading)}" style="width:32px;height:32px;padding:0;border:1px solid #CCCCCC;background:none;cursor:pointer;flex-shrink:0;" />
                  <input type="text" data-sc-hex="headingColor" value="${escapeHtml(hc)}" placeholder="${defHeading}" maxlength="7" class="cms-input cms-mono" style="height:32px;font-size:12px;" />
                </div>
              </div>
              <div class="cms-field">
                <label class="cms-label" style="font-size:11.5px;">본문·서브 컬러</label>
                <div class="cms-row-gap">
                  <input type="color" data-sc-pick="bodyColor" value="${escapeHtml(/^#[0-9a-fA-F]{6}$/.test(bc) ? bc : defBody)}" style="width:32px;height:32px;padding:0;border:1px solid #CCCCCC;background:none;cursor:pointer;flex-shrink:0;" />
                  <input type="text" data-sc-hex="bodyColor" value="${escapeHtml(bc)}" placeholder="${defBody}" maxlength="7" class="cms-input cms-mono" style="height:32px;font-size:12px;" />
                </div>
              </div>
              <div class="cms-field">
                <label class="cms-label" style="font-size:11.5px;">볼드 강조 컬러</label>
                <div class="cms-row-gap">
                  <input type="color" data-sc-pick="accentColor" value="${escapeHtml(/^#[0-9a-fA-F]{6}$/.test(ac) ? ac : defAccent)}" style="width:32px;height:32px;padding:0;border:1px solid #CCCCCC;background:none;cursor:pointer;flex-shrink:0;" />
                  <input type="text" data-sc-hex="accentColor" value="${escapeHtml(ac)}" placeholder="${defAccent}" maxlength="7" class="cms-input cms-mono" style="height:32px;font-size:12px;" />
                </div>
              </div>
            </div>
            <div class="cms-row-between" style="flex-wrap:wrap;gap:8px;">
              <span id="scContrastWarn" style="font-size:11.5px;font-weight:600;color:#B45309;${lowContrast ? '' : 'visibility:hidden;'}">⚠ 배경과 명도 대비가 낮아 글자가 잘 안 보일 수 있습니다.</span>
              <button type="button" data-sc-reset class="cms-btn cms-btn-outline cms-btn-sm" ${hasAny ? '' : 'disabled'}>전역 기본값으로 초기화</button>
            </div>
          </div>
        </details>
      `;

      container.querySelectorAll('[data-sc-pick]').forEach((pk) => {
        pk.oninput = () => {
          const key = pk.dataset.scPick;
          secObj[key] = pk.value.toUpperCase();
          const hexInp = container.querySelector(`[data-sc-hex="${key}"]`);
          if (hexInp) hexInp.value = secObj[key];
          onChange();
          const warn = container.querySelector('#scContrastWarn');
          if (warn) {
            const bad = calcContrastRatio(secObj[key], bgRef) < 3.0;
            warn.style.visibility = bad ? 'visible' : 'hidden';
          }
          const rst = container.querySelector('[data-sc-reset]');
          if (rst) rst.disabled = false;
        };
      });

      container.querySelectorAll('[data-sc-hex]').forEach((inp) => {
        inp.oninput = () => {
          const key = inp.dataset.scHex;
          const v = inp.value.trim();
          if (!v) {
            delete secObj[key];
            onChange();
            return;
          }
          if (/^#[0-9a-fA-F]{6}$/.test(v)) {
            secObj[key] = v.toUpperCase();
            const pk = container.querySelector(`[data-sc-pick="${key}"]`);
            if (pk) pk.value = secObj[key];
            onChange();
            const warn = container.querySelector('#scContrastWarn');
            if (warn) {
              warn.style.visibility = calcContrastRatio(secObj[key], bgRef) < 3.0 ? 'visible' : 'hidden';
            }
            const rst = container.querySelector('[data-sc-reset]');
            if (rst) rst.disabled = false;
          }
        };
      });

      const resetBtn = container.querySelector('[data-sc-reset]');
      if (resetBtn) {
        resetBtn.onclick = () => {
          delete secObj.headingColor;
          delete secObj.bodyColor;
          delete secObj.accentColor;
          onChange();
          render(true);
        };
      }
    };

    render(false);
  }

  function mountImageStudioWidget(container, spec, options, onChange) {
    const {
      title = '이미지 설정',
      srcKey = 'pcImage',
      mobileKey = 'mobileImage',
      allowMobile = true,
      allowPosition = true,
      allowFilters = true,
      allowAlt = true,
      maxDim = 1600
    } = options || {};

    const render = () => {
      const currentSrc = spec[srcKey] || '';
      const currentMob = mobileKey ? spec[mobileKey] || '' : '';
      const pos = spec.position || spec.imagePosition || 'center center';
      const posKey = spec.imagePosition !== undefined && spec.position === undefined ? 'imagePosition' : 'position';
      const br = Number(spec.brightness ?? 100);
      const ct = Number(spec.contrast ?? 100);
      const mono = spec.monochrome !== false;
      const filterCss = buildFilterCss({ monochrome: mono, brightness: br, contrast: ct });

      container.innerHTML = `
        <div class="cms-img-widget">
          <div class="cms-row-between">
            <span class="cms-label">${escapeHtml(title)}</span>
            <span class="cms-hint cms-mono">${escapeHtml(currentSrc || '미지정')}</span>
          </div>

          <div class="cms-img-preview-box">
            ${
              currentSrc
                ? `<img src="${escapeHtml(currentSrc)}" alt="${escapeHtml(spec.alt || '')}" style="object-position:${escapeHtml(pos)};filter:${escapeHtml(filterCss)};" />`
                : `<span class="cms-hint" style="color:#9E9E9E;">등록된 이미지가 없습니다</span>`
            }
          </div>

          <div class="cms-row-gap" style="flex-wrap:wrap;">
            <input type="file" data-img-upload accept="image/jpeg,image/png,image/webp" hidden />
            <button type="button" data-btn-upload class="cms-btn cms-btn-primary cms-btn-sm">새 이미지 업로드</button>
            <button type="button" data-btn-pick class="cms-btn cms-btn-outline cms-btn-sm">미디어 보관함 선택</button>
          </div>

          ${
            allowMobile && mobileKey
              ? `<div class="cms-field" style="padding-top:6px;border-top:1px solid #E8E8E8;">
                  <div class="cms-label">
                    <span>모바일 전용 이미지 (선택)</span>
                    <span class="cms-hint">${currentMob ? '모바일 전용 적용됨' : '비워두면 PC 이미지 자동 공유'}</span>
                  </div>
                  <div class="cms-row-gap">
                    <input type="text" data-mob-input value="${escapeHtml(currentMob)}" placeholder="모바일 전용 이미지 경로 (선택)" class="cms-input" style="height:32px;font-size:12px;" />
                    <button type="button" data-btn-mob-pick class="cms-btn cms-btn-outline cms-btn-sm">선택</button>
                    ${currentMob ? `<button type="button" data-btn-mob-clear class="cms-btn cms-btn-ghost cms-btn-sm">해제</button>` : ''}
                  </div>
                </div>`
              : ''
          }

          ${
            allowPosition
              ? `<div class="cms-row-between" style="padding-top:6px;border-top:1px solid #E8E8E8;">
                  <div>
                    <span class="cms-label">크롭 표시 기준점 (Object Position)</span>
                    <p class="cms-hint">레이아웃 비율을 유지한 채 보여줄 초점 위치를 지정합니다.</p>
                  </div>
                  <div class="cms-pos-grid">
                    ${OBJECT_POSITIONS.map(
                      (p) => `
                      <button type="button" class="cms-pos-cell ${pos === p.val ? 'is-active' : ''}" data-pos="${p.val}" title="${p.label}"></button>
                    `
                    ).join('')}
                  </div>
                </div>`
              : ''
          }

          ${
            allowFilters
              ? `<div class="cms-stack-sm" style="padding-top:6px;border-top:1px solid #E8E8E8;">
                  <label class="cms-toggle">
                    <input type="checkbox" data-chk-mono ${mono ? 'checked' : ''} />
                    <span class="cms-toggle-track"></span>
                    <span>흑백(모노톤) 적용 <span class="cms-hint">(체크 해제 시 원본 컬러 노출)</span></span>
                  </label>
                  <div class="cms-grid-2">
                    <div class="cms-field">
                      <label class="cms-label"><span>밝기</span><span class="cms-tabular" data-lbl-br>${br}%</span></label>
                      <input type="range" min="55" max="145" step="5" value="${br}" data-rng-br />
                    </div>
                    <div class="cms-field">
                      <label class="cms-label"><span>대비</span><span class="cms-tabular" data-lbl-ct>${ct}%</span></label>
                      <input type="range" min="70" max="140" step="5" value="${ct}" data-rng-ct />
                    </div>
                  </div>
                </div>`
              : ''
          }

          ${
            allowAlt
              ? `<div class="cms-field" style="padding-top:6px;border-top:1px solid #E8E8E8;">
                  <label class="cms-label">이미지 대체 텍스트 (접근성 · SEO)</label>
                  <input type="text" data-inp-alt value="${escapeHtml(spec.alt || '')}" placeholder="사진을 설명하는 대체 텍스트" class="cms-input" />
                </div>`
              : ''
          }
        </div>
      `;

      const fileInp = container.querySelector('[data-img-upload]');
      container.querySelector('[data-btn-upload]').onclick = () => fileInp.click();
      fileInp.onchange = async () => {
        if (!fileInp.files?.length) return;
        try {
          const uploaded = await uploadImageFiles([fileInp.files[0]], maxDim);
          if (uploaded[0]) {
            spec[srcKey] = uploaded[0].url;
            onChange();
            render();
          }
        } catch (err) {
          showToast(err.message, 'error');
        }
      };

      container.querySelector('[data-btn-pick]').onclick = () => {
        openMediaPicker({
          maxDim,
          onSelect: (url) => {
            spec[srcKey] = url;
            onChange();
            render();
          }
        });
      };

      const mobInput = container.querySelector('[data-mob-input]');
      if (mobInput) {
        mobInput.oninput = () => {
          spec[mobileKey] = mobInput.value.trim();
          onChange();
        };
        container.querySelector('[data-btn-mob-pick]').onclick = () => {
          openMediaPicker({
            maxDim,
            onSelect: (url) => {
              spec[mobileKey] = url;
              onChange();
              render();
            }
          });
        };
        const clearBtn = container.querySelector('[data-btn-mob-clear]');
        if (clearBtn) {
          clearBtn.onclick = () => {
            spec[mobileKey] = '';
            onChange();
            render();
          };
        }
      }

      container.querySelectorAll('[data-pos]').forEach((btn) => {
        btn.onclick = () => {
          spec[posKey] = btn.dataset.pos;
          onChange();
          render();
        };
      });

      const chkMono = container.querySelector('[data-chk-mono]');
      if (chkMono) {
        chkMono.onchange = () => {
          spec.monochrome = chkMono.checked;
          onChange();
          render();
        };
      }

      const rngBr = container.querySelector('[data-rng-br]');
      if (rngBr) {
        rngBr.oninput = () => {
          spec.brightness = Number(rngBr.value);
          container.querySelector('[data-lbl-br]').textContent = `${spec.brightness}%`;
          const previewImg = container.querySelector('.cms-img-preview-box img');
          if (previewImg) previewImg.style.filter = buildFilterCss(spec);
          onChange();
        };
      }

      const rngCt = container.querySelector('[data-rng-ct]');
      if (rngCt) {
        rngCt.oninput = () => {
          spec.contrast = Number(rngCt.value);
          container.querySelector('[data-lbl-ct]').textContent = `${spec.contrast}%`;
          const previewImg = container.querySelector('.cms-img-preview-box img');
          if (previewImg) previewImg.style.filter = buildFilterCss(spec);
          onChange();
        };
      }

      const inpAlt = container.querySelector('[data-inp-alt]');
      if (inpAlt) {
        inpAlt.oninput = () => {
          spec.alt = inpAlt.value;
          onChange();
        };
      }
    };

    render();
  }

  // ==================== 6. TOPBAR, DIFF & VERSION RESTORE ====================
  function markDirty() {
    state.isDirty = true;
    updateTopbarStatus();
    broadcastLivePreview();
  }

  function updateTopbarStatus() {
    const mod = DARAM_MODULES.find((m) => m.id === state.activeModuleId) || DARAM_MODULES[0];
    document.getElementById('topbarTitle').textContent = mod.title;

    const badge = document.getElementById('topbarStatusBadge');
    const isEditable = Boolean(mod.contentKey);
    const btnDraft = document.getElementById('btnSaveDraft');
    const btnPublish = document.getElementById('btnPublishLive');
    const btnDiff = document.getElementById('btnOpenDiff');
    const btnVersions = document.getElementById('btnOpenVersions');
    const btnPreview = document.getElementById('btnPreviewSite');
    const mobileBar = document.getElementById('mobileActionBar');

    btnPreview.href = mod.previewUrl || 'index.html';
    btnDraft.hidden = !isEditable;
    btnPublish.hidden = !isEditable;
    btnDiff.hidden = !isEditable;
    btnVersions.hidden = !isEditable;
    mobileBar.hidden = !isEditable;

    const modIconEl = document.getElementById('topbarModuleIcon');
    if (modIconEl) modIconEl.innerHTML = icon(mod.id);
    const btnRevert = document.getElementById('btnRevertDirty');
    if (btnRevert) btnRevert.hidden = !(isEditable && state.isDirty);
    btnPublish.classList.toggle('is-dirty-pulse', Boolean(isEditable && state.isDirty));
    const mobPub = document.getElementById('btnMobilePublish');
    if (mobPub) mobPub.classList.toggle('is-dirty-pulse', Boolean(isEditable && state.isDirty));

    if (!isEditable) {
      badge.dataset.state = 'clean';
      badge.textContent = '운영 정상';
      return;
    }

    if (state.isDirty) {
      badge.dataset.state = 'dirty';
      badge.textContent = '수정 중 (미저장)';
    } else if (state.hasDraft) {
      badge.dataset.state = 'draft';
      badge.textContent = '임시저장 있음 (미공개)';
    } else {
      badge.dataset.state = 'clean';
      badge.textContent = '공개됨';
    }
  }

  function renderSidebar() {
    const navEl = document.getElementById('cmsNavGroups');
    if (!navEl) return;
    const groups = ['OVERVIEW', 'CONTENT', 'STUDIO', 'SYSTEM'];

    navEl.innerHTML = groups
      .map((grp) => {
        const mods = DARAM_MODULES.filter((m) => m.group === grp);
        if (!mods.length) return '';
        return `
          <div class="cms-nav-group">
            <div class="cms-nav-group-label">${grp}</div>
            ${mods
              .map((m) => {
                const isActive = m.id === state.activeModuleId;
                const hasDraft =
                  (m.contentKey && state.overview?.sections?.[m.contentKey]?.hasDraft) ||
                  (m.contentKey === state.contentKey && state.hasDraft);
                const cnt = m.contentKey ? state.overview?.sections?.[m.contentKey]?.itemCount : null;
                const unreadInq = m.id === 'inquiries' ? Number(state.overview?.inquiryStats?.unread || 0) : 0;
                const totalInq = m.id === 'inquiries' ? state.overview?.inquiryStats?.total : null;
                return `
                  <button type="button" class="cms-nav-item ${isActive ? 'is-active' : ''}" data-nav-mod="${m.id}" title="${escapeHtml(m.title)}">
                    <span class="cms-nav-label">${icon(m.id)}<span>${escapeHtml(m.title)}</span></span>
                    <span class="cms-nav-meta">
                      ${
                        unreadInq > 0
                          ? `<span class="cms-nav-count" style="background:#FFFFFF;color:#111111;font-weight:800;" title="미확인 신규 상담 ${unreadInq}건">신규 ${unreadInq}</span>`
                          : totalInq !== null && totalInq !== undefined
                            ? `<span class="cms-nav-count">${totalInq}</span>`
                            : cnt !== null && cnt !== undefined
                              ? `<span class="cms-nav-count">${cnt}</span>`
                              : ''
                      }
                      ${hasDraft ? `<span class="cms-nav-draft-dot" title="임시저장 있음 (미공개)"></span>` : ''}
                    </span>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;
      })
      .join('');

    navEl.querySelectorAll('[data-nav-mod]').forEach((btn) => {
      btn.onclick = () => navigateToModule(btn.dataset.navMod);
    });
  }

  async function loadContentState(key) {
    const res = await cmsFetch(`/api/admin/content?key=${encodeURIComponent(key)}`);
    state.contentKey = key;
    state.liveData = res.live || {};
    state.liveEtag = res.liveEtag || '';
    state.draftData = res.draft || null;
    state.draftEtag = res.draftEtag || '';
    state.hasDraft = Boolean(res.hasDraft);
    state.workingData = deepClone(state.hasDraft ? state.draftData : state.liveData);
    state.backups = Array.isArray(res.backups) ? res.backups : [];
    state.isDirty = false;
  }

  async function handleSaveDraft() {
    if (!state.contentKey || !state.workingData || state.isBusy) return;
    state.isBusy = true;
    try {
      const res = await cmsFetch('/api/admin/draft', {
        method: 'POST',
        body: {
          key: state.contentKey,
          data: state.workingData,
          expectedDraftEtag: state.draftEtag
        }
      });
      state.draftData = deepClone(state.workingData);
      state.draftEtag = res.draftEtag || '';
      state.hasDraft = true;
      state.isDirty = false;
      if (state.overview?.sections?.[state.contentKey]) {
        state.overview.sections[state.contentKey].hasDraft = true;
      }
      updateTopbarStatus();
      renderSidebar();
      showToast('임시저장되었습니다. (실제 홈페이지에는 아직 반영되지 않음)');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      state.isBusy = false;
    }
  }

  async function handlePublishLive() {
    if (!state.contentKey || !state.workingData || state.isBusy) return;
    if (!state.hasDraft && collectDiffEntries(state.liveData, state.workingData).length === 0) {
      showToast('변경된 내용이 없습니다. 현재 공개본과 동일합니다.');
      return;
    }
    const label = CONTENT_LABELS[state.contentKey] || state.contentKey;
    const confirmed = await openConfirmModal({
      title: `${label} 실제 공개`,
      message: `현재 편집한 내용을 실제 홈페이지에 즉시 공개하시겠습니까?\n직전 공개 버전은 자동 백업(최근 10개 보관)되며, 재배포 없이 즉시 반영됩니다.`,
      confirmText: '즉시 공개하기'
    });
    if (!confirmed) return;

    state.isBusy = true;
    try {
      const res = await cmsFetch('/api/admin/publish', {
        method: 'POST',
        body: {
          key: state.contentKey,
          data: state.workingData,
          expectedLiveEtag: state.liveEtag
        }
      });
      state.liveData = deepClone(state.workingData);
      state.liveEtag = res.liveEtag || '';
      state.draftData = null;
      state.draftEtag = '';
      state.hasDraft = false;
      state.isDirty = false;
      state.backups = Array.isArray(res.backups) ? res.backups : state.backups;
      if (state.overview?.sections?.[state.contentKey]) {
        state.overview.sections[state.contentKey].hasDraft = false;
        state.overview.sections[state.contentKey].backupCount = state.backups.length;
      }
      if (state.contentKey === 'schedule') {
        schArc.loaded = false;
        if (res.archivedYearMonth) schArc.activeYearMonth = res.archivedYearMonth;
      }
      updateTopbarStatus();
      renderSidebar();
      renderActiveWorkspace();
      showToast(
        state.contentKey === 'schedule' && res.archivedYearMonth
          ? `${label}이 홈페이지에 공개되고 ${ymLabel(res.archivedYearMonth)} 보관함에 영구 저장되었습니다.`
          : `${label} 콘텐츠가 홈페이지에 공개 반영되었습니다.`
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      state.isBusy = false;
    }
  }

  async function handleDiscardDraft() {
    if (!state.contentKey || !state.hasDraft) return;
    const ok = await openConfirmModal({
      title: '임시저장본 취소',
      message: '임시저장된 변경사항을 삭제하고 현재 실제 홈페이지에 공개 중인 내용으로 되돌리시겠습니까?',
      confirmText: '임시저장 취소',
      danger: true
    });
    if (!ok) return;

    try {
      await cmsFetch('/api/admin/discard-draft', {
        method: 'POST',
        body: { key: state.contentKey }
      });
      await loadContentState(state.contentKey);
      if (state.overview?.sections?.[state.contentKey]) {
        state.overview.sections[state.contentKey].hasDraft = false;
      }
      updateTopbarStatus();
      renderSidebar();
      renderActiveWorkspace();
      showToast('임시저장본을 취소하고 현재 공개본을 불러왔습니다.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function renderDraftBannerHtml() {
    if (!state.hasDraft) return '';
    return `
      <div class="cms-panel" style="border-color:#FDE68A;background:#FFFBEB;margin-bottom:16px;">
        <div class="cms-panel-body" style="padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="font-size:13px;display:flex;align-items:flex-start;gap:9px;color:#92400E;">
            ${icon('alert')}
            <span><strong>임시저장 편집 중</strong> — 아직 실제 방문자 홈페이지에는 반영되지 않았습니다. 검토 후 <strong>[공개하기]</strong>를 눌러 반영하세요.</span>
          </div>
          <button type="button" data-action="discard-draft" class="cms-btn cms-btn-outline cms-btn-sm">
            임시저장 취소 (현재 공개본 불러오기)
          </button>
        </div>
      </div>
    `;
  }

  function openImageLightbox(src, title = '') {
    const overlay = document.getElementById('imageLightboxOverlay');
    const img = document.getElementById('imageLightboxImg');
    const ttl = document.getElementById('imageLightboxTitle');
    if (!overlay || !img || !src) return;
    img.src = src;
    img.alt = title;
    ttl.textContent = title ? `${title} · 원본 미리보기` : '이미지 원본 미리보기';
    overlay.hidden = false;
    const close = () => { overlay.hidden = true; };
    document.getElementById('closeImageLightboxBtn').onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay || e.target.classList.contains('cms-modal-body')) close(); };
  }

  async function handleRevertDirty() {
    if (!state.contentKey || !state.isDirty) return;
    const ok = await openConfirmModal({
      title: '수정 내용 되돌리기',
      message: '저장하지 않은 수정 내용을 모두 취소하고 마지막 저장 상태로 되돌리시겠습니까?',
      confirmText: '되돌리기',
      danger: true
    });
    if (!ok) return;
    state.workingData = deepClone(state.hasDraft ? state.draftData : state.liveData);
    state.isDirty = false;
    updateTopbarStatus();
    renderActiveWorkspace();
    showToast('마지막 저장 상태로 되돌렸습니다.');
  }

  function closeTopmostOverlay() {
    const order = ['confirmModalOverlay', 'imageLightboxOverlay', 'mediaPickerOverlay', 'diffModalOverlay', 'versionDrawerOverlay', 'itemDrawerOverlay'];
    for (const id of order) {
      const el = document.getElementById(id);
      if (el && !el.hidden) {
        if (id === 'confirmModalOverlay') {
          document.getElementById('confirmCancelBtn')?.click();
        } else {
          el.hidden = true;
        }
        return true;
      }
    }
    const sb = document.getElementById('cmsSidebar');
    if (sb?.classList.contains('is-open')) {
      closeMobileSidebar();
      return true;
    }
    return false;
  }

  function collectDiffEntries(beforeNode, afterNode, pathPrefix = '') {
    const diffs = [];
    if (pathPrefix === 'updatedAt') return diffs;

    const isObjA = beforeNode && typeof beforeNode === 'object';
    const isObjB = afterNode && typeof afterNode === 'object';

    if (!isObjA && !isObjB) {
      if (String(beforeNode ?? '') !== String(afterNode ?? '')) {
        diffs.push({
          path: pathPrefix || '값',
          before: String(beforeNode ?? '(비어 있음)'),
          after: String(afterNode ?? '(비어 있음)')
        });
      }
      return diffs;
    }

    if (Array.isArray(beforeNode) || Array.isArray(afterNode)) {
      const aArr = Array.isArray(beforeNode) ? beforeNode : [];
      const bArr = Array.isArray(afterNode) ? afterNode : [];
      const maxLen = Math.max(aArr.length, bArr.length);
      for (let i = 0; i < maxLen; i++) {
        diffs.push(...collectDiffEntries(aArr[i], bArr[i], `${pathPrefix}[${i + 1}]`));
      }
      return diffs;
    }

    const keys = new Set([...Object.keys(beforeNode || {}), ...Object.keys(afterNode || {})]);
    for (const k of keys) {
      if (k === 'updatedAt') continue;
      const nextPath = pathPrefix ? `${pathPrefix} › ${k}` : k;
      diffs.push(...collectDiffEntries(beforeNode?.[k], afterNode?.[k], nextPath));
    }
    return diffs;
  }

  function openDiffModal() {
    if (!state.contentKey) return;
    const overlay = document.getElementById('diffModalOverlay');
    const bodyEl = document.getElementById('diffModalBody');
    const closeTop = document.getElementById('closeDiffModalBtn');
    const closeFoot = document.getElementById('closeDiffModalFooterBtn');
    const pubBtn = document.getElementById('publishFromDiffBtn');

    const diffs = collectDiffEntries(state.liveData, state.workingData);
    pubBtn.hidden = false;
    overlay.hidden = false;

    const FIELD_LABELS = {
      items: '항목', nameKo: '한글 이름', nameEn: '영문 이름', bio: '한마디', instagramUrl: '인스타그램',
      photoUrl: '프로필 사진', position: '사진 초점', imagePosition: '사진 초점', monochrome: '흑백 톤',
      brightness: '밝기', contrast: '대비', order: '순서', visible: '공개 여부',
      published: '공개 여부', title: '제목', summary: '요약', body: '본문', body1: '소개 문구', body2: '보조 문구',
      image: '이미지', pcImage: 'PC 이미지', mobileImage: '모바일 이미지', alt: '대체 텍스트',
      enabled: '사용 여부', startDate: '시작일', endDate: '종료일',
      linkUrl: '링크', linkText: '버튼명', linkVisible: '버튼 노출', label: '라벨',
      layoutMode: '팝업 형태', positionMode: '노출 위치', dismissDays: '보지 않기 기간',
      dismissTodayEnabled: '보지 않기 사용', showOnSubpages: '서브페이지 표시',
      siteName: '브랜드 워드마크', siteTitle: '사이트 제목', metaDescription: '검색 설명',
      metaKeywords: '검색 키워드', ogImage: '공유 이미지', ogTitle: '공유 제목', ogDescription: '공유 설명',
      canonicalBaseUrl: '대표 도메인', naverSiteVerification: '네이버 인증코드', googleSiteVerification: '구글 인증코드',
      robotsAllow: '검색 수집 허용', smartCall: '스마트콜 번호', smsPhone: '문자 상담 번호',
      inquiryEmail: '방문 상담 수신 이메일', kakaoChannel: '카카오톡 채널', addressLine: '도로명 주소',
      stationLine: '역세권 안내', buildingHint: '건물 위치 설명', hoursWeekday: '평일 운영시간',
      hoursWeekend: '주말 운영시간', parkingGuide: '주차 안내', copyright: '카피라이트',
      naverPlaceUrl: '네이버 예약 URL', naverCafeUrl: '네이버 카페 URL', naverBlogUrl: '네이버 블로그 URL',
      appStoreUrl: '앱스토어 URL', googlePlayUrl: '구글플레이 URL',
      question: '질문', answer: '답변', lead: '핵심 답변', category: '분류', caption: '캡션',
      date: '날짜', pinned: '상단 고정', wide: '강조 크기',
      hero: '메인 비주얼', philosophy: '브랜드 소개', showcase: '마이솔 쇼케이스', manifesto: '매니페스토',
      programs: '수련 프로그램', storiesSection: '최근 소식 섹션', eightLimbs: '아쉬탕가 8지',
      concierge: '방문 상담 섹션', location: '오시는 길', footer: '푸터',
      wordmark: '워드마크', subheadLight: '상단 서브카피', subheadBold: '하단 볼드 서브카피',
      brandTitle: '영문 브랜드 타이틀', introBody: '소개 본문', quoteLight: '인용문 상단', quoteBold: '인용문 하단(볼드)',
      quoteAuthor: '인용문 서명', btnVisible: '버튼 노출', btnText: '버튼명', btnUrl: '버튼 링크',
      titlePlain: '메인 타이틀', subtitle: '서브 카피', titleLight: '타이틀 1행', titleBold: '타이틀 2행(볼드)',
      featuredStoryIds: '메인 노출 소식 순서', enLabel: '영문 라벨', intro: '소개 설명',
      etiquette: '스튜디오 에티켓', etiquetteVisible: '에티켓 전체 노출',
      theme: '디자인 · 컬러 테마', photoMode: '사진 컬러 모드', monochromeDefault: '기본 흑백 적용',
      colors: '전역 서체 컬러', heading: '밝은 제목 컬러', muted: '보조·라벨 컬러', accent: '볼드 강조 컬러',
      darkHeading: '다크 제목 컬러', darkBody: '다크 본문 컬러',
      headingColor: '섹션 제목 컬러', bodyColor: '섹션 본문 컬러', accentColor: '섹션 볼드 강조 컬러'
    };
    const prettyPath = (p) => {
      const docItems = state.workingData?.items || state.liveData?.items;
      return String(p)
        .split(' › ')
        .map((seg) => {
          const m = seg.match(/^(\w+)\[(\d+)\]$/);
          if (m) {
            const it = Array.isArray(docItems) ? docItems[Number(m[2]) - 1] : null;
            const nm = it?.nameKo || it?.title || it?.question || '';
            return `${FIELD_LABELS[m[1]] || m[1]} ${m[2]}${nm ? ` (${String(nm).slice(0, 14)})` : ''}`;
          }
          return FIELD_LABELS[seg] || seg;
        })
        .join(' › ');
    };
    const fmtVal = (v) => {
      if (v === 'true') return '켜짐 (ON)';
      if (v === 'false') return '꺼짐 (OFF)';
      if (v === 'mono') return '기본 흑백 모드';
      if (v === 'color') return '기본 컬러 모드';
      if (v === 'force-color') return '전체 사진 컬러 일괄 전환';
      return v;
    };
    const isHexColor = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || '').trim());
    const renderValHtml = (v) => {
      const text = escapeHtml(fmtVal(v));
      if (isHexColor(v)) {
        return `<span style="display:inline-flex;align-items:center;gap:6px;"><span style="display:inline-block;width:14px;height:14px;background:${escapeHtml(v)};border:1px solid #999999;flex-shrink:0;"></span><span class="cms-mono">${text}</span></span>`;
      }
      return text;
    };
    const isImg = (v) => /\.(jpe?g|png|webp)(\?|$)/i.test(v) || String(v).startsWith('/api/media-file/');

    pubBtn.disabled = diffs.length === 0;

    if (diffs.length === 0) {
      bodyEl.innerHTML = `
        <div class="cms-diff-empty">
          ${icon('check', 'cms-svg-xl')}
          <strong>현재 홈페이지 공개본과 동일합니다</strong>
          <p>변경된 항목이 없어 공개할 내용이 없습니다. 내용을 수정하면 이곳에서 수정 전·후를 비교할 수 있습니다.</p>
        </div>`;
    } else {
      bodyEl.innerHTML = `
        <div class="cms-diff-summary">${icon('info')}<span>총 <strong class="cms-tabular">${diffs.length}</strong>개 항목이 현재 공개본과 다릅니다. 확인 후 [이 내용으로 즉시 공개하기]를 눌러 반영하세요.</span></div>
        ${diffs
          .map((d) => {
            const kind = d.before === '(비어 있음)' ? 'add' : d.after === '(비어 있음)' ? 'del' : 'mod';
            const kindLabel = kind === 'add' ? '추가' : kind === 'del' ? '삭제' : '수정';
            return `
          <div class="cms-diff-item">
            <div class="cms-diff-path"><span>${escapeHtml(prettyPath(d.path))}</span><span class="cms-diff-kind" data-kind="${kind}">${kindLabel}</span></div>
            <div class="cms-diff-cols">
              <div class="cms-diff-before"><div class="cms-hint" style="margin-bottom:4px;text-decoration:none;">현재 공개본</div>${renderValHtml(d.before)}${isImg(d.before) ? `<img class="cms-diff-thumb" src="${escapeHtml(d.before)}" alt="" />` : ''}</div>
              <div class="cms-diff-after"><div class="cms-hint" style="margin-bottom:4px;">수정 후 편집본</div>${renderValHtml(d.after)}${isImg(d.after) ? `<img class="cms-diff-thumb" src="${escapeHtml(d.after)}" alt="" />` : ''}</div>
            </div>
          </div>`;
          })
          .join('')}
      `;
    }

    const close = () => {
      overlay.hidden = true;
    };
    closeTop.onclick = close;
    closeFoot.onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };
    pubBtn.onclick = () => {
      close();
      handlePublishLive();
    };
  }

  function openVersionDrawer(targetKey = state.contentKey) {
    if (!targetKey) return;
    const overlay = document.getElementById('versionDrawerOverlay');
    const titleEl = document.getElementById('versionDrawerTitle');
    const bodyEl = document.getElementById('versionDrawerBody');
    const closeBtn = document.getElementById('closeVersionDrawerBtn');

    titleEl.textContent = `${CONTENT_LABELS[targetKey] || targetKey} — 버전 복원`;
    overlay.hidden = false;
    bodyEl.innerHTML = `<div class="cms-skeleton"></div>`;

    const close = () => {
      overlay.hidden = true;
    };
    closeBtn.onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    (async () => {
      try {
        const res = await cmsFetch(`/api/admin/content?key=${encodeURIComponent(targetKey)}`);
        const backups = res.backups || [];
        bodyEl.innerHTML = `
          <div class="cms-stack">
            <div class="cms-panel">
              <div class="cms-panel-body cms-row-between">
                <div>
                  <strong>초기 기본값 복원</strong>
                  <p class="cms-hint">최초 구축 시점의 기본 콘텐츠를 임시저장본으로 안전하게 불러옵니다.</p>
                </div>
                <button type="button" id="btnResetFactorySeed" class="cms-btn cms-btn-outline cms-btn-sm">기본값 불러오기</button>
              </div>
            </div>

            <div>
              <h3 class="cms-panel-title" style="margin-bottom:10px;">최근 공개 백업 목록 (최대 10개 자동 보관)</h3>
              ${
                backups.length === 0
                  ? `<div class="cms-empty">아직 보관된 이전 공개 백업이 없습니다.<br />콘텐츠를 새로 [공개하기] 할 때마다 직전 공개본이 자동 저장됩니다.</div>`
                  : `<div class="cms-stack-sm">
                      ${backups
                        .map(
                          (b, idx) => `
                        <div class="cms-panel">
                          <div class="cms-panel-body cms-row-between" style="padding:14px 16px;">
                            <div>
                              <span class="cms-tag cms-tabular">#${idx + 1}</span>
                              <strong class="cms-tabular" style="margin-left:8px;">${escapeHtml(formatDateTime(b.ts))}</strong>
                            </div>
                            <div class="cms-row-gap">
                              <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-restore-draft="${escapeHtml(b.ts)}">임시저장으로 불러오기</button>
                              <button type="button" class="cms-btn cms-btn-primary cms-btn-sm" data-restore-pub="${escapeHtml(b.ts)}">즉시 공개 복원</button>
                            </div>
                          </div>
                        </div>
                      `
                        )
                        .join('')}
                    </div>`
              }
            </div>
          </div>
        `;

        bodyEl.querySelector('#btnResetFactorySeed').onclick = async () => {
          const ok = await openConfirmModal({
            title: '초기 기본값 불러오기',
            message: '초기 기본 데이터를 임시저장본으로 불러오시겠습니까? (공개하기 전까지 실제 사이트는 변경되지 않습니다.)',
            confirmText: '불러오기'
          });
          if (!ok) return;
          await cmsFetch('/api/admin/reset-default', { method: 'POST', body: { key: targetKey } });
          close();
          if (state.contentKey === targetKey) {
            await loadContentState(targetKey);
            updateTopbarStatus();
            renderActiveWorkspace();
          }
          showToast('초기 기본값을 임시저장본으로 불러왔습니다.');
        };

        bodyEl.querySelectorAll('[data-restore-draft]').forEach((btn) => {
          btn.onclick = async () => {
            const ts = btn.dataset.restoreDraft;
            await cmsFetch('/api/admin/restore', {
              method: 'POST',
              body: { key: targetKey, ts, mode: 'draft' }
            });
            close();
            if (state.contentKey === targetKey) {
              await loadContentState(targetKey);
              updateTopbarStatus();
              renderActiveWorkspace();
            }
            showToast('선택한 백업 버전을 임시저장본으로 불러왔습니다.');
          };
        });

        bodyEl.querySelectorAll('[data-restore-pub]').forEach((btn) => {
          btn.onclick = async () => {
            const ts = btn.dataset.restorePub;
            const ok = await openConfirmModal({
              title: '이전 버전 즉시 공개 복원',
              message: `${formatDateTime(ts)} 버전으로 실제 홈페이지를 즉시 복원하시겠습니까?`,
              confirmText: '즉시 복원하기'
            });
            if (!ok) return;
            await cmsFetch('/api/admin/restore', {
              method: 'POST',
              body: { key: targetKey, ts, mode: 'publish' }
            });
            close();
            if (state.contentKey === targetKey) {
              await loadContentState(targetKey);
              updateTopbarStatus();
              renderActiveWorkspace();
            }
            showToast('이전 공개 버전으로 즉시 복원되었습니다.');
          };
        });
      } catch (err) {
        bodyEl.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
      }
    })();
  }

  // ==================== 7. MODULE 1: DASHBOARD ====================
  async function renderDashboardModule(ws) {
    ws.innerHTML = `<div class="cms-skeleton"></div>`;
    try {
      const ov = await cmsFetch('/api/admin/overview');
      state.overview = ov;
      renderSidebar();

      const secKeys = Object.keys(CONTENT_LABELS);
      const draftCount = secKeys.filter((k) => ov.sections?.[k]?.hasDraft).length;
      const lastLog = ov.auditLogs?.[0];
      const inqStats = ov.inquiryStats || { total: 0, unread: 0 };
      const an = ov.analytics || {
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

      const maxDayViews = Math.max(1, ...(an.last14Days || []).map((d) => d.views || 0));
      const devTotal = (an.deviceSplit?.pc || 0) + (an.deviceSplit?.mobile || 0);
      const mobilePct = devTotal > 0 ? Math.round(((an.deviceSplit?.mobile || 0) / devTotal) * 100) : 0;
      const pcPct = devTotal > 0 ? 100 - mobilePct : 0;

      const formatPageName = (p) => {
        if (p === '/' || p === '/index.html') return '메인 홈페이지 (/)';
        if (p.includes('teachers')) return '선생님 소개 (teachers)';
        if (p.includes('stories')) return '소식 · 공지 (stories)';
        if (p.includes('gallery')) return '사진 갤러리 (gallery)';
        if (p.includes('questions')) return 'FAQ 첫걸음 (questions)';
        return p;
      };

      ws.innerHTML = `
        <div class="cms-stack">
          <!-- KPI Strip (Visitor + Inquiries + Drafts + Media) -->
          <div class="cms-kpi-grid">
            <div class="cms-kpi-cell">
              <div class="cms-kpi-head"><p class="cms-kpi-label">오늘 방문자 (UV / PV)</p><span class="cms-kpi-icon">${icon('globe')}</span></div>
              <p class="cms-kpi-val cms-tabular">${an.todayUniques || 0}명 <span style="font-size:13px;font-weight:500;color:#767676;">/ ${an.todayViews || 0}회</span></p>
              <p class="cms-kpi-sub cms-tabular">최근 7일 ${an.weekViews || 0}회 · 30일 ${an.monthViews || 0}회</p>
            </div>
            <div class="cms-kpi-cell" style="cursor:pointer;" data-jump="inquiries" title="방문 상담 신청 목록 보기">
              <div class="cms-kpi-head"><p class="cms-kpi-label">방문 상담 신청</p><span class="cms-kpi-icon">${icon('inquiries')}</span></div>
              <p class="cms-kpi-val cms-tabular">${inqStats.unread > 0 ? `신규 ${inqStats.unread}건` : `${inqStats.total}건`}</p>
              <p class="cms-kpi-sub">${inqStats.unread > 0 ? `전체 ${inqStats.total}건 중 미확인 ${inqStats.unread}건 →` : '새로운 미확인 상담이 없습니다 →'}</p>
            </div>
            <div class="cms-kpi-cell">
              <div class="cms-kpi-head"><p class="cms-kpi-label">미공개 임시저장</p><span class="cms-kpi-icon">${icon(draftCount > 0 ? 'alert' : 'check')}</span></div>
              <p class="cms-kpi-val">${draftCount}건</p>
              <p class="cms-kpi-sub">${draftCount > 0 ? '검토 후 공개 대기 중' : '모든 변경사항 공개 완료'}</p>
            </div>
            <div class="cms-kpi-cell">
              <div class="cms-kpi-head"><p class="cms-kpi-label">최근 관리자 활동</p><span class="cms-kpi-icon">${icon('clock')}</span></div>
              <p class="cms-kpi-val" style="font-size:17px;line-height:1.4;">${lastLog ? escapeHtml(formatDateTime(lastLog.ts)) : '기록 없음'}</p>
              <p class="cms-kpi-sub">${lastLog ? escapeHtml(lastLog.detail || lastLog.action) : '첫 작업을 시작해 보세요'}</p>
            </div>
          </div>

          <!-- Visitor Analytics Panel -->
          <div class="cms-panel">
            <div class="cms-panel-header">
              <div>
                <h2 class="cms-panel-title cms-inline-icon">${icon('globe')}<span>방문자 통계 대시보드 (최근 14일 · 30일 요약)</span></h2>
                <p class="cms-hint" style="margin-top:4px;">개인정보·쿠키를 저장하지 않는 자체 익명 집계입니다. 누적 조회수 <strong class="cms-tabular">${(an.totalViews || 0).toLocaleString()}</strong>회</p>
              </div>
              <span class="cms-tag cms-tabular">PC ${pcPct}% · 모바일 ${mobilePct}%</span>
            </div>
            <div class="cms-panel-body cms-stack">
              <!-- 14-Day Bar Chart -->
              <div>
                <div style="display:flex;align-items:flex-end;gap:6px;height:132px;padding:12px 8px 4px;border:1px solid #EAEAEA;background:#FAFAFA;">
                  ${(an.last14Days || [])
                    .map((d) => {
                      const pct = d.views > 0 ? Math.max(8, Math.round((d.views / maxDayViews) * 100)) : 2;
                      return `
                        <div style="flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;" title="${escapeHtml(d.date)} · 페이지뷰 ${d.views}회 · 방문자 ${d.uniques}명">
                          <span class="cms-tabular" style="font-size:10px;color:${d.views > 0 ? '#111111' : '#BBBBBB'};font-weight:${d.views > 0 ? '700' : '400'};">${d.views > 0 ? d.views : ''}</span>
                          <div style="width:100%;max-width:26px;height:${pct}%;background:${d.views > 0 ? '#141414' : '#E5E5E5'};transition:height 0.3s ease;"></div>
                          <span class="cms-tabular" style="font-size:10px;color:#767676;white-space:nowrap;">${escapeHtml(d.label)}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>

              <!-- Device Split + Top Pages + Top Referrers -->
              <div class="cms-grid-2">
                <div style="border:1px solid #EAEAEA;padding:14px 16px;" class="cms-stack-sm">
                  <span class="cms-label" style="margin:0;">인기 페이지 TOP 5 (최근 30일)</span>
                  ${
                    (an.topPages || []).length === 0
                      ? `<p class="cms-hint" style="margin:6px 0 0;">아직 집계된 방문 기록이 없습니다. 홈페이지 방문 시 자동으로 기록됩니다.</p>`
                      : `<div class="cms-stack-sm" style="margin-top:4px;">
                          ${an.topPages
                            .map(
                              (p) => `
                            <div class="cms-row-between" style="font-size:12.5px;padding:4px 0;border-bottom:1px solid #F2F2F2;">
                              <span style="color:#111111;font-weight:500;">${escapeHtml(formatPageName(p.path))}</span>
                              <strong class="cms-tabular" style="color:#111111;">${p.views.toLocaleString()}회</strong>
                            </div>
                          `
                            )
                            .join('')}
                        </div>`
                  }
                </div>
                <div style="border:1px solid #EAEAEA;padding:14px 16px;" class="cms-stack-sm">
                  <span class="cms-label" style="margin:0;">유입 경로 · 접속 기기 (최근 30일)</span>
                  <div style="height:8px;background:#EAEAEA;display:flex;overflow:hidden;margin:4px 0;">
                    <div style="width:${pcPct}%;background:#141414;" title="PC ${pcPct}%"></div>
                    <div style="width:${mobilePct}%;background:#888888;" title="모바일 ${mobilePct}%"></div>
                  </div>
                  <div class="cms-row-between" style="font-size:11.5px;color:#525252;">
                    <span>■ PC ${an.deviceSplit?.pc || 0}회 (${pcPct}%)</span>
                    <span>■ 모바일 ${an.deviceSplit?.mobile || 0}회 (${mobilePct}%)</span>
                  </div>
                  <div style="border-top:1px solid #EAEAEA;padding-top:8px;margin-top:4px;">
                    ${
                      (an.topReferrers || []).length === 0
                        ? `<p class="cms-hint" style="margin:0;">유입 경로 데이터 수집 대기 중</p>`
                        : an.topReferrers
                            .map(
                              (r) => `
                          <div class="cms-row-between" style="font-size:12.5px;padding:3px 0;">
                            <span style="color:#333333;">${escapeHtml(r.source)}</span>
                            <strong class="cms-tabular" style="color:#111111;">${r.views.toLocaleString()}회</strong>
                          </div>
                        `
                            )
                            .join('')
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Shortcuts -->
          <div class="cms-panel">
            <div class="cms-panel-header">
              <h2 class="cms-panel-title">빠른 운영 바로가기</h2>
              <span class="cms-hint">콘텐츠 공개 즉시 GitHub 재배포 없이 홈페이지에 반영됩니다.</span>
            </div>
            <div class="cms-panel-body cms-grid-4">
              <button type="button" class="cms-quick-card is-primary-card" data-jump="inquiries">
                <span class="cms-quick-icon">${icon('inquiries', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">방문 상담 신청 (${inqStats.unread > 0 ? `신규 ${inqStats.unread}` : `${inqStats.total}건`})</span><span class="cms-quick-sub">접수 내역 · 알림 이메일 관리</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="schedule">
                <span class="cms-quick-icon">${icon('schedule', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">이번 달 시간표 관리</span><span class="cms-quick-sub">평일·주말 수업 표 클릭 편집</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="teachers">
                <span class="cms-quick-icon">${icon('teachers', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">선생님 프로필 관리</span><span class="cms-quick-sub">3:4 사진 · 한마디 · 인스타</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="stories">
                <span class="cms-quick-icon">${icon('stories', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">새 소식 · 공지 등록</span><span class="cms-quick-sub">이벤트 · 워크숍 · 휴무 안내</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="popup">
                <span class="cms-quick-icon">${icon('popup', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">방문자 팝업 설정</span><span class="cms-quick-sub">기간 · 위치 · N일간 보지 않기</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="home">
                <span class="cms-quick-icon">${icon('home', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">메인 비주얼 편집</span><span class="cms-quick-sub">실시간 미리보기 편집기</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="settings" data-set-tab="seo">
                <span class="cms-quick-icon">${icon('search', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">검색 노출 · SEO 메타</span><span class="cms-quick-sub">네이버 · 구글 · 카톡 공유</span></span>
              </button>
              <button type="button" class="cms-quick-card" data-jump="media">
                <span class="cms-quick-icon">${icon('media', 'cms-svg-lg')}</span>
                <span><span class="cms-quick-title">미디어 보관함 (${ov.mediaCount || 0})</span><span class="cms-quick-sub">URL 복사 · 미사용 정리</span></span>
              </button>
            </div>
          </div>

          <!-- Content Modules Status Table -->
          <div class="cms-panel">
            <div class="cms-panel-header">
              <h2 class="cms-panel-title">콘텐츠 영역별 공개 · 백업 현황</h2>
            </div>
            <div class="cms-table-wrap">
              <table class="cms-table">
                <thead>
                  <tr>
                    <th>영역명</th>
                    <th>상태</th>
                    <th>등록 항목</th>
                    <th>보관 백업</th>
                    <th>최근 공개일</th>
                    <th style="text-align:right;">관리</th>
                  </tr>
                </thead>
                <tbody>
                  ${secKeys
                    .map((k) => {
                      const info = ov.sections?.[k] || {};
                      const modId = k;
                      return `
                        <tr>
                          <td><strong>${escapeHtml(CONTENT_LABELS[k])}</strong></td>
                          <td>
                            ${
                              info.hasDraft
                                ? `<span class="cms-tag cms-tag-muted">임시저장 있음</span>`
                                : `<span class="cms-tag cms-tag-dark">공개됨</span>`
                            }
                          </td>
                          <td class="cms-tabular">${info.itemCount !== null && info.itemCount !== undefined ? `${info.itemCount}건` : '단일 구성'}</td>
                          <td class="cms-tabular">${info.backupCount || 0} / 10</td>
                          <td class="cms-tabular">${escapeHtml(formatDateTime(info.updatedAt))}</td>
                          <td style="text-align:right;">
                            <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-jump="${modId}">편집하기 →</button>
                          </td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Recent Audit Logs -->
          <div class="cms-panel">
            <div class="cms-panel-header">
              <h2 class="cms-panel-title">최근 작업 이력</h2>
              <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" data-jump="settings" data-set-tab="audit">전체 이력 보기</button>
            </div>
            ${
              !ov.auditLogs?.length
                ? `<div class="cms-panel-body cms-hint">아직 기록된 관리자 작업 이력이 없습니다.</div>`
                : `<div class="cms-table-wrap">
                    <table class="cms-table">
                      <thead>
                        <tr>
                          <th>일시</th>
                          <th>계정</th>
                          <th>구분</th>
                          <th>대상</th>
                          <th>상세 내역</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${ov.auditLogs
                          .slice(0, 8)
                          .map(
                            (log) => `
                          <tr>
                            <td class="cms-tabular">${escapeHtml(formatDateTime(log.ts))}</td>
                            <td>${escapeHtml(log.actor || '-')}</td>
                            <td><span class="cms-tag">${escapeHtml(log.action)}</span></td>
                            <td>${escapeHtml(log.target || '-')}</td>
                            <td>${escapeHtml(log.detail || '')}</td>
                          </tr>
                        `
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>`
            }
          </div>
        </div>
      `;

      ws.querySelectorAll('[data-jump]').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.setTab) state.settingsTab = btn.dataset.setTab;
          navigateToModule(btn.dataset.jump);
        };
      });
    } catch (err) {
      ws.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
    }
  }

  // ==================== 8. MODULE 2: MAIN HOMEPAGE VISUAL EDITOR ====================
  function broadcastLivePreview(scrollKey = null) {
    if (state.activeModuleId !== 'home') return;
    const iframe = document.getElementById('homePreviewIframe');
    if (!iframe || !iframe.contentWindow) return;

    iframe.contentWindow.postMessage(
      {
        type: 'DARAM_PREVIEW_BUNDLE',
        payload: {
          home: state.workingData,
          stories: state.companion.stories,
          schedule: stripScheduleTeachersClient(state.companion.schedule),
          settings: state.companion.settings
        }
      },
      window.location.origin
    );

    if (scrollKey) {
      iframe.contentWindow.postMessage(
        {
          type: 'DARAM_SCROLL_SECTION',
          sectionKey: scrollKey
        },
        window.location.origin
      );
    }
  }

  function renderMainVisualEditor(ws) {
    const home = state.workingData;
    const isSectionVisible = (secKey) => {
      if (secKey === 'headerInfo' || secKey === 'footer') return true;
      if (secKey === 'scheduleLink') return state.companion.schedule?.visible !== false;
      return home[secKey]?.visible !== false;
    };

    ws.innerHTML = `
      ${renderDraftBannerHtml()}

      <!-- Section Thumbnail Bar (Exact index.html Order) -->
      <div class="cms-section-strip" id="homeSectionStrip">
        ${HOME_SECTIONS.map((s) => {
          const active = s.key === state.activeHomeSection;
          const vis = isSectionVisible(s.key);
          return `
            <button type="button" class="cms-sec-thumb ${active ? 'is-active' : ''}" data-hsec="${s.key}" data-scroll="${s.scrollKey}">
              <div class="cms-sec-thumb-top">
                <span class="cms-tabular">${s.num}</span>
                <span>${vis ? '공개' : '숨김'}</span>
              </div>
              <div class="cms-sec-thumb-name">${escapeHtml(s.label)}</div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Split Screen: Left Live Site Preview + Right Contextual Section Form -->
      <div class="cms-visual-split">
        <div class="cms-preview-stage">
          <div class="cms-preview-toolbar">
            <div class="cms-tabs cms-tabs-scroll">
              <button type="button" class="cms-tab ${state.activeHomeViewport === 'pc' ? 'is-active' : ''}" data-vp="pc">PC<span class="cms-hide-xs"> (100%)</span></button>
              <button type="button" class="cms-tab ${state.activeHomeViewport === 'tablet' ? 'is-active' : ''}" data-vp="tablet">태블릿<span class="cms-hide-xs"> (768px)</span></button>
              <button type="button" class="cms-tab ${state.activeHomeViewport === 'mobile' ? 'is-active' : ''}" data-vp="mobile">모바일<span class="cms-hide-xs"> (390px)</span></button>
            </div>
            <button type="button" id="btnReloadPreview" class="cms-btn cms-btn-ghost cms-btn-sm" title="미리보기 새로고침">${icon('history')}<span class="cms-hide-xs">새로고침</span></button>
          </div>
          <div class="cms-viewport-Wrap">
            <iframe id="homePreviewIframe" src="index.html?preview=1" data-vp="${state.activeHomeViewport}" class="cms-preview-iframe" title="실시간 홈페이지 미리보기"></iframe>
          </div>
        </div>

        <div class="cms-editor-pane" id="homeSectionFormPane"></div>
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    const iframe = ws.querySelector('#homePreviewIframe');
    iframe.onload = () => {
      const curSec = HOME_SECTIONS.find((x) => x.key === state.activeHomeSection);
      broadcastLivePreview(curSec?.scrollKey || null);
    };

    ws.querySelector('#btnReloadPreview').onclick = () => {
      iframe.contentWindow?.location.reload();
    };

    ws.querySelectorAll('[data-vp]').forEach((btn) => {
      btn.onclick = () => {
        state.activeHomeViewport = btn.dataset.vp;
        ws.querySelectorAll('[data-vp]').forEach((b) => b.classList.toggle('is-active', b === btn));
        iframe.dataset.vp = state.activeHomeViewport;
        setTimeout(() => broadcastLivePreview(), 120);
      };
    });

    ws.querySelectorAll('[data-hsec]').forEach((btn) => {
      btn.onclick = () => {
        state.activeHomeSection = btn.dataset.hsec;
        ws.querySelectorAll('[data-hsec]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderHomeSectionForm(ws.querySelector('#homeSectionFormPane'));
        broadcastLivePreview(btn.dataset.scroll);
      };
    });

    renderHomeSectionForm(ws.querySelector('#homeSectionFormPane'));
  }

  function renderHomeSectionForm(pane) {
    if (!pane) return;
    const secKey = state.activeHomeSection;
    const home = state.workingData;
    const meta = HOME_SECTIONS.find((x) => x.key === secKey) || HOME_SECTIONS[0];

    const refreshThumbBadge = () => {
      const stripBtn = document.querySelector(`[data-hsec="${secKey}"] .cms-sec-thumb-top span:last-child`);
      if (stripBtn && home[secKey]) {
        stripBtn.textContent = home[secKey].visible === false ? '숨김' : '공개';
      }
    };

    // 01. Header & Shared Links
    if (secKey === 'headerInfo') {
      const st = state.companion.settings || {};
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">01. 헤더 · 로고 및 상단 링크</h2>
        </div>
        <div class="cms-panel-body cms-stack">
          <p class="cms-hint">상단 고정 헤더의 워드마크와 좌측 인스타그램·네이버 카페·네이버 예약 아이콘 링크는 사이트 전체(메인+서브 3종)에 공통 적용되므로 <strong>[환경설정]</strong> 데이터와 자동 연동됩니다.</p>
          <div class="cms-field">
            <label class="cms-label">현재 헤더 브랜드 워드마크</label>
            <input type="text" readonly value="${escapeHtml(st.siteName || 'DHYANA_YOGA')}" class="cms-input" style="background:#F6F6F6;" />
          </div>
          <div class="cms-field">
            <label class="cms-label">인스타그램 URL</label>
            <input type="text" readonly value="${escapeHtml(st.instagramUrl || '')}" class="cms-input" style="background:#F6F6F6;" />
          </div>
          <div class="cms-field">
            <label class="cms-label">네이버 예약 URL</label>
            <input type="text" readonly value="${escapeHtml(st.naverPlaceUrl || '')}" class="cms-input" style="background:#F6F6F6;" />
          </div>
          <button type="button" id="jumpToSettingsFromHeader" class="cms-btn cms-btn-primary">환경설정에서 공통 링크·연락처 수정하기 →</button>
        </div>
      `;
      pane.querySelector('#jumpToSettingsFromHeader').onclick = () => navigateToModule('settings');
      return;
    }

    // 02. Hero
    if (secKey === 'hero') {
      home.hero = home.hero || {};
      const d = home.hero;
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div id="heroImgMount"></div>
          <div class="cms-field">
            <label class="cms-label">메인 워드마크 타이틀</label>
            <input type="text" id="heroWordmark" value="${escapeHtml(d.wordmark || '')}" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">서브 카피 (상단 라이트 톤)</label>
            <input type="text" id="heroSubLight" value="${escapeHtml(d.subheadLight || '')}" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">서브 카피 (하단 볼드 강조)</label>
            <input type="text" id="heroSubBold" value="${escapeHtml(d.subheadBold || '')}" class="cms-input" />
          </div>
          <div id="secColorMount"></div>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountImageStudioWidget(pane.querySelector('#heroImgMount'), d, { title: '메인 히어로 배경 화보' }, markDirty);
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: true }, markDirty);
      pane.querySelector('#heroWordmark').oninput = (e) => {
        d.wordmark = e.target.value;
        markDirty();
      };
      pane.querySelector('#heroSubLight').oninput = (e) => {
        d.subheadLight = e.target.value;
        markDirty();
      };
      pane.querySelector('#heroSubBold').oninput = (e) => {
        d.subheadBold = e.target.value;
        markDirty();
      };
      return;
    }

    // 03. Philosophy
    if (secKey === 'philosophy') {
      home.philosophy = home.philosophy || {};
      const d = home.philosophy;
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div class="cms-field">
            <label class="cms-label">상단 영문 브랜드 타이틀</label>
            <input type="text" id="philBrandTitle" value="${escapeHtml(d.brandTitle || '')}" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">브랜드 철학 소개 본문</label>
            <textarea id="philBody" rows="4" class="cms-textarea">${escapeHtml(d.introBody || '')}</textarea>
          </div>
          <div id="philImgMount"></div>
          <div class="cms-field">
            <label class="cms-label">인용문 상단 (줄바꿈 지원)</label>
            <textarea id="philQuoteLight" rows="2" class="cms-textarea">${escapeHtml(d.quoteLight || '')}</textarea>
          </div>
          <div class="cms-field">
            <label class="cms-label">인용문 하단 볼드 (줄바꿈 지원)</label>
            <textarea id="philQuoteBold" rows="2" class="cms-textarea">${escapeHtml(d.quoteBold || '')}</textarea>
          </div>
          <div class="cms-field">
            <label class="cms-label">인용문 서명</label>
            <input type="text" id="philAuthor" value="${escapeHtml(d.quoteAuthor || '')}" class="cms-input" />
          </div>
          <div class="cms-stack-sm" style="padding-top:10px;border-top:1px solid #E2E2E2;">
            <label class="cms-toggle">
              <input type="checkbox" id="philBtnVis" ${d.btnVisible !== false ? 'checked' : ''} />
              <span class="cms-toggle-track"></span>
              <span>하단 연결 버튼 노출</span>
            </label>
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">버튼명</label>
                <input type="text" id="philBtnText" value="${escapeHtml(d.btnText || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">연결 링크</label>
                <input type="text" id="philBtnUrl" value="${escapeHtml(d.btnUrl || '')}" class="cms-input" />
              </div>
            </div>
          </div>
          <div id="secColorMount"></div>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountImageStudioWidget(pane.querySelector('#philImgMount'), d, { title: '브랜드 철학 대표 수련 사진' }, markDirty);
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: false }, markDirty);
      pane.querySelector('#philBrandTitle').oninput = (e) => { d.brandTitle = e.target.value; markDirty(); };
      pane.querySelector('#philBody').oninput = (e) => { d.introBody = e.target.value; markDirty(); };
      pane.querySelector('#philQuoteLight').oninput = (e) => { d.quoteLight = e.target.value; markDirty(); };
      pane.querySelector('#philQuoteBold').oninput = (e) => { d.quoteBold = e.target.value; markDirty(); };
      pane.querySelector('#philAuthor').oninput = (e) => { d.quoteAuthor = e.target.value; markDirty(); };
      pane.querySelector('#philBtnVis').onchange = (e) => { d.btnVisible = e.target.checked; markDirty(); };
      pane.querySelector('#philBtnText').oninput = (e) => { d.btnText = e.target.value; markDirty(); };
      pane.querySelector('#philBtnUrl').oninput = (e) => { d.btnUrl = e.target.value; markDirty(); };
      return;
    }

    // 04. Showcase
    if (secKey === 'showcase') {
      home.showcase = home.showcase || {};
      const d = home.showcase;
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div id="scImgMount"></div>
          <div class="cms-field">
            <label class="cms-label">메인 영문 타이틀</label>
            <input type="text" id="scTitle" value="${escapeHtml(d.titlePlain || '')}" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">서브 한글 카피</label>
            <input type="text" id="scSub" value="${escapeHtml(d.subtitle || '')}" class="cms-input" />
          </div>
          <div class="cms-stack-sm" style="padding-top:10px;border-top:1px solid #E2E2E2;">
            <label class="cms-toggle">
              <input type="checkbox" id="scBtnVis" ${d.btnVisible !== false ? 'checked' : ''} />
              <span class="cms-toggle-track"></span>
              <span>버튼 노출</span>
            </label>
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">버튼명</label>
                <input type="text" id="scBtnText" value="${escapeHtml(d.btnText || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">연결 링크</label>
                <input type="text" id="scBtnUrl" value="${escapeHtml(d.btnUrl || '')}" class="cms-input" />
              </div>
            </div>
          </div>
          <div id="secColorMount"></div>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountImageStudioWidget(pane.querySelector('#scImgMount'), d, { title: '쇼케이스 전면 배경 화보' }, markDirty);
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: true }, markDirty);
      pane.querySelector('#scTitle').oninput = (e) => { d.titlePlain = e.target.value; markDirty(); };
      pane.querySelector('#scSub').oninput = (e) => { d.subtitle = e.target.value; markDirty(); };
      pane.querySelector('#scBtnVis').onchange = (e) => { d.btnVisible = e.target.checked; markDirty(); };
      pane.querySelector('#scBtnText').oninput = (e) => { d.btnText = e.target.value; markDirty(); };
      pane.querySelector('#scBtnUrl').oninput = (e) => { d.btnUrl = e.target.value; markDirty(); };
      return;
    }

    // 05. Manifesto
    if (secKey === 'manifesto') {
      home.manifesto = home.manifesto || {};
      const d = home.manifesto;
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div class="cms-field">
            <label class="cms-label">타이틀 1행 (라이트)</label>
            <input type="text" id="mfLight" value="${escapeHtml(d.titleLight || '')}" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">타이틀 2행 (볼드 강조)</label>
            <input type="text" id="mfBold" value="${escapeHtml(d.titleBold || '')}" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">상세 설명</label>
            <textarea id="mfBody" rows="4" class="cms-textarea">${escapeHtml(d.body || '')}</textarea>
          </div>
          <div id="secColorMount"></div>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: false }, markDirty);
      pane.querySelector('#mfLight').oninput = (e) => { d.titleLight = e.target.value; markDirty(); };
      pane.querySelector('#mfBold').oninput = (e) => { d.titleBold = e.target.value; markDirty(); };
      pane.querySelector('#mfBody').oninput = (e) => { d.body = e.target.value; markDirty(); };
      return;
    }

    // 06. Programs (4 Cards + Order + Visibility + Detail Modal Highlights)
    if (secKey === 'programs') {
      home.programs = home.programs || { visible: true, items: [] };
      const items = home.programs.items || [];
      if (state.activeProgramIdx >= items.length) state.activeProgramIdx = 0;
      const cur = items[state.activeProgramIdx];

      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label} (${items.length}종)</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${home.programs.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div class="cms-tabs">
            ${items
              .map(
                (p, idx) => `
              <button type="button" class="cms-tab ${idx === state.activeProgramIdx ? 'is-active' : ''}" data-pidx="${idx}">
                ${idx + 1}. ${escapeHtml(p.krTitle || p.id)} ${p.visible === false ? '(숨김)' : ''}
              </button>
            `
              )
              .join('')}
          </div>

          ${
            !cur
              ? `<div class="cms-empty">프로그램 항목이 없습니다.</div>`
              : `<div class="cms-stack">
                  <div class="cms-row-between" style="padding-bottom:10px;border-bottom:1px solid #E2E2E2;">
                    <label class="cms-toggle">
                      <input type="checkbox" id="progItemVis" ${cur.visible !== false ? 'checked' : ''} />
                      <span class="cms-toggle-track"></span>
                      <span>이 프로그램 카드 공개</span>
                    </label>
                    <div class="cms-row-gap">
                      <button type="button" id="progMovePrev" class="cms-btn cms-btn-outline cms-btn-sm" ${state.activeProgramIdx === 0 ? 'disabled' : ''}>← 순서 앞으로</button>
                      <button type="button" id="progMoveNext" class="cms-btn cms-btn-outline cms-btn-sm" ${state.activeProgramIdx === items.length - 1 ? 'disabled' : ''}>순서 뒤로 →</button>
                    </div>
                  </div>

                  <div id="progImgMount"></div>

                  <div class="cms-grid-2">
                    <div class="cms-field">
                      <label class="cms-label">프로그램명</label>
                      <input type="text" id="progTitle" value="${escapeHtml(cur.krTitle || '')}" class="cms-input" />
                    </div>
                    <div class="cms-field">
                      <label class="cms-label">우측 시간·구분 표기</label>
                      <input type="text" id="progSched" value="${escapeHtml(cur.schedule || '')}" class="cms-input" />
                    </div>
                  </div>

                  <div class="cms-field">
                    <label class="cms-label">권장 대상 (상세 팝업 표기)</label>
                    <input type="text" id="progLevel" value="${escapeHtml(cur.level || '')}" class="cms-input" />
                  </div>

                  <div class="cms-field">
                    <label class="cms-label">카드 요약 설명 (줄바꿈 지원)</label>
                    <textarea id="progDesc" rows="3" class="cms-textarea">${escapeHtml(cur.description || '')}</textarea>
                  </div>

                  <div class="cms-field">
                    <label class="cms-label">클릭 시 상세 모달 안내 항목 (줄바꿈으로 01, 02, 03 구분)</label>
                    <textarea id="progHighlights" rows="5" class="cms-textarea">${escapeHtml((cur.highlights || []).join('\n'))}</textarea>
                  </div>
                </div>`
          }
          <div id="secColorMount"></div>
        </div>
      `;

      pane.querySelector('#secVisToggle').onchange = (e) => {
        home.programs.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountSectionColorWidget(pane.querySelector('#secColorMount'), home.programs, { isDark: false }, markDirty);

      pane.querySelectorAll('[data-pidx]').forEach((btn) => {
        btn.onclick = () => {
          state.activeProgramIdx = Number(btn.dataset.pidx);
          renderHomeSectionForm(pane);
        };
      });

      if (cur) {
        pane.querySelector('#progItemVis').onchange = (e) => {
          cur.visible = e.target.checked;
          markDirty();
          renderHomeSectionForm(pane);
        };
        pane.querySelector('#progMovePrev').onclick = () => {
          const i = state.activeProgramIdx;
          if (i > 0) {
            [items[i - 1], items[i]] = [items[i], items[i - 1]];
            state.activeProgramIdx = i - 1;
            markDirty();
            renderHomeSectionForm(pane);
          }
        };
        pane.querySelector('#progMoveNext').onclick = () => {
          const i = state.activeProgramIdx;
          if (i < items.length - 1) {
            [items[i + 1], items[i]] = [items[i], items[i + 1]];
            state.activeProgramIdx = i + 1;
            markDirty();
            renderHomeSectionForm(pane);
          }
        };

        mountImageStudioWidget(
          pane.querySelector('#progImgMount'),
          cur,
          { title: '프로그램 대표 사진', srcKey: 'image', allowMobile: false },
          markDirty
        );

        pane.querySelector('#progTitle').oninput = (e) => { cur.krTitle = e.target.value; markDirty(); };
        pane.querySelector('#progSched').oninput = (e) => { cur.schedule = e.target.value; markDirty(); };
        pane.querySelector('#progLevel').oninput = (e) => { cur.level = e.target.value; markDirty(); };
        pane.querySelector('#progDesc').oninput = (e) => { cur.description = e.target.value; markDirty(); };
        pane.querySelector('#progHighlights').oninput = (e) => {
          cur.highlights = e.target.value
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
          markDirty();
        };
      }
      return;
    }

    // 07. Stories Section (Shared with STORIES subpage — ordered rolling carousel when 3+ selected!)
    if (secKey === 'storiesSection') {
      home.storiesSection = home.storiesSection || { visible: true, featuredStoryIds: [] };
      const d = home.storiesSection;
      const pubStories = (state.companion.stories?.items || []).filter((x) => x.published !== false);
      const pubMap = new Map(pubStories.map((s) => [s.id, s]));

      // Preserve valid selected IDs in exact order
      const cleanSelected = (Array.isArray(d.featuredStoryIds) ? d.featuredStoryIds : []).filter((id, idx, arr) =>
        pubMap.has(id) && arr.indexOf(id) === idx
      );
      d.featuredStoryIds = cleanSelected;

      const selectedStories = cleanSelected.map((id) => pubMap.get(id)).filter(Boolean);
      const modeBadgeText =
        selectedStories.length === 0
          ? '0개 선택 · 기본 최신 소식 2개 자동 노출'
          : selectedStories.length <= 2
            ? `${selectedStories.length}개 선택 · 고정 50:50 듀얼 갤러리`
            : `${selectedStories.length}개 선택 · 메인 자동 롤링 슬라이드 (PC 2장 / 모바일 1장)`;

      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label} (STORIES 데이터 공유)</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <p class="cms-hint">동일한 소식을 두 번 등록하지 않도록 <strong>[STORIES — 소식·공지]</strong>에 등록된 공개 게시물을 메인에 그대로 연동합니다. <strong>3개 이상</strong> 선택하면 메인에서 화살표가 있는 롤링 슬라이드로 자동 전환됩니다.</p>
          <div class="cms-grid-2">
            <div class="cms-field">
              <label class="cms-label">섹션 타이틀 1행</label>
              <input type="text" id="stTitleLight" value="${escapeHtml(d.titleLight || '')}" class="cms-input" />
            </div>
            <div class="cms-field">
              <label class="cms-label">섹션 타이틀 2행 (볼드)</label>
              <input type="text" id="stTitleBold" value="${escapeHtml(d.titleBold || '')}" class="cms-input" />
            </div>
          </div>

          <div class="cms-field">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <label class="cms-label" style="margin:0;">현재 메인 노출 순서</label>
              <span style="font-size:11.5px;font-weight:700;padding:3px 9px;border:1px solid #111111;background:${selectedStories.length >= 3 ? '#111111' : '#FFFFFF'};color:${selectedStories.length >= 3 ? '#FFFFFF' : '#111111'};">
                ${escapeHtml(modeBadgeText)}
              </span>
            </div>
            ${
              selectedStories.length > 0
                ? `<div class="cms-stack-sm" style="border:1px solid #141414;padding:10px;background:#FAFAFA;">
                    ${selectedStories
                      .map(
                        (s, idx) => `
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;background:#FFFFFF;border:1px solid #E2E2E2;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                          <span style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#FFFFFF;background:#141414;padding:2px 6px;flex-shrink:0;">${String(idx + 1).padStart(2, '0')}</span>
                          <span style="font-size:13px;font-weight:600;color:#111111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(s.title)}</span>
                          <span class="cms-hint" style="flex-shrink:0;">(${escapeHtml(s.date)})</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
                          <button type="button" class="cms-btn cms-btn-outline" data-story-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} style="height:28px;padding:0 8px;font-size:12px;" title="위로 이동">↑</button>
                          <button type="button" class="cms-btn cms-btn-outline" data-story-move-down="${idx}" ${idx === selectedStories.length - 1 ? 'disabled' : ''} style="height:28px;padding:0 8px;font-size:12px;" title="아래로 이동">↓</button>
                          <button type="button" class="cms-btn cms-btn-outline" data-story-remove="${escapeHtml(s.id)}" style="height:28px;padding:0 8px;font-size:11.5px;" title="노출 해제">해제</button>
                        </div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
                : `<div style="border:1px dashed #CCCCCC;padding:14px;text-align:center;font-size:12.5px;color:#767676;">아래 목록에서 메인에 노출할 대표 소식을 켜 주세요. (미선택 시 최신 소식 2개가 자동 노출됩니다)</div>`
            }
          </div>

          <div class="cms-field">
            <label class="cms-label">메인 우선 노출 대표 소식 선택 (ON/OFF)</label>
            <div class="cms-stack-sm" style="border:1px solid #E2E2E2;padding:12px;">
              ${pubStories
                .map(
                  (s) => `
                <label class="cms-toggle" style="justify-content:space-between;">
                  <span style="font-size:13px;">${escapeHtml(s.title)} <span class="cms-hint">(${escapeHtml(s.date)})</span></span>
                  <input type="checkbox" data-feat-story="${escapeHtml(s.id)}" ${cleanSelected.includes(s.id) ? 'checked' : ''} />
                  <span class="cms-toggle-track"></span>
                </label>
              `
                )
                .join('')}
            </div>
          </div>

          <button type="button" id="btnJumpStories" class="cms-btn cms-btn-outline">STORIES 소식 등록·수정하러 가기 →</button>
          <div id="secColorMount"></div>
        </div>
      `;

      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: false }, markDirty);
      pane.querySelector('#stTitleLight').oninput = (e) => { d.titleLight = e.target.value; markDirty(); };
      pane.querySelector('#stTitleBold').oninput = (e) => { d.titleBold = e.target.value; markDirty(); };

      pane.querySelectorAll('[data-story-move-up]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.storyMoveUp);
          if (i > 0 && i < d.featuredStoryIds.length) {
            const tmp = d.featuredStoryIds[i - 1];
            d.featuredStoryIds[i - 1] = d.featuredStoryIds[i];
            d.featuredStoryIds[i] = tmp;
            markDirty();
            renderHomeSectionForm(pane);
          }
        };
      });
      pane.querySelectorAll('[data-story-move-down]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.storyMoveDown);
          if (i >= 0 && i < d.featuredStoryIds.length - 1) {
            const tmp = d.featuredStoryIds[i + 1];
            d.featuredStoryIds[i + 1] = d.featuredStoryIds[i];
            d.featuredStoryIds[i] = tmp;
            markDirty();
            renderHomeSectionForm(pane);
          }
        };
      });
      pane.querySelectorAll('[data-story-remove]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.storyRemove;
          d.featuredStoryIds = d.featuredStoryIds.filter((x) => x !== id);
          d.count = d.featuredStoryIds.length || 2;
          markDirty();
          renderHomeSectionForm(pane);
        };
      });
      pane.querySelectorAll('[data-feat-story]').forEach((chk) => {
        chk.onchange = () => {
          const id = chk.dataset.featStory;
          if (chk.checked) {
            if (!d.featuredStoryIds.includes(id)) d.featuredStoryIds.push(id);
          } else {
            d.featuredStoryIds = d.featuredStoryIds.filter((x) => x !== id);
          }
          d.count = d.featuredStoryIds.length || 2;
          markDirty();
          renderHomeSectionForm(pane);
        };
      });
      pane.querySelector('#btnJumpStories').onclick = () => navigateToModule('stories');
      return;
    }

    // 08. Schedule Link
    if (secKey === 'scheduleLink') {
      const sch = state.companion.schedule || {};
      const rowCnt = (sch.weekdayMatrix || []).reduce((acc, b) => acc + (b.rows?.length || 0), 0);
      const wkCnt = (sch.weekendSchedule || []).reduce((acc, d) => acc + (d.sessions?.length || 0), 0);
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">08. 수련 시간표 (차콜 표 관리)</h2>
        </div>
        <div class="cms-panel-body cms-stack">
          <p class="cms-hint">수련 시간표는 전용 메뉴인 <strong>[수련 시간표]</strong>에서 평일(월~금) 및 주말(토·일) 수업 표를 직접 클릭해 수정할 수 있습니다.</p>
          <div class="cms-field">
            <label class="cms-label">현재 적용 월 · 운영시간</label>
            <input type="text" readonly value="${escapeHtml(`${sch.monthLabel || '12월'} · ${sch.hoursWeekday || '평일 05:00–22:00'} · ${sch.hoursWeekend || '토·일 06:00–11:00'}`)}" class="cms-input" style="background:#F6F6F6;" />
          </div>
          <div class="cms-field">
            <label class="cms-label">등록 현황</label>
            <input type="text" readonly value="평일 시간대 ${rowCnt}행 · 주말·특강 ${wkCnt}개 수업" class="cms-input" style="background:#F6F6F6;" />
          </div>
          <button type="button" id="btnJumpSchedule" class="cms-btn cms-btn-primary">수련 시간표 편집하러 가기 →</button>
        </div>
      `;
      pane.querySelector('#btnJumpSchedule').onclick = () => navigateToModule('schedule');
      return;
    }

    // 09. Eight Limbs
    if (secKey === 'eightLimbs') {
      home.eightLimbs = home.eightLimbs || {};
      const d = home.eightLimbs;
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div class="cms-field">
            <label class="cms-label">상단 영문 라벨</label>
            <input type="text" id="elEnLabel" value="${escapeHtml(d.enLabel || '')}" class="cms-input" />
          </div>
          <div class="cms-grid-2">
            <div class="cms-field">
              <label class="cms-label">타이틀 앞부분</label>
              <input type="text" id="elLight" value="${escapeHtml(d.titleLight || '')}" class="cms-input" />
            </div>
            <div class="cms-field">
              <label class="cms-label">타이틀 볼드 강조</label>
              <input type="text" id="elBold" value="${escapeHtml(d.titleBold || '')}" class="cms-input" />
            </div>
          </div>
          <div class="cms-field">
            <label class="cms-label">우측 소개 설명</label>
            <textarea id="elIntro" rows="3" class="cms-textarea">${escapeHtml(d.intro || '')}</textarea>
          </div>
          ${
            Array.isArray(d.items)
              ? `<div class="cms-stack-sm" style="padding-top:8px;border-top:1px solid #E2E2E2;">
                  <span class="cms-label">8지 단계별 설명 편집 (07 DHYANA 다크 강조 자동 유지)</span>
                  ${d.items
                    .map(
                      (item, idx) => `
                    <div style="border:1px solid #E2E2E2;padding:10px;" class="cms-stack-sm">
                      <div class="cms-grid-2">
                        <input type="text" data-limb-kr="${idx}" value="${escapeHtml(item.kr)}" class="cms-input" style="height:32px;" placeholder="한글명" />
                        <input type="text" data-limb-sub="${idx}" value="${escapeHtml(item.sub)}" class="cms-input" style="height:32px;" placeholder="부제" />
                      </div>
                      <textarea rows="2" data-limb-desc="${idx}" class="cms-textarea" style="min-height:56px;">${escapeHtml(item.desc)}</textarea>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : ''
          }
          <div id="secColorMount"></div>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: false }, markDirty);
      pane.querySelector('#elEnLabel').oninput = (e) => { d.enLabel = e.target.value; markDirty(); };
      pane.querySelector('#elLight').oninput = (e) => { d.titleLight = e.target.value; markDirty(); };
      pane.querySelector('#elBold').oninput = (e) => { d.titleBold = e.target.value; markDirty(); };
      pane.querySelector('#elIntro').oninput = (e) => { d.intro = e.target.value; markDirty(); };
      pane.querySelectorAll('[data-limb-kr]').forEach((inp) => {
        inp.oninput = () => { d.items[Number(inp.dataset.limbKr)].kr = inp.value; markDirty(); };
      });
      pane.querySelectorAll('[data-limb-sub]').forEach((inp) => {
        inp.oninput = () => { d.items[Number(inp.dataset.limbSub)].sub = inp.value; markDirty(); };
      });
      pane.querySelectorAll('[data-limb-desc]').forEach((inp) => {
        inp.oninput = () => { d.items[Number(inp.dataset.limbDesc)].desc = inp.value; markDirty(); };
      });
      return;
    }

    // 10. Concierge
    if (secKey === 'concierge') {
      home.concierge = home.concierge || {};
      const d = home.concierge;
      d.etiquette = Array.isArray(d.etiquette) ? d.etiquette : [];
      const renumberEtiquette = () => {
        d.etiquette.forEach((item, i) => {
          item.num = String(i + 1).padStart(2, '0');
        });
      };
      renumberEtiquette();

      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${d.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <div id="ccImgMount"></div>
          <div class="cms-field">
            <label class="cms-label">상단 영문 라벨</label>
            <input type="text" id="ccLabel" value="${escapeHtml(d.enLabel || '')}" class="cms-input" />
          </div>
          <div class="cms-grid-2">
            <div class="cms-field">
              <label class="cms-label">타이틀 앞부분</label>
              <input type="text" id="ccLight" value="${escapeHtml(d.titleLight || '')}" class="cms-input" />
            </div>
            <div class="cms-field">
              <label class="cms-label">타이틀 볼드 강조</label>
              <input type="text" id="ccBold" value="${escapeHtml(d.titleBold || '')}" class="cms-input" />
            </div>
          </div>
          <div class="cms-field">
            <label class="cms-label">상담 안내 설명</label>
            <textarea id="ccBody" rows="3" class="cms-textarea">${escapeHtml(d.body || '')}</textarea>
          </div>
          <div class="cms-stack-sm" style="padding-top:12px;border-top:1px solid #E2E2E2;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="cms-label" style="margin:0;">하단 스튜디오 에티켓 항목 (${d.etiquette.length}개)</span>
              <div class="cms-row-gap" style="flex-wrap:wrap;">
                <label class="cms-toggle" style="font-size:12px;">
                  <input type="checkbox" id="ccEqBarVis" ${d.etiquetteVisible !== false ? 'checked' : ''} />
                  <span class="cms-toggle-track"></span>
                  <span>에티켓 전체 ${d.etiquetteVisible !== false ? '공개' : '숨김'}</span>
                </label>
                <button type="button" id="btnAddEtiquette" class="cms-btn cms-btn-outline cms-btn-sm">${icon('plus')}<span>항목 추가</span></button>
              </div>
            </div>
            ${
              d.etiquette.length === 0
                ? `<div style="border:1px dashed #CCCCCC;padding:14px;text-align:center;font-size:12.5px;color:#767676;">등록된 에티켓 항목이 없습니다. 우측 상단 [+ 항목 추가]로 새 안내를 추가할 수 있습니다.</div>`
                : d.etiquette
                    .map(
                      (eq, idx) => `
                    <div style="border:1px solid #E2E2E2;padding:10px;background:${eq.visible !== false ? '#FFFFFF' : '#F6F6F6'};opacity:${eq.visible !== false ? '1' : '0.68'};" class="cms-stack-sm">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <div class="cms-row-gap">
                          <span class="cms-tag cms-tag-dark cms-tabular">${escapeHtml(eq.num || String(idx + 1).padStart(2, '0'))}</span>
                          <label class="cms-toggle" style="font-size:12px;">
                            <input type="checkbox" data-eq-vis="${idx}" ${eq.visible !== false ? 'checked' : ''} />
                            <span class="cms-toggle-track"></span>
                            <span>${eq.visible !== false ? '공개' : '숨김'}</span>
                          </label>
                        </div>
                        <div class="cms-row-gap">
                          <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-eq-up="${idx}" ${idx === 0 ? 'disabled' : ''} style="height:26px;padding:0 7px;" title="위로">↑</button>
                          <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-eq-dn="${idx}" ${idx === d.etiquette.length - 1 ? 'disabled' : ''} style="height:26px;padding:0 7px;" title="아래로">↓</button>
                          <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-eq-del="${idx}" style="height:26px;padding:0 8px;">삭제</button>
                        </div>
                      </div>
                      <input type="text" data-eq-title="${idx}" value="${escapeHtml(eq.title || '')}" placeholder="에티켓 제목 입력" class="cms-input" style="height:34px;" />
                      <textarea rows="2" data-eq-desc="${idx}" placeholder="안내 내용 입력" class="cms-textarea" style="min-height:54px;">${escapeHtml(eq.desc || '')}</textarea>
                    </div>
                  `
                    )
                    .join('')
            }
          </div>
          <div id="secColorMount"></div>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        d.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      mountImageStudioWidget(pane.querySelector('#ccImgMount'), d, { title: '방문 상담 좌측 다담 화보' }, markDirty);
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: false }, markDirty);
      pane.querySelector('#ccLabel').oninput = (e) => { d.enLabel = e.target.value; markDirty(); };
      pane.querySelector('#ccLight').oninput = (e) => { d.titleLight = e.target.value; markDirty(); };
      pane.querySelector('#ccBold').oninput = (e) => { d.titleBold = e.target.value; markDirty(); };
      pane.querySelector('#ccBody').oninput = (e) => { d.body = e.target.value; markDirty(); };

      pane.querySelector('#ccEqBarVis').onchange = (e) => {
        d.etiquetteVisible = e.target.checked;
        markDirty();
        renderHomeSectionForm(pane);
      };
      pane.querySelector('#btnAddEtiquette').onclick = () => {
        d.etiquette.push({
          num: String(d.etiquette.length + 1).padStart(2, '0'),
          visible: true,
          title: '새 스튜디오 안내',
          desc: '안내 문구를 입력해 주세요.'
        });
        renumberEtiquette();
        markDirty();
        renderHomeSectionForm(pane);
      };
      pane.querySelectorAll('[data-eq-vis]').forEach((chk) => {
        chk.onchange = () => {
          d.etiquette[Number(chk.dataset.eqVis)].visible = chk.checked;
          markDirty();
          renderHomeSectionForm(pane);
        };
      });
      pane.querySelectorAll('[data-eq-up]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.eqUp);
          if (i > 0) {
            [d.etiquette[i - 1], d.etiquette[i]] = [d.etiquette[i], d.etiquette[i - 1]];
            renumberEtiquette();
            markDirty();
            renderHomeSectionForm(pane);
          }
        };
      });
      pane.querySelectorAll('[data-eq-dn]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.eqDn);
          if (i < d.etiquette.length - 1) {
            [d.etiquette[i + 1], d.etiquette[i]] = [d.etiquette[i], d.etiquette[i + 1]];
            renumberEtiquette();
            markDirty();
            renderHomeSectionForm(pane);
          }
        };
      });
      pane.querySelectorAll('[data-eq-del]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.eqDel);
          d.etiquette.splice(i, 1);
          renumberEtiquette();
          markDirty();
          renderHomeSectionForm(pane);
        };
      });
      pane.querySelectorAll('[data-eq-title]').forEach((inp) => {
        inp.oninput = () => { d.etiquette[Number(inp.dataset.eqTitle)].title = inp.value; markDirty(); };
      });
      pane.querySelectorAll('[data-eq-desc]').forEach((inp) => {
        inp.oninput = () => { d.etiquette[Number(inp.dataset.eqDesc)].desc = inp.value; markDirty(); };
      });
      return;
    }

    // 11. Location
    if (secKey === 'location') {
      home.location = home.location || { visible: true };
      const st = state.companion.settings || {};
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">${meta.num}. ${meta.label}</h2>
          <label class="cms-toggle">
            <input type="checkbox" id="secVisToggle" ${home.location.visible !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>섹션 공개</span>
          </label>
        </div>
        <div class="cms-panel-body cms-stack">
          <p class="cms-hint">도로명 주소, 운영시간, 스마트콜·문자 번호, 주차 안내는 푸터 및 서브페이지와 공통 연동되도록 <strong>[환경설정]</strong>에서 통합 관리합니다.</p>
          <div class="cms-field">
            <label class="cms-label">현재 도로명 주소</label>
            <input type="text" readonly value="${escapeHtml(st.addressLine || '')}" class="cms-input" style="background:#F6F6F6;" />
          </div>
          <div class="cms-field">
            <label class="cms-label">현재 주차 안내</label>
            <textarea readonly rows="2" class="cms-textarea" style="background:#F6F6F6;">${escapeHtml(st.parkingGuide || '')}</textarea>
          </div>
          <button type="button" id="btnJumpSettingsLoc" class="cms-btn cms-btn-primary">환경설정에서 주소·운영시간·주차 수정하기 →</button>
        </div>
      `;
      pane.querySelector('#secVisToggle').onchange = (e) => {
        home.location.visible = e.target.checked;
        refreshThumbBadge();
        markDirty();
      };
      pane.querySelector('#btnJumpSettingsLoc').onclick = () => navigateToModule('settings');
      return;
    }

    // 12. Footer
    if (secKey === 'footer') {
      home.footer = home.footer || {};
      const d = home.footer;
      const mergedBody = [d.body1, d.body2]
        .map((s) => String(s || '').trim())
        .filter(Boolean)
        .join('\n');
      pane.innerHTML = `
        <div class="cms-panel-header">
          <h2 class="cms-panel-title">12. 푸터 카피 및 배경 화보</h2>
        </div>
        <div class="cms-panel-body cms-stack">
          <div id="ftImgMount"></div>
          <div class="cms-grid-2">
            <div class="cms-field">
              <label class="cms-label">푸터 슬로건 1행</label>
              <input type="text" id="ftLight" value="${escapeHtml(d.titleLight || '')}" class="cms-input" />
            </div>
            <div class="cms-field">
              <label class="cms-label">푸터 슬로건 2행 (볼드)</label>
              <input type="text" id="ftBold" value="${escapeHtml(d.titleBold || '')}" class="cms-input" />
            </div>
          </div>
          <div class="cms-field">
            <label class="cms-label">우측 소개 문구</label>
            <textarea id="ftBody" rows="4" class="cms-textarea">${escapeHtml(mergedBody)}</textarea>
            <p class="cms-hint">엔터(줄바꿈)로 문단 구분이 그대로 반영됩니다.</p>
          </div>
          <div id="secColorMount"></div>
        </div>
      `;
      mountImageStudioWidget(
        pane.querySelector('#ftImgMount'),
        d,
        { title: '메인 푸터 배경 사진', allowMobile: false, allowPosition: false, allowFilters: true, allowAlt: false },
        markDirty
      );
      mountSectionColorWidget(pane.querySelector('#secColorMount'), d, { isDark: true }, markDirty);
      pane.querySelector('#ftLight').oninput = (e) => { d.titleLight = e.target.value; markDirty(); };
      pane.querySelector('#ftBold').oninput = (e) => { d.titleBold = e.target.value; markDirty(); };
      pane.querySelector('#ftBody').oninput = (e) => {
        d.body1 = e.target.value;
        d.body2 = '';
        markDirty();
      };
    }
  }

  // ==================== 8-B. MODULE: TEACHERS (선생님 관리) ====================
  function normalizeClientInstagramUrl(raw) {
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

  function extractInstagramDisplayHandle(urlStr) {
    const norm = normalizeClientInstagramUrl(urlStr);
    if (!norm) return '';
    const m = norm.match(/instagram\.com\/([a-zA-Z0-9._]+)/i);
    return m ? `@${m[1]}` : norm;
  }

  function renderTeachersModuleLegacy(ws) {
    const doc = state.workingData;
    doc.items = Array.isArray(doc.items) ? doc.items : [];
    doc.items.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
    doc.items.forEach((item, idx) => {
      item.order = idx + 1;
    });

    const activeCount = doc.items.filter((x) => x.visible !== false).length;

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-panel">
        <div class="cms-panel-header">
          <div>
            <h2 class="cms-panel-title">선생님 프로필 목록 (<span class="cms-tabular">${doc.items.length}</span>명 · 공개 <span class="cms-tabular">${activeCount}</span>명)</h2>
            <p class="cms-hint">3:4 세로형 에디토리얼 그리드로 <code>teachers.html</code>에 노출됩니다. 인스타그램 주소가 비어 있으면 아이콘이 자동 숨김 처리됩니다.</p>
          </div>
          <button type="button" id="btnAddTeacher" class="cms-btn cms-btn-primary">+ 새 선생님 등록</button>
        </div>

        ${
          doc.items.length === 0
            ? `<div class="cms-empty">등록된 선생님이 없습니다. 우측 상단 [+ 새 선생님 등록] 버튼을 눌러 프로필을 추가해 보세요.</div>`
            : `<div class="cms-table-wrap">
                <table class="cms-table">
                  <thead>
                    <tr>
                      <th style="width:64px;">순서</th>
                      <th style="width:74px;">3:4 사진</th>
                      <th>한글 · 영문 이름</th>
                      <th>한마디 수련 메시지</th>
                      <th>인스타그램</th>
                      <th>활성화</th>
                      <th>정렬</th>
                      <th style="text-align:right;">관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${doc.items
                      .map((item, idx) => {
                        const photo = item.photoUrl || item.image || 'images/director-portrait.jpg';
                        const pos = item.position || 'center top';
                        const monoCss = item.monochrome === false ? '' : 'filter:grayscale(1);';
                        const instaHref = normalizeClientInstagramUrl(item.instagramUrl);
                        const instaLabel = extractInstagramDisplayHandle(item.instagramUrl);
                        return `
                          <tr>
                            <td class="cms-tabular"><strong>${String(item.order).padStart(2, '0')}</strong></td>
                            <td>
                              <div style="width:45px;height:60px;background:#141414;overflow:hidden;border:1px solid #E2E2E2;">
                                <img src="${escapeHtml(photo)}" alt="${escapeHtml(item.nameKo || '')}" style="width:100%;height:100%;object-fit:cover;object-position:${escapeHtml(pos)};${monoCss}" />
                              </div>
                            </td>
                            <td>
                              <strong style="font-size:14px;">${escapeHtml(item.nameKo || '')}</strong>
                              <span class="cms-hint" style="display:block;letter-spacing:0.08em;text-transform:uppercase;">${escapeHtml(String(item.nameEn || '').toUpperCase())}</span>
                            </td>
                            <td>
                              <span style="color:#333333;">${escapeHtml(item.bio || '-')}</span>
                            </td>
                            <td>
                              ${
                                instaHref
                                  ? `<a href="${escapeHtml(instaHref)}" target="_blank" rel="noopener noreferrer" class="cms-tag" style="border-color:#141414;">${escapeHtml(instaLabel)} ↗</a>`
                                  : `<span class="cms-tag cms-tag-muted">미입력 (숨김)</span>`
                              }
                            </td>
                            <td>
                              <label class="cms-toggle">
                                <input type="checkbox" data-tch-vis="${idx}" ${item.visible !== false ? 'checked' : ''} />
                                <span class="cms-toggle-track"></span>
                                <span>${item.visible !== false ? '공개' : '숨김'}</span>
                              </label>
                            </td>
                            <td>
                              <div class="cms-row-gap">
                                <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-tch-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                                <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-tch-dn="${idx}" ${idx === doc.items.length - 1 ? 'disabled' : ''}>↓</button>
                              </div>
                            </td>
                            <td style="text-align:right;">
                              <div class="cms-row-gap" style="justify-content:flex-end;">
                                <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-tch-edit="${idx}">수정</button>
                                <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-tch-del="${idx}">삭제</button>
                              </div>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    ws.querySelector('#btnAddTeacher').onclick = () => openTeacherDrawer(-1);

    ws.querySelectorAll('[data-tch-vis]').forEach((chk) => {
      chk.onchange = () => {
        const idx = Number(chk.dataset.tchVis);
        doc.items[idx].visible = chk.checked;
        markDirty();
        renderTeachersModule(ws);
      };
    });

    ws.querySelectorAll('[data-tch-up]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.tchUp);
        if (i > 0) {
          [doc.items[i - 1], doc.items[i]] = [doc.items[i], doc.items[i - 1]];
          doc.items.forEach((t, idx) => { t.order = idx + 1; });
          markDirty();
          renderTeachersModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-tch-dn]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.tchDn);
        if (i < doc.items.length - 1) {
          [doc.items[i + 1], doc.items[i]] = [doc.items[i], doc.items[i + 1]];
          doc.items.forEach((t, idx) => { t.order = idx + 1; });
          markDirty();
          renderTeachersModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-tch-edit]').forEach((btn) => {
      btn.onclick = () => openTeacherDrawer(Number(btn.dataset.tchEdit));
    });

    ws.querySelectorAll('[data-tch-del]').forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.tchDel);
        const target = doc.items[idx];
        const ok = await openConfirmModal({
          title: '선생님 프로필 삭제',
          message: `"${target?.nameKo || ''} (${target?.nameEn || ''})" 선생님 프로필을 삭제하시겠습니까?\n삭제 후 상단 [공개하기]를 누르면 실제 홈페이지에 반영됩니다.`,
          confirmText: '삭제',
          danger: true
        });
        if (!ok) return;
        doc.items.splice(idx, 1);
        doc.items.forEach((t, i) => { t.order = i + 1; });
        markDirty();
        renderTeachersModule(ws);
        showToast('목록에서 삭제되었습니다. [공개하기]를 누르면 사이트에 반영됩니다.');
      };
    });
  }

  function renderTeachersModule(ws) {
    const doc = state.workingData;
    doc.items = Array.isArray(doc.items) ? doc.items : [];
    doc.items.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
    doc.items.forEach((item, idx) => {
      item.order = idx + 1;
    });

    const activeCount = doc.items.filter((x) => x.visible !== false).length;
    const q = state.teachersQuery.trim().toLowerCase();
    const matches = (t) =>
      !q || `${t.nameKo || ''} ${t.nameEn || ''} ${t.bio || ''} ${t.instagramUrl || ''}`.toLowerCase().includes(q);
    const list = doc.items.map((t, idx) => ({ t, idx })).filter(({ t }) => matches(t));
    const isGrid = state.teachersView === 'grid';

    const rowHtml = ({ t: item, idx }) => {
      const photo = item.photoUrl || item.image || 'images/director-portrait.jpg';
      const pos = item.position || 'center top';
      const mono = item.monochrome !== false;
      const instaHref = normalizeClientInstagramUrl(item.instagramUrl);
      const instaLabel = extractInstagramDisplayHandle(item.instagramUrl);
      const vis = item.visible !== false;
      return `
        <tr class="${vis ? '' : 'is-row-muted'}">
          <td class="cms-tabular cms-col-nowrap"><strong style="font-size:14px;">${String(item.order).padStart(2, '0')}</strong></td>
          <td>
            <div class="cms-thumb-3x4" data-tch-zoom="${idx}" title="클릭하여 원본 크게 보기">
              <img src="${escapeHtml(photo)}" alt="${escapeHtml(item.nameKo || '')}" loading="lazy" style="object-position:${escapeHtml(pos)};${mono ? 'filter:grayscale(1);' : ''}" />
            </div>
          </td>
          <td class="cms-m-grow">
            <span class="cms-name-ko">${escapeHtml(item.nameKo || '')}</span>
            <span class="cms-name-en">${escapeHtml(String(item.nameEn || '').toUpperCase())}</span>
          </td>
          <td class="cms-bio-cell cms-m-full">${escapeHtml(item.bio || '—')}</td>
          <td class="cms-col-nowrap">
            ${
              instaHref
                ? `<a href="${escapeHtml(instaHref)}" target="_blank" rel="noopener noreferrer" class="cms-insta-pill" title="${escapeHtml(instaHref)}">${icon('instagram')}<span class="cms-insta-pill-handle">${escapeHtml(instaLabel)}</span></a>`
                : `<span class="cms-tag cms-tag-muted">${icon('eyeOff')}미입력</span>`
            }
          </td>
          <td class="cms-col-nowrap">
            <button type="button" class="cms-tone-btn" data-tch-tone="${idx}" title="흑백 / 컬러 전환">
              <span class="cms-tone-dot ${mono ? '' : 'is-color'}"></span>${mono ? '흑백' : '컬러'}
            </button>
          </td>
          <td class="cms-m-footer">
            <label class="cms-toggle" title="홈페이지 노출">
              <input type="checkbox" data-tch-vis="${idx}" ${vis ? 'checked' : ''} />
              <span class="cms-toggle-track"></span>
              <span>${vis ? '공개' : '숨김'}</span>
            </label>
            <div class="cms-row-gap">
              <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-tch-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="위로 이동" aria-label="위로 이동">${icon('up')}</button>
              <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-tch-dn="${idx}" ${idx === doc.items.length - 1 ? 'disabled' : ''} title="아래로 이동" aria-label="아래로 이동">${icon('down')}</button>
              <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-tch-edit="${idx}">${icon('edit')}<span>수정</span></button>
              <button type="button" class="cms-btn cms-btn-danger cms-btn-icon" data-tch-del="${idx}" title="삭제" aria-label="삭제">${icon('trash')}</button>
            </div>
          </td>
        </tr>
      `;
    };

    const cardHtml = ({ t: item, idx }) => {
      const photo = item.photoUrl || item.image || 'images/director-portrait.jpg';
      const pos = item.position || 'center top';
      const mono = item.monochrome !== false;
      const vis = item.visible !== false;
      const instaHref = normalizeClientInstagramUrl(item.instagramUrl);
      return `
        <article class="cms-tch-card ${vis ? '' : 'is-hidden-card'}" data-tch-edit="${idx}">
          <div class="cms-tch-card-photo">
            <img src="${escapeHtml(photo)}" alt="${escapeHtml(item.nameKo || '')}" loading="lazy" style="object-position:${escapeHtml(pos)};${mono ? 'filter:grayscale(1);' : ''}" />
            <span class="cms-tch-card-badge">${String(item.order).padStart(2, '0')}${vis ? '' : ` · ${icon('eyeOff')} 숨김`}</span>
            <span class="cms-tch-card-edit-hint">${icon('edit')} 클릭하여 편집</span>
          </div>
          <div style="padding-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:baseline;gap:9px;min-width:0;">
              <strong style="font-size:17px;font-weight:600;letter-spacing:-0.02em;white-space:nowrap;">${escapeHtml(item.nameKo || '')}</strong>
              <span style="font-size:11.5px;font-weight:500;color:#767676;letter-spacing:0.08em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(String(item.nameEn || '').toUpperCase())}</span>
            </div>
            ${instaHref ? `<span style="color:#767676;display:inline-flex;">${icon('instagram')}</span>` : ''}
          </div>
          ${item.bio ? `<p style="margin:7px 0 0;font-size:13.5px;color:#525252;line-height:1.6;word-break:keep-all;">${escapeHtml(item.bio)}</p>` : ''}
        </article>
      `;
    };

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-panel">
        <div class="cms-panel-header">
          <div style="min-width:0;">
            <h2 class="cms-panel-title cms-inline-icon">${icon('teachers')}<span>선생님 프로필 <span class="cms-tabular">${doc.items.length}</span>명</span>
              <span class="cms-tag cms-tag-live" style="margin-left:4px;">${icon('eye')}공개 ${activeCount}</span>
              ${doc.items.length - activeCount > 0 ? `<span class="cms-tag cms-tag-muted">${icon('eyeOff')}숨김 ${doc.items.length - activeCount}</span>` : ''}
            </h2>
            <p class="cms-hint" style="margin-top:4px;">3:4 세로형 에디토리얼 그리드로 <code>teachers.html</code>에 노출됩니다. 사진을 누르면 원본을 크게 볼 수 있습니다.</p>
          </div>
          <button type="button" id="btnAddTeacher" class="cms-btn cms-btn-primary">${icon('plus')}<span>새 선생님 등록</span></button>
        </div>

        <div class="cms-panel-subbar">
          <div class="cms-search-wrap">
            ${icon('search')}
            <input type="search" id="tchSearchInput" value="${escapeHtml(state.teachersQuery)}" placeholder="이름 · 한마디 · 인스타 검색" class="cms-input cms-input-search" />
          </div>
          <div class="cms-row-gap">
            <div class="cms-tabs">
              <button type="button" class="cms-tab cms-inline-icon ${!isGrid ? 'is-active' : ''}" data-tch-view="list">${icon('list')}<span>목록</span></button>
              <button type="button" class="cms-tab cms-inline-icon ${isGrid ? 'is-active' : ''}" data-tch-view="grid">${icon('grid')}<span>실제 화면 미리보기</span></button>
            </div>
            <a href="teachers.html" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-ghost cms-btn-sm" title="공개 페이지 열기">${icon('external')}<span class="cms-hide-xs">페이지</span></a>
          </div>
        </div>

        ${
          doc.items.length === 0
            ? `<div class="cms-empty" style="border:0;">${icon('teachers', 'cms-svg-xl')}<p style="margin:10px 0 0;">등록된 선생님이 없습니다. [새 선생님 등록]을 눌러 프로필을 추가해 보세요.</p></div>`
            : list.length === 0
              ? `<div class="cms-empty" style="border:0;">"${escapeHtml(state.teachersQuery)}" 검색 결과가 없습니다.</div>`
              : isGrid
                ? `<div class="cms-teachers-preview-grid">${list.filter(({ t }) => t.visible !== false || true).map(cardHtml).join('')}</div>`
                : `<div class="cms-table-wrap">
                    <table class="cms-table cms-table-responsive">
                      <thead>
                        <tr>
                          <th style="width:56px;">순서</th>
                          <th style="width:72px;">사진</th>
                          <th style="width:150px;">이름</th>
                          <th>한마디 수련 메시지</th>
                          <th style="width:170px;">인스타그램</th>
                          <th style="width:80px;">톤</th>
                          <th style="width:310px;">노출 · 정렬 · 관리</th>
                        </tr>
                      </thead>
                      <tbody>${list.map(rowHtml).join('')}</tbody>
                    </table>
                  </div>`
        }
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    ws.querySelector('#btnAddTeacher').onclick = () => openTeacherDrawer(-1);

    const searchInp = ws.querySelector('#tchSearchInput');
    searchInp.oninput = () => {
      state.teachersQuery = searchInp.value;
      const caret = searchInp.selectionStart;
      renderTeachersModule(ws);
      const again = ws.querySelector('#tchSearchInput');
      again.focus();
      try { again.setSelectionRange(caret, caret); } catch (_) {}
    };

    ws.querySelectorAll('[data-tch-view]').forEach((btn) => {
      btn.onclick = () => {
        state.teachersView = btn.dataset.tchView;
        renderTeachersModule(ws);
      };
    });

    ws.querySelectorAll('[data-tch-zoom]').forEach((el) => {
      el.onclick = () => {
        const t = doc.items[Number(el.dataset.tchZoom)];
        openImageLightbox(t?.photoUrl || t?.image, `${t?.nameKo || ''} ${t?.nameEn || ''}`.trim());
      };
    });

    ws.querySelectorAll('[data-tch-tone]').forEach((btn) => {
      btn.onclick = () => {
        const t = doc.items[Number(btn.dataset.tchTone)];
        t.monochrome = t.monochrome === false;
        markDirty();
        renderTeachersModule(ws);
      };
    });

    ws.querySelectorAll('[data-tch-vis]').forEach((chk) => {
      chk.onchange = () => {
        doc.items[Number(chk.dataset.tchVis)].visible = chk.checked;
        markDirty();
        renderTeachersModule(ws);
      };
    });

    const move = (i, dir) => {
      const j = i + dir;
      if (j < 0 || j >= doc.items.length) return;
      [doc.items[i], doc.items[j]] = [doc.items[j], doc.items[i]];
      doc.items.forEach((t, k) => { t.order = k + 1; });
      markDirty();
      renderTeachersModule(ws);
    };
    ws.querySelectorAll('[data-tch-up]').forEach((btn) => { btn.onclick = () => move(Number(btn.dataset.tchUp), -1); });
    ws.querySelectorAll('[data-tch-dn]').forEach((btn) => { btn.onclick = () => move(Number(btn.dataset.tchDn), 1); });

    ws.querySelectorAll('[data-tch-edit]').forEach((el) => {
      el.onclick = () => openTeacherDrawer(Number(el.dataset.tchEdit));
    });

    ws.querySelectorAll('[data-tch-del]').forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.tchDel);
        const target = doc.items[idx];
        const ok = await openConfirmModal({
          title: '선생님 프로필 삭제',
          message: `"${target?.nameKo || ''} (${target?.nameEn || ''})" 선생님 프로필을 삭제하시겠습니까?\n삭제 후 [공개하기]를 눌러야 실제 홈페이지에 반영됩니다.`,
          confirmText: '삭제',
          danger: true
        });
        if (!ok) return;
        doc.items.splice(idx, 1);
        doc.items.forEach((t, i) => { t.order = i + 1; });
        markDirty();
        renderTeachersModule(ws);
        showToast('목록에서 삭제되었습니다. [공개하기]를 누르면 사이트에 반영됩니다.');
      };
    });
  }

  function openTeacherDrawer(index) {
    const doc = state.workingData;
    const isNew = index < 0;
    const draftT = isNew
      ? {
          id: `teacher-${Date.now()}`,
          nameKo: '',
          nameEn: '',
          bio: '',
          instagramUrl: '',
          photoUrl: 'images/director-portrait.jpg',
          position: 'center top',
          monochrome: true,
          order: doc.items.length + 1,
          visible: true
        }
      : deepClone(doc.items[index]);

    const overlay = document.getElementById('itemDrawerOverlay');
    const titleEl = document.getElementById('itemDrawerTitle');
    const bodyEl = document.getElementById('itemDrawerBody');
    const footerEl = document.getElementById('itemDrawerFooter');
    const closeBtn = document.getElementById('closeItemDrawerBtn');

    titleEl.textContent = isNew ? '새 선생님 프로필 등록' : `${draftT.nameKo} 선생님 프로필 편집`;
    overlay.hidden = false;

    const initialSnapshot = JSON.stringify(draftT);
    const forceClose = () => {
      overlay.hidden = true;
    };
    const close = async () => {
      try { syncInputsBeforeRerender(); } catch (_) {}
      if (JSON.stringify(draftT) !== initialSnapshot) {
        const ok = await openConfirmModal({
          title: '저장하지 않은 프로필 수정',
          message: '입력한 내용이 아직 반영되지 않았습니다.\n반영하지 않고 닫으시겠습니까?',
          confirmText: '닫기',
          danger: true
        });
        if (!ok) return;
      }
      forceClose();
    };
    closeBtn.onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    const renderDrawerContent = () => {
      const bioLen = (draftT.bio || '').length;
      const pos = draftT.position || 'center top';
      const mono = draftT.monochrome !== false;
      const normInsta = normalizeClientInstagramUrl(draftT.instagramUrl);

      bodyEl.innerHTML = `
        <div class="cms-stack">
          <!-- 1) 3:4 Portrait Photo Upload & Preview -->
          <div class="cms-img-widget">
            <div class="cms-row-between">
              <span class="cms-label">프로필 사진 (3:4 세로 비율 고정)</span>
              <span class="cms-hint">권장 900×1200px · Blobs 저장 연동</span>
            </div>

            <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;">
              <div style="width:156px;aspect-ratio:3/4;background:#141414;border:1px solid #E2E2E2;overflow:hidden;flex-shrink:0;">
                <img id="drTchPreviewImg" src="${escapeHtml(draftT.photoUrl || '')}" alt="3:4 미리보기" style="width:100%;height:100%;object-fit:cover;display:block;object-position:${escapeHtml(pos)};${mono ? 'filter:grayscale(1);' : ''}" />
              </div>

              <div class="cms-stack-sm" style="flex:1;min-width:200px;">
                <div class="cms-row-gap" style="flex-wrap:wrap;">
                  <input type="file" id="drTchFileInput" accept="image/jpeg,image/png,image/webp" hidden />
                  <button type="button" id="drTchUploadBtn" class="cms-btn cms-btn-primary cms-btn-sm">${icon('upload')}<span>사진 업로드</span></button>
                  <button type="button" id="drTchPickBtn" class="cms-btn cms-btn-outline cms-btn-sm">${icon('folder')}<span>보관함 선택</span></button>
                </div>

                <p class="cms-hint cms-mono" style="word-break:break-all;">${escapeHtml(draftT.photoUrl || '')}</p>

                <div class="cms-row-between" style="padding-top:6px;border-top:1px solid #E8E8E8;">
                  <div>
                    <span class="cms-label" style="font-size:11.5px;">인물 크롭 기준점</span>
                    <p class="cms-hint">얼굴이 잘리지 않도록 상단/중앙을 선택하세요.</p>
                  </div>
                  <div class="cms-pos-grid">
                    ${OBJECT_POSITIONS.map(
                      (p) => `<button type="button" class="cms-pos-cell ${pos === p.val ? 'is-active' : ''}" data-tpos="${p.val}" title="${p.label}"></button>`
                    ).join('')}
                  </div>
                </div>

                <label class="cms-toggle" style="padding-top:4px;">
                  <input type="checkbox" id="drTchMono" ${mono ? 'checked' : ''} />
                  <span class="cms-toggle-track"></span>
                  <span>EDITION 모노톤(흑백) 톤 유지</span>
                </label>
              </div>
            </div>
          </div>

          <!-- 2) Korean Name & 3) English Name (Auto Uppercase) -->
          <div class="cms-grid-2">
            <div class="cms-field">
              <label class="cms-label" for="drTchNameKo">한글 이름 *</label>
              <input type="text" id="drTchNameKo" value="${escapeHtml(draftT.nameKo || '')}" required placeholder="예: 도연" class="cms-input" />
            </div>
            <div class="cms-field">
              <label class="cms-label" for="drTchNameEn">
                <span>영문 이름 *</span>
                <span class="cms-hint">자동 대문자 변환</span>
              </label>
              <input type="text" id="drTchNameEn" value="${escapeHtml(String(draftT.nameEn || '').toUpperCase())}" required placeholder="예: DOYEON" class="cms-input" style="text-transform:uppercase;letter-spacing:0.08em;" />
            </div>
          </div>

          <!-- 4) Short Bio Message (Max 30 chars + Live Counter) -->
          <div class="cms-field">
            <label class="cms-label" for="drTchBio">
              <span>한마디 수련 메시지 (20자 내외 권장)</span>
              <span id="drTchBioCount" class="cms-hint cms-tabular">${bioLen} / 30자</span>
            </label>
            <input type="text" id="drTchBio" maxlength="30" value="${escapeHtml(draftT.bio || '')}" placeholder="예: 오늘보다 조금 더 나은 나를 만나는 수련" class="cms-input" />
          </div>

          <!-- 5) Instagram URL or @handle (Optional, Auto-normalized) -->
          <div class="cms-field">
            <label class="cms-label" for="drTchInsta">
              <span>인스타그램 주소 (선택)</span>
              <span class="cms-hint">비워두면 아이콘 자동 숨김</span>
            </label>
            <input type="text" id="drTchInsta" value="${escapeHtml(draftT.instagramUrl || '')}" placeholder="@아이디 또는 https://www.instagram.com/..." class="cms-input" />
            <p id="drTchInstaPreview" class="cms-hint">${normInsta ? `연결 링크 미리보기: ${escapeHtml(normInsta)}` : '인스타그램 주소 미입력 상태 (카드에서 아이콘이 표시되지 않습니다)'}</p>
          </div>

          <!-- 6) Order & Visibility -->
          <div class="cms-grid-2" style="padding-top:8px;border-top:1px solid #E2E2E2;">
            <div class="cms-field">
              <label class="cms-label" for="drTchOrder">노출 순서 (숫자 정렬)</label>
              <input type="number" id="drTchOrder" min="1" max="99" value="${Number(draftT.order) || 1}" class="cms-input cms-tabular" />
            </div>
            <div class="cms-field" style="justify-content:flex-end;padding-bottom:6px;">
              <label class="cms-toggle">
                <input type="checkbox" id="drTchVisible" ${draftT.visible !== false ? 'checked' : ''} />
                <span class="cms-toggle-track"></span>
                <span>홈페이지 공개 활성화</span>
              </label>
            </div>
          </div>
        </div>
      `;

      const fileInp = bodyEl.querySelector('#drTchFileInput');
      bodyEl.querySelector('#drTchUploadBtn').onclick = () => fileInp.click();
      fileInp.onchange = async () => {
        if (!fileInp.files?.length) return;
        try {
          const uploaded = await uploadImageFiles([fileInp.files[0]], 1600);
          if (uploaded[0]) {
            draftT.photoUrl = uploaded[0].url;
            syncInputsBeforeRerender();
            renderDrawerContent();
          }
        } catch (err) {
          showToast(err.message, 'error');
        }
      };

      bodyEl.querySelector('#drTchPickBtn').onclick = () => {
        openMediaPicker({
          maxDim: 1600,
          onSelect: (url) => {
            draftT.photoUrl = url;
            syncInputsBeforeRerender();
            renderDrawerContent();
          }
        });
      };

      bodyEl.querySelectorAll('[data-tpos]').forEach((btn) => {
        btn.onclick = () => {
          draftT.position = btn.dataset.tpos;
          syncInputsBeforeRerender();
          renderDrawerContent();
        };
      });

      bodyEl.querySelector('#drTchMono').onchange = (e) => {
        draftT.monochrome = e.target.checked;
        const img = bodyEl.querySelector('#drTchPreviewImg');
        if (img) img.style.filter = draftT.monochrome ? 'grayscale(1)' : '';
      };

      const nameEnInp = bodyEl.querySelector('#drTchNameEn');
      nameEnInp.oninput = () => {
        const start = nameEnInp.selectionStart;
        nameEnInp.value = nameEnInp.value.toUpperCase();
        try { nameEnInp.setSelectionRange(start, start); } catch (_) {}
      };

      const bioInp = bodyEl.querySelector('#drTchBio');
      const bioCnt = bodyEl.querySelector('#drTchBioCount');
      bioInp.oninput = () => {
        if (bioInp.value.length > 30) bioInp.value = bioInp.value.slice(0, 30);
        bioCnt.textContent = `${bioInp.value.length} / 30자`;
      };

      const instaInp = bodyEl.querySelector('#drTchInsta');
      const instaPv = bodyEl.querySelector('#drTchInstaPreview');
      instaInp.oninput = () => {
        const resolved = normalizeClientInstagramUrl(instaInp.value);
        instaPv.textContent = resolved
          ? `연결 링크 미리보기: ${resolved}`
          : '인스타그램 주소 미입력 상태 (카드에서 아이콘이 표시되지 않습니다)';
      };
    };

    const syncInputsBeforeRerender = () => {
      const ko = bodyEl.querySelector('#drTchNameKo');
      if (ko) draftT.nameKo = ko.value;
      const en = bodyEl.querySelector('#drTchNameEn');
      if (en) draftT.nameEn = en.value.toUpperCase();
      const bio = bodyEl.querySelector('#drTchBio');
      if (bio) draftT.bio = bio.value.slice(0, 30);
      const ins = bodyEl.querySelector('#drTchInsta');
      if (ins) draftT.instagramUrl = ins.value;
      const ord = bodyEl.querySelector('#drTchOrder');
      if (ord) draftT.order = Number(ord.value) || 1;
      const vis = bodyEl.querySelector('#drTchVisible');
      if (vis) draftT.visible = vis.checked;
    };

    renderDrawerContent();

    footerEl.innerHTML = `
      <button type="button" id="drTchCancel" class="cms-btn cms-btn-outline">취소</button>
      <button type="button" id="drTchApply" class="cms-btn cms-btn-primary">${icon('check')}<span>${isNew ? '선생님 추가' : '수정 적용'}</span></button>
    `;

    footerEl.querySelector('#drTchCancel').onclick = close;
    footerEl.querySelector('#drTchApply').onclick = () => {
      syncInputsBeforeRerender();
      draftT.nameKo = String(draftT.nameKo || '').trim();
      draftT.nameEn = String(draftT.nameEn || '').trim().toUpperCase();
      draftT.bio = String(draftT.bio || '').trim().slice(0, 30);
      draftT.instagramUrl = normalizeClientInstagramUrl(draftT.instagramUrl);

      if (!draftT.nameKo) {
        showToast('한글 이름을 입력해 주세요.', 'error');
        bodyEl.querySelector('#drTchNameKo')?.focus();
        return;
      }
      if (!draftT.nameEn) {
        showToast('영문 이름을 입력해 주세요.', 'error');
        bodyEl.querySelector('#drTchNameEn')?.focus();
        return;
      }

      const desiredOrder = Math.max(1, Math.min(doc.items.length + (isNew ? 1 : 0), Number(draftT.order) || 1));
      if (!isNew) {
        doc.items.splice(index, 1);
      }
      doc.items.splice(desiredOrder - 1, 0, draftT);
      doc.items.forEach((t, i) => {
        t.order = i + 1;
      });

      forceClose();
      markDirty();
      renderActiveWorkspace();
      showToast(`${draftT.nameKo} (${draftT.nameEn}) 프로필이 반영되었습니다. [공개하기]를 눌러 저장하세요.`);
    };
  }

  // ==================== 9. MODULE 3: STORIES ====================
  function renderStoriesModule(ws) {
    const doc = state.workingData;
    doc.items = Array.isArray(doc.items) ? doc.items : [];
    const q = String(state.storiesQuery || '').trim().toLowerCase();
    const pubFilter = state.storiesFilter || 'ALL';
    const pubCnt = doc.items.filter((x) => x.published !== false).length;
    const hideCnt = doc.items.length - pubCnt;
    const filtered = doc.items.filter((item) => {
      if (pubFilter === 'PUB' && item.published === false) return false;
      if (pubFilter === 'HIDE' && item.published !== false) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.summary || ''} ${item.date || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-panel">
        <div class="cms-panel-header">
          <div>
            <h2 class="cms-panel-title cms-inline-icon">${icon('stories')}<span>소식 · 공지 목록 (<span class="cms-tabular">${doc.items.length}</span>건)</span></h2>
            <p class="cms-hint" style="margin-top:4px;">분류 없이 최신순·지정 순서대로 <code>stories.html</code>과 메인 소식 영역에 노출됩니다.</p>
          </div>
          <button type="button" id="btnAddStory" class="cms-btn cms-btn-primary">${icon('plus')}<span>새 소식 등록</span></button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid #EAEAEA;background:#FAFAFA;">
          <div class="cms-tabs">
            <button type="button" class="cms-tab ${pubFilter === 'ALL' ? 'is-active' : ''}" data-st-filter="ALL">전체 (${doc.items.length})</button>
            <button type="button" class="cms-tab ${pubFilter === 'PUB' ? 'is-active' : ''}" data-st-filter="PUB">공개 (${pubCnt})</button>
            <button type="button" class="cms-tab ${pubFilter === 'HIDE' ? 'is-active' : ''}" data-st-filter="HIDE">숨김 (${hideCnt})</button>
          </div>
          <div class="cms-row-gap" style="flex:1;max-width:300px;min-width:180px;">
            <input type="search" id="storiesSearchInput" value="${escapeHtml(state.storiesQuery || '')}" placeholder="제목 · 요약 검색..." class="cms-input" style="height:34px;font-size:12.5px;" />
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<div class="cms-empty">${q || pubFilter !== 'ALL' ? '검색 조건에 맞는 소식이 없습니다.' : '등록된 소식이 없습니다. 우측 상단 [+ 새 소식 등록]을 눌러 첫 공지를 작성해 보세요.'}</div>`
            : `<div class="cms-table-wrap">
                <table class="cms-table cms-table-responsive">
                  <thead>
                    <tr>
                      <th style="width:76px;">대표사진</th>
                      <th>제목 · 요약</th>
                      <th style="width:96px;">게시일</th>
                      <th style="width:110px;">상태</th>
                      <th style="width:90px;">순서</th>
                      <th style="text-align:right;width:130px;">관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered
                      .map((item) => {
                        const realIdx = doc.items.indexOf(item);
                        return `
                          <tr class="${item.published !== false ? '' : 'is-row-muted'}">
                            <td>
                              <div class="cms-thumb-16x10">
                                ${item.image ? `<img src="${escapeHtml(item.image)}" alt="" style="${item.monochrome === false ? 'filter:none;' : 'filter:grayscale(1);'}" />` : ''}
                              </div>
                            </td>
                            <td class="cms-m-grow">
                              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                <strong style="font-size:14px;">${escapeHtml(item.title)}</strong>
                                ${item.pinned ? `<span class="cms-tag cms-tag-dark">상단고정</span>` : ''}
                                ${item.monochrome === false ? `<span class="cms-tag">컬러 사진</span>` : ''}
                              </div>
                              <span class="cms-hint" style="display:block;margin-top:2px;">${escapeHtml((item.summary || '').slice(0, 68))}</span>
                            </td>
                            <td class="cms-tabular cms-col-nowrap">${escapeHtml(item.date || '')}</td>
                            <td class="cms-col-nowrap">
                              <label class="cms-toggle">
                                <input type="checkbox" data-story-pub="${realIdx}" ${item.published !== false ? 'checked' : ''} />
                                <span class="cms-toggle-track"></span>
                                <span>${item.published !== false ? '공개' : '숨김'}</span>
                              </label>
                            </td>
                            <td class="cms-col-nowrap">
                              <div class="cms-row-gap">
                                <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-story-up="${realIdx}" ${realIdx === 0 ? 'disabled' : ''}>${icon('up')}</button>
                                <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-story-dn="${realIdx}" ${realIdx === doc.items.length - 1 ? 'disabled' : ''}>${icon('down')}</button>
                              </div>
                            </td>
                            <td class="cms-m-footer" style="text-align:right;">
                              <div class="cms-row-gap" style="justify-content:flex-end;">
                                <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-story-edit="${realIdx}">${icon('edit')}<span>수정</span></button>
                                <button type="button" class="cms-btn cms-btn-danger cms-btn-icon" data-story-del="${realIdx}" title="삭제">${icon('trash')}</button>
                              </div>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    ws.querySelector('#btnAddStory').onclick = () => openStoryDrawer(-1);

    ws.querySelectorAll('[data-st-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.storiesFilter = btn.dataset.stFilter;
        renderStoriesModule(ws);
      };
    });
    const stSearch = ws.querySelector('#storiesSearchInput');
    if (stSearch) {
      let composing = false;
      stSearch.addEventListener('compositionstart', () => { composing = true; });
      stSearch.addEventListener('compositionend', (e) => {
        composing = false;
        state.storiesQuery = e.target.value;
        renderStoriesModule(ws);
        const nextInp = ws.querySelector('#storiesSearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      });
      stSearch.oninput = (e) => {
        if (composing) return;
        state.storiesQuery = e.target.value;
        renderStoriesModule(ws);
        const nextInp = ws.querySelector('#storiesSearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      };
    }

    ws.querySelectorAll('[data-story-pub]').forEach((chk) => {
      chk.onchange = () => {
        const idx = Number(chk.dataset.storyPub);
        doc.items[idx].published = chk.checked;
        markDirty();
        renderStoriesModule(ws);
      };
    });

    ws.querySelectorAll('[data-story-up]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.storyUp);
        if (i > 0) {
          [doc.items[i - 1], doc.items[i]] = [doc.items[i], doc.items[i - 1]];
          markDirty();
          renderStoriesModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-story-dn]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.storyDn);
        if (i < doc.items.length - 1) {
          [doc.items[i + 1], doc.items[i]] = [doc.items[i], doc.items[i + 1]];
          markDirty();
          renderStoriesModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-story-edit]').forEach((btn) => {
      btn.onclick = () => openStoryDrawer(Number(btn.dataset.storyEdit));
    });

    ws.querySelectorAll('[data-story-del]').forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.storyDel);
        const target = doc.items[idx];
        const ok = await openConfirmModal({
          title: '소식 삭제',
          message: `"${target?.title || ''}" 게시물을 삭제하시겠습니까?\n삭제 후 [공개하기]를 누르면 실제 홈페이지에서 제거됩니다.`,
          confirmText: '삭제',
          danger: true
        });
        if (!ok) return;
        doc.items.splice(idx, 1);
        markDirty();
        renderStoriesModule(ws);
      };
    });
  }

  function openStoryDrawer(index) {
    const doc = state.workingData;
    const isNew = index < 0;
    const now = new Date();
    const draftItem = isNew
      ? {
          id: `story-${Date.now()}`,
          category: 'NOTICE',
          pinned: false,
          published: true,
          date: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`,
          title: '',
          summary: '',
          body: [],
          image: 'images/promo-dawn.jpg',
          monochrome: true,
          externalUrl: '',
          externalLabel: '자세히 보기 ↗'
        }
      : deepClone(doc.items[index]);

    const overlay = document.getElementById('itemDrawerOverlay');
    const titleEl = document.getElementById('itemDrawerTitle');
    const bodyEl = document.getElementById('itemDrawerBody');
    const footerEl = document.getElementById('itemDrawerFooter');
    const closeBtn = document.getElementById('closeItemDrawerBtn');

    titleEl.textContent = isNew ? '새 소식 · 공지사항 등록' : '소식 · 공지사항 편집';
    overlay.hidden = false;

    const close = () => {
      overlay.hidden = true;
    };
    closeBtn.onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    bodyEl.innerHTML = `
      <div class="cms-stack">
        <div class="cms-field">
          <label class="cms-label">게시 표기 날짜</label>
          <input type="text" id="drStoryDate" value="${escapeHtml(draftItem.date || '')}" placeholder="예: 2026.12" class="cms-input cms-tabular" />
        </div>

        <div class="cms-row-gap" style="gap:24px;">
          <label class="cms-toggle">
            <input type="checkbox" id="drStoryPub" ${draftItem.published !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>공개</span>
          </label>
          <label class="cms-toggle">
            <input type="checkbox" id="drStoryPin" ${draftItem.pinned ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>상단 대표 소식으로 고정</span>
          </label>
        </div>

        <div id="drStoryImgMount"></div>

        <div class="cms-field">
          <label class="cms-label">제목 *</label>
          <input type="text" id="drStoryTitle" value="${escapeHtml(draftItem.title || '')}" placeholder="소식 제목을 입력해 주세요" class="cms-input" />
        </div>

        <div class="cms-field">
          <label class="cms-label">목록 요약 문구 *</label>
          <textarea id="drStorySummary" rows="2" placeholder="카드 목록 및 메인 화면에 표시될 1~2줄 요약" class="cms-textarea">${escapeHtml(draftItem.summary || '')}</textarea>
        </div>

        <div class="cms-field">
          <label class="cms-label">상세 본문 (엔터 줄바꿈마다 문단으로 깔끔하게 나뉩니다)</label>
          <textarea id="drStoryBody" rows="6" placeholder="클릭 시 열리는 상세 읽기 모달 본문" class="cms-textarea">${escapeHtml((draftItem.body || []).join('\n\n'))}</textarea>
        </div>

        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label">외부/내부 연결 링크 (선택)</label>
            <input type="text" id="drStoryUrl" value="${escapeHtml(draftItem.externalUrl || '')}" placeholder="https://cafe.naver.com/..." class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label">링크 버튼명</label>
            <input type="text" id="drStoryBtnLabel" value="${escapeHtml(draftItem.externalLabel || '')}" placeholder="네이버 카페 공지 보기 ↗" class="cms-input" />
          </div>
        </div>
      </div>
    `;

    mountImageStudioWidget(
      bodyEl.querySelector('#drStoryImgMount'),
      draftItem,
      {
        title: '대표 이미지',
        srcKey: 'image',
        allowMobile: false,
        allowPosition: false,
        allowFilters: true,
        allowAlt: false
      },
      () => {}
    );

    footerEl.innerHTML = `
      <button type="button" id="drStoryCancel" class="cms-btn cms-btn-outline">취소</button>
      <button type="button" id="drStoryApply" class="cms-btn cms-btn-primary">${isNew ? '목록에 추가' : '수정 적용'}</button>
    `;

    footerEl.querySelector('#drStoryCancel').onclick = close;
    footerEl.querySelector('#drStoryApply').onclick = () => {
      const title = bodyEl.querySelector('#drStoryTitle').value.trim();
      const summary = bodyEl.querySelector('#drStorySummary').value.trim();
      if (!title) {
        showToast('소식 제목을 입력해 주세요.', 'error');
        return;
      }
      draftItem.category = draftItem.category || 'NOTICE';
      draftItem.date = bodyEl.querySelector('#drStoryDate').value.trim() || '2026.12';
      draftItem.published = bodyEl.querySelector('#drStoryPub').checked;
      draftItem.pinned = bodyEl.querySelector('#drStoryPin').checked;
      draftItem.title = title;
      draftItem.summary = summary || title;
      draftItem.body = bodyEl
        .querySelector('#drStoryBody')
        .value.split(/\n{2,}|\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      draftItem.externalUrl = bodyEl.querySelector('#drStoryUrl').value.trim();
      draftItem.externalLabel = bodyEl.querySelector('#drStoryBtnLabel').value.trim();

      if (draftItem.pinned) {
        doc.items.forEach((x) => {
          x.pinned = false;
        });
      }

      if (isNew) doc.items.unshift(draftItem);
      else doc.items[index] = draftItem;

      close();
      markDirty();
      renderActiveWorkspace();
    };
  }

  // ==================== 10. MODULE 4: GALLERY ====================
  function renderGalleryModule(ws) {
    const doc = state.workingData;
    doc.items = Array.isArray(doc.items) ? doc.items : [];
    doc.items.sort((a, b) => (a.order || 999) - (b.order || 999));
    doc.items.forEach((item, idx) => {
      item.order = idx + 1;
    });

    const q = String(state.galleryQuery || '').trim().toLowerCase();
    const pubFilter = state.galleryFilter || 'ALL';
    const pubCnt = doc.items.filter((x) => x.published !== false).length;
    const hideCnt = doc.items.length - pubCnt;
    const filtered = doc.items.filter((item) => {
      if (pubFilter === 'PUB' && item.published === false) return false;
      if (pubFilter === 'HIDE' && item.published !== false) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.caption || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-stack">
        <div class="cms-dropzone" id="galMultiDropzone">
          <input type="file" id="galMultiInput" accept="image/jpeg,image/png,image/webp" multiple hidden />
          <p class="cms-dropzone-title">+ 갤러리 사진 다중 업로드 (여러 장을 한 번에 끌어다 놓거나 클릭)</p>
          <p class="cms-dropzone-sub">업로드 즉시 WebP 자동 압축 후 갤러리에 추가됩니다. 사각형 핀터레스트 매이슨리 비율이 그대로 유지됩니다.</p>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('gallery')}<span>갤러리 사진 목록 (<span class="cms-tabular">${doc.items.length}</span>장)</span></h2>
            <button type="button" id="btnAddGalleryFromLibrary" class="cms-btn cms-btn-outline">${icon('folder')}<span>미디어 보관함에서 사진 추가</span></button>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid #EAEAEA;background:#FAFAFA;">
            <div class="cms-tabs">
              <button type="button" class="cms-tab ${pubFilter === 'ALL' ? 'is-active' : ''}" data-gal-filter="ALL">전체 (${doc.items.length})</button>
              <button type="button" class="cms-tab ${pubFilter === 'PUB' ? 'is-active' : ''}" data-gal-filter="PUB">공개 (${pubCnt})</button>
              <button type="button" class="cms-tab ${pubFilter === 'HIDE' ? 'is-active' : ''}" data-gal-filter="HIDE">숨김 (${hideCnt})</button>
            </div>
            <div class="cms-row-gap" style="flex:1;max-width:300px;min-width:180px;">
              <input type="search" id="gallerySearchInput" value="${escapeHtml(state.galleryQuery || '')}" placeholder="제목 · 캡션 검색..." class="cms-input" style="height:34px;font-size:12.5px;" />
            </div>
          </div>

          <div class="cms-panel-body">
            ${
              filtered.length === 0
                ? `<div class="cms-empty">${q || pubFilter !== 'ALL' ? '검색 조건에 맞는 갤러리 사진이 없습니다.' : '등록된 갤러리 사진이 없습니다.'}</div>`
                : `<div class="cms-media-grid">
                    ${filtered
                      .map((item) => {
                        const idx = doc.items.indexOf(item);
                        return `
                          <div class="cms-media-card ${item.published !== false ? '' : 'is-card-muted'}">
                            <div class="cms-media-thumb" style="cursor:pointer;" data-gal-swap="${idx}" title="클릭하여 이미지 교체">
                              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.caption || item.title || '')}" loading="lazy" style="${item.monochrome === false ? 'filter:none;' : 'filter:grayscale(1);'}" />
                            </div>
                            <div class="cms-media-card-body">
                              <div class="cms-row-between">
                                <span class="cms-tag cms-tabular">#${String(item.order).padStart(2, '0')}</span>
                                <div class="cms-row-gap">
                                  <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-gal-prev="${idx}" ${idx === 0 ? 'disabled' : ''}>◀</button>
                                  <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-gal-next="${idx}" ${idx === doc.items.length - 1 ? 'disabled' : ''}>▶</button>
                                </div>
                              </div>

                              <input type="text" data-gal-title="${idx}" value="${escapeHtml(item.title || '')}" placeholder="영문/서브 타이틀 (라이트박스용)" class="cms-input" style="height:32px;font-size:12.5px;" />
                              <input type="text" data-gal-cap="${idx}" value="${escapeHtml(item.caption || '')}" placeholder="사진 하단 캡션 및 대체 텍스트" class="cms-input" style="height:32px;font-size:12.5px;" />

                              <div class="cms-row-between" style="padding-top:6px;border-top:1px solid #EAEAEA;flex-wrap:wrap;gap:6px;">
                                <label class="cms-toggle" style="font-size:12px;">
                                  <input type="checkbox" data-gal-pub="${idx}" ${item.published !== false ? 'checked' : ''} />
                                  <span class="cms-toggle-track"></span>
                                  <span>${item.published !== false ? '공개' : '숨김'}</span>
                                </label>
                                <label class="cms-toggle" style="font-size:12px;" title="체크 해제 시 원본 컬러로 노출됩니다">
                                  <input type="checkbox" data-gal-mono="${idx}" ${item.monochrome !== false ? 'checked' : ''} />
                                  <span class="cms-toggle-track"></span>
                                  <span>${item.monochrome !== false ? '흑백' : '컬러'}</span>
                                </label>
                                <label class="cms-toggle" style="font-size:12px;">
                                  <input type="checkbox" data-gal-wide="${idx}" ${item.wide ? 'checked' : ''} />
                                  <span class="cms-toggle-track"></span>
                                  <span>강조</span>
                                </label>
                                <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-gal-del="${idx}">삭제</button>
                              </div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>
        </div>
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    const addUploadedToGallery = (mediaList) => {
      mediaList.forEach((m) => {
        doc.items.push({
          id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          category: state.galleryFilter === 'ALL' ? 'PRACTICE' : state.galleryFilter,
          wide: false,
          monochrome: true,
          published: true,
          order: doc.items.length + 1,
          image: m.url,
          title: 'Dhyana Yoga Moments',
          caption: '디야나요가 동탄점 수련과 공간의 기록'
        });
      });
      markDirty();
      renderGalleryModule(ws);
    };

    const dz = ws.querySelector('#galMultiDropzone');
    const fi = ws.querySelector('#galMultiInput');
    dz.onclick = () => fi.click();
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('is-dragover'); };
    dz.ondragleave = () => dz.classList.remove('is-dragover');
    dz.ondrop = async (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      if (e.dataTransfer?.files?.length) {
        try {
          const list = await uploadImageFiles(e.dataTransfer.files, 1600);
          addUploadedToGallery(list);
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    };
    fi.onchange = async () => {
      if (fi.files?.length) {
        try {
          const list = await uploadImageFiles(fi.files, 1600);
          addUploadedToGallery(list);
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    };

    ws.querySelector('#btnAddGalleryFromLibrary').onclick = () => {
      openMediaPicker({
        onSelect: (url) => {
          addUploadedToGallery([{ url }]);
        }
      });
    };

    ws.querySelectorAll('[data-gal-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.galleryFilter = btn.dataset.galFilter;
        renderGalleryModule(ws);
      };
    });
    const galSearch = ws.querySelector('#gallerySearchInput');
    if (galSearch) {
      let composing = false;
      galSearch.addEventListener('compositionstart', () => { composing = true; });
      galSearch.addEventListener('compositionend', (e) => {
        composing = false;
        state.galleryQuery = e.target.value;
        renderGalleryModule(ws);
        const nextInp = ws.querySelector('#gallerySearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      });
      galSearch.oninput = (e) => {
        if (composing) return;
        state.galleryQuery = e.target.value;
        renderGalleryModule(ws);
        const nextInp = ws.querySelector('#gallerySearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      };
    }

    ws.querySelectorAll('[data-gcat]').forEach((btn) => {
      btn.onclick = () => {
        state.galleryFilter = btn.dataset.gcat;
        renderGalleryModule(ws);
      };
    });

    ws.querySelectorAll('[data-gal-swap]').forEach((el) => {
      el.onclick = () => {
        const idx = Number(el.dataset.galSwap);
        openMediaPicker({
          onSelect: (url) => {
            doc.items[idx].image = url;
            markDirty();
            renderGalleryModule(ws);
          }
        });
      };
    });

    ws.querySelectorAll('[data-gal-prev]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.galPrev);
        if (i > 0) {
          [doc.items[i - 1], doc.items[i]] = [doc.items[i], doc.items[i - 1]];
          markDirty();
          renderGalleryModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-gal-next]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.galNext);
        if (i < doc.items.length - 1) {
          [doc.items[i + 1], doc.items[i]] = [doc.items[i], doc.items[i + 1]];
          markDirty();
          renderGalleryModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-gal-cat]').forEach((sel) => {
      sel.onchange = () => { doc.items[Number(sel.dataset.galCat)].category = sel.value; markDirty(); };
    });
    ws.querySelectorAll('[data-gal-title]').forEach((inp) => {
      inp.oninput = () => { doc.items[Number(inp.dataset.galTitle)].title = inp.value; markDirty(); };
    });
    ws.querySelectorAll('[data-gal-cap]').forEach((inp) => {
      inp.oninput = () => { doc.items[Number(inp.dataset.galCap)].caption = inp.value; markDirty(); };
    });
    ws.querySelectorAll('[data-gal-pub]').forEach((chk) => {
      chk.onchange = () => {
        doc.items[Number(chk.dataset.galPub)].published = chk.checked;
        markDirty();
        renderGalleryModule(ws);
      };
    });
    ws.querySelectorAll('[data-gal-mono]').forEach((chk) => {
      chk.onchange = () => {
        doc.items[Number(chk.dataset.galMono)].monochrome = chk.checked;
        markDirty();
        renderGalleryModule(ws);
      };
    });
    ws.querySelectorAll('[data-gal-wide]').forEach((chk) => {
      chk.onchange = () => {
        doc.items[Number(chk.dataset.galWide)].wide = chk.checked;
        markDirty();
      };
    });
    ws.querySelectorAll('[data-gal-del]').forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.galDel);
        const ok = await openConfirmModal({
          title: '갤러리 사진 삭제',
          message: `#${idx + 1} 사진을 갤러리 목록에서 제거하시겠습니까?`,
          confirmText: '제거',
          danger: true
        });
        if (!ok) return;
        doc.items.splice(idx, 1);
        markDirty();
        renderGalleryModule(ws);
      };
    });
  }

  // ==================== 11. MODULE 5: QUESTIONS (FAQ + AEO JSON-LD) ====================
  function renderQuestionsModule(ws) {
    const doc = state.workingData;
    doc.items = Array.isArray(doc.items) ? doc.items : [];
    doc.items.sort((a, b) => (a.order || 999) - (b.order || 999));
    doc.items.forEach((q, idx) => {
      q.order = idx + 1;
    });

    const q = String(state.questionsQuery || '').trim().toLowerCase();
    const pubFilter = (state.questionsFilter || 'ALL').toUpperCase();
    const publishedItems = doc.items.filter((x) => x.published !== false);
    const hideCnt = doc.items.length - publishedItems.length;
    const filtered = doc.items.filter((item) => {
      if (pubFilter === 'PUB' && item.published === false) return false;
      if (pubFilter === 'HIDE' && item.published !== false) return false;
      if (q) {
        const hay = `${item.question || ''} ${item.lead || ''} ${item.answer || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const jsonLdPreview = JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: publishedItems.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: q.lead ? `${q.lead} ${q.answer}` : q.answer
          }
        }))
      },
      null,
      2
    );

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-stack">
        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('questions')}<span>FAQ 질문 목록 (<span class="cms-tabular">${doc.items.length}</span>건)</span></h2>
            <div class="cms-row-gap" style="flex-wrap:wrap;">
              <button type="button" id="btnToggleJsonLd" class="cms-btn cms-btn-outline cms-btn-sm">
                AEO JSON-LD 자동생성 확인 (${publishedItems.length}건)
              </button>
              <button type="button" id="btnAddQuestion" class="cms-btn cms-btn-primary">${icon('plus')}<span>새 질문 등록</span></button>
            </div>
          </div>

          ${
            state.showJsonLdPreview
              ? `<div class="cms-panel-body" style="border-bottom:1px solid #E2E2E2;background:#FAFAFA;">
                  <p class="cms-hint" style="margin-bottom:8px;">공개 상태인 FAQ ${publishedItems.length}건을 기반으로 <code>questions.html</code>에 실시간 반영되는 검색엔진·AI 답변 최적화(AEO) 구조화 데이터입니다.</p>
                  <pre class="cms-mono" style="margin:0;max-height:200px;overflow:auto;padding:12px;background:#141414;color:#EAEAEA;">${escapeHtml(jsonLdPreview)}</pre>
                </div>`
              : ''
          }

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid #EAEAEA;background:#FAFAFA;">
            <div class="cms-tabs">
              <button type="button" class="cms-tab ${pubFilter === 'ALL' ? 'is-active' : ''}" data-q-filter="ALL">전체 (${doc.items.length})</button>
              <button type="button" class="cms-tab ${pubFilter === 'PUB' ? 'is-active' : ''}" data-q-filter="PUB">공개 (${publishedItems.length})</button>
              <button type="button" class="cms-tab ${pubFilter === 'HIDE' ? 'is-active' : ''}" data-q-filter="HIDE">숨김 (${hideCnt})</button>
            </div>
            <div class="cms-row-gap" style="flex:1;max-width:300px;min-width:180px;">
              <input type="search" id="questionsSearchInput" value="${escapeHtml(state.questionsQuery || '')}" placeholder="질문 · 답변 검색..." class="cms-input" style="height:34px;font-size:12.5px;" />
            </div>
          </div>

          ${
            filtered.length === 0
              ? `<div class="cms-empty">${q || pubFilter !== 'ALL' ? '검색 조건에 맞는 FAQ가 없습니다.' : '등록된 FAQ가 없습니다.'}</div>`
              : `<div class="cms-table-wrap">
                  <table class="cms-table cms-table-responsive">
                    <thead>
                      <tr>
                        <th style="width:56px;">번호</th>
                        <th>질문 · 핵심 답변</th>
                        <th style="width:110px;">상태</th>
                        <th style="width:90px;">순서</th>
                        <th style="text-align:right;width:130px;">관리</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${filtered
                        .map((item) => {
                          const realIdx = doc.items.indexOf(item);
                          return `
                            <tr class="${item.published !== false ? '' : 'is-row-muted'}">
                              <td class="cms-tabular cms-col-nowrap"><strong>${String(item.order).padStart(2, '0')}</strong></td>
                              <td class="cms-m-grow">
                                <strong style="display:block;font-size:14px;">${escapeHtml(item.question)}</strong>
                                <span class="cms-hint" style="display:block;margin-top:2px;">${escapeHtml((item.lead || item.answer || '').slice(0, 76))}</span>
                              </td>
                              <td class="cms-col-nowrap">
                                <label class="cms-toggle">
                                  <input type="checkbox" data-q-pub="${realIdx}" ${item.published !== false ? 'checked' : ''} />
                                  <span class="cms-toggle-track"></span>
                                  <span>${item.published !== false ? '공개' : '숨김'}</span>
                                </label>
                              </td>
                              <td class="cms-col-nowrap">
                                <div class="cms-row-gap">
                                  <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-q-up="${realIdx}" ${realIdx === 0 ? 'disabled' : ''}>${icon('up')}</button>
                                  <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-q-dn="${realIdx}" ${realIdx === doc.items.length - 1 ? 'disabled' : ''}>${icon('down')}</button>
                                </div>
                              </td>
                              <td class="cms-m-footer" style="text-align:right;">
                                <div class="cms-row-gap" style="justify-content:flex-end;">
                                  <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-q-edit="${realIdx}">${icon('edit')}<span>수정</span></button>
                                  <button type="button" class="cms-btn cms-btn-danger cms-btn-icon" data-q-del="${realIdx}" title="삭제">${icon('trash')}</button>
                                </div>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>`
          }
        </div>
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    ws.querySelector('#btnToggleJsonLd').onclick = () => {
      state.showJsonLdPreview = !state.showJsonLdPreview;
      renderQuestionsModule(ws);
    };

    ws.querySelector('#btnAddQuestion').onclick = () => openQuestionDrawer(-1);

    ws.querySelectorAll('[data-q-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.questionsFilter = btn.dataset.qFilter;
        renderQuestionsModule(ws);
      };
    });
    const qSearch = ws.querySelector('#questionsSearchInput');
    if (qSearch) {
      let composing = false;
      qSearch.addEventListener('compositionstart', () => { composing = true; });
      qSearch.addEventListener('compositionend', (e) => {
        composing = false;
        state.questionsQuery = e.target.value;
        renderQuestionsModule(ws);
        const nextInp = ws.querySelector('#questionsSearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      });
      qSearch.oninput = (e) => {
        if (composing) return;
        state.questionsQuery = e.target.value;
        renderQuestionsModule(ws);
        const nextInp = ws.querySelector('#questionsSearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      };
    }

    ws.querySelectorAll('[data-q-pub]').forEach((chk) => {
      chk.onchange = () => {
        doc.items[Number(chk.dataset.qPub)].published = chk.checked;
        markDirty();
        renderQuestionsModule(ws);
      };
    });

    ws.querySelectorAll('[data-q-up]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.qUp);
        if (i > 0) {
          [doc.items[i - 1], doc.items[i]] = [doc.items[i], doc.items[i - 1]];
          markDirty();
          renderQuestionsModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-q-dn]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.qDn);
        if (i < doc.items.length - 1) {
          [doc.items[i + 1], doc.items[i]] = [doc.items[i], doc.items[i + 1]];
          markDirty();
          renderQuestionsModule(ws);
        }
      };
    });

    ws.querySelectorAll('[data-q-edit]').forEach((btn) => {
      btn.onclick = () => openQuestionDrawer(Number(btn.dataset.qEdit));
    });

    ws.querySelectorAll('[data-q-del]').forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.qDel);
        const ok = await openConfirmModal({
          title: 'FAQ 삭제',
          message: `"${doc.items[idx]?.question || ''}" 항목을 삭제하시겠습니까?`,
          confirmText: '삭제',
          danger: true
        });
        if (!ok) return;
        doc.items.splice(idx, 1);
        markDirty();
        renderQuestionsModule(ws);
      };
    });
  }

  function openQuestionDrawer(index) {
    const doc = state.workingData;
    const isNew = index < 0;
    const draftQ = isNew
      ? {
          id: `q-${Date.now()}`,
          category: 'beginner',
          categoryLabel: '입문 · 수련',
          order: doc.items.length + 1,
          published: true,
          question: '',
          lead: '',
          answer: ''
        }
      : deepClone(doc.items[index]);

    const overlay = document.getElementById('itemDrawerOverlay');
    const titleEl = document.getElementById('itemDrawerTitle');
    const bodyEl = document.getElementById('itemDrawerBody');
    const footerEl = document.getElementById('itemDrawerFooter');
    const closeBtn = document.getElementById('closeItemDrawerBtn');

    titleEl.textContent = isNew ? '새 FAQ 질문 등록' : 'FAQ 질문 · 답변 편집';
    overlay.hidden = false;

    const close = () => {
      overlay.hidden = true;
    };
    closeBtn.onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    bodyEl.innerHTML = `
      <div class="cms-stack">
        <div class="cms-row-between">
          <span class="cms-hint">공개 설정된 FAQ는 검색엔진·AI(AEO) 구조화 데이터에 자동 반영됩니다.</span>
          <label class="cms-toggle">
            <input type="checkbox" id="drQPub" ${draftQ.published !== false ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>공개</span>
          </label>
        </div>

        <div class="cms-field">
          <label class="cms-label">질문 (Question) *</label>
          <input type="text" id="drQText" value="${escapeHtml(draftQ.question || '')}" placeholder="방문자가 자주 묻는 질문을 입력해 주세요" class="cms-input" />
        </div>

        <div class="cms-field">
          <label class="cms-label">핵심 요약 답변 (상단 볼드 1문장)</label>
          <textarea id="drQLead" rows="2" placeholder="아코디언을 열었을 때 가장 먼저 보이는 핵심 한 줄 답변" class="cms-textarea">${escapeHtml(draftQ.lead || '')}</textarea>
        </div>

        <div class="cms-field">
          <label class="cms-label">상세 답변 본문 *</label>
          <textarea id="drQAnswer" rows="6" placeholder="자세한 안내 답변을 입력해 주세요 (공개 시 FAQPage JSON-LD에 자동 반영)" class="cms-textarea">${escapeHtml(draftQ.answer || '')}</textarea>
        </div>
      </div>
    `;

    footerEl.innerHTML = `
      <button type="button" id="drQCancel" class="cms-btn cms-btn-outline">취소</button>
      <button type="button" id="drQApply" class="cms-btn cms-btn-primary">${icon('check')}<span>${isNew ? '질문 추가' : '수정 적용'}</span></button>
    `;

    footerEl.querySelector('#drQCancel').onclick = close;
    footerEl.querySelector('#drQApply').onclick = () => {
      const qText = bodyEl.querySelector('#drQText').value.trim();
      const aText = bodyEl.querySelector('#drQAnswer').value.trim();
      if (!qText || !aText) {
        showToast('질문과 상세 답변을 모두 입력해 주세요.', 'error');
        return;
      }
      draftQ.published = bodyEl.querySelector('#drQPub').checked;
      draftQ.question = qText;
      draftQ.lead = bodyEl.querySelector('#drQLead').value.trim();
      draftQ.answer = aText;

      if (isNew) doc.items.push(draftQ);
      else doc.items[index] = draftQ;

      close();
      markDirty();
      renderActiveWorkspace();
    };
  }

  // ==================== 12. MODULE 6: LIGHT STUDIO TIMETABLE MANAGER + YEAR/MONTH ARCHIVE + DESIGN STUDIO ====================
  const SCHEDULE_DAYS = [
    { key: 'MON', kr: '월', fullKr: '월요일' },
    { key: 'TUE', kr: '화', fullKr: '화요일' },
    { key: 'WED', kr: '수', fullKr: '수요일' },
    { key: 'THU', kr: '목', fullKr: '목요일' },
    { key: 'FRI', kr: '금', fullKr: '금요일' }
  ];

  const SCHEDULE_CATEGORIES = [
    { val: 'mysore', label: '마이솔 (세이지 그린 · 좌측 강조선)' },
    { val: 'hatha', label: '하타 (테라코타)' },
    { val: 'ashtanga', label: '아쉬탕가 (슬레이트 블루)' },
    { val: 'alignment', label: '인지 · 정렬 (올리브)' },
    { val: 'weekend', label: '주말 · 특강 (차콜)' }
  ];

  // ---- Teacher assignment (ADMIN-ONLY · never rendered on the public site or PNG export) ----
  const schTeachers = { items: [], loaded: false, filter: '' };

  async function loadScheduleTeachers() {
    try {
      const res = await cmsFetch('/api/admin/content?key=teachers');
      const items = Array.isArray(res?.live?.items) ? res.live.items : [];
      schTeachers.items = items
        .filter((t) => t && t.id)
        .slice()
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    } catch {
      schTeachers.items = [];
    }
    schTeachers.loaded = true;
  }

  function findTeacher(id) {
    return id ? schTeachers.items.find((t) => t.id === id) || null : null;
  }

  // Current Teachers-menu name wins (rename sync); cached teacherName keeps history for removed/guest teachers
  function resolveTeacherName(entry) {
    if (!entry) return '';
    const t = findTeacher(entry.teacherId);
    if (t && t.nameKo) return String(t.nameKo);
    return String(entry.teacherName || '').trim();
  }

  // Filter key: "id:<teacherId>" for registered teachers, "name:<name>" for custom/removed teachers
  function teacherFilterKey(entry) {
    if (!entry) return '';
    if (findTeacher(entry.teacherId)) return `id:${entry.teacherId}`;
    const n = String(entry.teacherName || '').trim();
    return n ? `name:${n}` : '';
  }

  function forEachScheduleClass(sch, fn) {
    (sch?.weekdayMatrix || []).forEach((block) => {
      (block.rows || []).forEach((row) => {
        SCHEDULE_DAYS.forEach((d) => {
          const cell = row.cells?.[d.key];
          if (cell && cell.title) fn(cell);
        });
      });
    });
    (sch?.weekendSchedule || []).forEach((day) => {
      (day.sessions || []).forEach((s) => { if (s && s.title) fn(s); });
    });
  }

  function teacherChipHtml(entry) {
    const name = resolveTeacherName(entry);
    if (!name) return '';
    const custom = !findTeacher(entry.teacherId);
    return `<span class="cms-tt-teacher-chip${custom ? ' is-custom' : ''}" title="담당 강사 (관리자 전용 · 공개 홈페이지 비노출)">${icon('user')}<span>${escapeHtml(name)}</span></span>`;
  }

  function teacherFieldHtml(existing) {
    const curId = existing?.teacherId || '';
    const curName = String(existing?.teacherName || '').trim();
    const registered = findTeacher(curId);
    const mode = registered ? curId : curName ? '__custom' : '';
    return `
        <div class="cms-field cms-tt-teacher-field">
          <label class="cms-label" for="drTeacherSel"><span class="cms-label-icon-wrap">${icon('user')}<span>담당 강사 (관리자 전용)</span></span></label>
          <div class="cms-tt-teacher-row">
            <select id="drTeacherSel" class="cms-select">
              <option value="" ${mode === '' ? 'selected' : ''}>미배정</option>
              ${schTeachers.items
                .map((t) => `<option value="${escapeHtml(t.id)}" ${mode === t.id ? 'selected' : ''}>${escapeHtml(t.nameKo || t.nameEn || t.id)}${t.visible === false ? ' (비공개)' : ''}</option>`)
                .join('')}
              <option value="__custom" ${mode === '__custom' ? 'selected' : ''}>직접 입력 (객원 · 로테이션)</option>
            </select>
            <input type="text" id="drTeacherCustom" class="cms-input" maxlength="40" placeholder="예: 객원 강사명, 로테이션" value="${escapeHtml(mode === '__custom' ? curName : '')}" ${mode === '__custom' ? '' : 'hidden'} />
          </div>
          <p class="cms-hint cms-tt-teacher-note">${icon('shield')}<span>관리자 CMS 시간표에만 표시되며, 공개 홈페이지 및 시간표 이미지 다운로드에는 노출되지 않습니다.</span></p>
        </div>`;
  }

  function bindTeacherField(bodyEl) {
    const sel = bodyEl.querySelector('#drTeacherSel');
    const inp = bodyEl.querySelector('#drTeacherCustom');
    if (!sel || !inp) return;
    sel.onchange = () => {
      inp.hidden = sel.value !== '__custom';
      if (!inp.hidden) inp.focus();
    };
  }

  // Writes teacherId / teacherName onto a cell or session (removes both when unassigned)
  function applyTeacherField(bodyEl, target, prev) {
    const sel = bodyEl.querySelector('#drTeacherSel');
    const inp = bodyEl.querySelector('#drTeacherCustom');
    delete target.teacherId;
    delete target.teacherName;
    if (!sel) return;
    if (sel.value === '__custom') {
      const n = String(inp?.value || '').trim().slice(0, 40);
      if (n) {
        // Keep a removed teacher's original id when the cached name is left untouched
        target.teacherId = prev?.teacherId && n === String(prev.teacherName || '').trim() ? prev.teacherId : '';
        target.teacherName = n;
      }
    } else if (sel.value) {
      const t = findTeacher(sel.value);
      if (t) {
        target.teacherId = t.id;
        target.teacherName = String(t.nameKo || t.nameEn || '');
      }
    }
  }

  // Deep-cloned schedule without teacher fields (for anything rendered by public-site code)
  function stripScheduleTeachersClient(sch) {
    if (!sch || typeof sch !== 'object') return sch;
    const copy = deepClone(sch);
    (copy.weekdayMatrix || []).forEach((b) => (b.rows || []).forEach((r) => Object.values(r.cells || {}).forEach((c) => {
      if (c && typeof c === 'object') { delete c.teacherId; delete c.teacherName; }
    })));
    (copy.weekendSchedule || []).forEach((d) => (d.sessions || []).forEach((c) => {
      if (c && typeof c === 'object') { delete c.teacherId; delete c.teacherName; }
    }));
    return copy;
  }

  const ARCHIVE_BASE_YEAR = 2027;
  const MONTH_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const schArc = {
    loaded: false,
    loading: false,
    items: [],
    activeYearMonth: null,
    year: null,
    extraYears: (() => {
      try {
        const raw = JSON.parse(localStorage.getItem('daramArchiveYears') || '[]');
        return Array.isArray(raw) ? raw.filter((y) => Number.isInteger(y) && y >= 2000 && y <= 2100) : [];
      } catch {
        return [];
      }
    })(),
    viewing: null,
    viewDoc: null,
    unlocked: false,
    archiveDirty: false
  };

  const schStudio = {
    open: false,
    style: null,
    styleSourceKey: null,
    presets: [],
    presetsLoaded: false,
    aiLoading: false,
    aiResult: null,
    refUpload: null,
    showJson: false,
    previewTimer: null,
    previewSeq: 0
  };

  function isValidYm(ym) {
    return typeof ym === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(ym);
  }

  function ymParts(ym) {
    return { year: Number(ym.slice(0, 4)), month: Number(ym.slice(5, 7)) };
  }

  function makeYm(year, month) {
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function ymLabel(ym) {
    if (!isValidYm(ym)) return '';
    const { year, month } = ymParts(ym);
    return `${year}년 ${month}월`;
  }

  function nextYm(ym) {
    const { year, month } = ymParts(ym);
    return month === 12 ? makeYm(year + 1, 1) : makeYm(year, month + 1);
  }

  function isArchiveViewMode() {
    return Boolean(schArc.viewing && schArc.viewDoc);
  }

  function isScheduleReadOnly() {
    return isArchiveViewMode() && !schArc.unlocked;
  }

  // The document currently displayed in the Schedule editor (active editor OR archived month)
  function getScheduleDoc() {
    return isArchiveViewMode() ? schArc.viewDoc : state.workingData;
  }

  function markScheduleChanged() {
    if (isArchiveViewMode()) {
      schArc.archiveDirty = true;
      const btn = document.getElementById('btnArcSave');
      if (btn) btn.disabled = false;
      return;
    }
    markDirty();
  }

  function exitArchiveView() {
    schArc.viewing = null;
    schArc.viewDoc = null;
    schArc.unlocked = false;
    schArc.archiveDirty = false;
    schStudio.styleSourceKey = null;
  }

  function ensureStructuredSchedule(sch) {
    if (!sch || typeof sch !== 'object') return;
    if (!sch.monthLabel) sch.monthLabel = sch.periodLabel || '12월';
    if (!sch.hoursWeekday) sch.hoursWeekday = '평일 05:00–22:00';
    if (!sch.hoursWeekend) sch.hoursWeekend = '토·일 06:00–11:00';
    if (sch.hoursNote === undefined) sch.hoursNote = '(일 19:00 주말요가)';
    if (!Array.isArray(sch.weekdayMatrix) || !sch.weekdayMatrix.length) {
      sch.weekdayMatrix = [
        { period: 'AM', periodLabel: 'AM · 새벽 · 오전', rows: [] },
        { period: 'PM', periodLabel: 'PM · 저녁 수련', rows: [] }
      ];
    }
    if (!Array.isArray(sch.weekendSchedule) || !sch.weekendSchedule.length) {
      sch.weekendSchedule = [
        { key: 'SAT', kr: '토', fullKr: '토요일', jsDay: 6, sessions: [] },
        { key: 'SUN', kr: '일', fullKr: '일요일', jsDay: 0, sessions: [] }
      ];
    }
  }

  async function loadScheduleArchives(force = false) {
    if (schArc.loading || (schArc.loaded && !force)) return;
    schArc.loading = true;
    try {
      const res = await cmsFetch('/api/admin/schedule-archives');
      schArc.items = Array.isArray(res.items) ? res.items : [];
      schArc.activeYearMonth = res.activeYearMonth || null;
      schArc.loaded = true;
    } catch (err) {
      showToast(`시간표 보관함을 불러오지 못했습니다: ${err.message}`, 'error');
      schArc.loaded = true;
    } finally {
      schArc.loading = false;
    }
  }

  function getArchiveYears() {
    const years = new Set([ARCHIVE_BASE_YEAR]);
    schArc.items.forEach((it) => years.add(Number(it.year)));
    schArc.extraYears.forEach((y) => years.add(y));
    [state.workingData?.yearMonth, state.liveData?.yearMonth].forEach((ym) => {
      if (isValidYm(ym)) years.add(ymParts(ym).year);
    });
    // Earlier than 2027 is only shown when an archive (or live/editor month) exists for it
    return Array.from(years).filter((y) => Number.isFinite(y)).sort((a, b) => a - b);
  }

  function getMonthStatus(ym) {
    const liveYm = isValidYm(state.liveData?.yearMonth) ? state.liveData.yearMonth : schArc.activeYearMonth;
    const editorYm = isValidYm(state.workingData?.yearMonth) ? state.workingData.yearMonth : null;
    const archived = schArc.items.find((x) => x.yearMonth === ym) || null;
    if (ym === editorYm && editorYm !== liveYm) return { status: 'draft', label: '작성중', archived };
    if (ym === liveYm) {
      const editing = editorYm === ym && (state.hasDraft || state.isDirty);
      return { status: 'live', label: editing ? '공개중 · 수정중' : '공개중', archived };
    }
    if (archived) return { status: 'archived', label: '보관됨', archived };
    return { status: 'empty', label: '미등록', archived: null };
  }

  function suggestNewYearMonth() {
    const candidates = [
      ...schArc.items.map((x) => x.yearMonth),
      state.liveData?.yearMonth,
      state.workingData?.yearMonth
    ].filter(isValidYm);
    if (!candidates.length) return makeYm(ARCHIVE_BASE_YEAR, 1);
    candidates.sort();
    return nextYm(candidates[candidates.length - 1]);
  }

  function openYearMonthPrompt({ title, message = '', defaultYm, confirmText = '확인' }) {
    return new Promise((resolve) => {
      const overlay = document.getElementById('itemDrawerOverlay');
      const titleEl = document.getElementById('itemDrawerTitle');
      const bodyEl = document.getElementById('itemDrawerBody');
      const footerEl = document.getElementById('itemDrawerFooter');
      const closeBtn = document.getElementById('closeItemDrawerBtn');
      const init = isValidYm(defaultYm) ? ymParts(defaultYm) : { year: ARCHIVE_BASE_YEAR, month: 1 };
      const years = new Set(getArchiveYears());
      for (let y = ARCHIVE_BASE_YEAR; y <= Math.max(ARCHIVE_BASE_YEAR + 5, init.year + 2); y++) years.add(y);
      years.add(init.year);
      const yearList = Array.from(years).sort((a, b) => a - b);

      titleEl.textContent = title;
      overlay.hidden = false;
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        overlay.hidden = true;
        resolve(val);
      };
      closeBtn.onclick = () => done(null);
      overlay.onclick = (e) => { if (e.target === overlay) done(null); };

      bodyEl.innerHTML = `
        <div class="cms-stack">
          ${message ? `<p class="cms-hint" style="margin:0;">${escapeHtml(message)}</p>` : ''}
          <div class="cms-grid-2">
            <div class="cms-field">
              <label class="cms-label" for="ymPromptYear">연도</label>
              <select id="ymPromptYear" class="cms-select">
                ${yearList.map((y) => `<option value="${y}" ${y === init.year ? 'selected' : ''}>${y}년</option>`).join('')}
              </select>
            </div>
            <div class="cms-field">
              <label class="cms-label" for="ymPromptMonth">월</label>
              <select id="ymPromptMonth" class="cms-select">
                ${MONTH_NUMS.map((m) => `<option value="${m}" ${m === init.month ? 'selected' : ''}>${m}월</option>`).join('')}
              </select>
            </div>
          </div>
          <p id="ymPromptWarn" class="cms-hint" style="margin:0;color:#B45309;" hidden></p>
        </div>
      `;
      const warnEl = bodyEl.querySelector('#ymPromptWarn');
      const refreshWarn = () => {
        const ym = makeYm(Number(bodyEl.querySelector('#ymPromptYear').value), Number(bodyEl.querySelector('#ymPromptMonth').value));
        const exists = schArc.items.some((x) => x.yearMonth === ym);
        warnEl.hidden = !exists;
        warnEl.textContent = exists ? `${ymLabel(ym)} 보관본이 이미 있습니다. 공개하면 해당 월 보관본이 새 내용으로 갱신됩니다.` : '';
      };
      bodyEl.querySelector('#ymPromptYear').onchange = refreshWarn;
      bodyEl.querySelector('#ymPromptMonth').onchange = refreshWarn;
      refreshWarn();

      footerEl.innerHTML = `
        <button type="button" id="ymPromptCancel" class="cms-btn cms-btn-outline">취소</button>
        <button type="button" id="ymPromptOk" class="cms-btn cms-btn-primary">${icon('check')}<span>${escapeHtml(confirmText)}</span></button>
      `;
      footerEl.querySelector('#ymPromptCancel').onclick = () => done(null);
      footerEl.querySelector('#ymPromptOk').onclick = () => {
        done(makeYm(Number(bodyEl.querySelector('#ymPromptYear').value), Number(bodyEl.querySelector('#ymPromptMonth').value)));
      };
    });
  }

  // Clone a schedule doc into the ACTIVE editor as a new target month (never touches live until [공개하기])
  function cloneIntoActiveEditor(sourceDoc, targetYm) {
    const next = deepClone(sourceDoc);
    delete next.publishedAt;
    delete next.updatedBy;
    next.yearMonth = targetYm;
    next.monthLabel = `${ymParts(targetYm).month}월`;
    next.memo = '';
    next.calendarNotes = {};
    if (next.visible === undefined) next.visible = state.workingData?.visible !== false;
    state.workingData = next;
    exitArchiveView();
    schArc.year = ymParts(targetYm).year;
    markDirty();
    renderActiveWorkspace();
    showToast(`${ymLabel(targetYm)} 시간표를 편집기로 불러왔습니다. 검토 후 [임시저장] 또는 [공개하기]를 눌러 주세요.`);
  }

  async function openArchivedMonth(ym) {
    if (state.isDirty && !isArchiveViewMode()) {
      showToast('현재 편집본의 미저장 변경사항은 그대로 유지됩니다. 보관함 열람 후 [현재 편집본으로 돌아가기]를 눌러 주세요.');
    }
    try {
      const doc = await cmsFetch(`/api/admin/schedule-archive?ym=${encodeURIComponent(ym)}`);
      schArc.viewing = ym;
      schArc.viewDoc = doc;
      schArc.unlocked = false;
      schArc.archiveDirty = false;
      schStudio.styleSourceKey = null;
      ensureStructuredSchedule(schArc.viewDoc);
      renderActiveWorkspace();
      document.getElementById('cmsWorkspace')?.scrollTo?.({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleArchiveChipClick(ym) {
    const info = getMonthStatus(ym);
    const editorYm = state.workingData?.yearMonth;
    if (info.status === 'draft' || (info.status === 'live' && editorYm === ym)) {
      if (isArchiveViewMode()) {
        exitArchiveView();
        renderActiveWorkspace();
      }
      showToast(`${ymLabel(ym)} — 현재 편집기에서 ${info.status === 'draft' ? '작성 중인' : '공개 중인'} 시간표입니다.`);
      return;
    }
    if (info.status === 'live' || info.status === 'archived') {
      if (info.archived) {
        await openArchivedMonth(ym);
      } else {
        showToast(`${ymLabel(ym)}은(는) 현재 홈페이지에 공개 중인 월입니다. 다음 공개 시 자동으로 보관됩니다.`);
      }
      return;
    }
    // 미등록 -> create by cloning current editor schedule
    const ok = await openConfirmModal({
      title: `${ymLabel(ym)} 시간표 만들기`,
      message: `현재 편집 중인 시간표를 복제하여 ${ymLabel(ym)} 시간표를 만듭니다.\n공개하기 전까지 홈페이지에는 반영되지 않으며, 기존 공개 월은 공개 시 자동으로 보관함에 보존됩니다.`,
      confirmText: '복제하여 만들기'
    });
    if (!ok) return;
    cloneIntoActiveEditor(state.workingData, ym);
  }

  function renderArchivePanelHtml() {
    const years = getArchiveYears();
    if (!schArc.year || !years.includes(schArc.year)) {
      const curYm = getScheduleDoc()?.yearMonth;
      schArc.year = isValidYm(curYm) && years.includes(ymParts(curYm).year) ? ymParts(curYm).year : ARCHIVE_BASE_YEAR;
    }
    const year = schArc.year;
    const archivedCount = schArc.items.length;

    const chips = MONTH_NUMS.map((m) => {
      const ym = makeYm(year, m);
      const info = getMonthStatus(ym);
      const a = info.archived;
      const meta =
        info.status === 'empty'
          ? '클릭하여 현재 시간표 복제'
          : a
            ? `평일 ${a.weekdayClassCount}·주말 ${a.weekendClassCount}${a.hasCustomStyle ? ' · 디자인' : ''}${a.memo ? `<br>${escapeHtml(String(a.memo).slice(0, 24))}` : ''}`
            : info.status === 'draft' || info.status === 'live'
              ? '현재 편집기'
              : '';
      return `
        <button type="button" class="cms-arc-chip ${schArc.viewing === ym ? 'is-viewing' : ''}" data-status="${info.status}" data-arc-ym="${ym}" title="${escapeHtml(ymLabel(ym))} · ${escapeHtml(info.label)}">
          <span class="cms-arc-chip-month">${m}월</span>
          <span class="cms-arc-status">${escapeHtml(info.label)}</span>
          <span class="cms-arc-chip-meta">${meta}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="cms-panel">
        <div class="cms-panel-header">
          <div>
            <h2 class="cms-panel-title cms-inline-icon">${icon('history')}<span>연도·월별 시간표 아카이브</span></h2>
            <p class="cms-hint" style="margin-top:4px;">공개할 때마다 해당 월 시간표가 영구 보관됩니다 (자동 삭제 없음 · 보관 ${archivedCount}개월). 홈페이지에는 현재 공개 중인 월만 표시됩니다.</p>
          </div>
          <button type="button" id="btnArcNewMonth" class="cms-btn cms-btn-outline cms-btn-sm">${icon('plus')}<span>새 월 만들기</span></button>
        </div>
        <div class="cms-panel-body">
          <div class="cms-arc-years">
            ${years.map((y) => `<button type="button" class="cms-arc-year ${y === year ? 'is-active' : ''}" data-arc-year="${y}">${y}년</button>`).join('')}
            <button type="button" class="cms-arc-year is-add" id="btnArcAddYear">+ 연도 추가</button>
            ${schArc.loading ? `<span class="cms-hint" style="margin-left:6px;">보관함 불러오는 중…</span>` : ''}
          </div>
          <div class="cms-arc-months">${chips}</div>
        </div>
      </div>
    `;
  }

  function renderArchiveBannerHtml() {
    if (!isArchiveViewMode()) return '';
    const ym = schArc.viewing;
    const isUnlocked = schArc.unlocked;
    const isLiveMonth = schArc.activeYearMonth === ym || state.liveData?.yearMonth === ym;
    return `
      <div class="cms-arc-banner ${isUnlocked ? 'is-unlocked' : ''}">
        <div style="display:flex;align-items:flex-start;gap:9px;">
          ${icon(isUnlocked ? 'edit' : 'shield')}
          <div>
            <strong>보관함 열람 중 — ${escapeHtml(ymLabel(ym))} 시간표</strong>
            <div style="font-size:12.5px;margin-top:3px;">
              ${
                isUnlocked
                  ? '수정 잠금이 해제되었습니다. 변경 내용은 [보관본 저장] 시 이 월의 보관본에만 저장되며, 홈페이지 공개본은 바뀌지 않습니다.'
                  : '읽기 전용 열람 모드입니다. 현재 편집본과 홈페이지 공개본은 그대로 유지됩니다.'
              }
            </div>
          </div>
        </div>
        <div class="cms-row-gap" style="flex-wrap:wrap;">
          <button type="button" id="btnArcCompare" class="cms-btn cms-btn-outline cms-btn-sm">${icon('layers')}<span>현재 월과 비교</span></button>
          <button type="button" id="btnArcClone" class="cms-btn cms-btn-outline cms-btn-sm">${icon('copy')}<span>이 시간표로 새 월 만들기</span></button>
          <button type="button" id="btnArcPng" class="cms-btn cms-btn-outline cms-btn-sm">${icon('download')}<span>PNG 다운로드</span></button>
          <label class="cms-toggle" style="margin:0 4px;">
            <input type="checkbox" id="chkArcUnlock" ${isUnlocked ? 'checked' : ''} />
            <span class="cms-toggle-track"></span>
            <span>과거 기록 수정 잠금 해제</span>
          </label>
          ${isUnlocked ? `<button type="button" id="btnArcSave" class="cms-btn cms-btn-primary cms-btn-sm" ${schArc.archiveDirty ? '' : 'disabled'}>${icon('check')}<span>보관본 저장</span></button>` : ''}
          ${!isLiveMonth ? `<button type="button" id="btnArcDelete" class="cms-btn cms-btn-outline cms-btn-sm" style="color:var(--cms-danger);">${icon('trash')}<span>보관본 삭제</span></button>` : ''}
          <button type="button" id="btnArcBack" class="cms-btn cms-btn-primary cms-btn-sm">${icon('left')}<span>현재 편집본으로 돌아가기</span></button>
        </div>
      </div>
    `;
  }

  // Korean class-level diff: archived month vs current live schedule
  function collectScheduleClassMap(sch) {
    const map = new Map();
    (sch?.weekdayMatrix || []).forEach((block) => {
      (block.rows || []).forEach((row) => {
        SCHEDULE_DAYS.forEach((d) => {
          const cell = row.cells?.[d.key];
          if (cell && cell.title) {
            const t = cell.time || String(row.timeLabel || '').split('/')[0].trim();
            map.set(`${d.kr} ${t}`, { title: cell.title, meta: [cell.meta, cell.badge].filter(Boolean).join(' · '), teacher: resolveTeacherName(cell), order: `${d.key}-${t}` });
          }
        });
      });
    });
    (sch?.weekendSchedule || []).forEach((day) => {
      (day.sessions || []).forEach((s) => {
        if (s && s.title) map.set(`${day.kr} ${s.time}`, { title: s.title, meta: [s.meta, s.badge].filter(Boolean).join(' · '), teacher: resolveTeacherName(s), order: `${day.key}-${s.time}` });
      });
    });
    return map;
  }

  function openArchiveCompareModal(archDoc, liveDoc) {
    const overlay = document.getElementById('diffModalOverlay');
    const bodyEl = document.getElementById('diffModalBody');
    const titleEl = overlay.querySelector('.cms-drawer-title');
    const pubBtn = document.getElementById('publishFromDiffBtn');
    const prevTitle = titleEl.textContent;
    titleEl.textContent = `${ymLabel(archDoc.yearMonth)} 보관본 · 현재 공개 시간표 비교`;
    pubBtn.hidden = true;

    const a = collectScheduleClassMap(archDoc);
    const b = collectScheduleClassMap(liveDoc);
    const added = [];
    const removed = [];
    const changed = [];
    b.forEach((v, k) => {
      if (!a.has(k)) added.push({ k, v });
      else {
        const old = a.get(k);
        if (old.title !== v.title || old.meta !== v.meta || old.teacher !== v.teacher) changed.push({ k, before: old, after: v });
      }
    });
    a.forEach((v, k) => { if (!b.has(k)) removed.push({ k, v }); });
    const metaDiffs = [
      ['hoursWeekday', '평일 운영시간'],
      ['hoursWeekend', '주말 운영시간'],
      ['hoursNote', '보조 안내 문구'],
      ['memo', '월 메모']
    ].filter(([f]) => String(archDoc?.[f] || '') !== String(liveDoc?.[f] || ''));
    const fmt = (v) => `<strong>${escapeHtml(v.title)}</strong>${v.meta ? ` <span class="cms-hint">${escapeHtml(v.meta)}</span>` : ''}${v.teacher ? `<div class="cms-diff-teacher">${icon('user')}<span>강사: ${escapeHtml(v.teacher)}</span></div>` : ''}`;
    const teacherLine = (d) =>
      d.before.teacher !== d.after.teacher
        ? `<div class="cms-diff-teacher-change">${icon('user')}<span>강사: ${escapeHtml(d.before.teacher || '미배정')} → ${escapeHtml(d.after.teacher || '미배정')}</span></div>`
        : '';
    const liveLabel = isValidYm(liveDoc?.yearMonth) ? ymLabel(liveDoc.yearMonth) : liveDoc?.monthLabel || '현재 공개본';
    const total = added.length + removed.length + changed.length + metaDiffs.length;

    bodyEl.innerHTML =
      total === 0
        ? `<div class="cms-diff-empty">${icon('check', 'cms-svg-xl')}<strong>현재 공개 시간표와 수업 구성이 동일합니다</strong><p>${escapeHtml(ymLabel(archDoc.yearMonth))} 보관본과 ${escapeHtml(liveLabel)} 공개본 사이에 변경된 수업이 없습니다.</p></div>`
        : `
        <div class="cms-diff-summary">${icon('info')}<span><strong>${escapeHtml(ymLabel(archDoc.yearMonth))}</strong> → <strong>${escapeHtml(liveLabel)}</strong> · 변경 <strong class="cms-tabular">${changed.length}</strong> · 추가 <strong class="cms-tabular">${added.length}</strong> · 삭제 <strong class="cms-tabular">${removed.length}</strong></span></div>
        ${changed.map((d) => `
          <div class="cms-diff-item">
            <div class="cms-diff-path"><span>${escapeHtml(d.k)}</span><span class="cms-diff-kind" data-kind="mod">변경</span></div>
            <div class="cms-diff-cols">
              <div class="cms-diff-before"><div class="cms-hint" style="margin-bottom:4px;text-decoration:none;">${escapeHtml(ymLabel(archDoc.yearMonth))}</div>${fmt(d.before)}</div>
              <div class="cms-diff-after"><div class="cms-hint" style="margin-bottom:4px;">${escapeHtml(liveLabel)}</div>${fmt(d.after)}</div>
            </div>
            ${teacherLine(d)}
          </div>`).join('')}
        ${added.map((d) => `
          <div class="cms-diff-item">
            <div class="cms-diff-path"><span>${escapeHtml(d.k)}</span><span class="cms-diff-kind" data-kind="add">추가</span></div>
            <div class="cms-diff-cols">
              <div class="cms-diff-before"><div class="cms-hint" style="margin-bottom:4px;text-decoration:none;">${escapeHtml(ymLabel(archDoc.yearMonth))}</div>(없음)</div>
              <div class="cms-diff-after"><div class="cms-hint" style="margin-bottom:4px;">${escapeHtml(liveLabel)}</div>${fmt(d.v)}</div>
            </div>
          </div>`).join('')}
        ${removed.map((d) => `
          <div class="cms-diff-item">
            <div class="cms-diff-path"><span>${escapeHtml(d.k)}</span><span class="cms-diff-kind" data-kind="del">삭제</span></div>
            <div class="cms-diff-cols">
              <div class="cms-diff-before"><div class="cms-hint" style="margin-bottom:4px;text-decoration:none;">${escapeHtml(ymLabel(archDoc.yearMonth))}</div>${fmt(d.v)}</div>
              <div class="cms-diff-after"><div class="cms-hint" style="margin-bottom:4px;">${escapeHtml(liveLabel)}</div>(없음)</div>
            </div>
          </div>`).join('')}
        ${metaDiffs.map(([f, label]) => `
          <div class="cms-diff-item">
            <div class="cms-diff-path"><span>${escapeHtml(label)}</span><span class="cms-diff-kind" data-kind="mod">변경</span></div>
            <div class="cms-diff-cols">
              <div class="cms-diff-before">${escapeHtml(archDoc?.[f] || '(비어 있음)')}</div>
              <div class="cms-diff-after">${escapeHtml(liveDoc?.[f] || '(비어 있음)')}</div>
            </div>
          </div>`).join('')}
      `;

    overlay.hidden = false;
    const close = () => {
      overlay.hidden = true;
      titleEl.textContent = prevTitle;
      pubBtn.hidden = false;
    };
    document.getElementById('closeDiffModalBtn').onclick = close;
    document.getElementById('closeDiffModalFooterBtn').onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay) close(); };
  }

  function bindArchiveControls(ws) {
    ws.querySelectorAll('[data-arc-year]').forEach((btn) => {
      btn.onclick = () => {
        schArc.year = Number(btn.dataset.arcYear);
        renderActiveWorkspace();
      };
    });
    const addYearBtn = ws.querySelector('#btnArcAddYear');
    if (addYearBtn) {
      addYearBtn.onclick = () => {
        const years = getArchiveYears();
        const next = Math.max(...years, ARCHIVE_BASE_YEAR) + 1;
        schArc.extraYears.push(next);
        try { localStorage.setItem('daramArchiveYears', JSON.stringify(schArc.extraYears)); } catch {}
        schArc.year = next;
        renderActiveWorkspace();
        showToast(`${next}년 탭이 추가되었습니다.`);
      };
    }
    ws.querySelectorAll('[data-arc-ym]').forEach((btn) => {
      btn.onclick = () => handleArchiveChipClick(btn.dataset.arcYm);
    });
    const newBtn = ws.querySelector('#btnArcNewMonth');
    if (newBtn) {
      newBtn.onclick = async () => {
        const ym = await openYearMonthPrompt({
          title: '새 월 시간표 만들기',
          message: '현재 편집 중인 시간표를 복제하여 선택한 연·월의 새 시간표를 만듭니다. 공개하기 전까지 홈페이지에는 반영되지 않습니다.',
          defaultYm: suggestNewYearMonth(),
          confirmText: '새 월 만들기'
        });
        if (ym) cloneIntoActiveEditor(state.workingData, ym);
      };
    }

    if (!isArchiveViewMode()) return;
    const doc = schArc.viewDoc;
    ws.querySelector('#btnArcBack').onclick = async () => {
      if (schArc.archiveDirty) {
        const ok = await openConfirmModal({
          title: '보관본 미저장 변경사항',
          message: '보관본에 저장하지 않은 수정 내용이 있습니다. 저장하지 않고 현재 편집본으로 돌아가시겠습니까?',
          confirmText: '돌아가기',
          danger: true
        });
        if (!ok) return;
      }
      exitArchiveView();
      renderActiveWorkspace();
    };
    ws.querySelector('#btnArcCompare').onclick = () => openArchiveCompareModal(doc, state.liveData || {});
    ws.querySelector('#btnArcClone').onclick = async () => {
      const ym = await openYearMonthPrompt({
        title: `${ymLabel(schArc.viewing)} 시간표로 새 월 만들기`,
        message: '이 보관 시간표를 복제하여 현재 편집기로 불러옵니다. 현재 편집기의 미저장 내용은 대체됩니다.',
        defaultYm: suggestNewYearMonth(),
        confirmText: '복제하여 편집기로 불러오기'
      });
      if (!ym) return;
      if (state.isDirty) {
        const ok = await openConfirmModal({
          title: '현재 편집본 대체',
          message: '현재 편집기에 저장하지 않은 변경사항이 있습니다. 보관 시간표로 대체하시겠습니까?',
          confirmText: '대체하기',
          danger: true
        });
        if (!ok) return;
      }
      cloneIntoActiveEditor(doc, ym);
    };
    ws.querySelector('#btnArcPng').onclick = async () => {
      try {
        showToast(`${ymLabel(schArc.viewing)} 시간표 이미지를 생성하고 있습니다...`);
        await window.exportDhyanaTimetablePng(doc);
      } catch (err) {
        showToast(err?.message || '이미지 생성 중 오류가 발생했습니다.', 'error');
      }
    };
    ws.querySelector('#chkArcUnlock').onchange = async (e) => {
      if (e.target.checked) {
        const ok = await openConfirmModal({
          title: '과거 기록 수정 잠금 해제',
          message: `${ymLabel(schArc.viewing)} 보관 시간표의 오탈자나 월 메모를 수정할 수 있습니다.\n저장 시 이 월의 보관본에만 반영되며, 홈페이지 공개본(live)은 변경되지 않습니다.`,
          confirmText: '잠금 해제'
        });
        if (!ok) {
          e.target.checked = false;
          return;
        }
        schArc.unlocked = true;
      } else {
        schArc.unlocked = false;
      }
      renderActiveWorkspace();
    };
    const saveBtn = ws.querySelector('#btnArcSave');
    if (saveBtn) {
      saveBtn.onclick = async () => {
        saveBtn.disabled = true;
        try {
          const res = await cmsFetch('/api/admin/schedule-archive-save', {
            method: 'POST',
            body: { yearMonth: schArc.viewing, data: doc }
          });
          schArc.viewDoc = res.doc || doc;
          ensureStructuredSchedule(schArc.viewDoc);
          schArc.items = Array.isArray(res.items) ? res.items : schArc.items;
          schArc.archiveDirty = false;
          renderActiveWorkspace();
          showToast(`${ymLabel(schArc.viewing)} 보관본이 저장되었습니다. (홈페이지 공개본 변경 없음)`);
        } catch (err) {
          saveBtn.disabled = false;
          showToast(err.message, 'error');
        }
      };
    }
    const delBtn = ws.querySelector('#btnArcDelete');
    if (delBtn) {
      delBtn.onclick = async () => {
        const ok = await openConfirmModal({
          title: '보관 시간표 삭제',
          message: `${ymLabel(schArc.viewing)} 보관 시간표를 영구 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`,
          confirmText: '영구 삭제',
          danger: true
        });
        if (!ok) return;
        try {
          const res = await cmsFetch(`/api/admin/schedule-archive?ym=${encodeURIComponent(schArc.viewing)}`, { method: 'DELETE' });
          schArc.items = Array.isArray(res.items) ? res.items : schArc.items.filter((x) => x.yearMonth !== schArc.viewing);
          const label = ymLabel(schArc.viewing);
          exitArchiveView();
          renderActiveWorkspace();
          showToast(`${label} 보관 시간표가 삭제되었습니다.`);
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    }
  }

  // ---------- Design Studio ----------
  function studioApi() {
    return window.DhyanaTimetableStyles || null;
  }

  function ensureStudioStyle(sch) {
    const api = studioApi();
    if (!api) return null;
    const key = `${isArchiveViewMode() ? `arc:${schArc.viewing}` : 'editor'}`;
    if (!schStudio.style || schStudio.styleSourceKey !== key) {
      schStudio.style = deepClone(api.normalize(sch.exportStyle || api.DEFAULT_STYLE));
      schStudio.styleSourceKey = key;
      schStudio.aiResult = null;
    }
    return schStudio.style;
  }

  async function loadStylePresets() {
    if (schStudio.presetsLoaded) return;
    schStudio.presetsLoaded = true;
    try {
      const res = await cmsFetch('/api/admin/schedule-styles');
      schStudio.presets = Array.isArray(res.items) ? res.items : [];
      const listEl = document.getElementById('dsPresetList');
      if (listEl) listEl.innerHTML = renderPresetListHtml();
      bindPresetList(document.getElementById('cmsWorkspace'));
    } catch {
      // Non-fatal
    }
  }

  function renderPresetListHtml() {
    const api = studioApi();
    const builtins = api ? api.BUILTIN_PRESETS : [];
    const row = (p, isBuiltin) => `
      <div class="cms-ds-preset">
        <span style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span style="display:inline-flex;">
            ${['bg', 'ink', 'accent', 'weekendAccent'].map((k) => `<span style="width:12px;height:12px;background:${escapeHtml(p.style?.colors?.[k] || '#FFFFFF')};border:1px solid #D6D3CB;"></span>`).join('')}
          </span>
          <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</strong>
          ${isBuiltin ? '<span class="cms-hint">기본</span>' : ''}
        </span>
        <span class="cms-row-gap">
          <button type="button" class="cms-tt-mini-btn" data-ds-load="${escapeHtml(p.id)}">불러오기</button>
          ${isBuiltin ? '' : `<button type="button" class="cms-tt-mini-btn is-del" data-ds-del="${escapeHtml(p.id)}">삭제</button>`}
        </span>
      </div>`;
    return [...builtins.map((p) => row(p, true)), ...schStudio.presets.map((p) => row(p, false))].join('');
  }

  function bindPresetList(root) {
    if (!root) return;
    const api = studioApi();
    root.querySelectorAll('[data-ds-load]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.dsLoad;
        const p = (api?.BUILTIN_PRESETS || []).find((x) => x.id === id) || schStudio.presets.find((x) => x.id === id);
        if (!p) return;
        schStudio.style = deepClone(api.normalize(p.style));
        schStudio.aiResult = null;
        renderActiveWorkspace();
        showToast(`"${p.name}" 디자인을 불러왔습니다. [시간표에 디자인 적용]을 눌러 저장 대상에 반영하세요.`);
      };
    });
    root.querySelectorAll('[data-ds-del]').forEach((btn) => {
      btn.onclick = async () => {
        const p = schStudio.presets.find((x) => x.id === btn.dataset.dsDel);
        const ok = await openConfirmModal({ title: '디자인 프리셋 삭제', message: `"${p?.name || ''}" 프리셋을 삭제하시겠습니까?`, confirmText: '삭제', danger: true });
        if (!ok) return;
        try {
          const res = await cmsFetch('/api/admin/schedule-styles', { method: 'POST', body: { op: 'delete', id: btn.dataset.dsDel } });
          schStudio.presets = Array.isArray(res.items) ? res.items : [];
          renderActiveWorkspace();
          showToast('프리셋이 삭제되었습니다.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });
  }

  function scheduleStudioPreview() {
    clearTimeout(schStudio.previewTimer);
    schStudio.previewTimer = setTimeout(renderStudioPreview, 90);
  }

  async function renderStudioPreview() {
    const box = document.getElementById('dsPreviewCanvas');
    const sch = getScheduleDoc();
    if (!box || !sch || typeof window.renderDhyanaTimetableCanvas !== 'function') return;
    const seq = ++schStudio.previewSeq;
    try {
      const canvas = await window.renderDhyanaTimetableCanvas(sch, schStudio.style);
      if (seq !== schStudio.previewSeq || !canvas) return;
      box.innerHTML = '';
      box.appendChild(canvas);
      const info = document.getElementById('dsPreviewInfo');
      if (info) info.textContent = `${Math.round(canvas.width)} × ${Math.round(canvas.height)}px · 2x 레티나 · ${studioApi()?.buildFileName(sch) || ''}`;
    } catch (err) {
      box.innerHTML = `<div class="cms-empty">${escapeHtml(err.message || '미리보기를 생성하지 못했습니다.')}</div>`;
    }
  }

  // Local Canvas palette extraction fallback (no AI)
  async function extractPaletteFromImage(dataUrl) {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
      el.src = dataUrl;
    });
    const size = 72;
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const cx = cv.getContext('2d');
    cx.drawImage(img, 0, 0, size, size);
    const px = cx.getImageData(0, 0, size, size).data;
    const buckets = new Map();
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 128) continue;
      const r = px[i] >> 4;
      const g = px[i + 1] >> 4;
      const b = px[i + 2] >> 4;
      const k = (r << 8) | (g << 4) | b;
      const e = buckets.get(k) || { n: 0, r: 0, g: 0, b: 0 };
      e.n++; e.r += px[i]; e.g += px[i + 1]; e.b += px[i + 2];
      buckets.set(k, e);
    }
    const colors = Array.from(buckets.values()).map((e) => {
      const r = e.r / e.n, g = e.g / e.n, b = e.b / e.n;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      return { n: e.n, r, g, b, lum: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, sat: max === 0 ? 0 : (max - min) / max };
    }).sort((a, b) => b.n - a.n);
    const toHex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
    const mix = (c, t, w) => ({ r: c.r + (t.r - c.r) * w, g: c.g + (t.g - c.g) * w, b: c.b + (t.b - c.b) * w });
    const white = { r: 255, g: 255, b: 255 };
    const black = { r: 0, g: 0, b: 0 };
    const bg = colors[0] || { r: 239, g: 236, b: 228, lum: 0.92 };
    const isDarkBg = bg.lum < 0.45;
    const contrasty = colors.filter((c) => Math.abs(c.lum - bg.lum) > 0.45);
    const ink = (isDarkBg ? contrasty.sort((a, b) => b.lum - a.lum)[0] : contrasty.sort((a, b) => a.lum - b.lum)[0]) || (isDarkBg ? white : { r: 40, g: 40, b: 38 });
    const vivid = colors.filter((c) => c.sat > 0.25 && c.n > 3 && Math.abs(c.lum - bg.lum) > 0.18).sort((a, b) => b.sat * Math.sqrt(b.n) - a.sat * Math.sqrt(a.n));
    const accent = vivid[0] || { r: 164, g: 113, b: 97 };
    const accent2 = vivid.find((c) => Math.abs(c.r - accent.r) + Math.abs(c.g - accent.g) + Math.abs(c.b - accent.b) > 90) || { r: 58, g: 107, b: 98 };
    return {
      bg: toHex(bg),
      bgAlt: toHex(mix(bg, isDarkBg ? white : black, 0.06)),
      ink: toHex(ink),
      sub: toHex(mix(ink, bg, 0.35)),
      accent: toHex(accent),
      line: toHex(mix(accent, bg, 0.35)),
      cardBg: toHex(mix(bg, isDarkBg ? black : white, 0.45)),
      weekendAccent: toHex(accent2),
      aura1: toHex(mix(accent, white, 0.35)),
      aura2: toHex(mix(accent2, white, 0.35))
    };
  }

  async function handleStudioReferenceUpload(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('JPG, PNG, WEBP 이미지만 첨부할 수 있습니다.', 'error');
      return;
    }
    const api = studioApi();
    try {
      const optimized = await optimizeImageFile(file, 1400);
      const dataUrl = `data:${optimized.mime};base64,${optimized.base64}`;
      if (optimized.base64.length * 0.75 > 4 * 1024 * 1024) throw new Error('분석용 이미지는 4MB 이하여야 합니다.');
      schStudio.refUpload = { ...optimized, dataUrl, mediaUrl: '' };
      schStudio.aiLoading = true;
      schStudio.aiResult = null;
      renderActiveWorkspace();

      const hint = document.getElementById('dsAiHint')?.value || '';
      let res = null;
      try {
        res = await cmsFetch('/api/admin/analyze-timetable-style', {
          method: 'POST',
          body: { imageBase64: optimized.base64, mimeType: optimized.mime, hint }
        });
      } catch (err) {
        res = { ok: false, fallbackSuggested: true, message: err.message };
      }

      if (res && res.ok && res.style) {
        const keepImage = schStudio.style?.bgMode === 'image' ? { bgMode: 'image', bgImageUrl: schStudio.style.bgImageUrl, bgOverlayOpacity: schStudio.style.bgOverlayOpacity } : {};
        schStudio.style = deepClone(api.normalize({ ...res.style, ...keepImage }));
        schStudio.aiResult = { mode: 'ai', model: res.model, summary: res.style.analysisSummary || 'AI가 참고 이미지의 색상·질감·서체·레이아웃을 분석해 디자인을 구성했습니다.' };
      } else {
        const colors = await extractPaletteFromImage(dataUrl);
        schStudio.style = deepClone(api.normalize({ ...schStudio.style, colors, name: '참고 이미지 색상 추출' }));
        schStudio.aiResult = { mode: 'fallback', summary: `${res?.message || 'AI 분석을 사용할 수 없습니다.'} 참고 이미지의 대표 색상 10가지를 브라우저에서 직접 추출해 적용했습니다.` };
      }
    } catch (err) {
      showToast(err.message || '참고 이미지를 처리하지 못했습니다.', 'error');
    } finally {
      schStudio.aiLoading = false;
      renderActiveWorkspace();
    }
  }

  function renderStudioHtml(sch, readOnly) {
    const api = studioApi();
    if (!api) {
      return `<div class="cms-panel"><div class="cms-panel-body"><div class="cms-empty">시간표 렌더러(timetable-export.js)를 불러오지 못했습니다.</div></div></div>`;
    }
    const st = ensureStudioStyle(sch);
    const seg = (field, options, current) => `
      <div class="cms-ds-seg" data-ds-seg="${field}">
        ${options.map(([v, l]) => `<button type="button" data-v="${v}" class="${current === v ? 'is-active' : ''}">${escapeHtml(l)}</button>`).join('')}
      </div>`;
    const COLOR_LABELS = [
      ['bg', '배경'], ['bgAlt', '보조 배경'], ['ink', '본문 잉크'], ['sub', '보조 글씨'], ['accent', '강조(시간)'],
      ['line', '구분선'], ['cardBg', '칸·카드'], ['weekendAccent', '주말 강조'], ['aura1', '오라 1'], ['aura2', '오라 2']
    ];
    const notes = sch.calendarNotes && typeof sch.calendarNotes === 'object' ? sch.calendarNotes : {};
    const noteEntries = Object.entries(notes).sort((a, b) => a[0].localeCompare(b[0]));
    const ai = schStudio.aiResult;
    const ref = schStudio.refUpload;
    const isApplied = JSON.stringify(api.normalize(sch.exportStyle || api.DEFAULT_STYLE)) === JSON.stringify(api.normalize(st));

    return `
      <div class="cms-panel" id="dsPanel">
        <div class="cms-panel-header">
          <div>
            <h2 class="cms-panel-title cms-inline-icon">${icon('sparkle')}<span>4. 시간표 다운로드 디자인 스튜디오</span></h2>
            <p class="cms-hint" style="margin-top:4px;">참고할 달력·시간표 이미지를 첨부하면 AI가 색상·질감·서체·레이아웃을 분석합니다. 적용한 디자인은 관리자·홈페이지 시간표 다운로드에 동일하게 사용됩니다.</p>
          </div>
          <div class="cms-row-gap" style="flex-wrap:wrap;">
            <span class="cms-hint">${isApplied ? '현재 적용된 디자인' : '미적용 변경 있음'} · <strong>${escapeHtml(st.name)}</strong></span>
            <button type="button" id="dsToggle" class="cms-btn cms-btn-outline cms-btn-sm">${icon(schStudio.open ? 'up' : 'down')}<span>${schStudio.open ? '스튜디오 닫기' : '스튜디오 열기'}</span></button>
          </div>
        </div>
        ${
          !schStudio.open
            ? ''
            : `
        <div class="cms-panel-body">
          <div class="cms-ds-layout">
            <div class="cms-ds-controls">
              <div class="cms-ds-group">
                <div class="cms-ds-group-title">참고 이미지 · AI 디자인 분석</div>
                <input type="text" id="dsAiHint" class="cms-input" placeholder="요청 메모 (선택) 예: 따뜻한 베이지 톤, 미니멀하게" />
                <label class="cms-btn cms-btn-outline cms-btn-sm" style="justify-content:center;cursor:pointer;">
                  ${icon('upload')}<span>${ref ? '다른 참고 이미지 첨부' : '달력·시간표 참고 이미지 첨부'}</span>
                  <input type="file" id="dsRefFile" accept="image/jpeg,image/png,image/webp" hidden />
                </label>
                ${schStudio.aiLoading ? `<div class="cms-ds-loading"><span class="cms-ds-spinner"></span><span>AI가 참고 이미지 디자인을 분석하고 있습니다…</span></div>` : ''}
                ${
                  ai
                    ? `<div class="cms-ds-ai ${ai.mode === 'fallback' ? 'is-fallback' : ''}"><span class="cms-ds-ai-badge">${ai.mode === 'ai' ? 'AI 분석' : '색상 추출'}</span>${escapeHtml(ai.summary)}</div>`
                    : ''
                }
                ${
                  ref
                    ? `<div style="display:flex;gap:10px;align-items:center;">
                        <img src="${ref.dataUrl}" alt="참고 이미지" style="width:64px;height:64px;object-fit:cover;border:1px solid #DDDAD2;" />
                        <button type="button" id="dsUseAsBg" class="cms-btn cms-btn-outline cms-btn-sm">${icon('layers')}<span>이 이미지를 배경 스킨으로 사용</span></button>
                      </div>`
                    : ''
                }
              </div>

              <div class="cms-ds-group">
                <div class="cms-ds-group-title">레이아웃</div>
                ${seg('layout', [['editorial', '에디토리얼 주간형'], ['grid', '모던 그리드 표형'], ['monthly-calendar', '월간 달력형']], st.layout)}
                ${
                  st.layout === 'monthly-calendar'
                    ? `<div style="display:flex;align-items:center;gap:8px;"><span class="cms-hint">주 시작</span>${seg('weekStart', [['sun', '일요일'], ['mon', '월요일']], st.weekStart)}</div>
                       <p class="cms-hint" style="margin:0;">${isValidYm(sch.yearMonth) ? `${escapeHtml(ymLabel(sch.yearMonth))} 실제 달력으로 생성됩니다.` : '적용 연·월이 지정되지 않아 2027년 1월 기준으로 생성됩니다. 1번 섹션에서 연도를 선택해 주세요.'}</p>`
                    : ''
                }
              </div>

              ${
                st.layout === 'monthly-calendar'
                  ? `
              <div class="cms-ds-group">
                <div class="cms-ds-group-title">날짜별 메모 · 휴강 안내 (calendarNotes)</div>
                <p class="cms-hint" style="margin:0;">"휴강·휴무·휴관"이 포함되면 해당 날짜의 수업이 숨겨지고 강조 표시됩니다.</p>
                <div id="dsNotesList" style="display:flex;flex-direction:column;gap:6px;">
                  ${noteEntries.map(([d, t], i) => `
                    <div class="cms-ds-notes-row">
                      <input type="date" class="cms-input cms-tabular" data-note-date="${i}" value="${escapeHtml(d)}" ${readOnly ? 'disabled' : ''} />
                      <input type="text" class="cms-input" data-note-text="${i}" value="${escapeHtml(t)}" maxlength="40" placeholder="예: 신정 휴강" ${readOnly ? 'disabled' : ''} />
                      <button type="button" class="cms-tt-mini-btn is-del" data-note-del="${escapeHtml(d)}" ${readOnly ? 'disabled' : ''}>삭제</button>
                    </div>`).join('') || '<p class="cms-hint" style="margin:0;">등록된 날짜 메모가 없습니다.</p>'}
                </div>
                <button type="button" id="dsNoteAdd" class="cms-btn cms-btn-outline cms-btn-sm" ${readOnly ? 'disabled' : ''}>${icon('plus')}<span>날짜 메모 추가</span></button>
              </div>`
                  : ''
              }

              <div class="cms-ds-group">
                <div class="cms-ds-group-title">배경 질감</div>
                ${seg('bgMode', [['solid', '단색'], ['hanji', '한지'], ['linen', '린넨'], ['gradient', '그라데이션'], ['image', '이미지']], st.bgMode)}
                ${
                  st.bgMode === 'image'
                    ? `<div class="cms-field" style="margin:0;">
                        <label class="cms-label">배경 이미지 URL</label>
                        <div class="cms-row-gap">
                          <input type="text" id="dsBgUrl" class="cms-input" value="${escapeHtml(st.bgImageUrl)}" placeholder="/api/media-file/... 또는 https://" />
                          <button type="button" id="dsPickBg" class="cms-btn cms-btn-outline cms-btn-sm">${icon('folder')}<span>미디어</span></button>
                        </div>
                      </div>
                      <div class="cms-field" style="margin:0;">
                        <label class="cms-label" for="dsOverlay">가독성 오버레이 <span id="dsOverlayVal" class="cms-tabular">${Math.round(st.bgOverlayOpacity * 100)}%</span></label>
                        <input type="range" id="dsOverlay" min="0" max="0.85" step="0.01" value="${st.bgOverlayOpacity}" style="width:100%;" />
                      </div>`
                    : ''
                }
              </div>

              <div class="cms-ds-group">
                <div class="cms-ds-group-title">컬러 팔레트</div>
                <div class="cms-ds-colors">
                  ${COLOR_LABELS.map(([k, l]) => `
                    <label class="cms-ds-color">
                      <input type="color" data-ds-color="${k}" value="${escapeHtml(st.colors[k])}" />
                      <span>${escapeHtml(l)}</span>
                      <span class="cms-mono cms-hint" data-ds-color-hex="${k}">${escapeHtml(st.colors[k])}</span>
                    </label>`).join('')}
                </div>
              </div>

              <div class="cms-ds-group">
                <div class="cms-ds-group-title">서체 · 헤더</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;">
                  <span class="cms-hint">제목</span>${seg('headerFont', [['serif', '명조'], ['sans', '고딕']], st.typography.headerFont)}
                  <span class="cms-hint">본문</span>${seg('bodyFont', [['sans', '고딕'], ['serif', '명조']], st.typography.bodyFont)}
                  <span class="cms-hint">정렬</span>${seg('headerAlign', [['left', '왼쪽'], ['center', '가운데']], st.typography.headerAlign)}
                </div>
                <label class="cms-toggle">
                  <input type="checkbox" id="dsShowYear" ${st.showYearInHeader ? 'checked' : ''} />
                  <span class="cms-toggle-track"></span>
                  <span>헤더에 연도 표시</span>
                </label>
                <div class="cms-field" style="margin:0;"><label class="cms-label" for="dsSubtitle">헤더 부제</label><input type="text" id="dsSubtitle" class="cms-input" maxlength="60" value="${escapeHtml(st.headerSubtitle)}" /></div>
                <div class="cms-field" style="margin:0;"><label class="cms-label" for="dsQuote">중앙 문구</label><input type="text" id="dsQuote" class="cms-input" maxlength="120" value="${escapeHtml(st.centerQuote)}" /></div>
                <div class="cms-field" style="margin:0;"><label class="cms-label" for="dsFooter">하단 안내 문구</label><input type="text" id="dsFooter" class="cms-input" maxlength="160" value="${escapeHtml(st.footerNote)}" /></div>
                <div class="cms-field" style="margin:0;"><label class="cms-label" for="dsName">디자인 이름</label><input type="text" id="dsName" class="cms-input" maxlength="60" value="${escapeHtml(st.name)}" /></div>
              </div>

              <div class="cms-ds-group">
                <div class="cms-ds-group-title">디자인 프리셋</div>
                <div id="dsPresetList" class="cms-ds-preset-list">${renderPresetListHtml()}</div>
                <button type="button" id="dsPresetSave" class="cms-btn cms-btn-outline cms-btn-sm">${icon('plus')}<span>현재 디자인을 프리셋으로 저장</span></button>
              </div>

              <div class="cms-ds-group">
                <div class="cms-ds-group-title">JSON</div>
                <div class="cms-row-gap" style="flex-wrap:wrap;">
                  <button type="button" id="dsJsonToggle" class="cms-btn cms-btn-outline cms-btn-sm">${icon('hash')}<span>${schStudio.showJson ? 'JSON 편집 닫기' : 'JSON 보기 · 편집'}</span></button>
                  <button type="button" id="dsJsonCopy" class="cms-btn cms-btn-outline cms-btn-sm">${icon('copy')}<span>JSON 복사</span></button>
                </div>
                ${
                  schStudio.showJson
                    ? `<textarea id="dsJsonText" class="cms-textarea cms-mono" rows="14" style="font-size:11.5px;">${escapeHtml(JSON.stringify(st, null, 2))}</textarea>
                       <button type="button" id="dsJsonApply" class="cms-btn cms-btn-outline cms-btn-sm">${icon('check')}<span>JSON 가져오기 · 적용</span></button>`
                    : ''
                }
              </div>
            </div>

            <div class="cms-ds-preview">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:13px;">실시간 미리보기</strong>
                <div class="cms-row-gap" style="flex-wrap:wrap;">
                  <button type="button" id="dsTestDownload" class="cms-btn cms-btn-outline cms-btn-sm">${icon('download')}<span>이 디자인으로 테스트 다운로드</span></button>
                  <button type="button" id="dsApply" class="cms-btn cms-btn-primary cms-btn-sm" ${readOnly ? 'disabled title="보관본 수정 잠금을 해제해야 적용할 수 있습니다"' : ''}>${icon('check')}<span>시간표에 디자인 적용</span></button>
                </div>
              </div>
              <div id="dsPreviewCanvas"><div class="cms-skeleton" style="height:420px;"></div></div>
              <p id="dsPreviewInfo" class="cms-hint" style="margin:0;"></p>
            </div>
          </div>
        </div>`
        }
      </div>
    `;
  }

  function bindStudioControls(ws, sch, readOnly) {
    const toggle = ws.querySelector('#dsToggle');
    if (toggle) {
      toggle.onclick = () => {
        schStudio.open = !schStudio.open;
        renderActiveWorkspace();
      };
    }
    if (!schStudio.open || !studioApi()) return;
    const api = studioApi();
    const st = schStudio.style;
    loadStylePresets();

    const refInput = ws.querySelector('#dsRefFile');
    if (refInput) refInput.onchange = (e) => handleStudioReferenceUpload(e.target.files?.[0]);

    const useBg = ws.querySelector('#dsUseAsBg');
    if (useBg) {
      useBg.onclick = async () => {
        const ref = schStudio.refUpload;
        if (!ref) return;
        useBg.disabled = true;
        try {
          if (!ref.mediaUrl) {
            showToast('배경 이미지를 미디어 라이브러리에 업로드하고 있습니다...');
            const res = await cmsFetch('/api/admin/media', {
              method: 'POST',
              body: { name: ref.name, mime: ref.mime, width: ref.width, height: ref.height, base64: ref.base64 }
            });
            ref.mediaUrl = res.media?.url || '';
            state.mediaCache = null;
          }
          if (!ref.mediaUrl) throw new Error('배경 이미지 업로드에 실패했습니다.');
          st.bgMode = 'image';
          st.bgImageUrl = ref.mediaUrl;
          if (!(st.bgOverlayOpacity > 0)) st.bgOverlayOpacity = 0.55;
          renderActiveWorkspace();
          showToast('참고 이미지를 배경 스킨으로 설정했습니다. 오버레이로 가독성을 조절해 주세요.');
        } catch (err) {
          useBg.disabled = false;
          showToast(err.message, 'error');
        }
      };
    }

    ws.querySelectorAll('[data-ds-seg]').forEach((group) => {
      const field = group.dataset.dsSeg;
      group.querySelectorAll('button').forEach((btn) => {
        btn.onclick = () => {
          const v = btn.dataset.v;
          if (['headerFont', 'bodyFont', 'headerAlign'].includes(field)) st.typography[field] = v;
          else st[field] = v;
          renderActiveWorkspace();
        };
      });
    });

    ws.querySelectorAll('[data-ds-color]').forEach((inp) => {
      inp.oninput = () => {
        const k = inp.dataset.dsColor;
        st.colors[k] = inp.value.toUpperCase();
        const hexEl = ws.querySelector(`[data-ds-color-hex="${k}"]`);
        if (hexEl) hexEl.textContent = st.colors[k];
        scheduleStudioPreview();
      };
    });

    const bindText = (id, setter) => {
      const el = ws.querySelector(id);
      if (el) el.oninput = () => { setter(el.value); scheduleStudioPreview(); };
    };
    bindText('#dsSubtitle', (v) => { st.headerSubtitle = v; });
    bindText('#dsQuote', (v) => { st.centerQuote = v; });
    bindText('#dsFooter', (v) => { st.footerNote = v; });
    bindText('#dsName', (v) => { st.name = v; });
    bindText('#dsBgUrl', (v) => { st.bgImageUrl = v.trim(); });
    const showYear = ws.querySelector('#dsShowYear');
    if (showYear) showYear.onchange = () => { st.showYearInHeader = showYear.checked; scheduleStudioPreview(); };
    const overlay = ws.querySelector('#dsOverlay');
    if (overlay) {
      overlay.oninput = () => {
        st.bgOverlayOpacity = Number(overlay.value);
        const v = ws.querySelector('#dsOverlayVal');
        if (v) v.textContent = `${Math.round(st.bgOverlayOpacity * 100)}%`;
        scheduleStudioPreview();
      };
    }
    const pickBg = ws.querySelector('#dsPickBg');
    if (pickBg) {
      pickBg.onclick = () => openMediaPicker({
        onSelect: (url) => {
          st.bgImageUrl = url;
          renderActiveWorkspace();
        }
      });
    }

    // calendarNotes editor (writes to the displayed schedule doc)
    const ensureNotes = () => {
      if (!sch.calendarNotes || typeof sch.calendarNotes !== 'object' || Array.isArray(sch.calendarNotes)) sch.calendarNotes = {};
      return sch.calendarNotes;
    };
    const noteAdd = ws.querySelector('#dsNoteAdd');
    if (noteAdd) {
      noteAdd.onclick = () => {
        const notes = ensureNotes();
        const base = isValidYm(sch.yearMonth) ? sch.yearMonth : '2027-01';
        let day = 1;
        while (notes[`${base}-${String(day).padStart(2, '0')}`] !== undefined && day < 28) day++;
        notes[`${base}-${String(day).padStart(2, '0')}`] = day === 1 && base.endsWith('-01') ? '신정 휴강' : '휴강';
        markScheduleChanged();
        renderActiveWorkspace();
      };
    }
    const entries = () => Object.entries(ensureNotes()).sort((a, b) => a[0].localeCompare(b[0]));
    ws.querySelectorAll('[data-note-date]').forEach((inp) => {
      inp.onchange = () => {
        const list = entries();
        const idx = Number(inp.dataset.noteDate);
        const [oldDate, text] = list[idx] || [];
        if (!oldDate || !/^\d{4}-\d{2}-\d{2}$/.test(inp.value)) return;
        const notes = ensureNotes();
        delete notes[oldDate];
        notes[inp.value] = text;
        markScheduleChanged();
        renderActiveWorkspace();
      };
    });
    ws.querySelectorAll('[data-note-text]').forEach((inp) => {
      inp.oninput = () => {
        const [date] = entries()[Number(inp.dataset.noteText)] || [];
        if (!date) return;
        ensureNotes()[date] = inp.value.slice(0, 40);
        markScheduleChanged();
        scheduleStudioPreview();
      };
    });
    ws.querySelectorAll('[data-note-del]').forEach((btn) => {
      btn.onclick = () => {
        delete ensureNotes()[btn.dataset.noteDel];
        markScheduleChanged();
        renderActiveWorkspace();
      };
    });

    bindPresetList(ws);
    const presetSave = ws.querySelector('#dsPresetSave');
    if (presetSave) {
      presetSave.onclick = async () => {
        presetSave.disabled = true;
        try {
          const res = await cmsFetch('/api/admin/schedule-styles', {
            method: 'POST',
            body: { name: st.name || '맞춤 디자인', style: st }
          });
          schStudio.presets = Array.isArray(res.items) ? res.items : schStudio.presets;
          renderActiveWorkspace();
          showToast(`"${st.name}" 프리셋이 저장되었습니다.`);
        } catch (err) {
          presetSave.disabled = false;
          showToast(err.message, 'error');
        }
      };
    }

    ws.querySelector('#dsJsonToggle').onclick = () => {
      schStudio.showJson = !schStudio.showJson;
      renderActiveWorkspace();
    };
    ws.querySelector('#dsJsonCopy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(st, null, 2));
        showToast('디자인 JSON이 클립보드에 복사되었습니다.');
      } catch {
        showToast('클립보드 복사에 실패했습니다. JSON 편집 창에서 직접 복사해 주세요.', 'error');
      }
    };
    const jsonApply = ws.querySelector('#dsJsonApply');
    if (jsonApply) {
      jsonApply.onclick = () => {
        try {
          const parsed = JSON.parse(ws.querySelector('#dsJsonText').value);
          schStudio.style = deepClone(api.normalize(parsed));
          renderActiveWorkspace();
          showToast('JSON 디자인을 불러왔습니다.');
        } catch {
          showToast('올바른 JSON 형식이 아닙니다.', 'error');
        }
      };
    }

    ws.querySelector('#dsTestDownload').onclick = async () => {
      try {
        showToast('선택한 디자인으로 시간표 이미지를 생성하고 있습니다...');
        await window.exportDhyanaTimetablePng(sch, st);
      } catch (err) {
        showToast(err?.message || '이미지 생성 중 오류가 발생했습니다.', 'error');
      }
    };
    ws.querySelector('#dsApply').onclick = () => {
      if (readOnly) return;
      sch.exportStyle = deepClone(api.normalize(st));
      markScheduleChanged();
      renderActiveWorkspace();
      showToast(
        isArchiveViewMode()
          ? '보관본에 디자인을 적용했습니다. [보관본 저장]을 눌러 저장하세요.'
          : '시간표에 디자인을 적용했습니다. [공개하기] 후 홈페이지 다운로드에도 반영됩니다.'
      );
    };

    scheduleStudioPreview();
  }

  function renderScheduleModule(ws) {
    const sch = getScheduleDoc();
    ensureStructuredSchedule(sch);
    const readOnly = isScheduleReadOnly();
    const inArchive = isArchiveViewMode();
    if (!schArc.loaded && !schArc.loading) {
      loadScheduleArchives().then(() => {
        if (state.activeModuleId === 'schedule') renderActiveWorkspace();
      });
    }

    const curYm = isValidYm(sch.yearMonth) ? ymParts(sch.yearMonth) : null;
    const yearOptions = new Set();
    for (let y = ARCHIVE_BASE_YEAR; y <= Math.max(ARCHIVE_BASE_YEAR + 5, ...getArchiveYears()); y++) yearOptions.add(y);
    getArchiveYears().forEach((y) => yearOptions.add(y));
    if (curYm) yearOptions.add(curYm.year);
    const yearList = Array.from(yearOptions).sort((a, b) => a - b);
    const curMonthNum = curYm ? curYm.month : Number(String(sch.monthLabel || '').match(/\d+/)?.[0] || 12);

    if (!schTeachers.loaded) {
      schTeachers.loaded = true;
      loadScheduleTeachers().then(() => {
        if (state.activeModuleId === 'schedule') renderActiveWorkspace();
      });
    }
    // Teacher filter (counts across weekday + weekend classes of the displayed month)
    const teacherCounts = new Map();
    forEachScheduleClass(sch, (c) => {
      const k = teacherFilterKey(c);
      if (k) teacherCounts.set(k, (teacherCounts.get(k) || 0) + 1);
    });
    const filterOptions = [
      ...schTeachers.items.map((t) => ({ key: `id:${t.id}`, label: `${t.nameKo || t.nameEn || t.id}${t.visible === false ? ' · 비공개' : ''}` })),
      ...Array.from(teacherCounts.keys())
        .filter((k) => k.startsWith('name:'))
        .map((k) => ({ key: k, label: `${k.slice(5)} · 직접 입력` }))
    ];
    if (schTeachers.filter && !filterOptions.some((o) => o.key === schTeachers.filter)) schTeachers.filter = '';
    const filterKey = schTeachers.filter;
    const filterSelectHtml = `
      <label class="cms-tt-teacher-filter" title="선택한 강사의 수업만 강조합니다 (관리자 전용)">
        ${icon('user')}
        <select id="schTeacherFilter" class="cms-select" aria-label="강사별 필터">
          <option value="">전체 강사</option>
          ${filterOptions.map((o) => `<option value="${escapeHtml(o.key)}" ${filterKey === o.key ? 'selected' : ''}>${escapeHtml(o.label)} (${teacherCounts.get(o.key) || 0})</option>`).join('')}
        </select>
      </label>`;

    const matrixBlocksHtml = sch.weekdayMatrix
      .map((block, bIdx) => {
        const isPm = block.period === 'PM';
        const rowClass = isPm ? 'cms-tt-row-pm' : 'cms-tt-row-am';
        const rowsHtml = (block.rows || [])
          .map((row, rIdx) => {
            const cellsHtml = SCHEDULE_DAYS.map((day) => {
              const cell = row.cells?.[day.key];
              if (!cell || !cell.title) {
                return `
                  <button type="button" class="cms-tt-cell is-empty" data-tt-cell="${bIdx}:${rIdx}:${day.key}" title="클릭하여 수업 추가">
                    <span>+ 수업 추가</span>
                  </button>
                `;
              }
              const cat = ['mysore', 'hatha', 'ashtanga', 'alignment', 'weekend'].includes(cell.category) ? cell.category : 'hatha';
              const showTime = row.showExactTime && cell.time;
              const fCls = filterKey ? (teacherFilterKey(cell) === filterKey ? ' is-teacher-match' : ' is-teacher-dim') : '';
              return `
                <button type="button" class="cms-tt-cell${fCls}" data-cat="${cat}" data-tt-cell="${bIdx}:${rIdx}:${day.key}" title="클릭하여 수업 수정">
                  <div class="cms-tt-cell-title">
                    <span class="cms-tt-dot ${cat}"></span>
                    <span>${escapeHtml(cell.title)}</span>
                    ${cell.badge ? `<span class="cms-tt-badge">${escapeHtml(cell.badge)}</span>` : ''}
                  </div>
                  ${
                    showTime || cell.meta
                      ? `<div class="cms-tt-cell-meta">
                          ${showTime ? `<strong class="cms-tt-cell-time cms-tabular">${escapeHtml(cell.time)}</strong>` : ''}
                          ${cell.meta ? `<span>${escapeHtml(cell.meta)}</span>` : ''}
                        </div>`
                      : ''
                  }
                  ${teacherChipHtml(cell)}
                </button>
              `;
            }).join('');

            return `
              <div class="cms-tt-row ${rowClass}">
                <div class="cms-tt-axis">
                  <span class="cms-tt-axis-time cms-tabular">${escapeHtml(row.timeLabel || '')}</span>
                  <span class="cms-tt-axis-sub">${escapeHtml(row.subLabel || '')}</span>
                  <div class="cms-tt-axis-actions">
                    <button type="button" class="cms-tt-mini-btn" data-tt-row-edit="${bIdx}:${rIdx}">시간 수정</button>
                    <button type="button" class="cms-tt-mini-btn is-del" data-tt-row-del="${bIdx}:${rIdx}">삭제</button>
                  </div>
                </div>
                ${cellsHtml}
              </div>
            `;
          })
          .join('');

        return `
          <div class="cms-tt-row-period">
            <span>${escapeHtml(block.periodLabel || block.period)}</span>
            <button type="button" class="cms-tt-mini-btn" data-tt-add-row="${bIdx}">+ ${isPm ? 'PM' : 'AM'} 시간대 행 추가</button>
          </div>
          ${rowsHtml || `<div class="cms-tt-empty-row">등록된 시간대가 없습니다. 우측 상단 버튼으로 행을 추가해 주세요.</div>`}
        `;
      })
      .join('');

    const weekendHtml = sch.weekendSchedule
      .map((day, dIdx) => {
        const list = day.sessions || [];
        const itemsHtml = list
          .map(
            (s, sIdx) => `
          <div class="cms-tt-wk-item${filterKey ? (teacherFilterKey(s) === filterKey ? ' is-teacher-match' : ' is-teacher-dim') : ''}">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="cms-tt-dot weekend"></span>
                <strong class="cms-tabular cms-tt-wk-time">${escapeHtml(s.time || '')}</strong>
                <strong class="cms-tt-wk-title">${escapeHtml(s.title || '')}</strong>
                ${s.badge ? `<span class="cms-tt-badge">${escapeHtml(s.badge)}</span>` : ''}
              </div>
              ${s.meta ? `<p class="cms-tt-wk-meta">${escapeHtml(s.meta)}</p>` : ''}
              ${teacherChipHtml(s) ? `<div class="cms-tt-wk-teacher">${teacherChipHtml(s)}</div>` : ''}
            </div>
            <div class="cms-row-gap">
              <button type="button" class="cms-tt-mini-btn" data-tt-wk-edit="${dIdx}:${sIdx}">수정</button>
              <button type="button" class="cms-tt-mini-btn is-del" data-tt-wk-del="${dIdx}:${sIdx}">삭제</button>
            </div>
          </div>
        `
          )
          .join('');

        return `
          <div class="cms-tt-wk-box">
            <div class="cms-tt-wk-head">
              <div style="display:flex;align-items:baseline;gap:8px;">
                <strong class="cms-tt-wk-day">${escapeHtml(day.fullKr || day.kr)}</strong>
                <span class="cms-tt-wk-en">${escapeHtml(day.key)}</span>
              </div>
              <button type="button" class="cms-tt-mini-btn" data-tt-wk-add="${dIdx}">+ ${escapeHtml(day.kr)}요일 수업 추가</button>
            </div>
            <div class="cms-tt-wk-body">
              ${itemsHtml || `<p class="cms-tt-wk-empty">등록된 주말 수업이 없습니다.</p>`}
            </div>
          </div>
        `;
      })
      .join('');

    const dis = readOnly ? 'disabled' : '';

    ws.innerHTML = `
      ${inArchive ? '' : renderDraftBannerHtml()}
      <div class="cms-stack">
        ${renderArchivePanelHtml()}
        ${renderArchiveBannerHtml()}

        <div class="cms-stack ${readOnly ? 'cms-tt-readonly' : ''}" id="schEditorStack">
        <!-- 1. Year/Month & Hours -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('schedule')}<span>1. 적용 연·월 및 운영시간 설정${inArchive ? ` <span class="cms-hint">(보관본 · ${escapeHtml(ymLabel(schArc.viewing))})</span>` : ''}</span></h2>
            <div class="cms-row-gap" style="flex-wrap:wrap;">
              <label class="cms-toggle" style="margin-right:6px;">
                <input type="checkbox" id="schVisibleChk" ${sch.visible !== false ? 'checked' : ''} ${dis} />
                <span class="cms-toggle-track"></span>
                <span>시간표 공개</span>
              </label>
              <button type="button" id="btnSchExportImage" class="cms-btn cms-btn-primary cms-btn-sm">${icon('download')}<span>시간표 이미지 다운로드</span></button>
            </div>
          </div>
          <div class="cms-panel-body">
            <div class="cms-grid-4">
              <div class="cms-field">
                <label class="cms-label" for="schYearSelect">적용 연도</label>
                <select id="schYearSelect" class="cms-select" ${dis || (inArchive ? 'disabled' : '')}>
                  ${curYm ? '' : '<option value="" selected>연도 미지정 (기존 방식)</option>'}
                  ${yearList.map((y) => `<option value="${y}" ${curYm && curYm.year === y ? 'selected' : ''}>${y}년</option>`).join('')}
                </select>
              </div>
              <div class="cms-field">
                <label class="cms-label" for="schMonthSelect">적용 월</label>
                <select id="schMonthSelect" class="cms-select" ${dis || (inArchive ? 'disabled' : '')}>
                  ${MONTH_NUMS.map((m) => `<option value="${m}" ${curMonthNum === m ? 'selected' : ''}>${m}월</option>`).join('')}
                </select>
              </div>
              <div class="cms-field">
                <label class="cms-label" for="schHoursWd">평일 운영시간</label>
                <input type="text" id="schHoursWd" value="${escapeHtml(sch.hoursWeekday || '')}" placeholder="평일 05:00–22:00" class="cms-input cms-tabular" ${dis} />
              </div>
              <div class="cms-field">
                <label class="cms-label" for="schHoursWe">주말 운영시간</label>
                <input type="text" id="schHoursWe" value="${escapeHtml(sch.hoursWeekend || '')}" placeholder="토·일 06:00–11:00" class="cms-input cms-tabular" ${dis} />
              </div>
            </div>
            <div class="cms-grid-2" style="margin-top:12px;">
              <div class="cms-field">
                <label class="cms-label" for="schHoursNote">보조 안내 문구</label>
                <input type="text" id="schHoursNote" value="${escapeHtml(sch.hoursNote || '')}" placeholder="(일 19:00 주말요가)" class="cms-input" ${dis} />
              </div>
              <div class="cms-field">
                <label class="cms-label" for="schMemo">월 메모 (관리자 전용 · 선택)</label>
                <input type="text" id="schMemo" value="${escapeHtml(sch.memo || '')}" maxlength="300" placeholder="예: 1월 신정 휴강, 새벽 하타 신설" class="cms-input" ${dis} />
              </div>
            </div>
            ${
              !inArchive && !curYm
                ? `<p class="cms-hint" style="margin:10px 0 0;">적용 연도를 지정하면 공개할 때마다 해당 연·월 시간표가 보관함에 영구 저장됩니다.</p>`
                : ''
            }
          </div>
        </div>

        <!-- 2. Weekday Light Studio Matrix Editor -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="cms-panel-title cms-inline-icon">${icon('grid')}<span>2. 평일 시간표 편집</span></h2>
              <p class="cms-hint" style="margin-top:4px;">각 요일 칸을 클릭하면 수업명·시간·배지·카테고리를 바로 수정하거나 비울 수 있습니다. 모바일 화면에도 자동 반영됩니다.</p>
            </div>
            <div class="cms-row-gap" style="flex-wrap:wrap;">
              ${filterSelectHtml}
              <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-tt-add-row="0" ${dis}>${icon('plus')}<span>AM 행 추가</span></button>
              <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-tt-add-row="1" ${dis}>${icon('plus')}<span>PM 행 추가</span></button>
            </div>
          </div>
          <div class="cms-panel-body" style="padding:16px;">
            <div class="cms-tt-board">
              <div class="cms-tt-grid">
                <div class="cms-tt-row cms-tt-row-head">
                  <div class="cms-tt-head-cell">TIME · 평일</div>
                  ${SCHEDULE_DAYS.map((d) => `<div class="cms-tt-head-cell"><span>${d.kr}</span><span class="en">${d.key}</span></div>`).join('')}
                </div>
                ${matrixBlocksHtml}
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Weekend Schedule Editor -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="cms-panel-title cms-inline-icon">${icon('calendar')}<span>3. 주말 · 특강 시간표 편집 (토 · 일)</span></h2>
              <p class="cms-hint" style="margin-top:4px;">주말 오전/저녁 요가 및 월간 특강·키즈요가 일정을 추가·수정할 수 있습니다.</p>
            </div>
          </div>
          <div class="cms-panel-body">
            <div class="cms-tt-weekend-grid">
              ${weekendHtml}
            </div>
          </div>
        </div>
        </div>

        ${renderStudioHtml(sch, readOnly)}
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    bindArchiveControls(ws);
    bindStudioControls(ws, sch, readOnly);

    const tFilter = ws.querySelector('#schTeacherFilter');
    if (tFilter) {
      tFilter.onchange = () => {
        schTeachers.filter = tFilter.value;
        renderActiveWorkspace();
      };
    }

    ws.querySelector('#btnSchExportImage').onclick = async () => {
      try {
        showToast('고해상도 시간표 이미지를 생성하고 있습니다...');
        if (typeof window.exportDhyanaTimetablePng === 'function') {
          await window.exportDhyanaTimetablePng(sch);
        } else {
          await exportEditorialTimetableImage(sch);
        }
        showToast(`${isValidYm(sch.yearMonth) ? ymLabel(sch.yearMonth) : sch.monthLabel || '정규'} 시간표 이미지(.png)가 다운로드되었습니다.`);
      } catch (err) {
        showToast(err?.message || '이미지 생성 중 오류가 발생했습니다.', 'error');
      }
    };

    if (readOnly) return;

    ws.querySelector('#schVisibleChk').onchange = (e) => { sch.visible = e.target.checked; markScheduleChanged(); };
    const yearSel = ws.querySelector('#schYearSelect');
    const monthSel = ws.querySelector('#schMonthSelect');
    const syncYm = () => {
      const m = Number(monthSel.value);
      sch.monthLabel = `${m}월`;
      if (yearSel.value) {
        sch.yearMonth = makeYm(Number(yearSel.value), m);
        schArc.year = Number(yearSel.value);
      } else {
        delete sch.yearMonth;
      }
      markScheduleChanged();
      renderActiveWorkspace();
    };
    if (!inArchive) {
      yearSel.onchange = syncYm;
      monthSel.onchange = syncYm;
    }
    ws.querySelector('#schHoursWd').oninput = (e) => { sch.hoursWeekday = e.target.value; markScheduleChanged(); };
    ws.querySelector('#schHoursWe').oninput = (e) => { sch.hoursWeekend = e.target.value; markScheduleChanged(); };
    ws.querySelector('#schHoursNote').oninput = (e) => { sch.hoursNote = e.target.value; markScheduleChanged(); };
    ws.querySelector('#schMemo').oninput = (e) => { sch.memo = e.target.value.slice(0, 300); markScheduleChanged(); };

    // Weekday cell click -> Edit Drawer
    ws.querySelectorAll('[data-tt-cell]').forEach((btn) => {
      btn.onclick = () => {
        const [bIdx, rIdx, dayKey] = btn.dataset.ttCell.split(':');
        openScheduleCellDrawer(Number(bIdx), Number(rIdx), dayKey);
      };
    });

    // Add AM / PM row
    ws.querySelectorAll('[data-tt-add-row]').forEach((btn) => {
      btn.onclick = () => {
        const bIdx = Number(btn.dataset.ttAddRow);
        const block = sch.weekdayMatrix[bIdx];
        if (!block) return;
        block.rows = block.rows || [];
        block.rows.push({
          timeLabel: block.period === 'PM' ? '18:00' : '08:30',
          subLabel: block.period === 'PM' ? '저녁 추가' : '오전 추가',
          showExactTime: block.period === 'PM',
          cells: { MON: null, TUE: null, WED: null, THU: null, FRI: null }
        });
        markScheduleChanged();
        renderScheduleModule(ws);
        openScheduleRowDrawer(bIdx, block.rows.length - 1);
      };
    });

    // Edit Row Time Axis
    ws.querySelectorAll('[data-tt-row-edit]').forEach((btn) => {
      btn.onclick = () => {
        const [bIdx, rIdx] = btn.dataset.ttRowEdit.split(':').map(Number);
        openScheduleRowDrawer(bIdx, rIdx);
      };
    });

    // Delete Row
    ws.querySelectorAll('[data-tt-row-del]').forEach((btn) => {
      btn.onclick = async () => {
        const [bIdx, rIdx] = btn.dataset.ttRowDel.split(':').map(Number);
        const row = sch.weekdayMatrix[bIdx]?.rows?.[rIdx];
        const ok = await openConfirmModal({
          title: '시간대 행 삭제',
          message: `"${row?.timeLabel || ''} (${row?.subLabel || ''})" 시간대 행을 삭제하시겠습니까?`,
          confirmText: '삭제',
          danger: true
        });
        if (!ok) return;
        sch.weekdayMatrix[bIdx].rows.splice(rIdx, 1);
        markScheduleChanged();
        renderScheduleModule(ws);
      };
    });

    // Weekend Add / Edit / Delete
    ws.querySelectorAll('[data-tt-wk-add]').forEach((btn) => {
      btn.onclick = () => openWeekendSessionDrawer(Number(btn.dataset.ttWkAdd), -1);
    });
    ws.querySelectorAll('[data-tt-wk-edit]').forEach((btn) => {
      const [dIdx, sIdx] = btn.dataset.ttWkEdit.split(':').map(Number);
      btn.onclick = () => openWeekendSessionDrawer(dIdx, sIdx);
    });
    ws.querySelectorAll('[data-tt-wk-del]').forEach((btn) => {
      btn.onclick = async () => {
        const [dIdx, sIdx] = btn.dataset.ttWkDel.split(':').map(Number);
        const s = sch.weekendSchedule[dIdx]?.sessions?.[sIdx];
        const ok = await openConfirmModal({
          title: '주말 수업 삭제',
          message: `"${s?.time || ''} ${s?.title || ''}" 수업을 삭제하시겠습니까?`,
          confirmText: '삭제',
          danger: true
        });
        if (!ok) return;
        sch.weekendSchedule[dIdx].sessions.splice(sIdx, 1);
        markScheduleChanged();
        renderScheduleModule(ws);
      };
    });
  }

  // Editorial Warm Paper-Texture Timetable PNG Generator (Matches 12월 Studio Reference)
  async function exportEditorialTimetableImage(sch) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }

    const amBlock = (sch.weekdayMatrix || []).find((b) => b.period === 'AM') || { rows: [] };
    const pmBlock = (sch.weekdayMatrix || []).find((b) => b.period === 'PM') || { rows: [] };
    const amRows = amBlock.rows || [];
    const pmRows = pmBlock.rows || [];

    const sat = (sch.weekendSchedule || []).find((d) => d.key === 'SAT') || { sessions: [] };
    const sun = (sch.weekendSchedule || []).find((d) => d.key === 'SUN') || { sessions: [] };
    const splitAmPm = (sessions) => {
      const am = [];
      const pm = [];
      (sessions || []).forEach((s) => {
        const hr = parseInt(String(s.time || '0').split(':')[0], 10);
        if (hr < 13) am.push(s);
        else pm.push(s);
      });
      return { am, pm };
    };
    const satSplit = splitAmPm(sat.sessions);
    const sunSplit = splitAmPm(sun.sessions);

    const W = 1200;
    const amRowH = 108;
    const pmRowH = 152;
    const amSectionH = Math.max(3, amRows.length) * amRowH;
    const pmSectionH = Math.max(2, pmRows.length) * pmRowH;
    const H = Math.max(1320, 336 + amSectionH + 178 + 96 + pmSectionH + 92);

    const scale = 2; // Crisp 2x retina output
    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 1. Warm Hanji / Linen Textured Paper Background (#EFECE4)
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(0, 0, W, H);

    // Organic fine paper grain & linen fibers
    let seed = 19202026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 9500; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const r = 0.4 + rand() * 1.25;
      const dark = rand() > 0.44;
      ctx.fillStyle = dark ? 'rgba(128, 118, 102, 0.06)' : 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(x, y, r, r);
    }

    const C_INK = '#3A4A40';      // Deep sage-charcoal
    const C_SUB = '#5A635C';      // Muted sage-gray
    const C_TERRA = '#A47161';    // Warm terracotta accent
    const C_LINE = '#B4887A';     // Terracotta divider rule
    const SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    const SERIF = '"Noto Serif KR", Georgia, "Batang", serif';

    // 2. Top Editorial Header ("12월  디야나요가 정규수련")
    const monthText = String(sch.monthLabel || '12월').trim();
    const numMatch = monthText.match(/^(\d+)(.*)$/);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    let cursorX = 86;
    const headerY = 176;

    if (numMatch) {
      ctx.save();
      ctx.fillStyle = C_INK;
      ctx.font = `400 116px ${SERIF}`;
      ctx.translate(cursorX, headerY);
      ctx.scale(0.88, 1);
      ctx.fillText(numMatch[1], 0, 0);
      const numW = ctx.measureText(numMatch[1]).width * 0.88;
      ctx.restore();
      cursorX += numW - 2;

      if (numMatch[2]) {
        ctx.fillStyle = C_INK;
        ctx.font = `500 88px ${SERIF}`;
        ctx.fillText(numMatch[2], cursorX, headerY - 2);
        cursorX += ctx.measureText(numMatch[2]).width + 18;
      }
    } else {
      ctx.fillStyle = C_INK;
      ctx.font = `500 88px ${SERIF}`;
      ctx.fillText(monthText, cursorX, headerY);
      cursorX += ctx.measureText(monthText).width + 18;
    }

    ctx.fillStyle = C_SUB;
    ctx.font = `500 26px ${SANS}`;
    ctx.fillText('디야나요가 정규수련', cursorX, headerY - 4);

    // Column X coordinates: [TIME, MON, TUE, WED, THU, FRI, SAT, SUN]
    const padL = 62;
    const padR = 54;
    const timeColX = padL;
    const dayStartX = 174;
    const dayColW = (W - padR - dayStartX) / 7;
    const dayCenterX = (i) => dayStartX + dayColW * (i + 0.5);
    const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];
    const weekdayKeys = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

    const drawBandHeader = (label, y) => {
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = C_INK;
      ctx.font = `700 24px ${SANS}`;
      ctx.fillText(label, timeColX, y);

      ctx.textAlign = 'center';
      ctx.fillStyle = C_SUB;
      ctx.font = `500 23px ${SANS}`;
      dayLabels.forEach((d, idx) => {
        ctx.fillText(d, dayCenterX(idx), y);
      });

      ctx.strokeStyle = C_LINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dayStartX - 42, y + 32);
      ctx.lineTo(W - padR, y + 32);
      ctx.stroke();
    };

    const drawCenteredText = (text, x, y, font, color, maxW = dayColW - 10) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = font;
      ctx.fillStyle = color;
      if (maxW) ctx.fillText(text, x, y, maxW);
      else ctx.fillText(text, x, y);
    };

    const drawPastelAura = (cx, cy, rx, ry, innerColor, outerColor) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(0.68, outerColor);
      grad.addColorStop(1, 'rgba(239, 236, 228, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const formatShortTime = (t) => String(t || '').replace(/^0(\d:)/, '$1');
    const cleanSlash = (s) => String(s || '').replace(/\s*\/\s*/g, '/').trim();

    // 3. AM Section
    const amHeaderY = 264;
    drawBandHeader('AM', amHeaderY);

    const amStartY = amHeaderY + 80;
    amRows.forEach((row, rIdx) => {
      const cy = amStartY + rIdx * amRowH;
      const primaryTime = formatShortTime(String(row.timeLabel || '').split('/')[0].trim());

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C_TERRA;
      ctx.font = `700 22px ${SANS}`;
      ctx.fillText(primaryTime, timeColX - 4, cy);

      weekdayKeys.forEach((key, dIdx) => {
        const cx = dayCenterX(dIdx);
        const cell = row.cells?.[key];
        if (!cell || !cell.title) {
          drawCenteredText('-', cx, cy, `500 22px ${SANS}`, C_SUB);
          return;
        }
        const subText = cleanSlash([cell.badge, cell.meta].filter(Boolean).join(' · '));
        const isAccent = String(cell.meta || '').toUpperCase().includes('ABHY');
        if (isAccent) {
          drawCenteredText(cell.meta || cell.title, cx, cy - 2, `700 23px ${SANS}`, C_TERRA);
          drawCenteredText(cell.title, cx, cy + 26, `600 17px ${SANS}`, C_SUB);
        } else {
          drawCenteredText(cell.title, cx, cy - (subText ? 4 : 0), `700 23px ${SANS}`, C_INK);
          if (subText) {
            drawCenteredText(subText, cx, cy + 25, `600 17px ${SANS}`, C_SUB);
          }
        }
      });
    });

    // Weekend AM (SAT & SUN): merge identical regular morning class across 토·일 center just like reference!
    const satAm0 = satSplit.am[0];
    const sunAm0 = sunSplit.am[0];
    const sharedMorning =
      satAm0 &&
      sunAm0 &&
      formatShortTime(satAm0.time) === formatShortTime(sunAm0.time) &&
      satAm0.title === sunAm0.title;

    if (sharedMorning) {
      const midX = (dayCenterX(5) + dayCenterX(6)) / 2;
      const cy = amStartY + 8;
      drawCenteredText(formatShortTime(satAm0.time), midX, cy, `700 21px ${SANS}`, C_TERRA, dayColW * 1.9);
      drawCenteredText(satAm0.title, midX, cy + 32, `700 23px ${SANS}`, C_INK, dayColW * 1.9);
      const rotMeta = String(satAm0.meta || '').replace(/^매주\s*/, '').trim();
      if (rotMeta) {
        drawCenteredText(rotMeta, midX, cy + 59, `500 16px ${SANS}`, C_SUB, dayColW * 1.9);
      }

      // Render remaining SAT/SUN AM special workshops/kids classes with soft watercolor pastel aura
      const specials = [
        ...satSplit.am.slice(1).map((s) => ({ s, colIdx: 5 })),
        ...sunSplit.am.slice(1).map((s) => ({ s, colIdx: 6 }))
      ];
      specials.forEach(({ s, colIdx }, idx) => {
        const cx = dayCenterX(colIdx);
        const sy = amStartY + 122 + idx * 124;
        if (idx % 2 === 0) {
          drawPastelAura(cx, sy + 24, 72, 62, 'rgba(246, 179, 148, 0.45)', 'rgba(246, 198, 168, 0.22)');
        } else {
          drawPastelAura(cx, sy + 24, 72, 62, 'rgba(138, 212, 198, 0.48)', 'rgba(162, 222, 208, 0.24)');
        }
        const timeText = formatShortTime(s.time);
        const titleParts = String(s.title || '').split('·').map((x) => x.trim()).filter(Boolean);
        drawCenteredText(timeText, cx, sy - 6, `700 19px ${SANS}`, idx % 2 === 0 ? C_TERRA : '#3A6B62', dayColW);
        if (titleParts.length >= 2) {
          drawCenteredText(titleParts[0], cx, sy + 18, `700 19px ${SANS}`, C_INK, dayColW);
          drawCenteredText(titleParts[1], cx, sy + 42, `700 19px ${SANS}`, C_INK, dayColW);
          if (s.meta) {
            drawCenteredText(s.meta.replace(/\s*·\s*/g, ' '), cx, sy + 64, `500 14px ${SANS}`, C_SUB, dayColW);
          }
        } else {
          drawCenteredText(s.title, cx, sy + 20, `700 20px ${SANS}`, C_INK, dayColW);
          if (s.meta) {
            const metaParts = String(s.meta).split('·').map((x) => x.trim()).filter(Boolean);
            metaParts.slice(0, 2).forEach((mp, mi) => {
              drawCenteredText(mp, cx, sy + 44 + mi * 20, `500 14.5px ${SANS}`, C_SUB, dayColW);
            });
          }
        }
      });
    } else {
      [
        { list: satSplit.am, colIdx: 5 },
        { list: sunSplit.am, colIdx: 6 }
      ].forEach(({ list, colIdx }) => {
        const cx = dayCenterX(colIdx);
        if (!list.length) {
          drawCenteredText('-', cx, amStartY + 34, `500 22px ${SANS}`, C_SUB);
          return;
        }
        list.forEach((s, idx) => {
          const cy = amStartY + 18 + idx * 112;
          drawCenteredText(formatShortTime(s.time), cx, cy, `700 21px ${SANS}`, C_TERRA);
          drawCenteredText(s.title, cx, cy + 31, `700 21px ${SANS}`, C_INK);
          if (s.meta) {
            drawCenteredText(s.meta, cx, cy + 56, `500 15px ${SANS}`, C_SUB);
          }
        });
      });
    }

    // 4. Center Poetic Divider Quote
    const quoteY = amStartY + amSectionH + 74;
    drawCenteredText('몸과 호흡을 길잡이 삼아, 고요 속에 머무는 수련.', W / 2, quoteY, `500 24px ${SANS}`, C_TERRA, W - 120);

    // 5. PM Section
    const pmHeaderY = quoteY + 132;
    drawBandHeader('PM', pmHeaderY);

    const pmStartY = pmHeaderY + 84;
    pmRows.forEach((row, rIdx) => {
      const baseY = pmStartY + rIdx * pmRowH;
      const primaryTime = formatShortTime(String(row.timeLabel || '').split('/')[0].trim());

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C_TERRA;
      ctx.font = `700 22px ${SANS}`;
      ctx.fillText(primaryTime, timeColX - 4, baseY);

      weekdayKeys.forEach((key, dIdx) => {
        const cx = dayCenterX(dIdx);
        const cell = row.cells?.[key];
        if (!cell || !cell.title) {
          drawCenteredText('-', cx, baseY + 6, `500 22px ${SANS}`, C_SUB);
          return;
        }
        const cellTime = formatShortTime(cell.time || primaryTime);
        const isOffset = Boolean(row.showExactTime && cellTime && cellTime !== primaryTime);
        const subText = cleanSlash([cell.badge, cell.meta].filter(Boolean).join(' · '));

        if (isOffset) {
          const oy = baseY + 26;
          drawCenteredText(cellTime, cx, oy, `700 21px ${SANS}`, C_TERRA);
          drawCenteredText(cell.title, cx, oy + 32, `700 23px ${SANS}`, C_INK);
          if (subText) {
            drawCenteredText(subText, cx, oy + 60, `600 17px ${SANS}`, C_SUB);
          }
        } else {
          drawCenteredText(cell.title, cx, baseY - 2, `700 23px ${SANS}`, C_INK);
          if (subText) {
            drawCenteredText(subText, cx, baseY + 27, `600 17px ${SANS}`, C_SUB);
          }
        }
      });
    });

    // Weekend PM (SAT & SUN)
    [
      { list: satSplit.pm, colIdx: 5 },
      { list: sunSplit.pm, colIdx: 6 }
    ].forEach(({ list, colIdx }) => {
      const cx = dayCenterX(colIdx);
      if (!list.length) {
        drawCenteredText('-', cx, pmStartY + 84, `500 22px ${SANS}`, C_SUB);
        return;
      }
      list.forEach((s, idx) => {
        const cy = pmStartY - 2 + idx * 140;
        drawCenteredText(formatShortTime(s.time), cx, cy, `700 21px ${SANS}`, C_TERRA);
        drawCenteredText(s.title, cx, cy + 32, `700 22px ${SANS}`, C_INK);
        if (s.meta) {
          const metaStr = String(s.meta).trim();
          if (metaStr.startsWith('매주 ')) {
            drawCenteredText('매주', cx, cy + 84, `600 19px ${SANS}`, C_INK);
            drawCenteredText(metaStr.replace(/^매주\s*/, ''), cx, cy + 110, `500 16px ${SANS}`, C_SUB);
          } else {
            drawCenteredText(metaStr, cx, cy + 62, `500 16px ${SANS}`, C_SUB);
          }
        }
      });
    });

    // Trigger clean PNG download
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `디야나요가_${monthText}_정규수련_시간표.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function openScheduleCellDrawer(bIdx, rIdx, dayKey) {
    const sch = getScheduleDoc();
    if (isScheduleReadOnly()) return;
    const row = sch.weekdayMatrix?.[bIdx]?.rows?.[rIdx];
    if (!row) return;
    row.cells = row.cells || {};
    const existing = row.cells[dayKey];
    const dayMeta = SCHEDULE_DAYS.find((d) => d.key === dayKey) || { fullKr: dayKey };
    const defaultTime = String(row.timeLabel || '').split('/')[0].trim() || '10:00';

    const overlay = document.getElementById('itemDrawerOverlay');
    const titleEl = document.getElementById('itemDrawerTitle');
    const bodyEl = document.getElementById('itemDrawerBody');
    const footerEl = document.getElementById('itemDrawerFooter');
    const closeBtn = document.getElementById('closeItemDrawerBtn');

    titleEl.textContent = `${dayMeta.fullKr} (${row.timeLabel}) 수업 편집`;
    overlay.hidden = false;
    const close = () => { overlay.hidden = true; };
    closeBtn.onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay) close(); };

    bodyEl.innerHTML = `
      <div class="cms-stack">
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="drTtTitle">수업명 *</label>
            <input type="text" id="drTtTitle" value="${escapeHtml(existing?.title || '')}" placeholder="예: 마이솔, 하타, 아쉬탕가, 인지" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="drTtTime">수업 시작 시간</label>
            <input type="text" id="drTtTime" value="${escapeHtml(existing?.time || defaultTime)}" placeholder="예: 05:20, 19:30" class="cms-input cms-tabular" />
          </div>
        </div>
${teacherFieldHtml(existing)}

        <div class="cms-field">
          <label class="cms-label" for="drTtCat">카테고리 (필터 · 범례 점 색상)</label>
          <select id="drTtCat" class="cms-select">
            ${SCHEDULE_CATEGORIES.map((c) => `<option value="${c.val}" ${(existing?.category || 'hatha') === c.val ? 'selected' : ''}>${escapeHtml(c.label)}</option>`).join('')}
          </select>
        </div>

        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="drTtMeta">보조 설명 (선택)</label>
            <input type="text" id="drTtMeta" value="${escapeHtml(existing?.meta || '')}" placeholder="예: 70분, 정렬 / 균형, ABHYĀSA" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="drTtBadge">강조 배지 (선택)</label>
            <input type="text" id="drTtBadge" value="${escapeHtml(existing?.badge || '')}" placeholder="예: 90분, 70분, NEW" class="cms-input" />
          </div>
        </div>
      </div>
    `;

    footerEl.innerHTML = `
      ${existing ? `<button type="button" id="drTtClear" class="cms-btn cms-btn-danger" style="margin-right:auto;">수업 비우기</button>` : ''}
      <button type="button" id="drTtCancel" class="cms-btn cms-btn-outline">취소</button>
      <button type="button" id="drTtApply" class="cms-btn cms-btn-primary">${icon('check')}<span>수업 적용</span></button>
    `;
    bindTeacherField(bodyEl);

    footerEl.querySelector('#drTtCancel').onclick = close;
    const clearBtn = footerEl.querySelector('#drTtClear');
    if (clearBtn) {
      clearBtn.onclick = () => {
        row.cells[dayKey] = null;
        close();
        markScheduleChanged();
        renderActiveWorkspace();
      };
    }

    footerEl.querySelector('#drTtApply').onclick = () => {
      const title = bodyEl.querySelector('#drTtTitle').value.trim();
      if (!title) {
        showToast('수업명을 입력해 주세요. (비우려면 [수업 비우기]를 누르세요)', 'error');
        bodyEl.querySelector('#drTtTitle')?.focus();
        return;
      }
      const time = bodyEl.querySelector('#drTtTime').value.trim() || defaultTime;
      row.cells[dayKey] = {
        time,
        title,
        meta: bodyEl.querySelector('#drTtMeta').value.trim(),
        badge: bodyEl.querySelector('#drTtBadge').value.trim(),
        category: bodyEl.querySelector('#drTtCat').value,
        slot: `${row.subLabel || ''} (${row.timeLabel || time})`.trim(),
        booking: existing?.booking || '[원데이] 새벽/오전/저녁 (35,000원)'
      };
      if (!row.cells[dayKey].badge) delete row.cells[dayKey].badge;
      applyTeacherField(bodyEl, row.cells[dayKey], existing);
      close();
      markScheduleChanged();
      renderActiveWorkspace();
    };
  }

  function openScheduleRowDrawer(bIdx, rIdx) {
    const sch = getScheduleDoc();
    if (isScheduleReadOnly()) return;
    const row = sch.weekdayMatrix?.[bIdx]?.rows?.[rIdx];
    if (!row) return;

    const overlay = document.getElementById('itemDrawerOverlay');
    const titleEl = document.getElementById('itemDrawerTitle');
    const bodyEl = document.getElementById('itemDrawerBody');
    const footerEl = document.getElementById('itemDrawerFooter');
    const closeBtn = document.getElementById('closeItemDrawerBtn');

    titleEl.textContent = '시간대 행 설정';
    overlay.hidden = false;
    const close = () => { overlay.hidden = true; };
    closeBtn.onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay) close(); };

    bodyEl.innerHTML = `
      <div class="cms-stack">
        <div class="cms-field">
          <label class="cms-label" for="drRowTime">좌측 대표 시간 표기 *</label>
          <input type="text" id="drRowTime" value="${escapeHtml(row.timeLabel || '')}" placeholder="예: 05:20 또는 19:00 / 19:30" class="cms-input cms-tabular" />
        </div>
        <div class="cms-field">
          <label class="cms-label" for="drRowSub">시간대 구분 라벨</label>
          <input type="text" id="drRowSub" value="${escapeHtml(row.subLabel || '')}" placeholder="예: 새벽 수련, 오전 정규, 저녁 I" class="cms-input" />
        </div>
        <label class="cms-toggle">
          <input type="checkbox" id="drRowExact" ${row.showExactTime ? 'checked' : ''} />
          <span class="cms-toggle-track"></span>
          <span>각 요일 칸 아래에 개별 시작 시간 표시 (저녁 시간대 권장)</span>
        </label>
      </div>
    `;

    footerEl.innerHTML = `
      <button type="button" id="drRowCancel" class="cms-btn cms-btn-outline">취소</button>
      <button type="button" id="drRowApply" class="cms-btn cms-btn-primary">${icon('check')}<span>적용</span></button>
    `;

    footerEl.querySelector('#drRowCancel').onclick = close;
    footerEl.querySelector('#drRowApply').onclick = () => {
      const timeLabel = bodyEl.querySelector('#drRowTime').value.trim();
      if (!timeLabel) {
        showToast('대표 시간을 입력해 주세요.', 'error');
        return;
      }
      row.timeLabel = timeLabel;
      row.subLabel = bodyEl.querySelector('#drRowSub').value.trim();
      row.showExactTime = bodyEl.querySelector('#drRowExact').checked;
      close();
      markScheduleChanged();
      renderActiveWorkspace();
    };
  }

  function openWeekendSessionDrawer(dIdx, sIdx) {
    const sch = getScheduleDoc();
    if (isScheduleReadOnly()) return;
    const day = sch.weekendSchedule?.[dIdx];
    if (!day) return;
    day.sessions = day.sessions || [];
    const isNew = sIdx < 0;
    const existing = isNew ? null : day.sessions[sIdx];

    const overlay = document.getElementById('itemDrawerOverlay');
    const titleEl = document.getElementById('itemDrawerTitle');
    const bodyEl = document.getElementById('itemDrawerBody');
    const footerEl = document.getElementById('itemDrawerFooter');
    const closeBtn = document.getElementById('closeItemDrawerBtn');

    titleEl.textContent = `${day.fullKr || day.kr} 수업 ${isNew ? '추가' : '편집'}`;
    overlay.hidden = false;
    const close = () => { overlay.hidden = true; };
    closeBtn.onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay) close(); };

    bodyEl.innerHTML = `
      <div class="cms-stack">
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="drWkTime">시작 시간 *</label>
            <input type="text" id="drWkTime" value="${escapeHtml(existing?.time || '09:00')}" placeholder="예: 09:00, 19:00" class="cms-input cms-tabular" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="drWkTitle">수업명 *</label>
            <input type="text" id="drWkTitle" value="${escapeHtml(existing?.title || '')}" placeholder="예: 주말오전요가, 월간 특강" class="cms-input" />
          </div>
        </div>
${teacherFieldHtml(existing)}
        <div class="cms-grid-2">
          <div class="cms-field">
            <label class="cms-label" for="drWkMeta">보조 설명</label>
            <input type="text" id="drWkMeta" value="${escapeHtml(existing?.meta || '매주 강사 로테이션')}" placeholder="예: 매주 강사 로테이션" class="cms-input" />
          </div>
          <div class="cms-field">
            <label class="cms-label" for="drWkBadge">배지 (선택)</label>
            <input type="text" id="drWkBadge" value="${escapeHtml(existing?.badge || '')}" placeholder="예: NEW, MONTHLY" class="cms-input" />
          </div>
        </div>
      </div>
    `;

    footerEl.innerHTML = `
      <button type="button" id="drWkCancel" class="cms-btn cms-btn-outline">취소</button>
      <button type="button" id="drWkApply" class="cms-btn cms-btn-primary">${icon('check')}<span>${isNew ? '추가' : '적용'}</span></button>
    `;
    bindTeacherField(bodyEl);

    footerEl.querySelector('#drWkCancel').onclick = close;
    footerEl.querySelector('#drWkApply').onclick = () => {
      const time = bodyEl.querySelector('#drWkTime').value.trim();
      const title = bodyEl.querySelector('#drWkTitle').value.trim();
      if (!time || !title) {
        showToast('시작 시간과 수업명을 입력해 주세요.', 'error');
        return;
      }
      const next = {
        time,
        title,
        meta: bodyEl.querySelector('#drWkMeta').value.trim(),
        badge: bodyEl.querySelector('#drWkBadge').value.trim(),
        category: 'weekend',
        slot: `${day.fullKr} (${time})`,
        booking: existing?.booking || '[주말요가] 토/일요일 (35,000원)'
      };
      if (!next.badge) delete next.badge;
      applyTeacherField(bodyEl, next, existing);
      if (isNew) day.sessions.push(next);
      else day.sessions[sIdx] = next;
      close();
      markScheduleChanged();
      renderActiveWorkspace();
    };
  }

  // ==================== 13. MODULE 7: POPUP MANAGEMENT ====================
  function renderPopupModule(ws) {
    const pop = state.workingData;
    const today = new Date().toISOString().slice(0, 10);

    let periodStatus = '비활성화됨 (노출 안 됨)';
    if (pop.enabled) {
      if (pop.startDate && today < pop.startDate) periodStatus = `게시 예약됨 (${pop.startDate}부터 자동 노출)`;
      else if (pop.endDate && today > pop.endDate) periodStatus = `게시 기간 만료 (${pop.endDate} 종료)`;
      else periodStatus = '현재 홈페이지 활성 노출 중';
    }

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-visual-split">
        <!-- Left: 1:1 Popup Preview -->
        <div class="cms-panel" style="background:#EAEAEA;">
          <div class="cms-panel-header" style="background:#FFFFFF;">
            <h2 class="cms-panel-title cms-inline-icon">${icon('eye')}<span>팝업 미리보기</span></h2>
            <div class="cms-row-gap">
              <span class="cms-tag ${pop.enabled ? (periodStatus.startsWith('현재') ? 'cms-tag-live' : 'cms-tag-amber') : 'cms-tag-muted'}">${escapeHtml(periodStatus)}</span>
              <a href="index.html?popupPreview=1" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-outline cms-btn-sm" title="현재 공개된 팝업을 실제 홈페이지에서 강제로 띄워 확인합니다">${icon('external')}<span>실제 화면 확인</span></a>
            </div>
          </div>
          <div class="cms-panel-body" style="display:flex;justify-content:center;padding:36px 20px;">
            <div style="width:100%;max-width:420px;background:#FFFFFF;border:1px solid #141414;">
              <div id="pvPopImgWrap" style="background:#111111;overflow:hidden;${pop.image && (pop.layoutMode || 'card') !== 'text' ? '' : 'display:none;'}${(pop.layoutMode || 'card') === 'image' ? 'max-height:520px;' : 'max-height:260px;'}">
                <img id="pvPopImg" src="${escapeHtml(pop.image || '')}" alt="" style="width:100%;${(pop.layoutMode || 'card') === 'image' ? 'max-height:520px;object-fit:contain;' : 'max-height:260px;object-fit:cover;'}display:block;${pop.monochrome !== false ? 'filter:grayscale(1);' : 'filter:none;'}" />
              </div>
              <div style="padding:24px;${(pop.layoutMode || 'card') === 'image' && pop.image ? 'display:none;' : ''}" class="cms-stack-sm">
                <p id="pvPopLabel" style="margin:0;font-size:10.5px;font-weight:700;letter-spacing:0.2em;color:#767676;text-transform:uppercase;">${escapeHtml(pop.label || 'NOTICE')}</p>
                <h3 id="pvPopTitle" style="margin:0;font-size:20px;font-weight:700;color:#111111;line-height:1.35;">${escapeHtml(pop.title || '')}</h3>
                <p id="pvPopBody" style="margin:0;font-size:13.5px;color:#525252;line-height:1.75;white-space:pre-line;">${escapeHtml(pop.body || '')}</p>
                <div id="pvPopBtnWrap" style="padding-top:6px;${pop.linkVisible === false ? 'display:none;' : ''}">
                  <span class="cms-btn cms-btn-primary cms-btn-block" id="pvPopBtn">${escapeHtml(pop.linkText || '자세히 보기')}</span>
                </div>
              </div>
              <div style="border-top:1px solid #E2E2E2;background:#F6F6F6;padding:11px 18px;display:flex;align-items:center;justify-content:space-between;font-size:12px;">
                <span id="pvPopDismiss" style="color:#666666;${pop.dismissTodayEnabled === false ? 'visibility:hidden;' : ''}">${(Number(pop.dismissDays) || 1) === 1 ? '오늘 하루 보지 않기' : `${Number(pop.dismissDays)}일간 보지 않기`}</span>
                <strong style="color:#111111;">닫기</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Popup Settings Form -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title">팝업 노출 설정</h2>
            <label class="cms-toggle">
              <input type="checkbox" id="popEnabledChk" ${pop.enabled ? 'checked' : ''} />
              <span class="cms-toggle-track"></span>
              <span>팝업 사용 (ON)</span>
            </label>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">게시 시작일</label>
                <input type="date" id="popStartDate" value="${escapeHtml(pop.startDate || '')}" class="cms-input cms-tabular" />
              </div>
              <div class="cms-field">
                <label class="cms-label">게시 종료일</label>
                <input type="date" id="popEndDate" value="${escapeHtml(pop.endDate || '')}" class="cms-input cms-tabular" />
              </div>
            </div>

            <div class="cms-row-between" style="padding:10px 12px;background:#FAFAFA;border:1px solid #E2E2E2;">
              <label class="cms-toggle">
                <input type="checkbox" id="popDismissChk" ${pop.dismissTodayEnabled !== false ? 'checked' : ''} />
                <span class="cms-toggle-track"></span>
                <span>「N일간 보지 않기」 사용</span>
              </label>
              <div class="cms-row-gap">
                <select id="popDismissDays" class="cms-select" style="height:32px;width:auto;font-size:12.5px;" ${pop.dismissTodayEnabled === false ? 'disabled' : ''}>
                  ${[1, 3, 7].map((d) => `<option value="${d}" ${(Number(pop.dismissDays) || 1) === d ? 'selected' : ''}>${d === 1 ? '오늘 하루' : `${d}일간`}</option>`).join('')}
                </select>
                <button type="button" id="btnResetPopupId" class="cms-btn cms-btn-outline cms-btn-sm" title="새 공지로 교체할 때 누르면 기존에 닫았던 방문자에게도 다시 노출됩니다.">${icon('sparkle')}<span>새 팝업 ID</span></button>
              </div>
            </div>

            <div class="cms-field">
              <label class="cms-label"><span class="cms-label-icon-wrap">${icon('layers')}<span>팝업 형태</span></span></label>
              <div class="cms-tabs">
                ${[
                  { v: 'card', l: '이미지 + 텍스트', i: 'popup' },
                  { v: 'image', l: '이미지 포스터형', i: 'gallery' },
                  { v: 'text', l: '텍스트 공지형', i: 'stories' }
                ].map((o) => `<button type="button" class="cms-tab cms-inline-icon ${(pop.layoutMode || 'card') === o.v ? 'is-active' : ''}" data-pop-layout="${o.v}">${icon(o.i)}<span>${o.l}</span></button>`).join('')}
              </div>
            </div>

            <div class="cms-field">
              <label class="cms-label"><span class="cms-label-icon-wrap">${icon('pin')}<span>노출 위치</span></span></label>
              <div class="cms-tabs">
                ${[
                  { v: 'center', l: '화면 중앙 (모달)' },
                  { v: 'bottom-right', l: '우측 하단 플로팅' },
                  { v: 'bottom-left', l: '좌측 하단 플로팅' }
                ].map((o) => `<button type="button" class="cms-tab ${(pop.positionMode || 'center') === o.v ? 'is-active' : ''}" data-pop-pos="${o.v}">${o.l}</button>`).join('')}
              </div>
              <p class="cms-hint">플로팅형은 화면을 가리지 않아 방문자 이탈이 적습니다. 모바일에서는 하단 전체 폭으로 표시됩니다.</p>
            </div>

            <div class="cms-row-between" style="padding:10px 12px;background:#FAFAFA;border:1px solid #E2E2E2;">
              <label class="cms-toggle">
                <input type="checkbox" id="popSubpagesChk" ${pop.showOnSubpages ? 'checked' : ''} />
                <span class="cms-toggle-track"></span>
                <span>서브페이지에도 표시</span>
              </label>
              <span class="cms-hint">선생님·소식·갤러리·FAQ</span>
            </div>

            <div id="popImgMount"></div>
            ${pop.image ? `<button type="button" id="btnClearPopImg" class="cms-btn cms-btn-ghost cms-btn-sm" style="align-self:flex-start;">이미지 없이 텍스트 팝업으로만 사용</button>` : ''}

            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">상단 영문 라벨</label>
                <input type="text" id="popLabel" value="${escapeHtml(pop.label || 'NOTICE')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">팝업 제목 *</label>
                <input type="text" id="popTitle" value="${escapeHtml(pop.title || '')}" class="cms-input" />
              </div>
            </div>

            <div class="cms-field">
              <label class="cms-label">팝업 본문 안내</label>
              <textarea id="popBody" rows="4" class="cms-textarea">${escapeHtml(pop.body || '')}</textarea>
            </div>

            <div class="cms-stack-sm" style="padding-top:8px;border-top:1px solid #E2E2E2;">
              <label class="cms-toggle">
                <input type="checkbox" id="popLinkVis" ${pop.linkVisible !== false ? 'checked' : ''} />
                <span class="cms-toggle-track"></span>
                <span>연결 버튼 표시</span>
              </label>
              <div class="cms-grid-2">
                <div class="cms-field">
                  <label class="cms-label">버튼명</label>
                  <input type="text" id="popLinkText" value="${escapeHtml(pop.linkText || '')}" class="cms-input" />
                </div>
                <div class="cms-field">
                  <label class="cms-label">연결 링크 URL</label>
                  <input type="text" id="popLinkUrl" value="${escapeHtml(pop.linkUrl || '')}" placeholder="stories.html 또는 https://..." class="cms-input" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    mountImageStudioWidget(
      ws.querySelector('#popImgMount'),
      pop,
      {
        title: '팝업 상단 이미지 (선택)',
        srcKey: 'image',
        allowMobile: false,
        allowPosition: false,
        allowAlt: false
      },
      () => {
        markDirty();
        renderPopupModule(ws);
      }
    );

    const clearImgBtn = ws.querySelector('#btnClearPopImg');
    if (clearImgBtn) {
      clearImgBtn.onclick = () => {
        pop.image = '';
        markDirty();
        renderPopupModule(ws);
      };
    }

    ws.querySelector('#popEnabledChk').onchange = (e) => { pop.enabled = e.target.checked; markDirty(); renderPopupModule(ws); };
    ws.querySelector('#popStartDate').onchange = (e) => { pop.startDate = e.target.value; markDirty(); renderPopupModule(ws); };
    ws.querySelector('#popEndDate').onchange = (e) => { pop.endDate = e.target.value; markDirty(); renderPopupModule(ws); };
    ws.querySelector('#popDismissChk').onchange = (e) => {
      pop.dismissTodayEnabled = e.target.checked;
      markDirty();
      renderPopupModule(ws);
    };
    ws.querySelector('#popDismissDays').onchange = (e) => {
      pop.dismissDays = Number(e.target.value) || 1;
      markDirty();
      renderPopupModule(ws);
    };
    ws.querySelectorAll('[data-pop-layout]').forEach((btn) => {
      btn.onclick = () => { pop.layoutMode = btn.dataset.popLayout; markDirty(); renderPopupModule(ws); };
    });
    ws.querySelectorAll('[data-pop-pos]').forEach((btn) => {
      btn.onclick = () => { pop.positionMode = btn.dataset.popPos; markDirty(); renderPopupModule(ws); };
    });
    ws.querySelector('#popSubpagesChk').onchange = (e) => { pop.showOnSubpages = e.target.checked; markDirty(); };
    ws.querySelector('#btnResetPopupId').onclick = () => {
      pop.id = `popup-${Date.now()}`;
      markDirty();
      showToast('새 팝업 ID가 발급되었습니다. 공개 시 모든 방문자에게 다시 표시됩니다.');
    };
    ws.querySelector('#popLabel').oninput = (e) => { pop.label = e.target.value; ws.querySelector('#pvPopLabel').textContent = e.target.value; markDirty(); };
    ws.querySelector('#popTitle').oninput = (e) => { pop.title = e.target.value; ws.querySelector('#pvPopTitle').textContent = e.target.value; markDirty(); };
    ws.querySelector('#popBody').oninput = (e) => { pop.body = e.target.value; ws.querySelector('#pvPopBody').textContent = e.target.value; markDirty(); };
    ws.querySelector('#popLinkVis').onchange = (e) => {
      pop.linkVisible = e.target.checked;
      ws.querySelector('#pvPopBtnWrap').style.display = e.target.checked ? '' : 'none';
      markDirty();
    };
    ws.querySelector('#popLinkText').oninput = (e) => { pop.linkText = e.target.value; ws.querySelector('#pvPopBtn').textContent = e.target.value; markDirty(); };
    ws.querySelector('#popLinkUrl').oninput = (e) => { pop.linkUrl = e.target.value.trim(); markDirty(); };
  }

  // ==================== 14. MODULE 8: MEDIA LIBRARY ====================
  async function renderMediaModule(ws) {
    ws.innerHTML = `<div class="cms-skeleton"></div>`;
    try {
      const catalog = await fetchMediaCatalog(true);
      const uploaded = catalog.uploaded || [];
      const builtin = catalog.builtin || [];
      const totalBytes = uploaded.reduce((acc, m) => acc + (Number(m.size) || 0), 0);

      ws.innerHTML = `
        <div class="cms-stack">
          <div class="cms-panel">
            <div class="cms-panel-header">
              <div>
                <h2 class="cms-panel-title">미디어 라이브러리 (Netlify Blobs)</h2>
                <p class="cms-hint cms-tabular">업로드 미디어 ${uploaded.length}개 (${formatBytes(totalBytes)}) · 현재 콘텐츠에서 사용 중인 이미지는 실수로 삭제되지 않도록 자동 보호됩니다.</p>
              </div>
              <div class="cms-row-gap">
                <label class="cms-hint">업로드 최대 크기:</label>
                <select id="mediaDimSelect" class="cms-select" style="width:190px;height:32px;font-size:12px;">
                  <option value="1600" ${state.mediaMaxDim === 1600 ? 'selected' : ''}>일반 사진 (1600px · 권장)</option>
                  <option value="2000" ${state.mediaMaxDim === 2000 ? 'selected' : ''}>시간표·고해상도 (2000px)</option>
                </select>
              </div>
            </div>
            <div class="cms-panel-body">
              <div class="cms-dropzone" id="mediaLibDropzone">
                <input type="file" id="mediaLibInput" accept="image/jpeg,image/png,image/webp" multiple hidden />
                <p class="cms-dropzone-title">+ 이미지 파일 다중 업로드 (JPG, PNG, WEBP)</p>
                <p class="cms-dropzone-sub">클라이언트에서 자동 리사이즈 및 WebP 용량 최적화 후 Netlify Blobs에 안전하게 저장됩니다.</p>
              </div>
            </div>
          </div>

          <div class="cms-panel">
            <div class="cms-panel-header">
              <div class="cms-tabs">
                <button type="button" class="cms-tab ${state.mediaTab === 'uploaded' ? 'is-active' : ''}" data-mtab="uploaded">
                  업로드된 미디어 (${uploaded.length})
                </button>
                <button type="button" class="cms-tab ${state.mediaTab === 'builtin' ? 'is-active' : ''}" data-mtab="builtin">
                  기본 스튜디오 사진 (${builtin.length})
                </button>
              </div>
              ${
                state.mediaTab === 'uploaded'
                  ? `<label class="cms-toggle" style="font-size:12.5px;">
                      <input type="checkbox" id="mediaUnusedToggle" ${state.mediaUnusedOnly ? 'checked' : ''} />
                      <span class="cms-toggle-track"></span>
                      <span>미사용 이미지만 보기 (${uploaded.filter((m) => !Array.isArray(m.usedIn) || m.usedIn.length === 0).length})</span>
                    </label>`
                  : ''
              }
            </div>
            <div class="cms-panel-body">
              ${
                state.mediaTab === 'uploaded'
                  ? (() => {
                      const shown = state.mediaUnusedOnly
                        ? uploaded.filter((m) => !Array.isArray(m.usedIn) || m.usedIn.length === 0)
                        : uploaded;
                      if (shown.length === 0) {
                        return `<div class="cms-empty">${state.mediaUnusedOnly ? '미사용 이미지가 없습니다. 모든 업로드 이미지가 사용 중입니다.' : '아직 업로드된 미디어가 없습니다.'}</div>`;
                      }
                      return `<div class="cms-media-grid">
                        ${shown
                          .map((m) => {
                            const inUse = Array.isArray(m.usedIn) && m.usedIn.length > 0;
                            return `
                              <div class="cms-media-card">
                                <div class="cms-media-thumb">
                                  <img src="${escapeHtml(m.url)}" alt="${escapeHtml(m.name || '')}" loading="lazy" />
                                </div>
                                <div class="cms-media-card-body">
                                  <strong style="font-size:12.5px;word-break:break-all;">${escapeHtml(m.name || m.id)}</strong>
                                  <span class="cms-hint cms-tabular">${m.width ? `${m.width}×${m.height} · ` : ''}${formatBytes(m.size)} · ${escapeHtml(formatDateTime(m.uploadedAt))}</span>
                                  <div style="display:flex;flex-wrap:wrap;gap:4px;">
                                    ${
                                      inUse
                                        ? m.usedIn
                                            .map((u) => `<span class="cms-tag cms-tag-dark">${escapeHtml(u)} 사용중</span>`)
                                            .join('')
                                        : `<span class="cms-tag cms-tag-muted">미사용</span>`
                                    }
                                  </div>
                                  <div class="cms-row-between" style="padding-top:6px;border-top:1px solid #EAEAEA;margin-top:auto;">
                                    <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-copy-url="${escapeHtml(m.url)}">${icon('copy')}<span>URL 복사</span></button>
                                    <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-del-media="${escapeHtml(m.id)}" ${inUse ? 'disabled title="사용 중인 이미지는 삭제할 수 없습니다."' : ''}>
                                      ${inUse ? '사용중 보호' : '삭제'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            `;
                          })
                          .join('')}
                      </div>`;
                    })()
                  : `<div class="cms-media-grid">
                      ${builtin
                        .map(
                          (b) => `
                        <div class="cms-media-card">
                          <div class="cms-media-thumb">
                            <img src="${escapeHtml(b.url)}" alt="${escapeHtml(b.name)}" loading="lazy" />
                          </div>
                          <div class="cms-media-card-body">
                            <strong style="font-size:12.5px;">${escapeHtml(b.name)}</strong>
                            <span class="cms-hint cms-mono" style="word-break:break-all;">${escapeHtml(b.url)}</span>
                            <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-copy-url="${escapeHtml(b.url)}" style="margin-top:auto;">${icon('copy')}<span>URL 복사</span></button>
                          </div>
                        </div>
                      `
                        )
                        .join('')}
                    </div>`
              }
            </div>
          </div>
        </div>
      `;

      ws.querySelector('#mediaDimSelect').onchange = (e) => {
        state.mediaMaxDim = Number(e.target.value);
      };

      const dz = ws.querySelector('#mediaLibDropzone');
      const fi = ws.querySelector('#mediaLibInput');
      dz.onclick = () => fi.click();
      dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('is-dragover'); };
      dz.ondragleave = () => dz.classList.remove('is-dragover');
      dz.ondrop = async (e) => {
        e.preventDefault();
        dz.classList.remove('is-dragover');
        if (e.dataTransfer?.files?.length) {
          try {
            await uploadImageFiles(e.dataTransfer.files, state.mediaMaxDim);
            renderMediaModule(ws);
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      };
      fi.onchange = async () => {
        if (fi.files?.length) {
          try {
            await uploadImageFiles(fi.files, state.mediaMaxDim);
            renderMediaModule(ws);
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      };

      ws.querySelectorAll('[data-mtab]').forEach((btn) => {
        btn.onclick = () => {
          state.mediaTab = btn.dataset.mtab;
          renderMediaModule(ws);
        };
      });

      const unusedToggle = ws.querySelector('#mediaUnusedToggle');
      if (unusedToggle) {
        unusedToggle.onchange = (e) => {
          state.mediaUnusedOnly = e.target.checked;
          renderMediaModule(ws);
        };
      }

      ws.querySelectorAll('[data-copy-url]').forEach((btn) => {
        btn.onclick = async () => {
          const raw = btn.dataset.copyUrl || '';
          const fullUrl = /^https?:\/\//i.test(raw)
            ? raw
            : `${window.location.origin}${raw.startsWith('/') ? raw : `/${raw}`}`;
          await navigator.clipboard?.writeText(fullUrl);
          showToast('이미지 전체 주소(URL)가 클립보드에 복사되었습니다.');
        };
      });

      ws.querySelectorAll('[data-del-media]').forEach((btn) => {
        btn.onclick = async () => {
          const id = btn.dataset.delMedia;
          const ok = await openConfirmModal({
            title: '미사용 미디어 영구 삭제',
            message: '이 이미지를 미디어 보관함에서 삭제하시겠습니까?',
            confirmText: '영구 삭제',
            danger: true
          });
          if (!ok) return;
          try {
            await cmsFetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
            state.mediaCache = null;
            showToast('미디어가 삭제되었습니다.');
            renderMediaModule(ws);
          } catch (err) {
            showToast(err.message, 'error');
          }
        };
      });
    } catch (err) {
      ws.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
    }
  }

  // ==================== 15. MODULE 9: SETTINGS, MIGRATION & AUDIT ====================
  // ==================== 15-A. SEO META & SEARCH VISIBILITY TAB ====================
  function renderSeoSettingsTab(stage, st) {
    const base = String(st.canonicalBaseUrl || window.location.origin).replace(/\/+$/, '');
    const host = base.replace(/^https?:\/\//, '');
    const absImg = (u) => (!u ? '' : /^https?:\/\//i.test(u) ? u : `${base}/${String(u).replace(/^\/+/, '')}`);

    const counterHtml = (id, len, min, max) => {
      const tone = len === 0 ? '#B91C1C' : len < min ? '#B45309' : len > max ? '#B91C1C' : '#15803D';
      return `<span id="${id}" class="cms-tabular" style="font-size:11.5px;font-weight:700;color:${tone};">${len}자 · 권장 ${min}~${max}자</span>`;
    };

    const checks = () => {
      const t = String(st.siteTitle || '');
      const d = String(st.metaDescription || '');
      const kw = String(st.metaKeywords || '').split(',').map((x) => x.trim()).filter(Boolean);
      return [
        { ok: t.length >= 15 && t.length <= 60, warn: t.length > 0, label: `사이트 제목 길이 (${t.length}자)` },
        { ok: d.length >= 70 && d.length <= 160, warn: d.length > 0, label: `검색 설명 길이 (${d.length}자)` },
        { ok: /동탄/.test(t + d), warn: false, label: '지역 키워드 "동탄" 포함' },
        { ok: /요가/.test(t + d), warn: false, label: '업종 키워드 "요가" 포함' },
        { ok: kw.length >= 3, warn: kw.length > 0, label: `검색 키워드 ${kw.length}개` },
        { ok: Boolean(st.ogImage), warn: false, label: '카톡·SNS 공유 이미지' },
        { ok: Boolean(st.naverSiteVerification), warn: false, label: '네이버 서치어드바이저 인증' },
        { ok: st.robotsAllow !== false, warn: false, label: '검색엔진 수집 허용' }
      ];
    };

    const checkListHtml = () =>
      checks()
        .map(
          (c) => `<div class="cms-seo-check-item"><span class="cms-seo-check-dot ${c.ok ? 'is-ok' : c.warn ? 'is-warn' : ''}"></span><span>${escapeHtml(c.label)}</span></div>`
        )
        .join('');

    stage.innerHTML = `
      <div class="cms-stack">
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="cms-panel-title cms-inline-icon">${icon('search')}<span>검색 결과 · 카카오톡 공유 미리보기</span></h2>
              <p class="cms-hint" style="margin-top:4px;">입력 즉시 네이버·구글 검색 결과와 카카오톡 링크 공유 카드 모양을 미리 확인할 수 있습니다.</p>
            </div>
            <span id="seoScoreTag" class="cms-tag"></span>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-seo-preview-grid">
              <div class="cms-stack-sm">
                <span class="cms-label"><span class="cms-label-icon-wrap">${icon('globe')}<span>네이버 · 구글 검색 결과</span></span></span>
                <div class="cms-serp-box">
                  <p class="cms-serp-site">${icon('globe')}<span>${escapeHtml(host)}</span></p>
                  <p class="cms-serp-title" id="serpTitle">${escapeHtml(st.siteTitle || '사이트 제목을 입력하세요')}</p>
                  <p class="cms-serp-desc" id="serpDesc">${escapeHtml(st.metaDescription || '검색 결과에 표시될 설명을 입력하세요.')}</p>
                </div>
              </div>
              <div class="cms-stack-sm">
                <span class="cms-label"><span class="cms-label-icon-wrap">${icon('megaphone')}<span>카카오톡 · SNS 공유 카드</span></span></span>
                <div class="cms-og-card">
                  <div class="cms-og-card-img"><img id="ogPvImg" src="${escapeHtml(st.ogImage || '')}" alt="" /></div>
                  <div class="cms-og-card-body">
                    <p class="cms-og-card-title" id="ogPvTitle">${escapeHtml(st.ogTitle || st.siteTitle || '')}</p>
                    <p class="cms-og-card-desc" id="ogPvDesc">${escapeHtml(st.ogDescription || st.metaDescription || '')}</p>
                    <p class="cms-og-card-host">${escapeHtml(host)}</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <span class="cms-label" style="margin-bottom:8px;"><span class="cms-label-icon-wrap">${icon('check')}<span>검색 최적화 자동 점검</span></span></span>
              <div class="cms-seo-check-list" id="seoCheckList">${checkListHtml()}</div>
            </div>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('hash')}<span>기본 메타 정보 (메인 페이지)</span></h2>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-field">
              <label class="cms-label"><span>사이트 제목 (Title)</span>${counterHtml('cntTitle', String(st.siteTitle || '').length, 15, 60)}</label>
              <input type="text" data-seo="siteTitle" value="${escapeHtml(st.siteTitle || '')}" maxlength="90" class="cms-input" placeholder="예: 디야나요가 동탄점 · 동탄역 아쉬탕가 마이솔 · 하타요가" />
              <p class="cms-hint">브라우저 탭과 검색 결과 제목으로 표시됩니다. 앞부분에 핵심 키워드(동탄 요가)를 두면 좋습니다.</p>
            </div>
            <div class="cms-field">
              <label class="cms-label"><span>검색 설명 (Description)</span>${counterHtml('cntDesc', String(st.metaDescription || '').length, 70, 160)}</label>
              <textarea data-seo="metaDescription" rows="3" maxlength="220" class="cms-textarea">${escapeHtml(st.metaDescription || '')}</textarea>
            </div>
            <div class="cms-field">
              <label class="cms-label"><span>검색 키워드 (쉼표로 구분)</span><span class="cms-hint">네이버 참고용</span></label>
              <input type="text" data-seo="metaKeywords" value="${escapeHtml(st.metaKeywords || '')}" class="cms-input" placeholder="동탄 요가, 동탄역 요가, 동탄 마이솔" />
            </div>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('megaphone')}<span>카카오톡 · SNS 공유 설정</span></h2>
            <span class="cms-hint">비워두면 위 제목·설명이 그대로 사용됩니다.</span>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">공유 제목 (og:title)</label>
                <input type="text" data-seo="ogTitle" value="${escapeHtml(st.ogTitle || '')}" class="cms-input" placeholder="(비우면 사이트 제목 사용)" />
              </div>
              <div class="cms-field">
                <label class="cms-label">공유 설명 (og:description)</label>
                <input type="text" data-seo="ogDescription" value="${escapeHtml(st.ogDescription || '')}" class="cms-input" placeholder="(비우면 검색 설명 사용)" />
              </div>
            </div>
            <div class="cms-field">
              <label class="cms-label"><span>공유 대표 이미지 (권장 1200×630)</span></label>
              <div class="cms-row-gap" style="flex-wrap:wrap;">
                <input type="text" data-seo="ogImage" value="${escapeHtml(st.ogImage || '')}" class="cms-input cms-mono" style="flex:1;min-width:200px;" />
                <button type="button" id="btnPickOgImage" class="cms-btn cms-btn-outline cms-btn-sm">${icon('folder')}<span>이미지 선택</span></button>
              </div>
              <p class="cms-hint">카카오톡은 공유 미리보기를 캐시하므로, 변경 후에는 카카오 개발자 도구의 “공유 디버거”에서 캐시 초기화가 필요할 수 있습니다.</p>
            </div>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('shield')}<span>검색엔진 등록 · 수집 설정</span></h2>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-field">
              <label class="cms-label">대표 도메인 (Canonical)</label>
              <input type="url" data-seo="canonicalBaseUrl" value="${escapeHtml(st.canonicalBaseUrl || '')}" class="cms-input cms-mono" placeholder="https://dhyana-dongtan.netlify.app" />
              <p class="cms-hint">개인 도메인을 연결하면 여기에 입력하세요. 모든 페이지의 대표 주소와 사이트맵이 이 도메인으로 맞춰집니다.</p>
            </div>
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">네이버 사이트 인증 코드</label>
                <input type="text" data-seo="naverSiteVerification" value="${escapeHtml(st.naverSiteVerification || '')}" class="cms-input cms-mono" placeholder="naver-site-verification content 값" />
                <p class="cms-hint">네이버 서치어드바이저 → HTML 태그 방식의 content 값만 붙여 넣으세요.</p>
              </div>
              <div class="cms-field">
                <label class="cms-label">구글 사이트 인증 코드</label>
                <input type="text" data-seo="googleSiteVerification" value="${escapeHtml(st.googleSiteVerification || '')}" class="cms-input cms-mono" placeholder="google-site-verification content 값" />
                <p class="cms-hint">Google Search Console → HTML 태그 방식의 content 값</p>
              </div>
            </div>
            <div class="cms-row-between" style="padding:12px 14px;background:#FAFAFA;border:1px solid #E3E3E0;">
              <label class="cms-toggle">
                <input type="checkbox" id="seoRobotsChk" ${st.robotsAllow !== false ? 'checked' : ''} />
                <span class="cms-toggle-track"></span>
                <span>검색엔진 수집 허용 (index, follow)</span>
              </label>
              <div class="cms-row-gap">
                <a href="sitemap.xml" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-ghost cms-btn-sm">${icon('external')}<span>sitemap.xml</span></a>
                <a href="robots.txt" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-ghost cms-btn-sm">${icon('external')}<span>robots.txt</span></a>
              </div>
            </div>
            <div class="cms-row-gap" style="flex-wrap:wrap;">
              <a href="https://searchadvisor.naver.com/" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-outline cms-btn-sm">${icon('external')}<span>네이버 서치어드바이저</span></a>
              <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-outline cms-btn-sm">${icon('external')}<span>Google Search Console</span></a>
              <a href="https://developers.kakao.com/tool/debugger/sharing" target="_blank" rel="noopener noreferrer" class="cms-btn cms-btn-outline cms-btn-sm">${icon('external')}<span>카카오 공유 디버거</span></a>
            </div>
          </div>
        </div>
      </div>
    `;

    const refreshPreview = () => {
      stage.querySelector('#serpTitle').textContent = st.siteTitle || '사이트 제목을 입력하세요';
      stage.querySelector('#serpDesc').textContent = st.metaDescription || '검색 결과에 표시될 설명을 입력하세요.';
      stage.querySelector('#ogPvTitle').textContent = st.ogTitle || st.siteTitle || '';
      stage.querySelector('#ogPvDesc').textContent = st.ogDescription || st.metaDescription || '';
      stage.querySelector('#ogPvImg').src = st.ogImage || '';
      stage.querySelector('#seoCheckList').innerHTML = checkListHtml();
      const list = checks();
      const okCnt = list.filter((c) => c.ok).length;
      const tag = stage.querySelector('#seoScoreTag');
      tag.className = `cms-tag ${okCnt >= 7 ? 'cms-tag-live' : okCnt >= 5 ? 'cms-tag-amber' : 'cms-tag-danger'}`;
      tag.textContent = `점검 ${okCnt} / ${list.length}`;
      const t = String(st.siteTitle || '').length;
      const d = String(st.metaDescription || '').length;
      stage.querySelector('#cntTitle').outerHTML = counterHtml('cntTitle', t, 15, 60);
      stage.querySelector('#cntDesc').outerHTML = counterHtml('cntDesc', d, 70, 160);
    };

    stage.querySelectorAll('[data-seo]').forEach((el) => {
      el.oninput = () => {
        st[el.dataset.seo] = el.value;
        markDirty();
        refreshPreview();
      };
    });
    stage.querySelector('#seoRobotsChk').onchange = (e) => {
      st.robotsAllow = e.target.checked;
      markDirty();
      refreshPreview();
    };
    stage.querySelector('#btnPickOgImage').onclick = () => {
      openMediaPicker({
        maxDim: 1600,
        onSelect: (url) => {
          st.ogImage = url;
          stage.querySelector('[data-seo="ogImage"]').value = url;
          markDirty();
          refreshPreview();
        }
      });
    };
    refreshPreview();
    void absImg;
  }

  const THEME_PRESETS = {
    edition: {
      label: 'EDITION 모노톤 (기본)',
      colors: { heading: '#111111', body: '#525252', muted: '#767676', accent: '#111111', darkHeading: '#FFFFFF', darkBody: '#D4D4D4' }
    },
    walnut: {
      label: '웜 월넛 브라운',
      colors: { heading: '#231B16', body: '#574B43', muted: '#84756B', accent: '#42291C', darkHeading: '#FAF6F2', darkBody: '#D9CFC7' }
    },
    sage: {
      label: '세이지 포레스트',
      colors: { heading: '#18241D', body: '#45544C', muted: '#6E7D74', accent: '#234534', darkHeading: '#F4F8F6', darkBody: '#CBD6D0' }
    },
    terracotta: {
      label: '어스 테라코타',
      colors: { heading: '#261A17', body: '#594843', muted: '#85706A', accent: '#753626', darkHeading: '#FBF6F4', darkBody: '#DECFC9' }
    }
  };

  function renderThemeSettingsTab(stage, st) {
    st.theme = st.theme && typeof st.theme === 'object' ? st.theme : {};
    const th = st.theme;
    if (!th.photoMode) {
      th.photoMode = th.monochromeDefault === false ? 'color' : 'mono';
    }
    th.colors = th.colors && typeof th.colors === 'object' ? th.colors : {};
    const defs = THEME_PRESETS.edition.colors;
    for (const [k, v] of Object.entries(defs)) {
      if (!th.colors[k] || !/^#[0-9a-fA-F]{6}$/.test(th.colors[k])) {
        th.colors[k] = v;
      }
    }

    const slots = [
      { key: 'heading', title: '밝은 섹션 — 제목 서체', desc: '메인·서브 대제목, 카드 제목 (기본 #111111)', bg: '#F6F6F6' },
      { key: 'body', title: '밝은 섹션 — 본문 서체', desc: '소개 문단, 요약 글, FAQ 답변 (기본 #525252)', bg: '#F6F6F6' },
      { key: 'muted', title: '밝은 섹션 — 보조·라벨', desc: '영문 마이크로 라벨, 날짜, 부제 (기본 #767676)', bg: '#F6F6F6' },
      { key: 'accent', title: '밝은 섹션 — 볼드 강조', desc: '제목·본문 속 굵은 강조 키워드 (기본 #111111)', bg: '#F6F6F6' },
      { key: 'darkHeading', title: '다크 섹션 — 제목 서체', desc: '히어로, 쇼케이스, 오시는 길, 푸터 제목 (기본 #FFFFFF)', bg: '#141414' },
      { key: 'darkBody', title: '다크 섹션 — 본문·서브', desc: '다크 배경 서브카피 및 본문 (기본 #D4D4D4)', bg: '#141414' }
    ];

    stage.innerHTML = `
      <div class="cms-stack">
        <!-- Live Full-Site Theme Preview Collapsible -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="cms-panel-title cms-inline-icon">${icon('eye')}<span>실제 홈페이지 실시간 테마 미리보기</span></h2>
              <p class="cms-hint" style="margin-top:4px;">공개하기 전에도 사진 흑백/컬러 전환과 서체 컬러 변경 결과를 실제 홈페이지 화면에서 즉시 확인할 수 있습니다.</p>
            </div>
            <div class="cms-row-gap">
              ${
                state.showThemeLivePreview
                  ? `<div class="cms-tabs">
                      <button type="button" class="cms-tab ${state.themePreviewViewport === 'pc' ? 'is-active' : ''}" data-th-vp="pc">PC</button>
                      <button type="button" class="cms-tab ${state.themePreviewViewport === 'mobile' ? 'is-active' : ''}" data-th-vp="mobile">모바일 (390px)</button>
                    </div>`
                  : ''
              }
              <button type="button" id="btnToggleThemeLivePv" class="cms-btn ${state.showThemeLivePreview ? 'cms-btn-outline' : 'cms-btn-primary'} cms-btn-sm">
                ${icon('eye')}<span>${state.showThemeLivePreview ? '미리보기 접기' : '실제 홈페이지 미리보기 열기'}</span>
              </button>
            </div>
          </div>
          ${
            state.showThemeLivePreview
              ? `<div class="cms-panel-body" style="background:#E8E8E8;display:flex;justify-content:center;padding:16px;">
                  <iframe id="themePreviewIframe" src="index.html?preview=1" style="width:${state.themePreviewViewport === 'mobile' ? '390px' : '100%'};height:520px;border:1px solid #141414;background:#FFFFFF;transition:width 0.25s ease;" title="실시간 테마 미리보기"></iframe>
                </div>`
              : ''
          }
        </div>

        <!-- 1. Photo Monochrome / Color Control -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="cms-panel-title cms-inline-icon">${icon('tone')}<span>사진 흑백(모노톤) · 컬러 노출 제어</span></h2>
              <p class="cms-hint" style="margin-top:4px;">원본 컬러 사진은 손실 없이 그대로 보관되며, CSS 필터만으로 흑백/컬러 노출을 즉시 전환합니다.</p>
            </div>
            <span class="cms-tag ${th.photoMode === 'mono' ? 'cms-tag-dark' : ''}">
              ${th.photoMode === 'mono' ? '기본 흑백 모드 (디폴트)' : th.photoMode === 'force-color' ? '전체 컬러 일괄 적용 중' : '기본 컬러 모드'}
            </span>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-tabs cms-tabs-scroll">
              <button type="button" class="cms-tab ${th.photoMode === 'mono' ? 'is-active' : ''}" data-pmode="mono">
                1. 기본 흑백 모드 (디폴트 · 개별 컬러 허용)
              </button>
              <button type="button" class="cms-tab ${th.photoMode === 'color' ? 'is-active' : ''}" data-pmode="color">
                2. 기본 컬러 모드 (개별 흑백 허용)
              </button>
              <button type="button" class="cms-tab ${th.photoMode === 'force-color' ? 'is-active' : ''}" data-pmode="force-color">
                3. 사이트 전체 사진 컬러 일괄 전환
              </button>
            </div>
            <div style="border:1px solid #E2E2E2;background:#FAFAFA;padding:13px 15px;font-size:12.5px;color:#525252;line-height:1.68;">
              · <strong>기본 흑백 모드 (권장 디폴트):</strong> 현재 홈페이지처럼 모든 사진이 기본적으로 흑백(모노톤)으로 보이며, 각 사진 편집창에서 <strong>「흑백(모노톤) 적용」 체크를 해제한 사진만 컬러</strong>로 표현됩니다.<br />
              · <strong>사이트 전체 사진 컬러 일괄 전환:</strong> 개별 체크 상태와 관계없이 홈페이지의 모든 사진을 원본 컬러로 한 번에 전환합니다. 언제든 다시 흑백 모드로 되돌릴 수 있습니다.
            </div>
          </div>
        </div>

        <!-- 2. Typography 6-Slot Color Studio + Presets + Live Sample -->
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="cms-panel-title cms-inline-icon">${icon('sparkle')}<span>전역 서체(타이포그래피) 컬러 테마</span></h2>
              <p class="cms-hint" style="margin-top:4px;">메인 홈페이지와 전체 서브페이지(선생님·소식·갤러리·FAQ) 서체 컬러에 공통 적용됩니다. 특정 섹션만 다르게 지정하려면 [메인 홈페이지 관리] 각 섹션 하단의 개별 컬러 옵션을 사용하세요.</p>
            </div>
            <button type="button" id="btnResetDefaultTheme" class="cms-btn cms-btn-outline cms-btn-sm">기본 흑백 모노톤으로 초기화</button>
          </div>

          <div class="cms-panel-body cms-stack">
            <!-- Brand Presets -->
            <div>
              <span class="cms-label" style="margin-bottom:8px;">원클릭 브랜드 컬러 프리셋</span>
              <div class="cms-row-gap" style="flex-wrap:wrap;">
                ${Object.entries(THEME_PRESETS)
                  .map(
                    ([pk, pv]) => `
                  <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-theme-preset="${pk}">
                    <span style="display:inline-block;width:12px;height:12px;background:${pv.colors.accent};border:1px solid #CCCCCC;"></span>
                    <span>${escapeHtml(pv.label)}</span>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <!-- Live Dual Sample Preview (Light vs Dark) -->
            <div class="cms-grid-2">
              <div id="pvThemeLightBox" style="background:#F6F6F6;border:1px solid #E2E2E2;padding:20px;">
                <p id="pvThMuted" style="margin:0;font-size:10.5px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:${escapeHtml(th.colors.muted)};">LIGHT SECTION PREVIEW</p>
                <h3 id="pvThHeading" style="margin:8px 0 0;font-size:22px;font-weight:300;line-height:1.3;color:${escapeHtml(th.colors.heading)};">
                  몸의 움직임을 이해하는<br /><strong id="pvThAccent" style="font-weight:800;color:${escapeHtml(th.colors.accent)};">안전하고 명확한 수련</strong>
                </h3>
                <p id="pvThBody" style="margin:10px 0 0;font-size:13.5px;line-height:1.7;color:${escapeHtml(th.colors.body)};">
                  해부학적 움직임 원리와 힘의 방향을 바탕으로 편안하고 안정적인 수련을 안내합니다.
                </p>
              </div>
              <div id="pvThemeDarkBox" style="background:#141414;border:1px solid #141414;padding:20px;">
                <p style="margin:0;font-size:10.5px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.55);">DARK SECTION PREVIEW</p>
                <h3 id="pvThDarkHeading" style="margin:8px 0 0;font-size:22px;font-weight:300;line-height:1.3;color:${escapeHtml(th.colors.darkHeading)};">
                  DHYANA_YOGA<br /><strong style="font-weight:800;">고요 속에 머무는 수련</strong>
                </h3>
                <p id="pvThDarkBody" style="margin:10px 0 0;font-size:13.5px;line-height:1.7;color:${escapeHtml(th.colors.darkBody)};">
                  새벽 5시 20분 마이솔부터 하타 심화, 주말요가까지 온전한 고요를 경험하세요.
                </p>
              </div>
            </div>

            <!-- 6 Color Pickers -->
            <div class="cms-grid-2">
              ${slots
                .map((s) => {
                  const val = th.colors[s.key];
                  const bad = calcContrastRatio(val, s.bg) < 3.0;
                  return `
                    <div style="border:1px solid #E2E2E2;padding:12px 14px;background:#FFFFFF;" class="cms-stack-sm">
                      <div class="cms-row-between">
                        <strong style="font-size:13px;color:#111111;">${escapeHtml(s.title)}</strong>
                        <span data-th-warn="${s.key}" style="font-size:11px;font-weight:700;color:#B45309;${bad ? '' : 'display:none;'}">⚠ 배경 대비 낮음</span>
                      </div>
                      <span class="cms-hint">${escapeHtml(s.desc)}</span>
                      <div class="cms-row-gap">
                        <input type="color" data-th-pick="${s.key}" data-th-bg="${s.bg}" value="${escapeHtml(val)}" style="width:38px;height:36px;padding:0;border:1px solid #CCCCCC;background:none;cursor:pointer;flex-shrink:0;" />
                        <input type="text" data-th-hex="${s.key}" data-th-bg="${s.bg}" value="${escapeHtml(val.toUpperCase())}" maxlength="7" class="cms-input cms-mono" style="height:36px;" />
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const pushThemeToIframe = () => {
      const ifr = stage.querySelector('#themePreviewIframe');
      if (ifr && ifr.contentWindow) {
        ifr.contentWindow.postMessage(
          { type: 'DARAM_PREVIEW_BUNDLE', payload: { settings: st } },
          window.location.origin
        );
      }
    };

    const pvBtn = stage.querySelector('#btnToggleThemeLivePv');
    if (pvBtn) {
      pvBtn.onclick = () => {
        state.showThemeLivePreview = !state.showThemeLivePreview;
        renderThemeSettingsTab(stage, st);
      };
    }
    stage.querySelectorAll('[data-th-vp]').forEach((btn) => {
      btn.onclick = () => {
        state.themePreviewViewport = btn.dataset.thVp;
        const ifr = stage.querySelector('#themePreviewIframe');
        if (ifr) ifr.style.width = state.themePreviewViewport === 'mobile' ? '390px' : '100%';
        stage.querySelectorAll('[data-th-vp]').forEach((b) => b.classList.toggle('is-active', b === btn));
      };
    });
    const themeIframe = stage.querySelector('#themePreviewIframe');
    if (themeIframe) {
      themeIframe.onload = () => {
        pushThemeToIframe();
        setTimeout(pushThemeToIframe, 350);
      };
    }

    const refreshSample = () => {
      const c = th.colors;
      const setCol = (sel, val) => {
        const el = stage.querySelector(sel);
        if (el) el.style.color = val;
      };
      setCol('#pvThHeading', c.heading);
      setCol('#pvThBody', c.body);
      setCol('#pvThMuted', c.muted);
      setCol('#pvThAccent', c.accent);
      setCol('#pvThDarkHeading', c.darkHeading);
      setCol('#pvThDarkBody', c.darkBody);
      pushThemeToIframe();
    };

    stage.querySelectorAll('[data-pmode]').forEach((btn) => {
      btn.onclick = () => {
        th.photoMode = btn.dataset.pmode;
        th.monochromeDefault = th.photoMode === 'mono';
        markDirty();
        renderThemeSettingsTab(stage, st);
      };
    });

    stage.querySelectorAll('[data-theme-preset]').forEach((btn) => {
      btn.onclick = () => {
        const preset = THEME_PRESETS[btn.dataset.themePreset];
        if (!preset) return;
        th.colors = { ...preset.colors };
        markDirty();
        renderThemeSettingsTab(stage, st);
        showToast(`"${preset.label}" 컬러 프리셋이 적용되었습니다. [공개하기]를 누르면 반영됩니다.`);
      };
    });

    stage.querySelector('#btnResetDefaultTheme').onclick = () => {
      th.photoMode = 'mono';
      th.monochromeDefault = true;
      th.colors = { ...THEME_PRESETS.edition.colors };
      markDirty();
      renderThemeSettingsTab(stage, st);
      showToast('기본 흑백 모노톤 테마로 초기화되었습니다.');
    };

    stage.querySelectorAll('[data-th-pick]').forEach((pk) => {
      pk.oninput = () => {
        const k = pk.dataset.thPick;
        const bg = pk.dataset.thBg;
        const val = pk.value.toUpperCase();
        th.colors[k] = val;
        const hexInp = stage.querySelector(`[data-th-hex="${k}"]`);
        if (hexInp) hexInp.value = val;
        const warn = stage.querySelector(`[data-th-warn="${k}"]`);
        if (warn) warn.style.display = calcContrastRatio(val, bg) < 3.0 ? '' : 'none';
        refreshSample();
        markDirty();
      };
    });

    stage.querySelectorAll('[data-th-hex]').forEach((inp) => {
      inp.oninput = () => {
        const k = inp.dataset.thHex;
        const bg = inp.dataset.thBg;
        const val = inp.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
          const upper = val.toUpperCase();
          th.colors[k] = upper;
          const pk = stage.querySelector(`[data-th-pick="${k}"]`);
          if (pk) pk.value = upper;
          const warn = stage.querySelector(`[data-th-warn="${k}"]`);
          if (warn) warn.style.display = calcContrastRatio(upper, bg) < 3.0 ? '' : 'none';
          refreshSample();
          markDirty();
        }
      };
    });
  }

  function renderSettingsModule(ws) {
    const st = state.workingData;
    const tabs = [
      { id: 'general', label: '기본 정보 · 오시는 길', ic: 'pin' },
      { id: 'theme', label: '디자인 · 컬러 테마', ic: 'tone' },
      { id: 'seo', label: '검색 노출 · SEO 메타', ic: 'search' },
      { id: 'links', label: 'SNS · 예약 · 앱 링크', ic: 'link' },
      { id: 'migration', label: '버전 복원 · 이관', ic: 'history' },
      { id: 'audit', label: '보안 작업 이력', ic: 'shield' }
    ];

    ws.innerHTML = `
      ${renderDraftBannerHtml()}
      <div class="cms-stack">
        <div class="cms-tabs cms-tabs-scroll">
          ${tabs
            .map(
              (t) => `
            <button type="button" class="cms-tab cms-inline-icon ${state.settingsTab === t.id ? 'is-active' : ''}" data-stab="${t.id}">
              ${icon(t.ic)}<span>${escapeHtml(t.label)}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <div id="settingsTabStage"></div>
      </div>
    `;

    const discardBtn = ws.querySelector('[data-action="discard-draft"]');
    if (discardBtn) discardBtn.onclick = handleDiscardDraft;

    ws.querySelectorAll('[data-stab]').forEach((btn) => {
      btn.onclick = () => {
        state.settingsTab = btn.dataset.stab;
        renderSettingsModule(ws);
      };
    });

    const stage = ws.querySelector('#settingsTabStage');

    if (state.settingsTab === 'general') {
      stage.innerHTML = `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title cms-inline-icon">${icon('pin')}<span>연락처 · 오시는 길 공통 정보</span></h2>
            <span class="cms-hint">메인·서브페이지 푸터와 오시는 길에 공통 적용됩니다.</span>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-field">
              <label class="cms-label">헤더 브랜드 워드마크</label>
              <input type="text" data-st="siteName" value="${escapeHtml(st.siteName || '')}" class="cms-input" />
            </div>

            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">네이버 스마트콜 번호</label>
                <input type="text" data-st="smartCall" value="${escapeHtml(st.smartCall || '')}" class="cms-input cms-tabular" />
              </div>
              <div class="cms-field">
                <label class="cms-label">문자 상담 번호</label>
                <input type="text" data-st="smsPhone" value="${escapeHtml(st.smsPhone || '')}" class="cms-input cms-tabular" />
              </div>
            </div>
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">카카오톡 채널명</label>
                <input type="text" data-st="kakaoChannel" value="${escapeHtml(st.kakaoChannel || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">방문 상담 접수 수신 이메일</label>
                <input type="email" data-st="inquiryEmail" value="${escapeHtml(st.inquiryEmail || 'osan3304@gmail.com')}" placeholder="예: studio@example.com" class="cms-input" />
                <p class="cms-hint">홈페이지에서 방문 상담 신청 시 이 이메일로 알림이 발송되며, 관리자 [방문 상담 신청]에도 자동 저장됩니다.</p>
              </div>
            </div>

            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">도로명 주소</label>
                <input type="text" data-st="addressLine" value="${escapeHtml(st.addressLine || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">역세권 거리 안내</label>
                <input type="text" data-st="stationLine" value="${escapeHtml(st.stationLine || '')}" class="cms-input" />
              </div>
            </div>

            <div class="cms-field">
              <label class="cms-label">건물 위치 보조 설명</label>
              <input type="text" data-st="buildingHint" value="${escapeHtml(st.buildingHint || '')}" class="cms-input" />
            </div>

            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">평일 운영시간 표기</label>
                <input type="text" data-st="hoursWeekday" value="${escapeHtml(st.hoursWeekday || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">주말 운영시간 표기</label>
                <input type="text" data-st="hoursWeekend" value="${escapeHtml(st.hoursWeekend || '')}" class="cms-input" />
              </div>
            </div>

            <div class="cms-field">
              <label class="cms-label">주차 · 엘리베이터 안내</label>
              <textarea data-st="parkingGuide" rows="2" class="cms-textarea">${escapeHtml(st.parkingGuide || '')}</textarea>
            </div>

            <div class="cms-field">
              <label class="cms-label">푸터 카피라이트</label>
              <input type="text" data-st="copyright" value="${escapeHtml(st.copyright || '')}" class="cms-input" />
            </div>
          </div>
        </div>
      `;
    } else if (state.settingsTab === 'theme') {
      renderThemeSettingsTab(stage, st);
    } else if (state.settingsTab === 'seo') {
      renderSeoSettingsTab(stage, st);
    } else if (state.settingsTab === 'links') {
      stage.innerHTML = `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <h2 class="cms-panel-title">외부 예약 · 공식 SNS · 온스튜디오 앱 링크</h2>
          </div>
          <div class="cms-panel-body cms-stack">
            <div class="cms-grid-2">
              <div class="cms-field">
                <label class="cms-label">네이버 플레이스 · 예약 URL</label>
                <input type="url" data-st="naverPlaceUrl" value="${escapeHtml(st.naverPlaceUrl || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">공식 인스타그램 URL</label>
                <input type="url" data-st="instagramUrl" value="${escapeHtml(st.instagramUrl || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">공식 네이버 카페 URL</label>
                <input type="url" data-st="naverCafeUrl" value="${escapeHtml(st.naverCafeUrl || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">공식 네이버 블로그 URL</label>
                <input type="url" data-st="naverBlogUrl" value="${escapeHtml(st.naverBlogUrl || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">온스튜디오 회원 앱 (iOS App Store)</label>
                <input type="url" data-st="appStoreUrl" value="${escapeHtml(st.appStoreUrl || '')}" class="cms-input" />
              </div>
              <div class="cms-field">
                <label class="cms-label">온스튜디오 회원 앱 (Google Play)</label>
                <input type="url" data-st="googlePlayUrl" value="${escapeHtml(st.googlePlayUrl || '')}" class="cms-input" />
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (state.settingsTab === 'migration') {
      stage.innerHTML = `
        <div class="cms-stack">
          <div class="cms-panel">
            <div class="cms-panel-header">
              <h2 class="cms-panel-title">클라이언트 Netlify 계정 1-Click 전체 이관 (Export / Import)</h2>
            </div>
            <div class="cms-panel-body cms-stack">
              <p class="cms-hint">추후 클라이언트(디야나요가) 전용 Netlify 계정으로 사이트를 이전할 때, 현재 운영 중인 모든 콘텐츠(공개본·임시저장본)와 업로드된 미디어 이미지 원본을 단일 패키지로 내보내고 새 계정에서 그대로 복원할 수 있습니다.</p>
              <div class="cms-row-gap" style="flex-wrap:wrap;">
                <button type="button" id="btnExportAllBundle" class="cms-btn cms-btn-primary">전체 백업 패키지 다운로드 (.json)</button>
                <input type="file" id="importBundleFileInput" accept="application/json,.json" hidden />
                <button type="button" id="btnImportAllBundle" class="cms-btn cms-btn-outline">전체 백업 패키지 가져오기 (복원)</button>
              </div>
            </div>
          </div>

          <div class="cms-panel">
            <div class="cms-panel-header">
              <h2 class="cms-panel-title cms-inline-icon">${icon('history')}<span>영역별 이전 공개 버전 복원 (최근 10개 보관)</span></h2>
            </div>
            <div class="cms-panel-body cms-stack">
              <div style="border:1px solid #E2E2E2;background:#FAFAFA;padding:14px 16px;" class="cms-stack-sm">
                <p style="margin:0;font-size:13px;font-weight:700;color:#111111;">처음 사용하시나요? 이렇게 복원하세요</p>
                <p style="margin:0;font-size:12.5px;color:#525252;line-height:1.68;">
                  · <strong>언제 사용하나요?</strong> 내용을 수정해 「공개하기」를 누른 뒤, 실수가 있거나 예전 내용으로 되돌리고 싶을 때 사용합니다. 공개할 때마다 이전 버전이 자동으로 최대 10개까지 보관됩니다.<br />
                  · <strong>사용 방법:</strong> ① 아래에서 되돌릴 영역 버튼을 클릭 → ② 오른쪽 목록에서 원하는 날짜·시간 선택 → ③ <strong>「이 버전으로 복원」</strong> 클릭 시 홈페이지에 바로 복구됩니다.<br />
                  · <strong>안심 안내:</strong> 복원 버튼을 눌러도 직전 상태가 백업으로 남기 때문에 언제든 다시 되돌릴 수 있으며, 다른 영역(예: 시간표·소식)에는 영향을 주지 않습니다.
                </p>
              </div>
              <div class="cms-grid-4">
                ${Object.entries(CONTENT_LABELS)
                  .map(
                    ([k, label]) => `
                  <button type="button" class="cms-btn cms-btn-outline" data-open-ver="${k}">${escapeHtml(label)} 복원</button>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="cms-panel">
            <div class="cms-panel-header">
              <h2 class="cms-panel-title cms-inline-icon">${icon('shield')}<span>관리자 비밀번호 변경 · 해시(SHA-256) 생성기</span></h2>
              <span id="pwStatusBadge" class="cms-tag ${state.overview?.passwordOverride?.active ? 'cms-tag-dark' : 'cms-tag-muted'}">
                ${
                  state.overview?.passwordOverride?.active
                    ? `CMS 변경 비밀번호 적용 중 (${escapeHtml(formatDateTime(state.overview.passwordOverride.updatedAt))})`
                    : 'Netlify 환경변수 기본 비밀번호 사용 중'
                }
              </span>
            </div>
            <div class="cms-panel-body cms-stack">
              <p class="cms-hint">새 비밀번호를 입력하고 <strong>SHA-256 해시 생성</strong>을 누르면 브라우저에서 안전하게 암호화됩니다. 생성된 해시는 복사하거나 현재 비밀번호 확인 후 버튼 한 번으로 서버에 즉시 적용할 수 있습니다.</p>

              <div class="cms-grid-2">
                <div class="cms-field">
                  <label class="cms-label">현재 비밀번호 확인 (즉시 적용 시 필수)</label>
                  <input type="password" id="stHashCurrentPw" placeholder="현재 로그인 비밀번호 입력" class="cms-input" autocomplete="current-password" />
                </div>
                <div class="cms-field">
                  <label class="cms-label">새 관리자 비밀번호</label>
                  <div class="cms-row-gap">
                    <div style="position:relative;display:flex;align-items:center;flex:1;">
                      <input type="password" id="stHashPlain" placeholder="새 비밀번호 입력 (6자 이상 권장)" class="cms-input" style="width:100%;padding-right:38px;" autocomplete="new-password" />
                      <button type="button" id="btnToggleHashPlain" aria-label="비밀번호 보기" title="비밀번호 보기/숨기기" style="position:absolute;right:4px;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:0;background:transparent;color:#666666;cursor:pointer;">${icon('eye')}</button>
                    </div>
                    <button type="button" id="btnGenStHash" class="cms-btn cms-btn-outline">해시 생성</button>
                  </div>
                </div>
              </div>

              <div class="cms-row-gap" style="flex-wrap:wrap;">
                <input type="text" id="stHashResult" readonly placeholder="생성된 해시값이 여기에 표시됩니다" class="cms-input cms-mono" style="flex:1;min-width:240px;background:#FAFAFA;" />
                <button type="button" id="btnCopyStHash" class="cms-btn cms-btn-outline" disabled>
                  ${icon('copy')}<span>해시 복사</span>
                </button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #EAEAEA;">
                <p class="cms-hint" style="margin:0;color:#333333;">생성된 해시를 서버에 즉시 반영하여 다음 로그인부터 새 비밀번호로 바로 적용합니다.</p>
                <div class="cms-row-gap" style="flex-wrap:wrap;">
                  <button type="button" id="btnResetEnvPass" class="cms-btn cms-btn-ghost cms-btn-sm" title="Netlify 환경변수에 등록된 기본 비밀번호로 되돌립니다">기본 비밀번호로 복원</button>
                  <button type="button" id="btnApplyStHash" class="cms-btn cms-btn-primary" disabled>새 비밀번호 즉시 적용하기 →</button>
                </div>
              </div>

              <div style="border:1px solid #E2E2E2;background:#FAFAFA;padding:14px 16px;" class="cms-stack-sm">
                <p style="margin:0;font-size:13px;font-weight:700;color:#111111;">왜 평문 대신 해시(Hash)를 저장하나요?</p>
                <p style="margin:0;font-size:12.5px;color:#525252;line-height:1.65;">
                  1) Netlify 대시보드나 서버 저장소에 접근하더라도 원본 비밀번호를 역산할 수 없습니다.<br />
                  2) 로그인 시 입력한 비밀번호를 서버 함수(Netlify Functions)가 동일하게 SHA-256으로 변환한 뒤, 두 해시 문자열이 일치하는지만 비교하여 인증합니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      `;

      stage.querySelector('#btnExportAllBundle').onclick = async () => {
        try {
          showToast('전체 콘텐츠 및 미디어 백업 패키지를 생성 중입니다...');
          const pkg = await cmsFetch('/api/admin/export');
          const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `daram-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
          showToast('전체 백업 패키지 다운로드가 완료되었습니다.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      };

      const impInput = stage.querySelector('#importBundleFileInput');
      stage.querySelector('#btnImportAllBundle').onclick = () => impInput.click();
      impInput.onchange = async () => {
        if (!impInput.files?.length) return;
        const file = impInput.files[0];
        const ok = await openConfirmModal({
          title: '전체 백업 패키지 복원',
          message: `"${file.name}" 파일의 모든 콘텐츠와 미디어를 현재 사이트에 덮어쓰기 복원하시겠습니까?`,
          confirmText: '전체 복원 실행',
          danger: true
        });
        if (!ok) {
          impInput.value = '';
          return;
        }
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          showToast('백업 데이터를 서버 Blobs 저장소로 복원 중입니다...');
          await cmsFetch('/api/admin/import', { method: 'POST', body: parsed });
          state.mediaCache = null;
          await loadContentState('settings');
          renderSettingsModule(ws);
          showToast('전체 콘텐츠 및 미디어 이관 복원이 완료되었습니다!');
        } catch (err) {
          showToast(err.message || '백업 파일 형식이 올바르지 않습니다.', 'error');
        } finally {
          impInput.value = '';
        }
      };

      stage.querySelectorAll('[data-open-ver]').forEach((btn) => {
        btn.onclick = () => openVersionDrawer(btn.dataset.openVer);
      });

      const hashPlainEl = stage.querySelector('#stHashPlain');
      const hashResultEl = stage.querySelector('#stHashResult');
      const btnTogglePlain = stage.querySelector('#btnToggleHashPlain');
      const btnCopyHash = stage.querySelector('#btnCopyStHash');
      const btnApplyHash = stage.querySelector('#btnApplyStHash');
      const btnResetEnvPass = stage.querySelector('#btnResetEnvPass');

      const copyTextSafe = async (text) => {
        if (!text) return false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
          }
        } catch {
          // Fallback below
        }
        try {
          hashResultEl.focus();
          hashResultEl.select();
          return document.execCommand('copy');
        } catch {
          return false;
        }
      };

      btnTogglePlain.onclick = () => {
        const isPw = hashPlainEl.type === 'password';
        hashPlainEl.type = isPw ? 'text' : 'password';
        btnTogglePlain.innerHTML = isPw ? icon('eyeOff') : icon('eye');
        btnTogglePlain.setAttribute('aria-label', isPw ? '비밀번호 숨기기' : '비밀번호 보기');
      };

      const runGenerateHash = async () => {
        const plain = hashPlainEl.value;
        if (!plain || plain.length < 4) {
          showToast('새 관리자 비밀번호를 4자 이상 입력해 주세요.', 'error');
          hashPlainEl.focus();
          return;
        }
        const hex = await browserSha256Hex(plain);
        hashResultEl.value = hex;
        btnCopyHash.disabled = false;
        btnApplyHash.disabled = false;
        const copied = await copyTextSafe(hex);
        showToast(
          copied
            ? 'SHA-256 해시가 생성되어 클립보드에 자동 복사되었습니다.'
            : 'SHA-256 해시가 생성되었습니다. 복사 또는 즉시 적용 버튼을 눌러 주세요.'
        );
      };

      stage.querySelector('#btnGenStHash').onclick = runGenerateHash;
      hashPlainEl.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          runGenerateHash();
        }
      };

      btnCopyHash.onclick = async () => {
        const hex = hashResultEl.value.trim();
        if (!hex) return;
        const ok = await copyTextSafe(hex);
        if (ok) {
          const prevHtml = btnCopyHash.innerHTML;
          btnCopyHash.innerHTML = `${icon('check')}<span>복사됨</span>`;
          showToast('SHA-256 해시값이 클립보드에 복사되었습니다.');
          setTimeout(() => {
            btnCopyHash.innerHTML = prevHtml;
          }, 1800);
        } else {
          showToast('복사에 실패했습니다. 해시 칸을 직접 선택해 복사해 주세요.', 'error');
        }
      };

      btnApplyHash.onclick = async () => {
        const hex = hashResultEl.value.trim();
        const curPwEl = stage.querySelector('#stHashCurrentPw');
        const currentPassword = curPwEl ? curPwEl.value : '';
        if (!currentPassword) {
          showToast('보안을 위해 현재 비밀번호를 먼저 입력해 주세요.', 'error');
          curPwEl?.focus();
          return;
        }
        if (!/^[a-f0-9]{64}$/i.test(hex)) {
          showToast('먼저 SHA-256 해시를 생성해 주세요.', 'error');
          return;
        }
        const ok = await openConfirmModal({
          title: '관리자 비밀번호 즉시 적용',
          message: '생성된 SHA-256 해시로 관리자 비밀번호를 즉시 변경하시겠습니까? 변경 후에는 다음 로그인부터 새 비밀번호를 입력해야 합니다.',
          confirmText: '즉시 적용하기'
        });
        if (!ok) return;
        try {
          btnApplyHash.disabled = true;
          const res = await cmsFetch('/api/admin/password', {
            method: 'POST',
            body: { currentPassword, passHash: hex }
          });
          hashPlainEl.value = '';
          if (curPwEl) curPwEl.value = '';
          const badge = stage.querySelector('#pwStatusBadge');
          if (badge) {
            badge.className = 'cms-tag cms-tag-dark';
            badge.textContent = `CMS 변경 비밀번호 적용 중 (${formatDateTime(res.updatedAt)})`;
          }
          if (state.overview) {
            state.overview.passwordOverride = { active: true, updatedAt: res.updatedAt };
          }
          showToast('새 관리자 비밀번호가 서버에 즉시 적용되었습니다!');
        } catch (err) {
          showToast(err.message || '비밀번호 적용 중 오류가 발생했습니다.', 'error');
        } finally {
          btnApplyHash.disabled = false;
        }
      };

      btnResetEnvPass.onclick = async () => {
        const ok = await openConfirmModal({
          title: '기본 비밀번호로 복원',
          message: 'CMS에서 변경한 비밀번호를 해제하고, Netlify 환경변수에 설정된 기본 비밀번호로 되돌리시겠습니까?',
          confirmText: '기본 비밀번호로 복원',
          danger: true
        });
        if (!ok) return;
        try {
          await cmsFetch('/api/admin/password', {
            method: 'POST',
            body: { resetToEnv: true }
          });
          const badge = stage.querySelector('#pwStatusBadge');
          if (badge) {
            badge.className = 'cms-tag cms-tag-muted';
            badge.textContent = 'Netlify 환경변수 기본 비밀번호 사용 중';
          }
          if (state.overview) {
            state.overview.passwordOverride = { active: false, updatedAt: null };
          }
          showToast('Netlify 환경변수 기본 비밀번호로 복원되었습니다.');
        } catch (err) {
          showToast(err.message || '복원 중 오류가 발생했습니다.', 'error');
        }
      };
    } else if (state.settingsTab === 'audit') {
      stage.innerHTML = `<div class="cms-skeleton"></div>`;
      cmsFetch('/api/admin/overview')
        .then((ov) => {
          const allLogs = ov.auditLogs || [];
          const renderAuditTable = () => {
            const af = state.auditFilter || 'ALL';
            const matchFilter = (l) => {
              const a = String(l.action || '');
              if (af === 'ALL') return true;
              if (af === 'PUBLISH') return a === 'PUBLISH' || a === 'RESTORE_PUBLISH';
              if (af === 'DRAFT') return a.startsWith('DRAFT') || a === 'RESET_SEED';
              if (af === 'RESTORE') return a.startsWith('RESTORE') || a.includes('BUNDLE');
              if (af === 'AUTH') return a === 'LOGIN' || a.startsWith('PASSWORD');
              if (af === 'MEDIA') return a.startsWith('MEDIA');
              if (af === 'INQUIRY') return a.startsWith('INQUIRY');
              return true;
            };
            const logs = allLogs.filter(matchFilter);

            stage.innerHTML = `
              <div class="cms-panel">
                <div class="cms-panel-header">
                  <h2 class="cms-panel-title cms-inline-icon">${icon('history')}<span>관리자 보안 작업 이력 (최근 <span class="cms-tabular">${logs.length}</span> / ${allLogs.length}건)</span></h2>
                </div>
                <div style="padding:12px 18px;border-bottom:1px solid #EAEAEA;background:#FAFAFA;">
                  <div class="cms-tabs cms-tabs-scroll">
                    <button type="button" class="cms-tab ${af === 'ALL' ? 'is-active' : ''}" data-af="ALL">전체 (${allLogs.length})</button>
                    <button type="button" class="cms-tab ${af === 'PUBLISH' ? 'is-active' : ''}" data-af="PUBLISH">공개</button>
                    <button type="button" class="cms-tab ${af === 'DRAFT' ? 'is-active' : ''}" data-af="DRAFT">임시저장</button>
                    <button type="button" class="cms-tab ${af === 'RESTORE' ? 'is-active' : ''}" data-af="RESTORE">복원·백업</button>
                    <button type="button" class="cms-tab ${af === 'AUTH' ? 'is-active' : ''}" data-af="AUTH">로그인·보안</button>
                    <button type="button" class="cms-tab ${af === 'MEDIA' ? 'is-active' : ''}" data-af="MEDIA">미디어</button>
                    <button type="button" class="cms-tab ${af === 'INQUIRY' ? 'is-active' : ''}" data-af="INQUIRY">상담관리</button>
                  </div>
                </div>
                ${
                  logs.length === 0
                    ? `<div class="cms-empty">선택한 유형의 작업 이력이 없습니다.</div>`
                    : `<div class="cms-table-wrap">
                        <table class="cms-table cms-table-responsive">
                          <thead>
                            <tr>
                              <th>일시</th>
                              <th>관리자</th>
                              <th>작업 코드</th>
                              <th>대상</th>
                              <th>내용</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${logs
                              .map(
                                (l) => `
                              <tr>
                                <td class="cms-tabular cms-col-nowrap">${escapeHtml(formatDateTime(l.ts))}</td>
                                <td class="cms-col-nowrap">${escapeHtml(l.actor || '-')}</td>
                                <td class="cms-col-nowrap"><span class="cms-tag">${escapeHtml(l.action)}</span></td>
                                <td class="cms-col-nowrap">${escapeHtml(l.target || '-')}</td>
                                <td class="cms-m-grow">${escapeHtml(l.detail || '')}</td>
                              </tr>
                            `
                              )
                              .join('')}
                          </tbody>
                        </table>
                      </div>`
                }
              </div>
            `;

            stage.querySelectorAll('[data-af]').forEach((btn) => {
              btn.onclick = () => {
                state.auditFilter = btn.dataset.af;
                renderAuditTable();
              };
            });
          };
          renderAuditTable();
        })
        .catch((err) => {
          stage.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
        });
    }

    stage.querySelectorAll('[data-st]').forEach((el) => {
      el.oninput = () => {
        st[el.dataset.st] = el.value;
        markDirty();
      };
    });
  }

  // ==================== 15-B. MODULE: VISIT INQUIRIES (방문 상담 신청) ====================
  async function renderInquiriesModule(ws) {
    ws.innerHTML = `<div class="cms-skeleton"></div>`;
    try {
      const data = await cmsFetch('/api/admin/inquiries');
      const items = Array.isArray(data.items) ? data.items : [];
      let currentEmail = data.inquiryEmail || 'osan3304@gmail.com';

      const statusMeta = {
        new: { label: '신규 접수', cls: 'cms-tag-dark' },
        contacted: { label: '연락 완료', cls: 'cms-tag-muted' },
        done: { label: '상담 완료', cls: '' }
      };

      const syncInquiryBadge = () => {
        if (state.overview) {
          state.overview.inquiryStats = {
            total: items.length,
            unread: items.filter((x) => !x.status || x.status === 'new').length
          };
          renderSidebar();
        }
      };
      syncInquiryBadge();

      const renderView = () => {
        const q = String(state.inquiriesQuery || '').trim().toLowerCase();
        const stFilter = state.inquiriesStatus || 'ALL';
        const cntNew = items.filter((x) => !x.status || x.status === 'new').length;
        const cntContacted = items.filter((x) => x.status === 'contacted').length;
        const cntDone = items.filter((x) => x.status === 'done').length;

        const filtered = items.filter((item) => {
          const st = item.status || 'new';
          if (stFilter !== 'ALL' && st !== stFilter) return false;
          if (q) {
            const hay = `${item.refId || ''} ${item.name || ''} ${item.phone || ''} ${item.notes || ''} ${item.memo || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        ws.innerHTML = `
          <div class="cms-stack">
            <!-- Admin Notification Email Quick Editor -->
            <div class="cms-panel">
              <div class="cms-panel-header">
                <div>
                  <h2 class="cms-panel-title cms-inline-icon">${icon('inquiries')}<span>방문 상담 접수 알림 이메일 설정</span></h2>
                  <p class="cms-hint" style="margin-top:4px;">홈페이지에서 방문 상담이 접수되면 아래 관리자 이메일로 자동 발송되며, 동시에 아래 목록에도 실시간 저장됩니다.</p>
                </div>
              </div>
              <div class="cms-panel-body">
                <div class="cms-row-gap" style="flex-wrap:wrap;">
                  <input type="email" id="inqAdminEmailInput" value="${escapeHtml(currentEmail)}" placeholder="상담 알림 받을 이메일 주소 입력" class="cms-input" style="max-width:360px;" />
                  <button type="button" id="btnSaveInqEmail" class="cms-btn cms-btn-primary">수신 이메일 저장</button>
                </div>
                <p class="cms-hint" style="margin-top:8px;">* 새 이메일로 처음 변경한 경우, 첫 상담 접수 시 FormSubmit 인증 메일이 1회 발송될 수 있으니 메일함에서 인증 버튼을 눌러 주세요.</p>
              </div>
            </div>

            <!-- Inquiries List Panel -->
            <div class="cms-panel">
              <div class="cms-panel-header">
                <h2 class="cms-panel-title">상담 신청 접수 목록 (<span class="cms-tabular">${items.length}</span>건)</h2>
                <div class="cms-row-gap" style="flex-wrap:wrap;">
                  <button type="button" id="btnExportInquiriesCsv" class="cms-btn cms-btn-outline cms-btn-sm" ${items.length === 0 ? 'disabled' : ''}>${icon('download')}<span>엑셀(CSV) 다운로드</span></button>
                  <button type="button" id="btnRefreshInquiries" class="cms-btn cms-btn-outline cms-btn-sm">${icon('history')}<span>새로고침</span></button>
                </div>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid #EAEAEA;background:#FAFAFA;">
                <div class="cms-tabs cms-tabs-scroll">
                  <button type="button" class="cms-tab ${stFilter === 'ALL' ? 'is-active' : ''}" data-inq-st="ALL">전체 (${items.length})</button>
                  <button type="button" class="cms-tab ${stFilter === 'new' ? 'is-active' : ''}" data-inq-st="new">신규 접수 (${cntNew})</button>
                  <button type="button" class="cms-tab ${stFilter === 'contacted' ? 'is-active' : ''}" data-inq-st="contacted">연락 완료 (${cntContacted})</button>
                  <button type="button" class="cms-tab ${stFilter === 'done' ? 'is-active' : ''}" data-inq-st="done">상담 완료 (${cntDone})</button>
                </div>
                <div class="cms-row-gap" style="flex:1;max-width:300px;min-width:180px;">
                  <input type="search" id="inqSearchInput" value="${escapeHtml(state.inquiriesQuery || '')}" placeholder="성함 · 연락처 · 문의내용 검색..." class="cms-input" style="height:34px;font-size:12.5px;" />
                </div>
              </div>

              ${
                filtered.length === 0
                  ? `<div class="cms-empty">${q || stFilter !== 'ALL' ? '조건에 맞는 상담 신청 내역이 없습니다.' : '아직 접수된 방문 상담 신청이 없습니다. 홈페이지에서 상담 신청이 들어오면 여기에 자동으로 쌓입니다.'}</div>`
                  : `<div class="cms-table-wrap">
                      <table class="cms-table cms-table-responsive">
                        <thead>
                          <tr>
                            <th style="width:140px;">접수번호 · 일시</th>
                            <th style="width:150px;">신청인 · 연락처</th>
                            <th style="width:170px;">희망 방문일 · 경험</th>
                            <th>문의 내용 · 관리자 메모</th>
                            <th style="width:130px;">처리 상태</th>
                            <th style="text-align:right;width:116px;">복사 · 삭제</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${filtered
                            .map((item) => {
                              const st = item.status || 'new';
                              const sm = statusMeta[st] || statusMeta.new;
                              return `
                                <tr class="${st === 'done' ? 'is-row-muted' : ''}">
                                  <td class="cms-tabular cms-col-nowrap">
                                    <strong style="font-size:12.5px;display:block;">${escapeHtml(item.refId || item.id)}</strong>
                                    <span class="cms-hint">${escapeHtml(formatDateTime(item.createdAt))}</span>
                                  </td>
                                  <td class="cms-col-nowrap">
                                    <strong style="font-size:14px;display:block;">${escapeHtml(item.name)}</strong>
                                    <a href="tel:${escapeHtml(item.phone)}" class="cms-tabular" style="font-size:12.5px;color:#111111;text-decoration:underline;">${escapeHtml(item.phone)}</a>
                                  </td>
                                  <td>
                                    <strong style="font-size:12.5px;display:block;">${escapeHtml(item.date || '-')} · ${escapeHtml(item.time || '-')}</strong>
                                    <span class="cms-hint">${escapeHtml(item.level || '-')}</span>
                                  </td>
                                  <td class="cms-m-grow">
                                    <p style="margin:0 0 8px;font-size:13px;color:#222222;white-space:pre-line;line-height:1.55;">${escapeHtml(item.notes || '(문의 내용 없음)')}</p>
                                    <div class="cms-row-gap">
                                      <input type="text" data-inq-memo="${escapeHtml(item.id)}" value="${escapeHtml(item.memo || '')}" placeholder="상담 메모 입력 후 저장..." class="cms-input" style="height:30px;font-size:12px;flex:1;" />
                                      <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" data-inq-save-memo="${escapeHtml(item.id)}" style="height:30px;">메모 저장</button>
                                    </div>
                                  </td>
                                  <td class="cms-col-nowrap">
                                    <span class="cms-tag ${sm.cls}" style="margin-bottom:6px;display:inline-flex;">${escapeHtml(sm.label)}</span>
                                    <select class="cms-select" data-inq-status="${escapeHtml(item.id)}" style="height:32px;font-size:12px;">
                                      <option value="new" ${st === 'new' ? 'selected' : ''}>신규 접수</option>
                                      <option value="contacted" ${st === 'contacted' ? 'selected' : ''}>연락 완료</option>
                                      <option value="done" ${st === 'done' ? 'selected' : ''}>상담 완료</option>
                                    </select>
                                  </td>
                                  <td class="cms-m-footer" style="text-align:right;">
                                    <div class="cms-row-gap" style="justify-content:flex-end;">
                                      <button type="button" class="cms-btn cms-btn-outline cms-btn-icon" data-inq-copy="${escapeHtml(item.id)}" title="상담 내용 복사">${icon('copy')}</button>
                                      <button type="button" class="cms-btn cms-btn-danger cms-btn-icon" data-inq-del="${escapeHtml(item.id)}" title="삭제">${icon('trash')}</button>
                                    </div>
                                  </td>
                                </tr>
                              `;
                            })
                            .join('')}
                        </tbody>
                      </table>
                    </div>`
              }
            </div>
          </div>
        `;

        ws.querySelector('#btnSaveInqEmail').onclick = async () => {
          const inp = ws.querySelector('#inqAdminEmailInput');
          const email = (inp?.value || '').trim();
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showToast('올바른 이메일 주소를 입력해 주세요.', 'error');
            inp?.focus();
            return;
          }
          try {
            await cmsFetch('/api/admin/inquiry-email', { method: 'POST', body: { email } });
            currentEmail = email;
            showToast(`상담 접수 알림 이메일이 ${email} 로 저장되었습니다!`);
          } catch (err) {
            showToast(err.message || '이메일 저장에 실패했습니다.', 'error');
          }
        };

        ws.querySelector('#btnRefreshInquiries').onclick = () => renderInquiriesModule(ws);

        const csvBtn = ws.querySelector('#btnExportInquiriesCsv');
        if (csvBtn) {
          csvBtn.onclick = () => {
            const escCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
            const header = ['접수번호', '접수일시', '성함', '연락처', '희망방문일', '희망시간대', '수련경험', '처리상태', '문의내용', '관리자메모'];
            const rows = items.map((it) => [
              it.refId || it.id,
              formatDateTime(it.createdAt),
              it.name,
              it.phone,
              it.date,
              it.time,
              it.level,
              (statusMeta[it.status || 'new'] || statusMeta.new).label,
              it.notes || '',
              it.memo || ''
            ]);
            const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(escCsv).join(',')).join('\r\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `dhyana-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('상담 신청 내역 엑셀(CSV) 다운로드가 완료되었습니다.');
          };
        }

        ws.querySelectorAll('[data-inq-copy]').forEach((btn) => {
          btn.onclick = async () => {
            const found = items.find((x) => x.id === btn.dataset.inqCopy);
            if (!found) return;
            const summary = [
              `[디야나요가 방문 상담 접수] ${found.refId || found.id}`,
              `신청인: ${found.name} (${found.phone})`,
              `희망일시: ${found.date || '-'} · ${found.time || '-'}`,
              `수련경험: ${found.level || '-'}`,
              `문의내용: ${found.notes || '(없음)'}`,
              found.memo ? `메모: ${found.memo}` : ''
            ]
              .filter(Boolean)
              .join('\n');
            await navigator.clipboard?.writeText(summary);
            showToast('상담 신청 상세 내역이 클립보드에 복사되었습니다.');
          };
        });

        ws.querySelectorAll('[data-inq-st]').forEach((btn) => {
          btn.onclick = () => {
            state.inquiriesStatus = btn.dataset.inqSt;
            renderView();
          };
        });

        const searchEl = ws.querySelector('#inqSearchInput');
        if (searchEl) {
          let composing = false;
          searchEl.addEventListener('compositionstart', () => { composing = true; });
          searchEl.addEventListener('compositionend', (e) => {
            composing = false;
            state.inquiriesQuery = e.target.value;
            renderView();
            const nextInp = ws.querySelector('#inqSearchInput');
            if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
          });
          searchEl.oninput = (e) => {
            if (composing) return;
            state.inquiriesQuery = e.target.value;
            renderView();
            const nextInp = ws.querySelector('#inqSearchInput');
            if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
          };
        }

        ws.querySelectorAll('[data-inq-status]').forEach((sel) => {
          sel.onchange = async () => {
            const id = sel.dataset.inqStatus;
            const status = sel.value;
            try {
              const res = await cmsFetch('/api/admin/inquiry-update', { method: 'POST', body: { id, status } });
              const found = items.find((x) => x.id === id);
              if (found && res.item) Object.assign(found, res.item);
              syncInquiryBadge();
              showToast('상담 처리 상태가 변경되었습니다.');
              renderView();
            } catch (err) {
              showToast(err.message, 'error');
            }
          };
        });

        ws.querySelectorAll('[data-inq-save-memo]').forEach((btn) => {
          btn.onclick = async () => {
            const id = btn.dataset.inqSaveMemo;
            const memoInput = ws.querySelector(`[data-inq-memo="${id}"]`);
            const memo = memoInput ? memoInput.value : '';
            try {
              const res = await cmsFetch('/api/admin/inquiry-update', { method: 'POST', body: { id, memo } });
              const found = items.find((x) => x.id === id);
              if (found && res.item) Object.assign(found, res.item);
              showToast('관리자 메모가 저장되었습니다.');
            } catch (err) {
              showToast(err.message, 'error');
            }
          };
        });

        ws.querySelectorAll('[data-inq-del]').forEach((btn) => {
          btn.onclick = async () => {
            const id = btn.dataset.inqDel;
            const found = items.find((x) => x.id === id);
            const ok = await openConfirmModal({
              title: '상담 신청 삭제',
              message: `"${found?.name || id}" 님의 방문 상담 신청 내역을 삭제하시겠습니까?`,
              confirmText: '삭제하기',
              danger: true
            });
            if (!ok) return;
            try {
              await cmsFetch(`/api/admin/inquiry-delete?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
              const idx = items.findIndex((x) => x.id === id);
              if (idx >= 0) items.splice(idx, 1);
              syncInquiryBadge();
              showToast('상담 신청 내역이 삭제되었습니다.');
              renderView();
            } catch (err) {
              showToast(err.message, 'error');
            }
          };
        });
      };

      renderView();
    } catch (err) {
      ws.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
    }
  }

  // ==================== 16. ROUTER & MODULE LIFECYCLE ====================
  function renderActiveWorkspace() {
    const ws = document.getElementById('cmsWorkspace');
    if (!ws) return;

    switch (state.activeModuleId) {
      case 'dashboard':
        renderDashboardModule(ws);
        break;
      case 'home':
        renderMainVisualEditor(ws);
        break;
      case 'teachers':
        renderTeachersModule(ws);
        break;
      case 'stories':
        renderStoriesModule(ws);
        break;
      case 'gallery':
        renderGalleryModule(ws);
        break;
      case 'questions':
        renderQuestionsModule(ws);
        break;
      case 'schedule':
        renderScheduleModule(ws);
        break;
      case 'inquiries':
        renderInquiriesModule(ws);
        break;
      case 'popup':
        renderPopupModule(ws);
        break;
      case 'media':
        renderMediaModule(ws);
        break;
      case 'settings':
        renderSettingsModule(ws);
        break;
      default:
        renderDashboardModule(ws);
    }
  }

  async function navigateToModule(moduleId, { skipDirtyCheck = false } = {}) {
    const target = DARAM_MODULES.find((m) => m.id === moduleId) || DARAM_MODULES[0];

    if (!skipDirtyCheck && state.isDirty && target.id !== state.activeModuleId) {
      const ok = await openConfirmModal({
        title: '저장하지 않은 변경사항',
        message: '현재 화면에 아직 저장하지 않은 수정 내용이 있습니다.\n저장하지 않고 다른 메뉴로 이동하시겠습니까?',
        confirmText: '이동하기',
        danger: true
      });
      if (!ok) return;
    }

    closeMobileSidebar();
    exitArchiveView();
    if (target.id === 'schedule') {
      schArc.loaded = false;
      schTeachers.loaded = false;
      schTeachers.filter = '';
    }
    state.activeModuleId = target.id;
    state.isDirty = false;
    state.contentKey = target.contentKey;
    window.history.replaceState(null, '', `#/${target.id}`);

    renderSidebar();
    updateTopbarStatus();

    const ws = document.getElementById('cmsWorkspace');
    ws.innerHTML = `<div class="cms-skeleton"></div>`;

    try {
      if (target.contentKey) {
        await loadContentState(target.contentKey);
        if (target.id === 'schedule') await loadScheduleTeachers();
        if (target.id === 'home') {
          // Load companion docs so Visual Editor iframe previews live stories/schedule/settings seamlessly
          const [stRes, schRes, setRes] = await Promise.all([
            cmsFetch('/api/admin/content?key=stories'),
            cmsFetch('/api/admin/content?key=schedule'),
            cmsFetch('/api/admin/content?key=settings')
          ]);
          state.companion.stories = stRes.draft || stRes.live;
          state.companion.schedule = schRes.draft || schRes.live;
          state.companion.settings = setRes.draft || setRes.live;
        }
      }
      updateTopbarStatus();
      renderSidebar();
      renderActiveWorkspace();
    } catch (err) {
      ws.innerHTML = `<div class="cms-empty">${escapeHtml(err.message)}</div>`;
    }
  }

  // ==================== 17. AUTH GATE & SHELL BOOTSTRAP ====================
  function showLoginGate(setupRequired = false) {
    document.getElementById('cmsShell').hidden = true;
    document.getElementById('loginGate').hidden = false;
    document.getElementById('setupRequiredPanel').hidden = !setupRequired;
  }

  function showAppShell(adminId) {
    state.authenticated = true;
    state.adminId = adminId || 'admin';
    document.getElementById('adminActorLabel').textContent = state.adminId;
    document.getElementById('loginGate').hidden = true;
    document.getElementById('cmsShell').hidden = false;

    const hashMod = window.location.hash.replace(/^#\//, '').trim();
    const initialMod = DARAM_MODULES.some((m) => m.id === hashMod) ? hashMod : 'dashboard';
    if (initialMod !== 'dashboard') {
      cmsFetch('/api/admin/overview')
        .then((ov) => {
          state.overview = ov;
          renderSidebar();
        })
        .catch(() => {});
    }
    navigateToModule(initialMod, { skipDirtyCheck: true });
  }

  function openMobileSidebar() {
    document.getElementById('cmsSidebar').classList.add('is-open');
    document.getElementById('sidebarBackdrop').hidden = false;
  }

  function closeMobileSidebar() {
    document.getElementById('cmsSidebar').classList.remove('is-open');
    document.getElementById('sidebarBackdrop').hidden = true;
  }

  function bindGlobalEvents() {
    // Login password show/hide toggle (eye icon)
    const toggleLoginPwBtn = document.getElementById('toggleLoginPwBtn');
    const loginPwInput = document.getElementById('loginPassword');
    if (toggleLoginPwBtn && loginPwInput) {
      toggleLoginPwBtn.onclick = () => {
        const isPw = loginPwInput.type === 'password';
        loginPwInput.type = isPw ? 'text' : 'password';
        toggleLoginPwBtn.innerHTML = isPw ? icon('eyeOff') : icon('eye');
        toggleLoginPwBtn.setAttribute('aria-label', isPw ? '비밀번호 숨기기' : '비밀번호 보기');
        toggleLoginPwBtn.setAttribute('title', isPw ? '비밀번호 숨기기' : '비밀번호 보기');
      };
    }

    // Login form
    const loginForm = document.getElementById('loginForm');
    const loginErr = document.getElementById('loginErrorMsg');
    const loginBtn = document.getElementById('loginSubmitBtn');

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginErr.hidden = true;
      loginBtn.disabled = true;
      loginBtn.textContent = '인증 확인 중...';

      try {
        const id = document.getElementById('loginId').value.trim();
        const password = document.getElementById('loginPassword').value;
        const res = await cmsFetch('/api/auth/login', {
          method: 'POST',
          body: { id, password }
        });
        document.getElementById('loginPassword').value = '';
        showAppShell(res.adminId || id);
      } catch (err) {
        loginErr.textContent = err.message;
        loginErr.hidden = false;
        if (err.code === 'SETUP_REQUIRED') {
          document.getElementById('setupRequiredPanel').hidden = false;
        }
      } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = '관리자 로그인';
      }
    });

    // Gate SHA-256 helper
    document.getElementById('gateHashBtn').onclick = async () => {
      const val = document.getElementById('gateHashInput').value;
      if (!val) return;
      const hex = await browserSha256Hex(val);
      const out = document.getElementById('gateHashOutput');
      out.value = hex;
      out.hidden = false;
      out.select();
      await navigator.clipboard?.writeText(hex);
    };

    // Logout
    document.getElementById('logoutBtn').onclick = async () => {
      if (state.isDirty) {
        const ok = await openConfirmModal({
          title: '로그아웃 확인',
          message: '저장하지 않은 변경사항이 있습니다. 로그아웃하시겠습니까?',
          confirmText: '로그아웃',
          danger: true
        });
        if (!ok) return;
      }
      await cmsFetch('/api/auth/logout', { method: 'POST' });
      state.authenticated = false;
      state.isDirty = false;
      showLoginGate(false);
    };

    // Topbar & Mobile Action Buttons
    document.getElementById('btnSaveDraft').onclick = handleSaveDraft;
    document.getElementById('btnPublishLive').onclick = handlePublishLive;
    document.getElementById('btnOpenDiff').onclick = openDiffModal;
    document.getElementById('btnOpenVersions').onclick = () => openVersionDrawer(state.contentKey);
    const revertBtn = document.getElementById('btnRevertDirty');
    if (revertBtn) revertBtn.onclick = handleRevertDirty;

    // ESC closes topmost overlay / drawer / mobile sidebar
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeTopmostOverlay();
    });
    document.getElementById('btnMobileDraft').onclick = handleSaveDraft;
    document.getElementById('btnMobilePublish').onclick = handlePublishLive;
    document.getElementById('btnMobileVersions').onclick = () => openVersionDrawer(state.contentKey);

    // Mobile sidebar drawer
    document.getElementById('openSidebarMobileBtn').onclick = openMobileSidebar;
    document.getElementById('closeSidebarMobileBtn').onclick = closeMobileSidebar;
    document.getElementById('sidebarBackdrop').onclick = closeMobileSidebar;

    // Preview iframe handshake
    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'DARAM_PREVIEW_READY') {
        const curSec = HOME_SECTIONS.find((x) => x.key === state.activeHomeSection);
        broadcastLivePreview(curSec?.scrollKey || null);
      }
    });

    // Keyboard shortcut: Ctrl+S / Cmd+S -> Draft Save
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (state.authenticated && state.contentKey) {
          e.preventDefault();
          handleSaveDraft();
        }
      }
    });

    // Unsaved changes browser close guard
    window.addEventListener('beforeunload', (e) => {
      if (state.authenticated && state.isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  async function init() {
    bindGlobalEvents();
    try {
      const sess = await cmsFetch('/api/auth/session');
      if (sess.authenticated) {
        showAppShell(sess.adminId);
      } else {
        showLoginGate(Boolean(sess.setupRequired));
      }
    } catch {
      showLoginGate(false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
