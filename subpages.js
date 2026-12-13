/* ==========================================================================
   DHYANA_YOGA — Minimal Monochrome Subpages Controller
   · Bright gallery tone, zero 2nd-depth filter clutter
   · Wide smooth-scrolling story reader modal (PC + Mobile)
   · Sharp-corner Pinterest masonry gallery
   · Smooth breath-like FAQ accordion + automatic FAQPage JSON-LD for AEO
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const pageType = document.body.dataset.subpage || '';

  // -------------------------------------------------------------------------
  // 1. Shared Header, Hamburger Overlay & Back-to-Top Controls
  // -------------------------------------------------------------------------
  const siteHeader = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');
  const menuOverlay = document.getElementById('menuOverlay');

  function updateScrollControls() {
    const scrollY = window.scrollY;
    siteHeader?.classList.add('is-scrolled');
    if (backToTop) backToTop.hidden = scrollY < Math.min(window.innerHeight * 0.75, 520);
  }

  window.addEventListener('scroll', updateScrollControls, { passive: true });
  window.addEventListener('resize', updateScrollControls);
  updateScrollControls();

  function lockBodyScroll() {
    document.body.style.overflow = 'hidden';
    if (window.__dhyLenis && typeof window.__dhyLenis.stop === 'function') {
      window.__dhyLenis.stop();
    }
  }

  function unlockBodyScroll() {
    if (document.querySelector('.ed-modal-open') || menuOverlay?.classList.contains('open')) {
      return;
    }
    document.body.style.overflow = '';
    if (window.__dhyLenis && typeof window.__dhyLenis.start === 'function') {
      window.__dhyLenis.start();
    }
  }

  function closeMenuOverlay() {
    menuOverlay?.classList.remove('open');
    unlockBodyScroll();
  }

  function openMenuOverlay() {
    if (!menuOverlay) return;
    menuOverlay.classList.add('open');
    lockBodyScroll();
  }

  document.getElementById('openMenuBtn')?.addEventListener('click', openMenuOverlay);
  document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
    btn.addEventListener('click', closeMenuOverlay);
  });
  document.querySelectorAll('.overlay-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#') || link.getAttribute('aria-current') === 'page') {
        closeMenuOverlay();
      }
    });
  });

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function loadCmsPublicJson(key, fallbackUrl) {
    try {
      const apiRes = await fetch(`/api/public/${key}`);
      if (apiRes.ok) {
        const parsed = await apiRes.json();
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {
      // Fallback to static JSON seed if offline
    }
    const res = await fetch(`${fallbackUrl}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to load ${fallbackUrl}`);
    return res.json();
  }

  const DEFAULT_THEME_COLORS = {
    heading: '#111111',
    body: '#525252',
    muted: '#767676',
    accent: '#111111',
    darkHeading: '#FFFFFF',
    darkBody: '#D4D4D4'
  };

  function resolveSubpageMonoAttr(itemMono) {
    const mode = window.__daramPhotoMode || 'mono';
    if (mode === 'force-color') return 'off';
    if (itemMono === false) return 'off';
    if (itemMono === true) return 'on';
    return mode === 'color' ? 'off' : 'on';
  }

  function applySubpageTheme(settings) {
    const root = document.documentElement;
    const theme = (settings && settings.theme) || {};
    let photoMode = theme.photoMode || (theme.monochromeDefault === false ? 'color' : 'mono');
    if (!['mono', 'color', 'force-color'].includes(photoMode)) photoMode = 'mono';
    window.__daramPhotoMode = photoMode;
    root.dataset.photoMode = photoMode;

    const c = theme.colors || {};
    const merged = {
      heading: c.heading || DEFAULT_THEME_COLORS.heading,
      body: c.body || DEFAULT_THEME_COLORS.body,
      muted: c.muted || DEFAULT_THEME_COLORS.muted,
      accent: c.accent || DEFAULT_THEME_COLORS.accent,
      darkHeading: c.darkHeading || DEFAULT_THEME_COLORS.darkHeading,
      darkBody: c.darkBody || DEFAULT_THEME_COLORS.darkBody
    };
    root.style.setProperty('--daram-heading', merged.heading);
    root.style.setProperty('--daram-body', merged.body);
    root.style.setProperty('--daram-muted', merged.muted);
    root.style.setProperty('--daram-accent', merged.accent);
    root.style.setProperty('--daram-dark-heading', merged.darkHeading);
    root.style.setProperty('--daram-dark-body', merged.darkBody);

    const isCustom = Object.keys(DEFAULT_THEME_COLORS).some(
      (k) => String(merged[k]).toUpperCase() !== String(DEFAULT_THEME_COLORS[k]).toUpperCase()
    );
    if (isCustom) root.dataset.daramCustomColors = '1';
    else delete root.dataset.daramCustomColors;
  }

  async function syncSubpageSettings() {
    try {
      const settings = await loadCmsPublicJson('settings', 'data/settings.json');
      if (!settings) return;
      applySubpageTheme(settings);
      if (settings.siteName) {
        const headerLogo = document.querySelector('.header-center-logo');
        if (headerLogo) headerLogo.textContent = settings.siteName;
      }
      const updateLinks = (matchOld, newHref) => {
        if (!newHref) return;
        document.querySelectorAll(`a[href*="${matchOld}"]`).forEach((a) => a.setAttribute('href', newHref));
      };
      updateLinks('instagram.com/dhyana', settings.instagramUrl);
      updateLinks('cafe.naver.com/dhyanayoga', settings.naverCafeUrl);
      updateLinks('blog.naver.com/dhyanayoga', settings.naverBlogUrl);
      updateLinks('naver.me/xHgIwiOy', settings.naverPlaceUrl);
      updateLinks('apps.apple.com', settings.appStoreUrl);
      updateLinks('play.google.com', settings.googlePlayUrl);
      if (settings.smartCall) {
        document.querySelectorAll('a[href^="tel:0507"]').forEach((a) => {
          a.setAttribute('href', `tel:${settings.smartCall}`);
          const target = a.querySelector('[data-tel-text]') || a;
          target.textContent = settings.smartCall;
        });
      }
      if (settings.smsPhone) {
        document.querySelectorAll('a[href^="tel:010"]').forEach((a) => {
          a.setAttribute('href', `tel:${settings.smsPhone}`);
          const target = a.querySelector('[data-tel-text]') || a;
          target.textContent = settings.smsPhone;
        });
      }
    } catch (_) {
      // Ignore settings sync fallback
    }
  }

  function revealSequentially(elements, stepMs = 100) {
    if (!elements || !elements.length) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (typeof IntersectionObserver === 'undefined') {
          elements.forEach((el) => el.classList.add('is-visible'));
          return;
        }
        const obs = new IntersectionObserver(
          (entries) => {
            const incoming = entries
              .filter((entry) => entry.isIntersecting)
              .sort((a, b) => {
                const rectA = a.boundingClientRect;
                const rectB = b.boundingClientRect;
                if (Math.abs(rectA.top - rectB.top) > 40) return rectA.top - rectB.top;
                return rectA.left - rectB.left;
              });

            incoming.forEach((entry, orderInBatch) => {
              const target = entry.target;
              obs.unobserve(target);
              setTimeout(() => {
                target.classList.add('is-visible');
              }, orderInBatch * stepMs);
            });
          },
          { threshold: 0.04, rootMargin: '0px 0px -2% 0px' }
        );
        elements.forEach((el) => obs.observe(el));
      });
    });
  }

  // -------------------------------------------------------------------------
  // 2. STORIES PAGE (stories.html — Wide Smooth-Scroll Reader Modal)
  // -------------------------------------------------------------------------
  async function initStoriesPage() {
    const featuredEl = document.getElementById('storiesFeaturedStage');
    const gridEl = document.getElementById('storiesGridStage');
    const modal = document.getElementById('storyReaderModal');
    const modalBody = document.getElementById('storyReaderBody');
    const closeModalBtn = document.getElementById('closeStoryReaderBtn');

    if (!gridEl) return;

    let data;
    try {
      data = await loadCmsPublicJson('stories', 'data/stories.json');
    } catch (err) {
      console.error(err);
      gridEl.innerHTML = `<div class="col-span-full bg-white border border-[#E2E2E2] py-16 text-center text-sm text-[#767676]">소식 데이터를 불러오지 못했습니다.</div>`;
      return;
    }

    const allItems = (data.items || []).filter((item) => item.published !== false);

    function openStoryModal(item) {
      if (!modal || !modalBody || !item) return;
      const paragraphs = Array.isArray(item.body) && item.body.length ? item.body : [item.summary];
      const isExternal = /^https?:\/\//i.test(item.externalUrl || '');
      const externalBtnHtml = item.externalUrl
        ? `<a href="${escapeHtml(item.externalUrl)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} class="ed-btn-black w-full sm:w-auto">
             <span>${escapeHtml(item.externalLabel || '자세히 보기')}</span>
           </a>`
        : '';
      const closeBtnClass = item.externalUrl
        ? 'ed-btn-outline-dark w-full sm:w-auto'
        : 'ed-btn-black w-full sm:w-auto';
      const ctaHtml = `
        <div class="pt-6 border-t border-[#E2E2E2] flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-3">
          ${externalBtnHtml}
          <button type="button" data-close-story-modal class="${closeBtnClass}">
            <span>팝업 닫기</span>
          </button>
        </div>
      `;

      modalBody.innerHTML = `
        <div class="space-y-6 sm:space-y-7 pb-4">
          <div class="w-full bg-[#111111] overflow-hidden">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" data-mono="${resolveSubpageMonoAttr(item.monochrome)}" class="w-full max-h-[300px] sm:max-h-[460px] object-cover object-center block" />
          </div>
          <div class="space-y-2">
            <p class="text-[11px] font-bold tracking-[0.18em] text-[#767676]">${escapeHtml(item.date)}</p>
            <h2 class="text-[22px] sm:text-[30px] font-bold text-[#111111] leading-snug tracking-[-0.02em]">
              ${escapeHtml(item.title)}
            </h2>
          </div>
          <div class="space-y-4 text-[14.5px] sm:text-[15.5px] font-light text-[#4A4A4A] leading-[1.9] border-t border-[#E2E2E2] pt-5">
            ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
          ${ctaHtml}
        </div>
      `;
      modalBody.querySelector('[data-close-story-modal]')?.addEventListener('click', closeStoryModal);
      modalBody.scrollTop = 0;
      modal.classList.remove('hidden');
      modal.classList.add('flex', 'ed-modal-open');
      lockBodyScroll();
    }

    function closeStoryModal() {
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex', 'ed-modal-open');
      unlockBodyScroll();
    }

    closeModalBtn?.addEventListener('click', closeStoryModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeStoryModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeStoryModal();
        closeMenuOverlay();
      }
    });

    if (!allItems.length) {
      if (featuredEl) featuredEl.innerHTML = '';
      gridEl.innerHTML = `<div class="col-span-full bg-white border border-[#E2E2E2] py-16 text-center text-sm font-light text-[#767676]">등록된 소식이 없습니다.</div>`;
      return;
    }

    const featured = allItems.find((x) => x.pinned) || allItems[0];
    const rest = allItems.filter((x) => x.id !== featured.id);

    if (featuredEl && featured) {
      featuredEl.innerHTML = `
        <article
          data-story-id="${escapeHtml(featured.id)}"
          class="ed-sub-reveal group bg-white border border-[#E2E2E2] grid grid-cols-1 lg:grid-cols-12 overflow-hidden cursor-pointer"
        >
          <div class="lg:col-span-7 ed-photo-frame aspect-[16/10] bg-[#111111]">
            <img
              src="${escapeHtml(featured.image)}"
              alt="${escapeHtml(featured.title)}"
              data-mono="${resolveSubpageMonoAttr(featured.monochrome)}"
              class="w-full h-full object-cover object-center"
            />
          </div>
          <div class="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div class="space-y-3.5">
              <p class="text-[11px] font-bold tracking-[0.18em] text-[#767676]">
                ${escapeHtml(featured.date)}
              </p>
              <h2 class="text-[22px] sm:text-[28px] font-bold text-[#111111] leading-[1.32] tracking-[-0.02em]">
                ${escapeHtml(featured.title)}
              </h2>
              <p class="text-[14px] font-light text-[#525252] leading-[1.85]">
                ${escapeHtml(featured.summary)}
              </p>
            </div>
            <div>
              <span class="ed-btn-black inline-flex">
                <span>자세히 읽기</span>
              </span>
            </div>
          </div>
        </article>
      `;
    }

    gridEl.innerHTML = rest
      .map(
        (item) => `
        <article
          data-story-id="${escapeHtml(item.id)}"
          class="ed-sub-reveal group bg-white border border-[#E2E2E2] flex flex-col justify-between cursor-pointer"
        >
          <div>
            <div class="ed-photo-frame aspect-[16/11] bg-[#111111]">
              <img
                src="${escapeHtml(item.image)}"
                alt="${escapeHtml(item.title)}"
                data-mono="${resolveSubpageMonoAttr(item.monochrome)}"
                class="w-full h-full object-cover object-center"
              />
            </div>
            <div class="p-6 sm:p-7 space-y-2.5">
              <p class="text-[11px] font-bold tracking-[0.18em] text-[#767676]">
                ${escapeHtml(item.date)}
              </p>
              <h3 class="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug tracking-[-0.015em]">
                ${escapeHtml(item.title)}
              </h3>
              <p class="text-[13.5px] font-light text-[#525252] leading-[1.75] line-clamp-2">
                ${escapeHtml(item.summary)}
              </p>
            </div>
          </div>
          <div class="px-6 sm:px-7 pb-6 pt-2 flex items-center justify-between text-[11.5px] font-bold tracking-[0.12em] text-[#111111]">
            <span class="border-b border-[#111111] pb-0.5 group-hover:opacity-65 transition-opacity">자세히 읽기</span>
            <span aria-hidden="true" class="transition-transform duration-500 group-hover:translate-x-1">→</span>
          </div>
        </article>`
      )
      .join('');

    const storyCards = Array.from(document.querySelectorAll('[data-story-id]'));
    storyCards.forEach((card) => {
      card.addEventListener('click', () => {
        const found = allItems.find((x) => x.id === card.dataset.storyId);
        if (found) openStoryModal(found);
      });
    });
    revealSequentially(storyCards, 180);

    if (window.location.hash) {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      const matched = allItems.find((x) => x.id === targetId);
      if (matched) openStoryModal(matched);
    }
  }

  // -------------------------------------------------------------------------
  // 3. GALLERY PAGE (gallery.html — Sharp-Corner Pinterest Masonry)
  // -------------------------------------------------------------------------
  async function initGalleryPage() {
    const gridEl = document.getElementById('galleryGridStage');
    const lightbox = document.getElementById('galleryLightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbCaption = document.getElementById('lightboxCaption');

    if (!gridEl) return;

    let data;
    try {
      data = await loadCmsPublicJson('gallery', 'data/gallery.json');
    } catch (err) {
      console.error(err);
      gridEl.innerHTML = `<div class="bg-white border border-[#E2E2E2] py-16 text-center text-sm text-[#767676]">갤러리 데이터를 불러오지 못했습니다.</div>`;
      return;
    }

    const currentList = (data.items || [])
      .filter((item) => item.published !== false)
      .sort((a, b) => (a.order || 999) - (b.order || 999));

    let currentIndex = 0;

    function updateLightbox() {
      const item = currentList[currentIndex];
      if (!item || !lbImg) return;
      lbImg.src = item.image;
      lbImg.alt = item.caption || item.title || '디야나요가 갤러리';
      lbImg.dataset.mono = resolveSubpageMonoAttr(item.monochrome);
      if (lbCounter) {
        const cur = String(currentIndex + 1).padStart(2, '0');
        const tot = String(currentList.length).padStart(2, '0');
        lbCounter.textContent = `${cur} / ${tot}`;
      }
      if (lbTitle) lbTitle.textContent = item.title || '';
      if (lbCaption) lbCaption.textContent = item.caption || '';
    }

    function openLightbox(idx) {
      if (!lightbox || !currentList.length) return;
      currentIndex = (idx + currentList.length) % currentList.length;
      updateLightbox();
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex', 'ed-modal-open');
      lockBodyScroll();
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.add('hidden');
      lightbox.classList.remove('flex', 'ed-modal-open');
      unlockBodyScroll();
    }

    function stepLightbox(delta) {
      if (!currentList.length) return;
      currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
      updateLightbox();
    }

    document.getElementById('closeLightboxBtn')?.addEventListener('click', closeLightbox);
    document.getElementById('prevLightboxBtn')?.addEventListener('click', () => stepLightbox(-1));
    document.getElementById('nextLightboxBtn')?.addEventListener('click', () => stepLightbox(1));
    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    let touchStartX = 0;
    lightbox?.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0]?.screenX || 0;
      },
      { passive: true }
    );
    lightbox?.addEventListener(
      'touchend',
      (e) => {
        const dx = (e.changedTouches[0]?.screenX || 0) - touchStartX;
        if (Math.abs(dx) > 44) stepLightbox(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeMenuOverlay();
      } else if (lightbox && !lightbox.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      }
    });

    if (!currentList.length) {
      gridEl.innerHTML = `<div class="bg-white border border-[#E2E2E2] py-16 text-center text-sm font-light text-[#767676]">등록된 사진이 없습니다.</div>`;
      return;
    }

    // Pinterest-style masonry: natural image heights with sharp 0px square outer frames
    gridEl.innerHTML = currentList
      .map(
        (item, idx) => `
          <figure
            data-gal-idx="${idx}"
            class="ed-gal-item group break-inside-avoid mb-[15px] sm:mb-6 cursor-pointer inline-block w-full align-top"
          >
            <div class="ed-photo-frame rounded-none bg-[#111111] w-full">
              <img
                src="${escapeHtml(item.image)}"
                alt="${escapeHtml(item.caption || item.title)}"
                data-mono="${resolveSubpageMonoAttr(item.monochrome)}"
                loading="lazy"
                class="w-full h-auto block"
              />
            </div>
            <figcaption class="pt-2.5 pb-0 sm:pb-1 text-[12.5px] font-light text-[#525252] leading-snug">
              ${escapeHtml(item.caption || item.title)}
            </figcaption>
          </figure>
        `
      )
      .join('');

    const galCards = Array.from(gridEl.querySelectorAll('[data-gal-idx]'));
    galCards.forEach((card) => {
      card.addEventListener('click', () => {
        openLightbox(Number(card.dataset.galIdx || 0));
      });
    });

    // Sequential breath-like reveal as cards enter viewport (PC + Mobile)
    revealSequentially(galCards, 180);
  }

  // -------------------------------------------------------------------------
  // 4. QUESTIONS PAGE (questions.html — Smooth Animated Accordion + AEO)
  // -------------------------------------------------------------------------
  async function initQuestionsPage() {
    const listEl = document.getElementById('questionsAccordionStage');
    if (!listEl) return;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenuOverlay();
    });

    let data;
    try {
      data = await loadCmsPublicJson('questions', 'data/questions.json');
    } catch (err) {
      console.error(err);
      listEl.innerHTML = `<div class="py-16 text-center text-sm text-[#767676]">질문 데이터를 불러오지 못했습니다.</div>`;
      return;
    }

    const allItems = (data.items || [])
      .filter((item) => item.published !== false)
      .sort((a, b) => (a.order || 999) - (b.order || 999));

    // Sync FAQPage JSON-LD dynamically for AEO
    const jsonLdEl = document.getElementById('faqJsonLd');
    if (jsonLdEl && allItems.length) {
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: allItems.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: q.lead ? `${q.lead} ${q.answer}` : q.answer
          }
        }))
      };
      jsonLdEl.textContent = JSON.stringify(schema);
    }

    if (!allItems.length) {
      listEl.innerHTML = `<div class="py-16 text-center text-sm font-light text-[#767676]">등록된 질문이 없습니다.</div>`;
      return;
    }

    // Render once so CSS grid-template-rows transitions smoothly on open/close
    listEl.innerHTML = allItems
      .map((item, idx) => {
        const isOpen = idx === 0;
        const num = String(idx + 1).padStart(2, '0');
        return `
          <article class="ed-sub-reveal ed-faq-item border-b border-[#DCDCDC] ${isOpen ? 'is-open' : ''}" data-q-item="${escapeHtml(item.id)}">
            <h3>
              <button
                type="button"
                data-q-toggle="${escapeHtml(item.id)}"
                aria-expanded="${isOpen ? 'true' : 'false'}"
                class="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div class="flex items-baseline gap-3.5 sm:gap-6">
                  <span class="text-[11.5px] font-bold tracking-[0.16em] text-[#888888] shrink-0">${num}</span>
                  <span class="text-[15.5px] sm:text-[17.5px] font-bold text-[#111111] leading-snug group-hover:opacity-65 transition-opacity">
                    ${escapeHtml(item.question)}
                  </span>
                </div>
                <span class="ed-faq-plus text-[#525252]" aria-hidden="true"></span>
              </button>
            </h3>
            <div class="ed-faq-panel">
              <div class="ed-faq-panel-inner">
                <div class="pb-6 sm:pb-7 pl-7 sm:pl-11 pr-4 sm:pr-12 space-y-2">
                  ${
                    item.lead
                      ? `<p class="text-[14px] sm:text-[14.5px] font-medium text-[#111111] leading-[1.75]">${escapeHtml(item.lead)}</p>`
                      : ''
                  }
                  <p class="text-[13.5px] sm:text-[14px] font-light text-[#525252] leading-[1.85]">
                    ${escapeHtml(item.answer)}
                  </p>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-q-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.qToggle;
        const targetArticle = listEl.querySelector(`[data-q-item="${targetId}"]`);
        if (!targetArticle) return;
        const willOpen = !targetArticle.classList.contains('is-open');

        listEl.querySelectorAll('.ed-faq-item').forEach((art) => {
          const isTarget = art === targetArticle && willOpen;
          art.classList.toggle('is-open', isTarget);
          const b = art.querySelector('[data-q-toggle]');
          if (b) b.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
        });
      });
    });

    revealSequentially(Array.from(listEl.querySelectorAll('.ed-faq-item')), 100);
  }

  // -------------------------------------------------------------------------
  // 5. TEACHERS PAGE (teachers.html — Flat Editorial 3-Col 3:4 Portrait Grid)
  // -------------------------------------------------------------------------
  const FALLBACK_TEACHERS = [
    {
      id: 'teacher-doyeon',
      nameKo: '우도연',
      nameEn: 'WOO DOYEON',
      bio: '삶 안에서 피어나는 움직임 그대로 봅니다.',
      instagramUrl: 'https://www.instagram.com/dyeoni_____w/',
      photoUrl: 'images/director-portrait.jpg',
      position: 'center top',
      monochrome: true,
      order: 1,
      visible: true
    },
    {
      id: 'teacher-jihee',
      nameKo: '최지희',
      nameEn: 'CHOI JIHEE',
      bio: '일상과 매트 위에서 다정하고 단단하게 호흡합니다',
      instagramUrl: 'https://www.instagram.com/736j.h/',
      photoUrl: 'images/teacher-jihee.jpg',
      position: 'center center',
      monochrome: true,
      order: 2,
      visible: true
    },
    {
      id: 'teacher-sangil',
      nameKo: '박상일',
      nameEn: 'PARK SANGIL',
      bio: '매일 새롭게 마주하는 선물 같은 호흡과 움직임',
      instagramUrl: 'https://www.instagram.com/sang1.0304/',
      photoUrl: 'images/teacher-sangil.jpg',
      position: 'center center',
      monochrome: true,
      order: 3,
      visible: true
    },
    {
      id: 'teacher-suye',
      nameKo: '오수예',
      nameEn: 'OH SUYE',
      bio: '호흡의 결을 따라 몸과 마음의 균형을 세웁니다',
      instagramUrl: 'https://www.instagram.com/anne_sysy/',
      photoUrl: 'images/teacher-suye.jpg',
      position: 'center center',
      monochrome: true,
      order: 4,
      visible: true
    },
    {
      id: 'teacher-hyunbi',
      nameKo: '현비',
      nameEn: 'HYEONBI',
      bio: '고요한 호흡 위에서 연꽃처럼 맑게 깨어나는 수련',
      instagramUrl: 'https://www.instagram.com/yoga.hyeonbi/',
      photoUrl: 'images/teacher-hyeonbi.jpg',
      position: 'center center',
      monochrome: true,
      order: 5,
      visible: true
    },
    {
      id: 'teacher-yeseul',
      nameKo: '임예슬',
      nameEn: 'LIM YESEUL',
      bio: '차분한 시선과 호흡으로 내면의 중심을 채우는 시간',
      instagramUrl: 'https://www.instagram.com/kkongcchiiii/',
      photoUrl: 'images/mudra-stillness.jpg',
      position: 'center center',
      monochrome: true,
      order: 6,
      visible: true
    },
    {
      id: 'teacher-m',
      nameKo: '엠',
      nameEn: 'M',
      bio: '감각을 안으로 거두고 호흡에 머무는 아쉬탕가 수련',
      instagramUrl: 'https://www.instagram.com/pratyahara.ms/',
      photoUrl: 'images/teacher-m.jpg',
      position: 'center top',
      monochrome: true,
      order: 7,
      visible: true
    }
  ];

  function resolveInstagramHref(raw) {
    const val = String(raw ?? '').trim();
    if (!val) return '';
    if (/^https?:\/\//i.test(val)) return val;
    if (/^(www\.)?instagram\.com\//i.test(val)) return `https://${val}`;
    const handle = val.replace(/^@+/, '').replace(/\/+$/, '');
    if (/^[a-zA-Z0-9._]{1,40}$/.test(handle)) {
      return `https://www.instagram.com/${handle}/`;
    }
    return '';
  }

  async function initTeachersPage() {
    const gridEl = document.getElementById('teachersGridStage');
    if (!gridEl) return;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenuOverlay();
    });

    let items = [];
    try {
      const apiRes = await fetch('/api/teachers');
      if (apiRes.ok) {
        const parsed = await apiRes.json();
        if (Array.isArray(parsed?.items)) items = parsed.items;
        else if (Array.isArray(parsed)) items = parsed;
      }
    } catch (_) {
      // Fallback below
    }

    if (!items.length) {
      try {
        const doc = await loadCmsPublicJson('teachers', 'data/teachers.json');
        if (Array.isArray(doc?.items)) items = doc.items;
      } catch (_) {
        // Use built-in fallback sample list
      }
    }

    const visibleList = (items.length ? items : FALLBACK_TEACHERS)
      .filter((t) => t && t.visible !== false && t.published !== false)
      .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

    const finalList = visibleList.length ? visibleList : FALLBACK_TEACHERS;

    gridEl.innerHTML = finalList
      .map((item) => {
        const nameKo = item.nameKo || '';
        const nameEn = String(item.nameEn || '').toUpperCase();
        const bio = item.bio || '';
        const photoUrl = item.photoUrl || item.image || 'images/director-portrait.jpg';
        const pos = item.position || 'center top';
        const monoAttr = resolveSubpageMonoAttr(item.monochrome);
        const filterStyle = monoAttr === 'off' ? 'filter: none;' : 'filter: grayscale(1);';
        const instaHref = resolveInstagramHref(item.instagramUrl);

        const instaLinkHtml = instaHref
          ? `<a
               href="${escapeHtml(instaHref)}"
               target="_blank"
               rel="noopener noreferrer"
               aria-label="${escapeHtml(nameKo)} 인스타그램"
               title="Instagram"
               class="text-[#767676] hover:text-[#111111] transition-colors inline-flex items-center justify-center p-1 -mr-1 shrink-0"
             >
               <svg class="w-[16px] h-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                 <rect x="2.5" y="2.5" width="19" height="19" rx="5" ry="5"></rect>
                 <circle cx="12" cy="12" r="4.2"></circle>
                 <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none"></circle>
               </svg>
             </a>`
          : '';

        return `
          <article class="ed-sub-reveal ed-teacher-card group flex flex-col">
            <div class="ed-teacher-photo-wrap">
              <img
                src="${escapeHtml(photoUrl)}"
                alt="${escapeHtml(nameKo)} ${escapeHtml(nameEn)}"
                data-mono="${monoAttr}"
                loading="lazy"
                style="object-position: ${escapeHtml(pos)}; ${filterStyle}"
              />
            </div>
            <div class="pt-4 flex items-center justify-between gap-3">
              <div class="flex items-baseline gap-2.5 min-w-0">
                <h2 class="text-[17px] sm:text-[18px] font-semibold text-[#111111] tracking-[-0.02em] leading-none">
                  ${escapeHtml(nameKo)}
                </h2>
                <span class="text-[11.5px] sm:text-[12px] font-medium text-[#767676] uppercase tracking-[0.08em] leading-none truncate">
                  ${escapeHtml(nameEn)}
                </span>
              </div>
              ${instaLinkHtml}
            </div>
            ${
              bio
                ? `<p class="mt-2 text-[13.5px] sm:text-[14px] font-normal text-[#525252] leading-[1.6] break-keep">${escapeHtml(bio)}</p>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    revealSequentially(Array.from(gridEl.querySelectorAll('.ed-teacher-card')), 120);
  }

  // -------------------------------------------------------------------------
  // 6. Boot Current Subpage
  // -------------------------------------------------------------------------
  if (typeof window.lucide !== 'undefined') {
    window.lucide.createIcons();
  }

  syncSubpageSettings().finally(() => {
    if (pageType === 'teachers') initTeachersPage();
    if (pageType === 'stories') initStoriesPage();
    if (pageType === 'gallery') initGalleryPage();
    if (pageType === 'questions') initQuestionsPage();
  });
});
