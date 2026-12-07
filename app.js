// ==========================================================================
// DHYANA YOGA DONGTAN — EDITION Hotels Style Interactive Controller
// Content verified against official Naver Place listing (1470480951)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. Official Programs Data (Naver Place Verified, dynamically updatable by DARAM CMS)
  let programsData = [
    {
      id: 'mysore',
      category: 'mysore',
      categoryLabel: 'MYSORE',
      enTitle: 'ASHTANGA MYSORE',
      krTitle: '아쉬탕가 마이솔',
      subtitle: '자신의 호흡과 리듬으로 이어가는 1:1 전통 수련',
      schedule: 'AM 05:20 · 11:30 / PM 20:00',
      level: 'All Levels (인트로 이수 후)',
      image: 'images/program-mysore.jpg',
      alt: '디야나요가 동탄점 1:1 마이솔 핸즈온 정렬 교정 흑백 수련 장면',
      description:
        '정해진 아쉬탕가 시퀀스를 각자의 호흡 속도와 몸 상태에 맞춰 수련하며, 15년간 수련해 온 지도자가 개인별 정렬과 힘의 방향을 1:1로 안내합니다.',
      highlights: [
        '새벽 05:20(월·금), 오전 11:30(화·목), 저녁 20:00(월·수) 운영 — 정규 회원권에 마이솔 수련이 모두 포함됩니다.',
        '처음 마이솔을 접하시는 분들을 위해 소규모(1:1~1:5) 마이솔 인트로 수업을 별도 운영합니다.',
        '보름달·그믐달(문데이)에는 마이솔 수련은 휴식하며 일반 정규 수련은 정상 진행됩니다.'
      ],
      bookingValue: '[원데이] 새벽/오전/저녁 (35,000원)'
    },
    {
      id: 'hatha',
      category: 'hatha',
      categoryLabel: 'HATHA 70 · 90',
      enTitle: 'HATHA & DEEP HATHA',
      krTitle: '하타요가 & 깊은 하타 90분',
      subtitle: '해부학적 원리와 힘의 방향을 이해하는 균형 수련',
      schedule: '70 / 90 MIN',
      level: 'All Levels (입문 ~ 심화)',
      image: 'images/program-hatha.jpg',
      alt: '디야나요가 동탄점 하타요가 핸즈온 정렬 교정 흑백 수련 장면',
      description:
        '단순히 동작의 외형을 따라 하기보다 왜 이 자세가 어려운지, 어디에 힘을 써야 하는지 몸의 움직임을 이해하며 안정적인 수련을 이어갑니다.',
      highlights: [
        '새벽 70분(화·목 05:20), 오전 10:00(월·목), 저녁 19:00(월)·21:10(목) 정규 하타와 금요일 19:30 인-하타 70분을 운영합니다.',
        '월요일 11:30 · 화요일 19:30에는 한 단계 깊이 탐구하는 하타-심화 90분 수련이 진행됩니다.',
        '요가가 처음인 분들도 자신의 호흡과 가동 범위에 맞춰 안전하게 변화해 갈 수 있습니다.'
      ],
      bookingValue: '[원데이] 새벽/오전/저녁 (35,000원)'
    },
    {
      id: 'alignment',
      category: 'alignment',
      categoryLabel: 'ALIGNMENT & RED',
      enTitle: 'ALIGNMENT & ASHTANGA',
      krTitle: '아쉬탕가 · 아비야사',
      subtitle: '명확한 의도와 꾸준한 실천으로 세우는 몸의 중심',
      schedule: '70 / 90 MIN',
      level: 'Beginner to Advanced',
      image: 'images/mysore-adjust.jpg',
      imagePosition: 'center 48%',
      alt: '디야나요가 동탄점 원장님의 1:1 핸즈온 정렬 교정 수련 장면',
      description: [
        '역동적인 호흡과 빈야사 흐름의 아쉬탕가 레드,',
        '새벽의 고요한 실천 아비야사(ABHYĀSA)로',
        '몸의 중심과 에너지를 깨웁니다.',
      ].join('\n'),
      highlights: [
        '인지(정렬/균형): 수 10:00 · 화 21:10 — 척추와 관절의 바른 쓰임과 힘의 방향을 명료하게 익힙니다.',
        '아쉬탕가 레드: 화·금 10:00 · 수 19:00 · 목 19:30(90분) — 호흡과 움직임의 리듬 속에서 에너지를 깨웁니다.',
        'ABHYĀSA 아비야사: 수요일 새벽 05:20 — 흔들림 없는 새벽 수련으로 하루의 중심을 세웁니다.'
      ],
      bookingValue: '[원데이] 새벽/오전/저녁 (35,000원)'
    },
    {
      id: 'special',
      category: 'special',
      categoryLabel: 'WEEKEND · KIDS · TTC',
      enTitle: 'YIN YOGA · TTC',
      krTitle: '인요가 · 지도자과정 TTC',
      subtitle: '깊은 이완과 전문 배움으로 확장되는 수련 여정',
      schedule: 'FRI · WEEKEND · TTC',
      level: 'All Levels',
      image: 'images/mudra-stillness.jpg',
      alt: '친 무드라 손끝이 마주하는 흑백 명상 수련 화보',
      description:
        '깊은 근막 이완과 고요한 호흡의 인요가(Yin Yoga), 주말요가, 그리고 요가의 철학과 해부학을 체계적으로 배우는 지도자과정(TTC)을 운영합니다.',
      highlights: [
        '주말요가(토·일 09:00 오전 / 일 19:00 저녁): 한 주의 긴장을 내려놓고 온전히 나에게 집중하는 주말 원데이(35,000원) 및 회원 수련.',
        '월간요가 작은 아이들(키즈 6~10세): 매달 1회 토요일 오전 11시, 최소 4명~최대 12명 부모 분리 수업 (회원 2만원 / 비회원 3만원).',
        '요가지도자과정(TTC) 및 호흡·명상 수련: 요가의 철학과 해부학적 원리를 깊이 있게 배우는 전문 커리큘럼.'
      ],
      bookingValue: '[주말요가] 토/일요일 (35,000원)'
    }
  ];

  // =========================================================================
  // 2. Header and back-to-top scroll controls
  // =========================================================================
  const siteHeader = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');

  function updateScrollControls() {
    const scrollY = window.scrollY;
    siteHeader?.classList.toggle('is-scrolled', scrollY > 40);
    if (backToTop) backToTop.hidden = scrollY < window.innerHeight;
  }

  window.addEventListener('scroll', updateScrollControls, { passive: true });
  window.addEventListener('resize', updateScrollControls);
  backToTop?.addEventListener('click', () => {
    document.getElementById('top')?.focus({ preventScroll: true });
  });
  updateScrollControls();

  // =========================================================================
  // 4. EDITION 3 Full-Screen Overlays (Hamburger / Programs / Inverted Reserve)
  // =========================================================================
  const menuOverlay = document.getElementById('menuOverlay');
  const programsOverlay = document.getElementById('programsOverlay');
  const reserveOverlay = document.getElementById('reserveOverlay');

  function closeAllOverlays() {
    menuOverlay?.classList.remove('open');
    programsOverlay?.classList.remove('open');
    reserveOverlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openOverlay(el) {
    closeAllOverlays();
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  document.getElementById('openMenuBtn')?.addEventListener('click', () => openOverlay(menuOverlay));
  document.getElementById('openProgramsBtn')?.addEventListener('click', () => openOverlay(programsOverlay));
  document.getElementById('openReserveBtn')?.addEventListener('click', () => openOverlay(reserveOverlay));

  document.querySelectorAll('[data-open-reserve]').forEach((btn) => {
    btn.addEventListener('click', () => openOverlay(reserveOverlay));
  });

  document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
    btn.addEventListener('click', closeAllOverlays);
  });

  document.querySelectorAll('.overlay-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) closeAllOverlays();
    });
  });

  // Programs Overlay Preview Switcher (EDITION Destinations Style)
  const overlayProgramDetail = document.getElementById('overlayProgramDetail');
  function renderOverlayProgramDetail(progId) {
    const p = programsData.find((x) => x.id === progId) || programsData[0];
    if (!overlayProgramDetail || !p) return;
    overlayProgramDetail.innerHTML = `
      <div class="space-y-6">
        <p class="ed-micro text-[#9E9E9E]">${p.schedule}</p>
        <h3 class="text-3xl sm:text-4xl font-extralight text-white tracking-tight">
          <strong class="font-extrabold">${p.krTitle}</strong>
        </h3>
        <p class="text-sm text-white/70 font-light leading-[1.9]">${p.description}</p>
        <ul class="space-y-3 border-t border-white/15 pt-5 text-xs text-white/75 font-light">
          ${p.highlights
            .map(
              (h, idx) =>
                `<li class="flex gap-3"><span class="font-bold text-[#9E9E9E]">0${idx + 1}</span><span>${h}</span></li>`
            )
            .join('')}
        </ul>
        <div class="pt-4 flex flex-wrap gap-3">
          <button type="button" onclick="transferToConcierge('${p.bookingValue}', null, true)" class="ed-btn-white">
            <span>이 수련 예약 · 상담</span>
          </button>
          <a href="#timetable" onclick="document.getElementById('programsOverlay').classList.remove('open'); document.body.style.overflow='';" class="ed-btn-outline-light">
            <span>시간표 보기</span>
          </a>
        </div>
      </div>
    `;
  }

  document.querySelectorAll('[data-overlay-prog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-overlay-prog]').forEach((b) => b.classList.remove('border-l-2', 'border-white', 'bg-white/10'));
      btn.classList.add('border-l-2', 'border-white', 'bg-white/10');
      renderOverlayProgramDetail(btn.getAttribute('data-overlay-prog'));
    });
  });
  renderOverlayProgramDetail('mysore');

  // =========================================================================
  // 5. EDITION Programs Carousel + Category Filter Dropdown (Dining & Ent Style)
  // =========================================================================
  const carouselTrack = document.getElementById('programCarouselTrack');
  const carouselDots = document.getElementById('programCarouselDots');
  const carouselFilterSelect = document.getElementById('programFilterSelect');
  let activeCarouselFilter = 'all';
  let carouselStartIndex = 0;

  function getFilteredPrograms() {
    const visibleList = programsData.filter((p) => p.visible !== false);
    if (activeCarouselFilter === 'all') return visibleList;
    return visibleList.filter((p) => p.category === activeCarouselFilter);
  }

  function renderProgramCarousel() {
    if (!carouselTrack) return;
    const list = getFilteredPrograms();
    if (carouselStartIndex >= list.length) carouselStartIndex = 0;

    // Order array cyclically starting from carouselStartIndex for smooth desktop browsing
    const ordered = list.length > 1
      ? [...list.slice(carouselStartIndex), ...list.slice(0, carouselStartIndex)]
      : list;

    carouselTrack.innerHTML = ordered
      .map(
        (item) => `
      <article class="group cursor-pointer flex flex-col" onclick="openCurriculumModal('${item.id}')">
        <div class="ed-photo-frame aspect-[4/3] mb-5">
          <img src="${item.image}" alt="${item.alt || item.krTitle}" class="w-full h-full object-cover" style="object-position:${item.imagePosition || 'center'}; ${item.filterStyle || ''}" />
        </div>
        <div class="flex items-baseline justify-between gap-3 border-b border-[#E2E2E2] pb-3">
          <h3 class="text-[16px] font-bold text-[#111111] group-hover:opacity-65 transition-opacity">
            ${item.krTitle}
          </h3>
          <span class="text-[11.5px] font-light text-[#767676] shrink-0">
            ${item.schedule}
          </span>
        </div>
        <p class="mt-3 whitespace-pre-line text-[13.5px] font-light leading-[1.75] text-[#525252] lg:text-sm lg:font-normal lg:leading-[1.7] lg:tracking-normal lg:text-[#4A4A4A] lg:subpixel-antialiased">${item.description}</p>
      </article>
    `
      )
      .join('');

    if (carouselDots) {
      carouselDots.innerHTML = list
        .map(
          (_, idx) => `
        <button
          type="button"
          aria-label="슬라이드 ${idx + 1}"
          onclick="jumpProgramCarousel(${idx})"
          class="w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
            idx === carouselStartIndex ? 'bg-black' : 'bg-[#CCCCCC] hover:bg-[#777777]'
          }"
        ></button>
      `
        )
        .join('');
    }
  }

  window.jumpProgramCarousel = function (idx) {
    carouselStartIndex = idx;
    renderProgramCarousel();
  };

  document.getElementById('carouselPrevBtn')?.addEventListener('click', () => {
    const list = getFilteredPrograms();
    carouselStartIndex = (carouselStartIndex - 1 + list.length) % list.length;
    renderProgramCarousel();
  });

  document.getElementById('carouselNextBtn')?.addEventListener('click', () => {
    const list = getFilteredPrograms();
    carouselStartIndex = (carouselStartIndex + 1) % list.length;
    renderProgramCarousel();
  });

  carouselFilterSelect?.addEventListener('change', (e) => {
    activeCarouselFilter = e.target.value;
    carouselStartIndex = 0;
    renderProgramCarousel();
  });

  renderProgramCarousel();

  window.updateDhyanaPrograms = function (items) {
    if (!Array.isArray(items) || !items.length) return;
    programsData = items.map((item, idx) => {
      const fallback = programsData[idx] || {};
      const mono = item.monochrome !== false;
      const br = Number(item.brightness) || 100;
      const ct = Number(item.contrast) || 100;
      const filterParts = [];
      if (mono) filterParts.push('grayscale(1)');
      if (br !== 100) filterParts.push(`brightness(${br / 100})`);
      if (ct !== 100) filterParts.push(`contrast(${ct / 100})`);
      return {
        ...fallback,
        ...item,
        id: item.id || fallback.id || `prog-${idx + 1}`,
        highlights: Array.isArray(item.highlights) ? item.highlights : fallback.highlights || [],
        bookingValue: item.bookingValue || fallback.bookingValue || '[원데이] 새벽/오전/저녁 (35,000원)',
        filterStyle: filterParts.length ? `filter:${filterParts.join(' ')};` : ''
      };
    });
    carouselStartIndex = 0;
    renderProgramCarousel();
    const firstVisible = programsData.find((p) => p.visible !== false) || programsData[0];
    if (firstVisible) renderOverlayProgramDetail(firstVisible.id);
  };

  // =========================================================================
  // 6. Sharp Monochrome Curriculum Detail Modal
  // =========================================================================
  const curriculumModal = document.getElementById('curriculumModal');
  const curriculumModalBody = document.getElementById('curriculumModalBody');
  const closeCurriculumModalBtn = document.getElementById('closeCurriculumModal');

  window.openCurriculumModal = function (progId) {
    const prog = programsData.find((p) => p.id === progId);
    if (!prog) return;

    curriculumModalBody.innerHTML = `
      <div class="space-y-7">
        <div>
          <h3 class="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
            ${prog.krTitle}
          </h3>
          <p class="text-xs font-light text-[#777777] mt-1.5">${prog.schedule} · ${prog.level}</p>
        </div>

        <div class="aspect-[16/9] overflow-hidden bg-black">
          <img src="${prog.image}" alt="${prog.alt}" class="w-full h-full object-cover" style="object-position:${prog.imagePosition || 'center'}" />
        </div>

        <div class="space-y-3.5">
          <ul class="space-y-3">
            ${prog.highlights
              .map(
                (h, i) => `
              <li class="flex items-start gap-4 text-[13.5px] font-light text-[#444444] leading-[1.85]">
                <span class="font-extrabold text-black text-xs pt-1 shrink-0">0${i + 1}</span>
                <span>${h}</span>
              </li>
            `
              )
              .join('')}
          </ul>
        </div>

        <div class="pt-4 border-t border-[#E5E5E5] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
          <button type="button" onclick="transferToConcierge('${prog.bookingValue}', null, true)" class="ed-btn-black w-full sm:w-auto">
            <span>수련 예약 · 상담</span>
          </button>
          <button type="button" data-close-curriculum-modal class="ed-btn-outline-dark w-full sm:w-auto">
            <span>팝업 닫기</span>
          </button>
        </div>
      </div>
    `;

    curriculumModalBody.querySelector('[data-close-curriculum-modal]')?.addEventListener('click', closeCurriculumModal);

    curriculumModal.classList.remove('hidden');
    curriculumModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  function closeCurriculumModal() {
    curriculumModal.classList.add('hidden');
    curriculumModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  closeCurriculumModalBtn?.addEventListener('click', closeCurriculumModal);
  curriculumModal?.addEventListener('click', (e) => {
    if (e.target === curriculumModal) closeCurriculumModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCurriculumModal();
      closeAllOverlays();
    }
  });

  // =========================================================================
  // 7. Image Timetable High-Res Zoom Lightbox Controller
  // =========================================================================
  const timetableZoomModal = document.getElementById('timetableZoomModal');
  const timetableMainImg = document.getElementById('timetableMainImg');
  const timetableZoomImg = document.getElementById('timetableZoomImg');

  function openTimetableZoom() {
    if (!timetableZoomModal) return;
    if (timetableZoomImg && timetableMainImg) {
      const fullSrc = timetableMainImg.dataset.pcSrc || timetableMainImg.getAttribute('src') || '';
      timetableZoomImg.src = fullSrc;
      timetableZoomImg.alt = timetableMainImg.alt || '정규 수련 시간표 확대 보기';
      timetableZoomImg.style.filter = timetableMainImg.style.filter || '';
    }
    const monthText = document.getElementById('timetableMonthLabel')?.textContent || '';
    const zoomTitle = document.getElementById('timetableZoomTitle');
    if (zoomTitle) zoomTitle.textContent = `${monthText ? monthText + ' · ' : ''}정규 수련 시간표`;
    const hoursText = document.getElementById('timetableHoursLine')?.textContent?.trim() || '';
    const zoomHours = document.getElementById('timetableZoomHours');
    if (zoomHours && hoursText) zoomHours.textContent = hoursText;

    timetableZoomModal.classList.remove('hidden');
    timetableZoomModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeTimetableZoom() {
    if (!timetableZoomModal) return;
    timetableZoomModal.classList.add('hidden');
    timetableZoomModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  document.getElementById('openTimetableZoomBtn')?.addEventListener('click', openTimetableZoom);
  document.getElementById('timetableImageTrigger')?.addEventListener('click', openTimetableZoom);
  document.getElementById('closeTimetableZoomBtn')?.addEventListener('click', closeTimetableZoom);
  document.getElementById('closeTimetableZoomTopBtn')?.addEventListener('click', closeTimetableZoom);
  timetableZoomModal?.addEventListener('click', (e) => {
    if (e.target === timetableZoomModal) closeTimetableZoom();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTimetableZoom();
  });

  // =========================================================================
  // 8. Reservation Form (Main Watermark Band + Inverted White Reserve Modal)
  // =========================================================================
  const conciergeForm = document.getElementById('conciergeForm');
  const sanctuaryPassView = document.getElementById('sanctuaryPassView');
  const dateInput = document.getElementById('conciergeDate');
  const modalDateInput = document.getElementById('modalDate');

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  [dateInput, modalDateInput].forEach((el) => {
    if (el) {
      el.value = tomorrowStr;
      el.min = today.toISOString().split('T')[0];
    }
  });

  window.transferToConcierge = function (programVal, timeVal = null, closeModals = false) {
    if (closeModals) {
      closeCurriculumModal();
      closeAllOverlays();
    }

    sanctuaryPassView?.classList.add('hidden');
    conciergeForm?.classList.remove('hidden');

    const programSelect = document.getElementById('conciergeProgram');
    const timeSelect = document.getElementById('conciergeTime');
    const badge = document.getElementById('selectedSlotBadge');

    if (programVal && programSelect) programSelect.value = programVal;
    if (timeVal && timeSelect) timeSelect.value = timeVal;
    if (badge) badge.classList.remove('hidden');

    document.getElementById('concierge')?.scrollIntoView({ behavior: 'smooth' });
  };

  window.selectMembershipPlan = function (planLabel, programSelectVal) {
    sanctuaryPassView?.classList.add('hidden');
    conciergeForm?.classList.remove('hidden');

    const programSelect = document.getElementById('conciergeProgram');
    const notesInput = document.getElementById('conciergeNotes');
    const badge = document.getElementById('selectedSlotBadge');

    if (programSelect && programSelectVal) programSelect.value = programSelectVal;
    if (notesInput) notesInput.value = `문의 권종: ${planLabel}`;
    if (badge) {
      badge.textContent = 'PLAN SELECTED';
      badge.classList.remove('hidden');
    }

    document.getElementById('concierge')?.scrollIntoView({ behavior: 'smooth' });
  };

  let issuedPassClipboardText = '';

  function issueSanctuaryPass({ name, phone, program, date, time, level }) {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const passId = `DHY-2026-${randomDigits}`;

    document.getElementById('passIdText').textContent = passId;
    document.getElementById('passGuest').textContent = `${name} (${phone})`;
    document.getElementById('passProgram').textContent = program;
    document.getElementById('passDateTime').textContent = `${date} · ${time}`;
    document.getElementById('passLevel').textContent = level;

    issuedPassClipboardText =
      `[디야나요가 동탄점 방문 상담 예약 접수]\n` +
      `접수번호: ${passId}\n` +
      `신청인: ${name} (${phone})\n` +
      `상담 구분: ${program}\n` +
      `상담 방문 일시: ${date} · ${time}\n` +
      `수련 경험: ${level}\n` +
      `위치: 경기 화성시 동탄구 동탄감배산로 143 203동 2층 219, 220호\n` +
      `문자 상담: 010-4125-1920 / 카카오채널 @디야나요가`;

    conciergeForm.classList.add('hidden');
    sanctuaryPassView.classList.remove('hidden');
    lucide.createIcons();
  }

  conciergeForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = conciergeForm.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>상담 접수 전송 중...</span>';
    }

    const payload = {
      name: document.getElementById('guestName').value.trim(),
      phone: document.getElementById('guestPhone').value.trim(),
      program: document.getElementById('conciergeProgram').value || '방문 상담 예약',
      date: document.getElementById('conciergeDate').value,
      time: document.getElementById('conciergeTime').value,
      level: document.getElementById('conciergeLevel').value,
      notes: (document.getElementById('conciergeNotes')?.value || '').trim()
    };

    try {
      await fetch('https://formsubmit.co/ajax/osan3304@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          _subject: `[디야나요가 동탄점] 방문 상담 예약 — ${payload.name}`,
          _template: 'table',
          _captcha: 'false',
          성함: payload.name,
          연락처: payload.phone,
          상담_방문_날짜: payload.date,
          희망_시간대: payload.time,
          수련_경험: payload.level,
          문의_내용: payload.notes || '(미입력)'
        })
      });
    } catch (err) {
      // Fallback: pass card still displays with copyable summary
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }

    issueSanctuaryPass(payload);
  });

  // Inverted White Reserve Overlay Form -> Issues Pass & Scrolls to Pass
  document.getElementById('modalReserveForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('modalName').value.trim(),
      phone: document.getElementById('modalPhone').value.trim(),
      program: document.getElementById('modalProgram').value,
      date: document.getElementById('modalDate').value,
      time: document.getElementById('modalTime').value,
      level: document.getElementById('modalLevel').value
    };
    closeAllOverlays();
    issueSanctuaryPass(payload);
    document.getElementById('concierge')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('newBookingBtn')?.addEventListener('click', () => {
    conciergeForm.reset();
    if (dateInput) dateInput.value = tomorrowStr;
    document.getElementById('selectedSlotBadge')?.classList.add('hidden');
    document.getElementById('passCopyFeedback')?.classList.add('hidden');
    sanctuaryPassView.classList.add('hidden');
    conciergeForm.classList.remove('hidden');
  });

  // Clipboard Copy Helper
  function copyTextToClipboard(text, feedbackId) {
    const showFeedback = () => {
      const el = document.getElementById(feedbackId);
      if (el) {
        el.classList.remove('hidden');
        setTimeout(() => el.classList.add('hidden'), 3200);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(showFeedback)
        .catch(() => fallbackCopy(text, showFeedback));
    } else {
      fallbackCopy(text, showFeedback);
    }
  }

  function fallbackCopy(text, onDone) {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (err) {
      console.error('Copy failed', err);
    }
    document.body.removeChild(el);
  }

  document.getElementById('copyPassBtn')?.addEventListener('click', () => {
    copyTextToClipboard(issuedPassClipboardText, 'passCopyFeedback');
  });

  document.getElementById('copyAddressBtn')?.addEventListener('click', () => {
    const addr = window.__dhyanaCurrentAddress || '경기 화성시 동탄구 동탄감배산로 143 203동 2층 219, 220호';
    copyTextToClipboard(addr, 'addressCopyToast');
  });

  // =========================================================================
  // 9. Icons & Scroll Reveal Observer
  // =========================================================================
  lucide.createIcons();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
  );

  document.querySelectorAll('.ed-reveal').forEach((el) => observer.observe(el));
});
