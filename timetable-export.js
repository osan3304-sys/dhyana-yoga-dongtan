/* ==========================================================================
   DHYANA_YOGA — Shared Multi-Layout Timetable PNG Generator (v3)
   · Used by both Public Homepage (#timetable) and DARAM CMS (/admin.html#/schedule)
   · window.renderDhyanaTimetableCanvas(sch, styleOverride) -> HTMLCanvasElement (2x retina)
   · window.exportDhyanaTimetablePng(sch, styleOverride)     -> downloads / shares PNG
   · Layouts driven by sch.exportStyle JSON: editorial | grid | monthly-calendar
   ========================================================================== */
(function () {
  const SANS = '"Pretendard Variable", Pretendard, "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif';
  const SERIF = '"Noto Serif KR", Georgia, "Batang", serif';
  const LAYOUTS = ['editorial', 'grid', 'monthly-calendar'];
  const BG_MODES = ['solid', 'hanji', 'linen', 'gradient', 'image'];
  const COLOR_KEYS = ['bg', 'bgAlt', 'ink', 'sub', 'accent', 'line', 'cardBg', 'weekendAccent', 'aura1', 'aura2'];
  const DEFAULT_QUOTE = '몸과 호흡을 길잡이 삼아, 고요 속에 머무는 수련.';
  const DEFAULT_SUBTITLE = '디야나요가 정규수련';

  const DEFAULT_STYLE = {
    name: '기본 한지 오리지널',
    layout: 'editorial',
    bgMode: 'hanji',
    bgImageUrl: '',
    bgOverlayOpacity: 0.55,
    colors: {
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
    },
    typography: { headerFont: 'serif', bodyFont: 'sans', headerAlign: 'left' },
    headerSubtitle: DEFAULT_SUBTITLE,
    centerQuote: DEFAULT_QUOTE,
    footerNote: '',
    showYearInHeader: false,
    weekStart: 'sun',
    analysisSummary: ''
  };

  const BUILTIN_PRESETS = [
    { id: 'builtin-hanji', name: '기본 한지 오리지널', style: DEFAULT_STYLE },
    {
      id: 'builtin-grid',
      name: '모던 화이트 그리드',
      style: {
        ...DEFAULT_STYLE,
        name: '모던 화이트 그리드',
        layout: 'grid',
        bgMode: 'solid',
        colors: {
          bg: '#FFFFFF',
          bgAlt: '#F3F2EE',
          ink: '#1C1917',
          sub: '#6E6A63',
          accent: '#9A5B47',
          line: '#DDDAD2',
          cardBg: '#FFFFFF',
          weekendAccent: '#2F6F5E',
          aura1: '#F3E3DA',
          aura2: '#DCEDE7'
        },
        typography: { headerFont: 'sans', bodyFont: 'sans', headerAlign: 'left' },
        showYearInHeader: true,
        footerNote: '수업 일정은 스튜디오 사정에 따라 변경될 수 있습니다.'
      }
    },
    {
      id: 'builtin-calendar-2027',
      name: '2027 월간 캘린더',
      style: {
        ...DEFAULT_STYLE,
        name: '2027 월간 캘린더',
        layout: 'monthly-calendar',
        bgMode: 'linen',
        colors: {
          bg: '#F4F1EA',
          bgAlt: '#E9E4D8',
          ink: '#2B2A27',
          sub: '#6B655B',
          accent: '#A0553F',
          line: '#D3CBBB',
          cardBg: '#FBFAF6',
          weekendAccent: '#2F6F5E',
          aura1: '#F6B394',
          aura2: '#8AD4C6'
        },
        typography: { headerFont: 'serif', bodyFont: 'sans', headerAlign: 'center' },
        showYearInHeader: true,
        weekStart: 'sun',
        footerNote: '휴강·특강 일정은 디야나요가 공지를 확인해 주세요.'
      }
    }
  ];

  // ---------- Helpers ----------
  function cleanHex(v, fb) {
    const s = String(v == null ? '' : v).trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase();
    return fb;
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, max);
  }

  function normalizeStyle(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const cIn = src.colors && typeof src.colors === 'object' ? src.colors : {};
    const colors = {};
    COLOR_KEYS.forEach((k) => { colors[k] = cleanHex(cIn[k], DEFAULT_STYLE.colors[k]); });
    const tIn = src.typography && typeof src.typography === 'object' ? src.typography : {};
    const op = Number(src.bgOverlayOpacity);
    const url = cleanStr(src.bgImageUrl, 400);
    return {
      name: cleanStr(src.name, 60) || DEFAULT_STYLE.name,
      layout: LAYOUTS.includes(src.layout) ? src.layout : 'editorial',
      bgMode: BG_MODES.includes(src.bgMode) ? src.bgMode : 'hanji',
      bgImageUrl: /^(https?:\/\/|\/|images\/)/i.test(url) ? url : '',
      bgOverlayOpacity: Number.isFinite(op) ? Math.min(0.85, Math.max(0, op)) : 0.55,
      colors,
      typography: {
        headerFont: tIn.headerFont === 'sans' ? 'sans' : 'serif',
        bodyFont: tIn.bodyFont === 'serif' ? 'serif' : 'sans',
        headerAlign: tIn.headerAlign === 'center' ? 'center' : 'left'
      },
      headerSubtitle: src.headerSubtitle === undefined ? DEFAULT_SUBTITLE : cleanStr(src.headerSubtitle, 60),
      centerQuote: src.centerQuote === undefined ? DEFAULT_QUOTE : cleanStr(src.centerQuote, 120),
      footerNote: cleanStr(src.footerNote, 160),
      showYearInHeader: Boolean(src.showYearInHeader),
      weekStart: src.weekStart === 'mon' ? 'mon' : 'sun',
      analysisSummary: cleanStr(src.analysisSummary, 600)
    };
  }

  function hexToRgba(hex, a) {
    const h = cleanHex(hex, '#000000').slice(1);
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function parseYearMonth(sch) {
    const ym = String((sch && sch.yearMonth) || '');
    const m = ym.match(/^(\d{4})-(\d{2})$/);
    if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return { year: Number(m[1]), month: Number(m[2]), valid: true };
    const lbl = String((sch && sch.monthLabel) || '').match(/(\d{1,2})/);
    return { year: 2027, month: lbl ? Math.min(12, Math.max(1, Number(lbl[1]))) : 1, valid: false };
  }

  const formatShortTime = (t) => String(t || '').replace(/^0(\d:)/, '$1');
  const cleanSlash = (s) => String(s || '').replace(/\s*\/\s*/g, '/').trim();
  const timeToMinutes = (t) => {
    const m = String(t || '').match(/(\d{1,2}):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : 9999;
  };

  function splitAmPm(sessions) {
    const am = [];
    const pm = [];
    (sessions || []).forEach((s) => {
      const hr = parseInt(String(s.time || '0').split(':')[0], 10);
      if (hr < 13) am.push(s);
      else pm.push(s);
    });
    return { am, pm };
  }

  function categoryColor(cat, st) {
    switch (cat) {
      case 'mysore': return '#2F6F5E';
      case 'hatha': return '#9A5B47';
      case 'ashtanga': return '#475569';
      case 'alignment': return '#8A6D3B';
      case 'weekend': return st.colors.weekendAccent;
      default: return st.colors.accent;
    }
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function makeCanvas(W, H) {
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    return { canvas, ctx };
  }

  function fitText(ctx, text, maxW) {
    const s = String(text || '');
    if (!maxW || ctx.measureText(s).width <= maxW) return s;
    let out = s;
    while (out.length > 1 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
    return out + '…';
  }

  async function paintBackground(ctx, W, H, st) {
    const c = st.colors;
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    if (st.bgMode === 'gradient') {
      const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
      g.addColorStop(0, c.bg);
      g.addColorStop(1, c.bgAlt);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const r = ctx.createRadialGradient(W * 0.85, H * 0.08, 10, W * 0.85, H * 0.08, W * 0.6);
      r.addColorStop(0, hexToRgba(c.aura1, 0.22));
      r.addColorStop(1, hexToRgba(c.aura1, 0));
      ctx.fillStyle = r;
      ctx.fillRect(0, 0, W, H);
      return;
    }

    if (st.bgMode === 'image' && st.bgImageUrl) {
      const img = await loadImage(st.bgImageUrl);
      if (img) {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const s = Math.max(W / iw, H / ih);
        const dw = iw * s;
        const dh = ih * s;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        ctx.fillStyle = hexToRgba(c.bg, st.bgOverlayOpacity);
        ctx.fillRect(0, 0, W, H);
      }
      return;
    }

    let seed = 19202026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    if (st.bgMode === 'hanji') {
      const count = Math.round((W * H) / 166);
      for (let i = 0; i < count; i++) {
        const x = rand() * W;
        const y = rand() * H;
        const r = 0.4 + rand() * 1.25;
        const dark = rand() > 0.44;
        ctx.fillStyle = dark ? 'rgba(128, 118, 102, 0.06)' : 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(x, y, r, r);
      }
    } else if (st.bgMode === 'linen') {
      ctx.lineWidth = 1;
      for (let y = 0; y < H; y += 3) {
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(120, 110, 95, 0.045)' : 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, y + rand());
        ctx.lineTo(W, y + rand());
        ctx.stroke();
      }
      for (let x = 0; x < W; x += 3) {
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(120, 110, 95, 0.035)' : 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.moveTo(x + rand(), 0);
        ctx.lineTo(x + rand(), H);
        ctx.stroke();
      }
    }
  }

  // Draws "[2027] 1월 디야나요가 정규수련" header, honoring align / font / year
  function drawHeader(ctx, W, sch, st, { y, leftX = 86, numSize = 116, unitSize = 88, subSize = 26 }) {
    const c = st.colors;
    const ym = parseYearMonth(sch);
    const headFamily = st.typography.headerFont === 'sans' ? SANS : SERIF;
    const numWeight = st.typography.headerFont === 'sans' ? 700 : 400;
    const monthText = String(sch.monthLabel || (ym.month + '월')).trim();
    const numMatch = monthText.match(/^(\d+)(.*)$/);
    const subtitle = st.headerSubtitle;

    const segs = [];
    if (numMatch) {
      segs.push({ text: numMatch[1], font: `${numWeight} ${numSize}px ${headFamily}`, color: c.ink, sx: 0.88, dy: 0, gap: -2 });
      if (numMatch[2]) segs.push({ text: numMatch[2], font: `500 ${unitSize}px ${headFamily}`, color: c.ink, sx: 1, dy: -2, gap: 18 });
    } else {
      segs.push({ text: monthText, font: `500 ${unitSize}px ${headFamily}`, color: c.ink, sx: 1, dy: 0, gap: 18 });
    }
    if (subtitle) segs.push({ text: subtitle, font: `500 ${subSize}px ${SANS}`, color: c.sub, sx: 1, dy: -4, gap: 0 });

    let total = 0;
    segs.forEach((s, i) => {
      ctx.font = s.font;
      s.w = ctx.measureText(s.text).width * s.sx;
      total += s.w + (i < segs.length - 1 ? s.gap : 0);
    });
    const center = st.typography.headerAlign === 'center';
    let x = center ? (W - total) / 2 : leftX;

    if (st.showYearInHeader) {
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = center ? 'center' : 'left';
      ctx.fillStyle = c.accent;
      ctx.font = `700 22px ${SANS}`;
      const yearStr = `${ym.year}`.split('').join(' ');
      ctx.fillText(yearStr, center ? W / 2 : leftX + 4, y - numSize * 0.92);
    }

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    segs.forEach((s) => {
      ctx.save();
      ctx.fillStyle = s.color;
      ctx.font = s.font;
      ctx.translate(x, y + s.dy);
      ctx.scale(s.sx, 1);
      ctx.fillText(s.text, 0, 0);
      ctx.restore();
      x += s.w + s.gap;
    });
    return monthText;
  }

  function drawLegend(ctx, st, x, y) {
    const items = [
      ['mysore', '마이솔'],
      ['hatha', '하타'],
      ['ashtanga', '아쉬탕가'],
      ['alignment', '인지·아비야사'],
      ['weekend', '주말·특강']
    ];
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `600 14px ${SANS}`;
    let cx = x;
    items.forEach(([cat, label]) => {
      ctx.fillStyle = categoryColor(cat, st);
      ctx.fillRect(cx, y - 5, 10, 10);
      ctx.fillStyle = st.colors.sub;
      ctx.fillText(label, cx + 16, y);
      cx += 16 + ctx.measureText(label).width + 26;
    });
    return cx;
  }

  // ==================== LAYOUT 1: EDITORIAL (Dhyana AM / Quote / PM) ====================
  async function renderEditorial(sch, st) {
    const c = st.colors;
    const BODY = st.typography.bodyFont === 'serif' ? SERIF : SANS;
    const amBlock = (sch.weekdayMatrix || []).find((b) => b.period === 'AM') || { rows: [] };
    const pmBlock = (sch.weekdayMatrix || []).find((b) => b.period === 'PM') || { rows: [] };
    const amRows = amBlock.rows || [];
    const pmRows = pmBlock.rows || [];
    const sat = (sch.weekendSchedule || []).find((d) => d.key === 'SAT') || { sessions: [] };
    const sun = (sch.weekendSchedule || []).find((d) => d.key === 'SUN') || { sessions: [] };
    const satSplit = splitAmPm(sat.sessions);
    const sunSplit = splitAmPm(sun.sessions);

    const W = 1200;
    const amRowH = 108;
    const pmRowH = 152;
    const amSectionH = Math.max(3, amRows.length) * amRowH;
    const pmSectionH = Math.max(2, pmRows.length) * pmRowH;
    const footerH = st.footerNote ? 64 : 0;
    const H = Math.max(1320, 336 + amSectionH + 178 + 96 + pmSectionH + 92) + footerH;

    const { canvas, ctx } = makeCanvas(W, H);
    await paintBackground(ctx, W, H, st);
    drawHeader(ctx, W, sch, st, { y: 176 });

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
      ctx.fillStyle = c.ink;
      ctx.font = `700 24px ${SANS}`;
      ctx.fillText(label, timeColX, y);
      ctx.textAlign = 'center';
      ctx.fillStyle = c.sub;
      ctx.font = `500 23px ${BODY}`;
      dayLabels.forEach((d, idx) => ctx.fillText(d, dayCenterX(idx), y));
      ctx.strokeStyle = c.line;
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

    const drawPastelAura = (cx, cy, rx, ry, hex) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
      grad.addColorStop(0, hexToRgba(hex, 0.46));
      grad.addColorStop(0.68, hexToRgba(hex, 0.23));
      grad.addColorStop(1, hexToRgba(hex, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // AM Section
    const amHeaderY = 264;
    drawBandHeader('AM', amHeaderY);
    const amStartY = amHeaderY + 80;

    amRows.forEach((row, rIdx) => {
      const cy = amStartY + rIdx * amRowH;
      const primaryTime = formatShortTime(String(row.timeLabel || '').split('/')[0].trim());
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.accent;
      ctx.font = `700 22px ${SANS}`;
      ctx.fillText(primaryTime, timeColX - 4, cy);

      weekdayKeys.forEach((key, dIdx) => {
        const cx = dayCenterX(dIdx);
        const cell = row.cells && row.cells[key];
        if (!cell || !cell.title) {
          drawCenteredText('-', cx, cy, `500 22px ${BODY}`, c.sub);
          return;
        }
        const subText = cleanSlash([cell.badge, cell.meta].filter(Boolean).join(' · '));
        const isAccent = String(cell.meta || '').toUpperCase().includes('ABHY');
        if (isAccent) {
          drawCenteredText(cell.meta || cell.title, cx, cy - 2, `700 23px ${BODY}`, c.accent);
          drawCenteredText(cell.title, cx, cy + 26, `600 17px ${BODY}`, c.sub);
        } else {
          drawCenteredText(cell.title, cx, cy - (subText ? 4 : 0), `700 23px ${BODY}`, c.ink);
          if (subText) drawCenteredText(subText, cx, cy + 25, `600 17px ${BODY}`, c.sub);
        }
      });
    });

    const satAm0 = satSplit.am[0];
    const sunAm0 = sunSplit.am[0];
    const sharedMorning =
      satAm0 && sunAm0 && formatShortTime(satAm0.time) === formatShortTime(sunAm0.time) && satAm0.title === sunAm0.title;

    if (sharedMorning) {
      const midX = (dayCenterX(5) + dayCenterX(6)) / 2;
      const cy = amStartY + 8;
      drawCenteredText(formatShortTime(satAm0.time), midX, cy, `700 21px ${SANS}`, c.accent, dayColW * 1.9);
      drawCenteredText(satAm0.title, midX, cy + 32, `700 23px ${BODY}`, c.ink, dayColW * 1.9);
      const rotMeta = String(satAm0.meta || '').replace(/^매주\s*/, '').trim();
      if (rotMeta) drawCenteredText(rotMeta, midX, cy + 59, `500 16px ${BODY}`, c.sub, dayColW * 1.9);

      const specials = [
        ...satSplit.am.slice(1).map((s) => ({ s, colIdx: 5 })),
        ...sunSplit.am.slice(1).map((s) => ({ s, colIdx: 6 }))
      ];
      specials.forEach(({ s, colIdx }, idx) => {
        const cx = dayCenterX(colIdx);
        const sy = amStartY + 122 + idx * 124;
        drawPastelAura(cx, sy + 24, 72, 62, idx % 2 === 0 ? c.aura1 : c.aura2);
        const timeText = formatShortTime(s.time);
        const titleParts = String(s.title || '').split('·').map((x) => x.trim()).filter(Boolean);
        drawCenteredText(timeText, cx, sy - 6, `700 19px ${SANS}`, idx % 2 === 0 ? c.accent : c.weekendAccent, dayColW);
        if (titleParts.length >= 2) {
          drawCenteredText(titleParts[0], cx, sy + 18, `700 19px ${BODY}`, c.ink, dayColW);
          drawCenteredText(titleParts[1], cx, sy + 42, `700 19px ${BODY}`, c.ink, dayColW);
          if (s.meta) drawCenteredText(s.meta.replace(/\s*·\s*/g, ' '), cx, sy + 64, `500 14px ${BODY}`, c.sub, dayColW);
        } else {
          drawCenteredText(s.title, cx, sy + 20, `700 20px ${BODY}`, c.ink, dayColW);
          if (s.meta) {
            String(s.meta).split('·').map((x) => x.trim()).filter(Boolean).slice(0, 2).forEach((mp, mi) => {
              drawCenteredText(mp, cx, sy + 44 + mi * 20, `500 14.5px ${BODY}`, c.sub, dayColW);
            });
          }
        }
      });
    } else {
      [{ list: satSplit.am, colIdx: 5 }, { list: sunSplit.am, colIdx: 6 }].forEach(({ list, colIdx }) => {
        const cx = dayCenterX(colIdx);
        if (!list.length) { drawCenteredText('-', cx, amStartY + 34, `500 22px ${BODY}`, c.sub); return; }
        list.forEach((s, idx) => {
          const cy = amStartY + 18 + idx * 112;
          drawCenteredText(formatShortTime(s.time), cx, cy, `700 21px ${SANS}`, c.accent);
          drawCenteredText(s.title, cx, cy + 31, `700 21px ${BODY}`, c.ink);
          if (s.meta) drawCenteredText(s.meta, cx, cy + 56, `500 15px ${BODY}`, c.sub);
        });
      });
    }

    // Center Quote
    const quoteY = amStartY + amSectionH + 74;
    if (st.centerQuote) drawCenteredText(st.centerQuote, W / 2, quoteY, `500 24px ${BODY}`, c.accent, W - 120);

    // PM Section
    const pmHeaderY = quoteY + 132;
    drawBandHeader('PM', pmHeaderY);
    const pmStartY = pmHeaderY + 84;

    pmRows.forEach((row, rIdx) => {
      const baseY = pmStartY + rIdx * pmRowH;
      const primaryTime = formatShortTime(String(row.timeLabel || '').split('/')[0].trim());
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.accent;
      ctx.font = `700 22px ${SANS}`;
      ctx.fillText(primaryTime, timeColX - 4, baseY);

      weekdayKeys.forEach((key, dIdx) => {
        const cx = dayCenterX(dIdx);
        const cell = row.cells && row.cells[key];
        if (!cell || !cell.title) {
          drawCenteredText('-', cx, baseY + 6, `500 22px ${BODY}`, c.sub);
          return;
        }
        const cellTime = formatShortTime(cell.time || primaryTime);
        const isOffset = Boolean(row.showExactTime && cellTime && cellTime !== primaryTime);
        const subText = cleanSlash([cell.badge, cell.meta].filter(Boolean).join(' · '));
        if (isOffset) {
          const oy = baseY + 26;
          drawCenteredText(cellTime, cx, oy, `700 21px ${SANS}`, c.accent);
          drawCenteredText(cell.title, cx, oy + 32, `700 23px ${BODY}`, c.ink);
          if (subText) drawCenteredText(subText, cx, oy + 60, `600 17px ${BODY}`, c.sub);
        } else {
          drawCenteredText(cell.title, cx, baseY - 2, `700 23px ${BODY}`, c.ink);
          if (subText) drawCenteredText(subText, cx, baseY + 27, `600 17px ${BODY}`, c.sub);
        }
      });
    });

    [{ list: satSplit.pm, colIdx: 5 }, { list: sunSplit.pm, colIdx: 6 }].forEach(({ list, colIdx }) => {
      const cx = dayCenterX(colIdx);
      if (!list.length) { drawCenteredText('-', cx, pmStartY + 84, `500 22px ${BODY}`, c.sub); return; }
      list.forEach((s, idx) => {
        const cy = pmStartY - 2 + idx * 140;
        drawCenteredText(formatShortTime(s.time), cx, cy, `700 21px ${SANS}`, c.accent);
        drawCenteredText(s.title, cx, cy + 32, `700 22px ${BODY}`, c.ink);
        if (s.meta) {
          const metaStr = String(s.meta).trim();
          if (metaStr.startsWith('매주 ')) {
            drawCenteredText('매주', cx, cy + 84, `600 19px ${BODY}`, c.ink);
            drawCenteredText(metaStr.replace(/^매주\s*/, ''), cx, cy + 110, `500 16px ${BODY}`, c.sub);
          } else {
            drawCenteredText(metaStr, cx, cy + 62, `500 16px ${BODY}`, c.sub);
          }
        }
      });
    });

    if (st.footerNote) {
      ctx.strokeStyle = hexToRgba(c.line, 0.6);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, H - 78);
      ctx.lineTo(W - padR, H - 78);
      ctx.stroke();
      drawCenteredText(st.footerNote, W / 2, H - 48, `500 17px ${BODY}`, c.sub, W - 140);
    }
    return canvas;
  }

  // ==================== LAYOUT 2: MODERN 7-COLUMN GRID TABLE ====================
  function buildGridSlots(sch, period) {
    const block = (sch.weekdayMatrix || []).find((b) => b.period === period) || { rows: [] };
    const slots = (block.rows || []).map((row) => ({
      label: String(row.timeLabel || ''),
      sub: String(row.subLabel || ''),
      sortKey: timeToMinutes(row.timeLabel),
      showExact: Boolean(row.showExactTime),
      cells: row.cells || {},
      SAT: [],
      SUN: []
    }));
    (sch.weekendSchedule || []).forEach((day) => {
      if (day.key !== 'SAT' && day.key !== 'SUN') return;
      (day.sessions || []).forEach((s) => {
        const hr = parseInt(String(s.time || '0').split(':')[0], 10);
        const isPm = hr >= 13;
        if ((period === 'PM') !== isPm) return;
        const t = formatShortTime(s.time);
        let slot = slots.find((sl) => sl.label.split('/').map((x) => formatShortTime(x.trim())).includes(t));
        if (!slot) {
          slot = { label: String(s.time || ''), sub: '주말', sortKey: timeToMinutes(s.time), showExact: true, cells: {}, SAT: [], SUN: [] };
          slots.push(slot);
        }
        slot[day.key].push(s);
      });
    });
    slots.sort((a, b) => a.sortKey - b.sortKey);
    return slots;
  }

  async function renderGrid(sch, st) {
    const c = st.colors;
    const BODY = st.typography.bodyFont === 'serif' ? SERIF : SANS;
    const amSlots = buildGridSlots(sch, 'AM');
    const pmSlots = buildGridSlots(sch, 'PM');

    const W = 1200;
    const padX = 56;
    const timeW = 128;
    const dayW = (W - padX * 2 - timeW) / 7;
    const headH = 58;
    const bandH = 38;
    const rowH = 98;
    const tableTop = 248;
    const tableH = headH + bandH * 2 + (amSlots.length + pmSlots.length) * rowH;
    const footerH = 150 + (st.footerNote ? 30 : 0);
    const H = tableTop + tableH + footerH;

    const { canvas, ctx } = makeCanvas(W, H);
    await paintBackground(ctx, W, H, st);
    drawHeader(ctx, W, sch, st, { y: 168, leftX: padX, numSize: 96, unitSize: 72, subSize: 24 });

    // hours line
    const hours = [sch.hoursWeekday, sch.hoursWeekend].filter(Boolean).join('   ·   ');
    if (hours) {
      ctx.textBaseline = 'middle';
      ctx.textAlign = st.typography.headerAlign === 'center' ? 'center' : 'left';
      ctx.fillStyle = c.sub;
      ctx.font = `500 16px ${SANS}`;
      ctx.fillText(hours + (sch.hoursNote ? `  ${sch.hoursNote}` : ''), st.typography.headerAlign === 'center' ? W / 2 : padX, 212);
    }

    const tableW = W - padX * 2;
    ctx.fillStyle = c.cardBg;
    ctx.fillRect(padX, tableTop, tableW, tableH);

    const colX = (i) => padX + timeW + dayW * i;
    const dayLabels = [['월', 'MON'], ['화', 'TUE'], ['수', 'WED'], ['목', 'THU'], ['금', 'FRI'], ['토', 'SAT'], ['일', 'SUN']];

    // header row
    ctx.fillStyle = c.bgAlt;
    ctx.fillRect(padX, tableTop, tableW, headH);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = c.sub;
    ctx.font = `700 13px ${SANS}`;
    ctx.fillText('TIME', padX + 18, tableTop + headH / 2);
    dayLabels.forEach(([kr, en], i) => {
      const cx = colX(i) + dayW / 2;
      const color = i === 5 ? c.weekendAccent : i === 6 ? c.accent : c.ink;
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.font = `800 19px ${BODY}`;
      ctx.fillText(kr, cx - 14, tableTop + headH / 2);
      ctx.font = `600 11px ${SANS}`;
      ctx.fillStyle = hexToRgba(color, 0.7);
      ctx.fillText(en, cx + 16, tableTop + headH / 2 + 1);
    });
    ctx.fillStyle = c.accent;
    ctx.fillRect(padX, tableTop + headH - 2, tableW, 2);

    let y = tableTop + headH;
    const drawCell = (x, yy, w, h, entry, exactTime) => {
      const cat = entry.category || 'hatha';
      const col = categoryColor(cat, st);
      ctx.fillStyle = hexToRgba(col, 0.07);
      ctx.fillRect(x + 6, yy + 8, w - 12, h - 16);
      ctx.fillStyle = col;
      ctx.fillRect(x + 6, yy + 8, 3, h - 16);
      const tx = x + 18;
      const maxW = w - 28;
      const lines = [];
      if (exactTime) lines.push({ t: formatShortTime(exactTime), f: `700 14px ${SANS}`, c: col });
      lines.push({ t: entry.title, f: `700 17px ${BODY}`, c: c.ink });
      const sub = cleanSlash([entry.badge, entry.meta].filter(Boolean).join(' · '));
      if (sub) lines.push({ t: sub, f: `500 13px ${BODY}`, c: c.sub });
      const lh = 21;
      let ly = yy + h / 2 - ((lines.length - 1) * lh) / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      lines.forEach((ln) => {
        ctx.font = ln.f;
        ctx.fillStyle = ln.c;
        ctx.fillText(fitText(ctx, ln.t, maxW), tx, ly);
        ly += lh;
      });
    };

    const drawBand = (label) => {
      ctx.fillStyle = hexToRgba(c.ink, 0.06);
      ctx.fillRect(padX, y, tableW, bandH);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.ink;
      ctx.font = `800 14px ${SANS}`;
      ctx.fillText(label, padX + 18, y + bandH / 2);
      y += bandH;
    };

    const drawSlots = (slots) => {
      slots.forEach((slot, i) => {
        if (i % 2 === 1) {
          ctx.fillStyle = hexToRgba(c.bgAlt, 0.4);
          ctx.fillRect(padX, y, tableW, rowH);
        }
        // time axis
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = c.accent;
        ctx.font = `800 18px ${SANS}`;
        ctx.fillText(fitText(ctx, formatShortTime(slot.label.split('/')[0].trim()), timeW - 24), padX + 18, y + rowH / 2 - 10);
        ctx.fillStyle = c.sub;
        ctx.font = `500 12.5px ${SANS}`;
        ctx.fillText(fitText(ctx, slot.sub, timeW - 24), padX + 18, y + rowH / 2 + 14);

        ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((k, d) => {
          const cell = slot.cells[k];
          if (cell && cell.title) drawCell(colX(d), y, dayW, rowH, cell, slot.showExact ? cell.time : '');
          else {
            ctx.textAlign = 'center';
            ctx.fillStyle = hexToRgba(c.sub, 0.5);
            ctx.font = `500 16px ${SANS}`;
            ctx.fillText('–', colX(d) + dayW / 2, y + rowH / 2);
          }
        });
        ['SAT', 'SUN'].forEach((k, j) => {
          const list = slot[k];
          const x = colX(5 + j);
          if (!list.length) {
            ctx.textAlign = 'center';
            ctx.fillStyle = hexToRgba(c.sub, 0.5);
            ctx.font = `500 16px ${SANS}`;
            ctx.fillText('–', x + dayW / 2, y + rowH / 2);
            return;
          }
          const h = rowH / list.length;
          list.forEach((s, si) => drawCell(x, y + si * h, dayW, h, { ...s, category: s.category || 'weekend' }, list.length > 1 ? '' : s.time));
        });
        y += rowH;
        ctx.strokeStyle = hexToRgba(c.line, 0.55);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(padX + tableW, y);
        ctx.stroke();
      });
    };

    drawBand('AM · 새벽 · 오전');
    drawSlots(amSlots);
    drawBand('PM · 저녁 수련');
    drawSlots(pmSlots);

    // vertical lines + outer border
    ctx.strokeStyle = hexToRgba(c.line, 0.55);
    ctx.lineWidth = 1;
    for (let i = 0; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo(colX(i), tableTop);
      ctx.lineTo(colX(i), tableTop + tableH);
      ctx.stroke();
    }
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padX, tableTop, tableW, tableH);

    // footer
    const fy = tableTop + tableH + 46;
    drawLegend(ctx, st, padX, fy);
    if (st.centerQuote) {
      ctx.textAlign = 'left';
      ctx.fillStyle = c.accent;
      ctx.font = `500 18px ${BODY}`;
      ctx.fillText(fitText(ctx, st.centerQuote, tableW), padX, fy + 44);
    }
    if (st.footerNote) {
      ctx.textAlign = 'left';
      ctx.fillStyle = c.sub;
      ctx.font = `500 14px ${BODY}`;
      ctx.fillText(fitText(ctx, st.footerNote, tableW), padX, fy + 78);
    }
    return canvas;
  }

  // ==================== LAYOUT 3: TRUE MONTHLY CALENDAR ====================
  function collectDayClasses(sch) {
    const map = { MON: [], TUE: [], WED: [], THU: [], FRI: [], SAT: [], SUN: [] };
    (sch.weekdayMatrix || []).forEach((block) => {
      (block.rows || []).forEach((row) => {
        ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((k) => {
          const cell = row.cells && row.cells[k];
          if (cell && cell.title) {
            map[k].push({ time: cell.time || String(row.timeLabel || '').split('/')[0].trim(), title: cell.title, category: cell.category || 'hatha' });
          }
        });
      });
    });
    (sch.weekendSchedule || []).forEach((day) => {
      if (!map[day.key]) return;
      (day.sessions || []).forEach((s) => {
        if (s && s.title) map[day.key].push({ time: s.time, title: s.title, category: s.category || 'weekend' });
      });
    });
    Object.keys(map).forEach((k) => map[k].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time)));
    return map;
  }

  async function renderMonthlyCalendar(sch, st) {
    const c = st.colors;
    const BODY = st.typography.bodyFont === 'serif' ? SERIF : SANS;
    const ym = parseYearMonth(sch);
    const yy = ym.year;
    const mm = ym.month;
    const calSch = { ...sch, monthLabel: sch.monthLabel || `${mm}월` };
    if (!ym.valid) calSch.yearMonth = `${yy}-${String(mm).padStart(2, '0')}`;
    const notes = sch.calendarNotes && typeof sch.calendarNotes === 'object' ? sch.calendarNotes : {};
    const daysInMonth = new Date(yy, mm, 0).getDate();
    const firstDow = new Date(yy, mm - 1, 1).getDay(); // 0=Sun
    const monStart = st.weekStart === 'mon';
    const offset = monStart ? (firstDow + 6) % 7 : firstDow;
    const rowsCount = Math.ceil((offset + daysInMonth) / 7);
    const colKeys = monStart ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] : ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const colKr = { SUN: '일', MON: '월', TUE: '화', WED: '수', THU: '목', FRI: '금', SAT: '토' };
    const classes = collectDayClasses(sch);
    const maxCount = Math.max(1, ...Object.values(classes).map((l) => l.length));

    const W = 1400;
    const padX = 52;
    const cellW = (W - padX * 2) / 7;
    const lineH = 20;
    const cellH = Math.max(132, 66 + maxCount * lineH + 12);
    const top = 268;
    const headH = 46;
    const gridH = headH + rowsCount * cellH;
    const H = top + gridH + 150 + (st.footerNote ? 30 : 0);

    const { canvas, ctx } = makeCanvas(W, H);
    await paintBackground(ctx, W, H, st);
    drawHeader(ctx, W, calSch, st, { y: 182, leftX: padX, numSize: 110, unitSize: 80, subSize: 26 });

    const hours = [sch.hoursWeekday, sch.hoursWeekend].filter(Boolean).join('   ·   ');
    if (hours) {
      ctx.textBaseline = 'middle';
      ctx.textAlign = st.typography.headerAlign === 'center' ? 'center' : 'right';
      ctx.fillStyle = c.sub;
      ctx.font = `500 16px ${SANS}`;
      ctx.fillText(hours + (sch.hoursNote ? `  ${sch.hoursNote}` : ''), st.typography.headerAlign === 'center' ? W / 2 : W - padX, st.typography.headerAlign === 'center' ? 232 : 172);
    }

    const tableW = W - padX * 2;
    // weekday header
    colKeys.forEach((k, i) => {
      const x = padX + i * cellW;
      const color = k === 'SUN' ? c.accent : k === 'SAT' ? c.weekendAccent : c.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.font = `800 17px ${BODY}`;
      ctx.fillText(colKr[k], x + cellW / 2 - 16, top + headH / 2);
      ctx.font = `600 11px ${SANS}`;
      ctx.fillStyle = hexToRgba(color, 0.7);
      ctx.fillText(k, x + cellW / 2 + 14, top + headH / 2 + 1);
    });
    ctx.fillStyle = c.ink;
    ctx.fillRect(padX, top + headH - 2, tableW, 2);

    const gy = top + headH;
    for (let r = 0; r < rowsCount; r++) {
      for (let col = 0; col < 7; col++) {
        const idx = r * 7 + col;
        const day = idx - offset + 1;
        const x = padX + col * cellW;
        const y = gy + r * cellH;
        const key = colKeys[col];
        const isWeekend = key === 'SAT' || key === 'SUN';
        if (day < 1 || day > daysInMonth) {
          ctx.fillStyle = hexToRgba(c.bgAlt, 0.35);
          ctx.fillRect(x, y, cellW, cellH);
          continue;
        }
        const dateKey = `${yy}-${String(mm).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const note = cleanStr(notes[dateKey], 40);
        const closed = /휴강|휴무|휴관|closed/i.test(note);
        ctx.fillStyle = closed ? hexToRgba(c.accent, 0.08) : isWeekend ? hexToRgba(c.weekendAccent, 0.05) : hexToRgba(c.cardBg, 0.92);
        ctx.fillRect(x, y, cellW, cellH);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = key === 'SUN' || closed ? c.accent : key === 'SAT' ? c.weekendAccent : c.ink;
        ctx.font = `700 22px ${st.typography.headerFont === 'serif' ? SERIF : SANS}`;
        ctx.fillText(String(day), x + 12, y + 30);

        let ly = y + 50;
        if (note) {
          ctx.font = `700 12px ${SANS}`;
          const nt = fitText(ctx, note, cellW - 24);
          const nw = ctx.measureText(nt).width + 12;
          ctx.fillStyle = hexToRgba(c.accent, closed ? 0.9 : 0.14);
          ctx.fillRect(x + 10, ly - 13, nw, 20);
          ctx.fillStyle = closed ? '#FFFFFF' : c.accent;
          ctx.textBaseline = 'middle';
          ctx.fillText(nt, x + 16, ly - 3);
          ly += 22;
        }
        if (closed) continue;
        ctx.textBaseline = 'middle';
        (classes[key] || []).forEach((cl) => {
          if (ly > y + cellH - 8) return;
          ctx.fillStyle = categoryColor(cl.category, st);
          ctx.fillRect(x + 12, ly - 3, 6, 6);
          ctx.font = `700 12.5px ${SANS}`;
          ctx.fillStyle = c.sub;
          const tStr = formatShortTime(cl.time);
          ctx.fillText(tStr, x + 24, ly);
          const tw = ctx.measureText(tStr).width;
          ctx.font = `600 13px ${BODY}`;
          ctx.fillStyle = c.ink;
          ctx.fillText(fitText(ctx, cl.title, cellW - 40 - tw), x + 30 + tw, ly);
          ly += lineH;
        });
      }
    }

    ctx.strokeStyle = hexToRgba(c.line, 0.7);
    ctx.lineWidth = 1;
    for (let i = 1; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(padX + i * cellW, gy);
      ctx.lineTo(padX + i * cellW, gy + rowsCount * cellH);
      ctx.stroke();
    }
    for (let r = 1; r < rowsCount; r++) {
      ctx.beginPath();
      ctx.moveTo(padX, gy + r * cellH);
      ctx.lineTo(padX + tableW, gy + r * cellH);
      ctx.stroke();
    }
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padX, gy, tableW, rowsCount * cellH);

    const fy = gy + rowsCount * cellH + 46;
    drawLegend(ctx, st, padX, fy);
    if (st.centerQuote) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.accent;
      ctx.font = `500 18px ${BODY}`;
      ctx.fillText(fitText(ctx, st.centerQuote, tableW), padX, fy + 44);
    }
    if (st.footerNote) {
      ctx.textAlign = 'left';
      ctx.fillStyle = c.sub;
      ctx.font = `500 14px ${BODY}`;
      ctx.fillText(fitText(ctx, st.footerNote, tableW), padX, fy + 78);
    }
    return canvas;
  }

  // ==================== PUBLIC API ====================
  async function renderDhyanaTimetableCanvas(sch, styleOverride) {
    if (!sch || typeof sch !== 'object') return null;
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }
    const st = normalizeStyle(styleOverride || sch.exportStyle || DEFAULT_STYLE);
    if (st.layout === 'grid') return renderGrid(sch, st);
    if (st.layout === 'monthly-calendar') return renderMonthlyCalendar(sch, st);
    return renderEditorial(sch, st);
  }

  function buildFileName(sch) {
    const ym = parseYearMonth(sch);
    if (ym.valid) return `디야나요가_${ym.year}년_${ym.month}월_정규수련_시간표.png`;
    const monthText = String(sch.monthLabel || '12월').trim();
    return `디야나요가_${monthText}_정규수련_시간표.png`;
  }

  async function exportDhyanaTimetablePng(sch, styleOverride) {
    if (!sch || typeof sch !== 'object') return;
    const st = normalizeStyle(styleOverride || sch.exportStyle || DEFAULT_STYLE);
    const canvas = await renderDhyanaTimetableCanvas(sch, st);
    if (!canvas) return;
    const ym = parseYearMonth(sch);
    const monthText = ym.valid ? `${ym.year}년 ${ym.month}월` : String(sch.monthLabel || '12월').trim();
    const fileName = buildFileName(sch);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const dataUrl = blob ? null : canvas.toDataURL('image/png');
    const isMobile =
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      /iPhone|iPad|iPod|Android|KAKAOTALK|NAVER|Instagram/i.test(navigator.userAgent || '');

    const triggerFileDownload = () => {
      const href = blob ? URL.createObjectURL(blob) : dataUrl;
      const link = document.createElement('a');
      link.href = href;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (blob) setTimeout(() => URL.revokeObjectURL(href), 15000);
    };

    const openMobileSaveModal = (imgUrl) => {
      const existing = document.getElementById('dhyanaSavePhotoModal');
      if (existing) existing.remove();
      const modal = document.createElement('div');
      modal.id = 'dhyanaSavePhotoModal';
      modal.setAttribute('data-lenis-prevent', '');
      modal.style.cssText =
        'position:fixed;inset:0;z-index:90;background:rgba(14,14,14,0.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif;';
      modal.innerHTML = `
        <div style="width:100%;max-width:440px;display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;color:#fff;">
            <span style="font-size:13px;font-weight:700;">사진첩에 시간표 저장</span>
            <button type="button" data-close-save style="background:none;border:1px solid rgba(255,255,255,0.3);color:#fff;padding:5px 12px;font-size:12px;cursor:pointer;">닫기 ✕</button>
          </div>
          <p style="margin:0;padding:10px 12px;background:rgba(255,255,255,0.1);color:#f3f3f3;font-size:12.5px;line-height:1.5;text-align:center;word-break:keep-all;">
            아래 시간표 이미지를 <strong>길게 눌러 [사진 앱에 저장 / 이미지 저장]</strong>을 선택하면 사진첩(앨범)에 바로 저장됩니다.
          </p>
          <div style="background:${st.colors.bg};max-height:66dvh;overflow:auto;border:1px solid rgba(255,255,255,0.2);">
            <img src="${imgUrl}" alt="${fileName}" style="width:100%;height:auto;display:block;-webkit-touch-callout:default;" />
          </div>
          <button type="button" data-dl-fallback style="width:100%;height:42px;background:#fff;color:#111;border:0;font-size:13px;font-weight:700;cursor:pointer;">파일로 바로 다운로드</button>
        </div>
      `;
      const close = () => modal.remove();
      modal.querySelector('[data-close-save]').onclick = close;
      modal.querySelector('[data-dl-fallback]').onclick = triggerFileDownload;
      modal.onclick = (e) => { if (e.target === modal) close(); };
      document.body.appendChild(modal);
    };

    if (isMobile && blob) {
      try {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: `디야나요가 ${monthText} 정규 수련 시간표` });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      openMobileSaveModal(canvas.toDataURL('image/png'));
      return;
    }
    triggerFileDownload();
  }

  // Teacher assignments are admin-only: strip them before any PNG rendering (preview + download, every layout)
  function stripTeacherFields(sch) {
    if (!sch || typeof sch !== 'object') return sch;
    let copy;
    try {
      copy = JSON.parse(JSON.stringify(sch));
    } catch {
      return sch;
    }
    const strip = (o) => {
      if (o && typeof o === 'object') {
        delete o.teacherId;
        delete o.teacherName;
      }
    };
    (copy.weekdayMatrix || []).forEach((block) => {
      (block && block.rows || []).forEach((row) => {
        if (row && row.cells) Object.values(row.cells).forEach(strip);
      });
    });
    (copy.weekendSchedule || []).forEach((day) => {
      (day && day.sessions || []).forEach(strip);
    });
    return copy;
  }

  window.renderDhyanaTimetableCanvas = (sch, styleOverride) => renderDhyanaTimetableCanvas(stripTeacherFields(sch), styleOverride);
  window.exportDhyanaTimetablePng = (sch, styleOverride) => exportDhyanaTimetablePng(stripTeacherFields(sch), styleOverride);
  window.DhyanaTimetableStyles = {
    DEFAULT_STYLE,
    BUILTIN_PRESETS,
    normalize: normalizeStyle,
    buildFileName
  };
})();
