/* ==========================================================================
   DHYANA_YOGA — Shared Editorial Warm-Paper Timetable PNG Generator
   · Used by both Public Homepage (#timetable) and DARAM CMS (/admin.html#/schedule)
   · Renders live schedule JSON into a crisp 2400x2640 (2x retina) hanji-paper PNG
   ========================================================================== */
(function () {
  window.exportDhyanaTimetablePng = async function exportDhyanaTimetablePng(sch) {
    if (!sch || typeof sch !== 'object') return;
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

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 1. Warm Hanji / Linen Textured Paper Background (#EFECE4)
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(0, 0, W, H);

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

    const C_INK = '#3A4A40';
    const C_SUB = '#5A635C';
    const C_TERRA = '#A47161';
    const C_LINE = '#B4887A';
    const SANS = '"Pretendard Variable", Pretendard, "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif';
    const SERIF = '"Noto Serif KR", Georgia, "Batang", serif';

    // 2. Top Editorial Header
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
      dayLabels.forEach((d, idx) => ctx.fillText(d, dayCenterX(idx), y));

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
          if (subText) drawCenteredText(subText, cx, cy + 25, `600 17px ${SANS}`, C_SUB);
        }
      });
    });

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
      if (rotMeta) drawCenteredText(rotMeta, midX, cy + 59, `500 16px ${SANS}`, C_SUB, dayColW * 1.9);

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
          if (s.meta) drawCenteredText(s.meta.replace(/\s*·\s*/g, ' '), cx, sy + 64, `500 14px ${SANS}`, C_SUB, dayColW);
        } else {
          drawCenteredText(s.title, cx, sy + 20, `700 20px ${SANS}`, C_INK, dayColW);
          if (s.meta) {
            String(s.meta).split('·').map((x) => x.trim()).filter(Boolean).slice(0, 2).forEach((mp, mi) => {
              drawCenteredText(mp, cx, sy + 44 + mi * 20, `500 14.5px ${SANS}`, C_SUB, dayColW);
            });
          }
        }
      });
    } else {
      [{ list: satSplit.am, colIdx: 5 }, { list: sunSplit.am, colIdx: 6 }].forEach(({ list, colIdx }) => {
        const cx = dayCenterX(colIdx);
        if (!list.length) { drawCenteredText('-', cx, amStartY + 34, `500 22px ${SANS}`, C_SUB); return; }
        list.forEach((s, idx) => {
          const cy = amStartY + 18 + idx * 112;
          drawCenteredText(formatShortTime(s.time), cx, cy, `700 21px ${SANS}`, C_TERRA);
          drawCenteredText(s.title, cx, cy + 31, `700 21px ${SANS}`, C_INK);
          if (s.meta) drawCenteredText(s.meta, cx, cy + 56, `500 15px ${SANS}`, C_SUB);
        });
      });
    }

    // 4. Center Quote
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
          if (subText) drawCenteredText(subText, cx, oy + 60, `600 17px ${SANS}`, C_SUB);
        } else {
          drawCenteredText(cell.title, cx, baseY - 2, `700 23px ${SANS}`, C_INK);
          if (subText) drawCenteredText(subText, cx, baseY + 27, `600 17px ${SANS}`, C_SUB);
        }
      });
    });

    [{ list: satSplit.pm, colIdx: 5 }, { list: sunSplit.pm, colIdx: 6 }].forEach(({ list, colIdx }) => {
      const cx = dayCenterX(colIdx);
      if (!list.length) { drawCenteredText('-', cx, pmStartY + 84, `500 22px ${SANS}`, C_SUB); return; }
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

    const fileName = `디야나요가_${monthText}_정규수련_시간표.png`;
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
          <div style="background:#EFECE4;max-height:66dvh;overflow:auto;border:1px solid rgba(255,255,255,0.2);">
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

    // Mobile: 1) Native OS Share Sheet ("이미지 저장" -> saves directly to iOS Photos / Android Gallery)
    //         2) In-app browser / unsupported fallback -> Long-press Photo Save Modal
    if (isMobile && blob) {
      try {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `디야나요가 ${monthText} 정규 수련 시간표`
          });
          return;
        }
      } catch (err) {
        // User cancelled share sheet -> do nothing; otherwise fall back to long-press save modal
        if (err && err.name === 'AbortError') return;
      }
      openMobileSaveModal(canvas.toDataURL('image/png'));
      return;
    }

    // Desktop: instant 1-click PNG file download
    triggerFileDownload();
  };
})();
