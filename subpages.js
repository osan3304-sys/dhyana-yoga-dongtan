/* ==========================================================================
   DHYANA_YOGA — Subpages Controller (STORIES · GALLERY · QUESTIONS)
   · Shared Header / Hamburger Menu / Back-to-Top / Scroll Reveal
   · JSON-driven rendering (admin.html preview localStorage ready)
   · Dynamic FAQPage JSON-LD injection for AEO (Answer Engine Optimization)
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

  function closeMenuOverlay() {
    menuOverlay?.classList.remove('open');
    if (!document.querySelector('.ed-modal-open')) {
      document.body.style.overflow = '';
    }
  }

  function openMenuOverlay() {
    if (!menuOverlay) return;
    menuOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  document.getElementById('openMenuBtn')?.addEventListener('click', openMenuOverlay);
  document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
    btn.addEventListener('click', closeMenuOverlay);
  });
  document.querySelectorAll('.overlay-nav-link').forEach((link) => {
    link.addEventListener('click', closeMenuOverlay);
  });

  // Scroll Reveal Helper
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '60px 0px 60px 0px' }
  );

  function observeReveals(scope = document) {
    scope.querySelectorAll('.ed-reveal').forEach((el) => revealObserver.observe(el));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function loadJsonWithPreview(url, previewKey) {
    try {
      const previewRaw = localStorage.getItem(previewKey);
      if (previewRaw) {
        const parsed = JSON.parse(previewRaw);
        if (parsed && Array.isArray(parsed.items)) return parsed;
      }
    } catch (_) {
      // Ignore storage access errors
    }
    const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to load ${url}`);
    return res.json();
  }

  // -------------------------------------------------------------------------
  // 2. STORIES PAGE (stories.html)
  // -------------------------------------------------------------------------
  async function initStoriesPage() {
    const tabsEl = document.getElementById('storiesFilterTabs');
    const featuredEl = document.getElementById('storiesFeaturedStage');
    const gridEl = document.getElementById('storiesGridStage');
    const modal = document.getElementById('storyReaderModal');
    const modalBody = document.getElementById('storyReaderBody');
    const closeModalBtn = document.getElementById('closeStoryReaderBtn');

    if (!gridEl) return;

    let data;
    try {
      data = await loadJsonWithPreview('data/stories.json', 'dhyana_stories_preview');
    } catch (err) {
      console.error(err);
      gridEl.innerHTML = `<div class="col-span-full bg-white border border-[#E2E2E2] py-16 text-center text-sm text-[#767676]">소식 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>`;
      return;
    }

    const categories = data.categories || [{ key: 'all', label: 'ALL' }];
    const allItems = (data.items || []).filter((item) => item.published !== false);
    let activeCat = 'all';

    function openStoryModal(item) {
      if (!modal || !modalBody || !item) return;
      const paragraphs = Array.isArray(item.body) && item.body.length ? item.body : [item.summary];
      const isExternal = /^https?:\/\//i.test(item.externalUrl || '');
      const ctaHtml = item.externalUrl
        ? `<div class="pt-6 border-t border-[#E2E2E2]">
             <a href="${escapeHtml(item.externalUrl)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} class="ed-btn-black w-full sm:w-auto">
               <span>${escapeHtml(item.externalLabel || '자세히 보기')}</span>
             </a>
           </div>`
        : '';

      modalBody.innerHTML = `
        <div class="space-y-6">
          <div class="aspect-[16/10] bg-[#111111] overflow-hidden">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover object-center" />
          </div>
          <div class="space-y-3">
            <div class="flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] uppercase text-[#767676]">
              <span class="text-[#111111]">${escapeHtml(item.categoryLabel || item.category)}</span>
              <span>·</span>
              <span>${escapeHtml(item.date)}</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-bold text-[#111111] leading-snug tracking-[-0.02em]">
              ${escapeHtml(item.title)}
            </h2>
          </div>
          <div class="space-y-4 text-[14.5px] font-light text-[#4A4A4A] leading-[1.9] border-t border-[#E2E2E2] pt-5">
            ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
          ${ctaHtml}
        </div>
      `;
      modal.classList.remove('hidden');
      modal.classList.add('flex', 'ed-modal-open');
      document.body.style.overflow = 'hidden';
    }

    function closeStoryModal() {
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex', 'ed-modal-open');
      document.body.style.overflow = '';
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

    function renderTabs() {
      if (!tabsEl) return;
      tabsEl.innerHTML = categories
        .map(
          (cat) => `
          <button
            type="button"
            data-story-cat="${escapeHtml(cat.key)}"
            class="ed-filter-tab py-1.5 ${activeCat === cat.key ? 'active' : ''}"
          >
            ${escapeHtml(cat.label)}
          </button>`
        )
        .join('');

      tabsEl.querySelectorAll('[data-story-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.storyCat || 'all';
          renderTabs();
          renderStories();
        });
      });
    }

    function renderStories() {
      const filtered =
        activeCat === 'all' ? allItems : allItems.filter((x) => x.category === activeCat);

      if (!filtered.length) {
        if (featuredEl) featuredEl.innerHTML = '';
        gridEl.innerHTML = `<div class="col-span-full bg-white border border-[#E2E2E2] py-16 text-center text-sm font-light text-[#767676]">선택하신 카테고리에 등록된 소식이 없습니다.</div>`;
        return;
      }

      const featured =
        activeCat === 'all' ? filtered.find((x) => x.pinned) || filtered[0] : null;
      const rest = featured ? filtered.filter((x) => x.id !== featured.id) : filtered;

      if (featuredEl) {
        if (featured) {
          featuredEl.classList.remove('hidden');
          featuredEl.innerHTML = `
            <article
              data-story-id="${escapeHtml(featured.id)}"
              class="group bg-white border border-[#E2E2E2] grid grid-cols-1 lg:grid-cols-12 overflow-hidden cursor-pointer ed-reveal is-visible"
            >
              <div class="lg:col-span-7 ed-photo-frame aspect-[16/10] bg-[#111111]">
                <img
                  src="${escapeHtml(featured.image)}"
                  alt="${escapeHtml(featured.title)}"
                  class="w-full h-full object-cover object-center"
                />
              </div>
              <div class="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
                <div class="space-y-4">
                  <div class="flex items-center gap-2.5 text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#767676]">
                    <span class="px-2.5 py-0.5 bg-[#111111] text-white">FEATURED</span>
                    <span>${escapeHtml(featured.categoryLabel || featured.category)}</span>
                    <span>·</span>
                    <span>${escapeHtml(featured.date)}</span>
                  </div>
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
        } else {
          featuredEl.classList.add('hidden');
          featuredEl.innerHTML = '';
        }
      }

      gridEl.innerHTML = rest
        .map(
          (item) => `
          <article
            data-story-id="${escapeHtml(item.id)}"
            class="group bg-white border border-[#E2E2E2] flex flex-col justify-between cursor-pointer ed-reveal is-visible"
          >
            <div>
              <div class="ed-photo-frame aspect-[16/11] bg-[#111111]">
                <img
                  src="${escapeHtml(item.image)}"
                  alt="${escapeHtml(item.title)}"
                  class="w-full h-full object-cover object-center"
                />
              </div>
              <div class="p-6 sm:p-7 space-y-3">
                <div class="flex items-center justify-between text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#767676]">
                  <span class="text-[#111111]">${escapeHtml(item.categoryLabel || item.category)}</span>
                  <span>${escapeHtml(item.date)}</span>
                </div>
                <h3 class="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug tracking-[-0.015em]">
                  ${escapeHtml(item.title)}
                </h3>
                <p class="text-[13.5px] font-light text-[#525252] leading-[1.75] line-clamp-2">
                  ${escapeHtml(item.summary)}
                </p>
              </div>
            </div>
            <div class="px-6 sm:px-7 pb-6 pt-2 flex items-center justify-between text-[11px] font-bold tracking-[0.18em] uppercase text-[#111111]">
              <span class="border-b border-[#111111] pb-0.5 group-hover:opacity-65 transition-opacity">READ STORY</span>
              <span aria-hidden="true" class="transition-transform duration-500 group-hover:translate-x-1">→</span>
            </div>
          </article>`
        )
        .join('');

      document.querySelectorAll('[data-story-id]').forEach((card) => {
        card.addEventListener('click', () => {
          const found = allItems.find((x) => x.id === card.dataset.storyId);
          if (found) openStoryModal(found);
        });
      });
    }

    renderTabs();
    renderStories();
  }

  // -------------------------------------------------------------------------
  // 3. GALLERY PAGE (gallery.html)
  // -------------------------------------------------------------------------
  async function initGalleryPage() {
    const tabsEl = document.getElementById('galleryFilterTabs');
    const countEl = document.getElementById('galleryCountLabel');
    const gridEl = document.getElementById('galleryGridStage');
    const lightbox = document.getElementById('galleryLightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbCategory = document.getElementById('lightboxCategory');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbCaption = document.getElementById('lightboxCaption');

    if (!gridEl) return;

    let data;
    try {
      data = await loadJsonWithPreview('data/gallery.json', 'dhyana_gallery_preview');
    } catch (err) {
      console.error(err);
      gridEl.innerHTML = `<div class="col-span-full bg-white border border-[#E2E2E2] py-16 text-center text-sm text-[#767676]">갤러리 데이터를 불러오지 못했습니다.</div>`;
      return;
    }

    const categories = data.categories || [{ key: 'all', label: 'ALL' }];
    const allItems = (data.items || [])
      .filter((item) => item.published !== false)
      .sort((a, b) => (a.order || 999) - (b.order || 999));

    let activeCat = 'all';
    let currentList = allItems;
    let currentIndex = 0;

    function updateLightbox() {
      const item = currentList[currentIndex];
      if (!item || !lbImg) return;
      lbImg.src = item.image;
      lbImg.alt = item.caption || item.title || '디야나요가 갤러리';
      if (lbCounter) {
        const cur = String(currentIndex + 1).padStart(2, '0');
        const tot = String(currentList.length).padStart(2, '0');
        lbCounter.textContent = `${cur} / ${tot}`;
      }
      if (lbCategory) lbCategory.textContent = item.categoryLabel || item.category || '';
      if (lbTitle) lbTitle.textContent = item.title || '';
      if (lbCaption) lbCaption.textContent = item.caption || '';
    }

    function openLightbox(idx) {
      if (!lightbox || !currentList.length) return;
      currentIndex = (idx + currentList.length) % currentList.length;
      updateLightbox();
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex', 'ed-modal-open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.add('hidden');
      lightbox.classList.remove('flex', 'ed-modal-open');
      document.body.style.overflow = '';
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

    // Touch swipe in lightbox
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

    function renderTabs() {
      if (!tabsEl) return;
      tabsEl.innerHTML = categories
        .map(
          (cat) => `
          <button
            type="button"
            data-gal-cat="${escapeHtml(cat.key)}"
            class="ed-filter-tab py-1.5 ${activeCat === cat.key ? 'active' : ''}"
          >
            ${escapeHtml(cat.label)}
          </button>`
        )
        .join('');

      tabsEl.querySelectorAll('[data-gal-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.galCat || 'all';
          renderTabs();
          renderGallery();
        });
      });
    }

    function renderGallery() {
      currentList =
        activeCat === 'all' ? allItems : allItems.filter((x) => x.category === activeCat);

      if (countEl) {
        countEl.textContent = `${String(currentList.length).padStart(2, '0')} PHOTOGRAPHS`;
      }

      if (!currentList.length) {
        gridEl.innerHTML = `<div class="col-span-full bg-white border border-[#E2E2E2] py-16 text-center text-sm font-light text-[#767676]">선택하신 카테고리에 등록된 사진이 없습니다.</div>`;
        return;
      }

      gridEl.innerHTML = currentList
        .map((item, idx) => {
          const isWide = activeCat === 'all' && item.wide;
          const spanClass = isWide ? 'sm:col-span-2' : '';
          const aspectClass = isWide ? 'aspect-[16/10] sm:aspect-[16/9]' : 'aspect-[4/3]';
          return `
            <figure
              data-gal-idx="${idx}"
              class="group ${spanClass} bg-white border border-[#E2E2E2] overflow-hidden cursor-pointer flex flex-col justify-between ed-reveal is-visible"
            >
              <div class="ed-photo-frame relative ${aspectClass} bg-[#111111] w-full">
                <img
                  src="${escapeHtml(item.image)}"
                  alt="${escapeHtml(item.caption || item.title)}"
                  loading="lazy"
                  class="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption class="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 bg-white border-t border-[#ECECEC]">
                <p class="text-[13px] font-normal text-[#111111] leading-snug">
                  ${escapeHtml(item.caption || item.title)}
                </p>
                <span class="text-[10px] font-bold tracking-[0.2em] uppercase text-[#767676] shrink-0">
                  ${escapeHtml(item.categoryLabel || item.category)}
                </span>
              </figcaption>
            </figure>
          `;
        })
        .join('');

      gridEl.querySelectorAll('[data-gal-idx]').forEach((card) => {
        card.addEventListener('click', () => {
          openLightbox(Number(card.dataset.galIdx || 0));
        });
      });
    }

    renderTabs();
    renderGallery();
  }

  // -------------------------------------------------------------------------
  // 4. QUESTIONS / AEO HUB PAGE (questions.html)
  // -------------------------------------------------------------------------
  async function initQuestionsPage() {
    const tabsEl = document.getElementById('questionsFilterTabs');
    const sideCatsEl = document.getElementById('questionsSideCategories');
    const listEl = document.getElementById('questionsAccordionStage');
    const countEl = document.getElementById('questionsCountLabel');

    if (!listEl) return;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenuOverlay();
    });

    let data;
    try {
      data = await loadJsonWithPreview('data/questions.json', 'dhyana_questions_preview');
    } catch (err) {
      console.error(err);
      listEl.innerHTML = `<div class="bg-white border border-[#E2E2E2] py-16 text-center text-sm text-[#767676]">질문 데이터를 불러오지 못했습니다.</div>`;
      return;
    }

    const categories = data.categories || [{ key: 'all', label: '전체' }];
    const allItems = (data.items || [])
      .filter((item) => item.published !== false)
      .sort((a, b) => (a.order || 999) - (b.order || 999));

    // Sync FAQPage JSON-LD dynamically so admin updates automatically feed AI answer engines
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

    let activeCat = 'all';
    let openId = allItems[0]?.id || null;

    function setCategory(catKey) {
      activeCat = catKey;
      const filtered =
        activeCat === 'all' ? allItems : allItems.filter((x) => x.category === activeCat);
      openId = filtered[0]?.id || null;
      renderControls();
      renderAccordion();
    }

    function renderControls() {
      if (tabsEl) {
        tabsEl.innerHTML = categories
          .map(
            (cat) => `
            <button
              type="button"
              data-q-cat="${escapeHtml(cat.key)}"
              class="ed-filter-tab py-1.5 ${activeCat === cat.key ? 'active' : ''}"
            >
              ${escapeHtml(cat.label)}
            </button>`
          )
          .join('');

        tabsEl.querySelectorAll('[data-q-cat]').forEach((btn) => {
          btn.addEventListener('click', () => setCategory(btn.dataset.qCat || 'all'));
        });
      }

      if (sideCatsEl) {
        sideCatsEl.innerHTML = categories
          .map((cat) => {
            const cnt =
              cat.key === 'all'
                ? allItems.length
                : allItems.filter((x) => x.category === cat.key).length;
            const isActive = activeCat === cat.key;
            return `
              <button
                type="button"
                data-q-side="${escapeHtml(cat.key)}"
                class="w-full flex items-center justify-between py-2.5 px-3.5 text-left text-[13px] border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#111111] text-white border-[#111111] font-bold'
                    : 'bg-white text-[#525252] border-[#E2E2E2] hover:border-[#111111] hover:text-[#111111]'
                }"
              >
                <span>${escapeHtml(cat.label)}</span>
                <span class="text-[11px] tracking-[0.12em] ${isActive ? 'text-white/75' : 'text-[#888888]'}">${String(cnt).padStart(2, '0')}</span>
              </button>
            `;
          })
          .join('');

        sideCatsEl.querySelectorAll('[data-q-side]').forEach((btn) => {
          btn.addEventListener('click', () => setCategory(btn.dataset.qSide || 'all'));
        });
      }
    }

    function renderAccordion() {
      const filtered =
        activeCat === 'all' ? allItems : allItems.filter((x) => x.category === activeCat);

      if (countEl) {
        countEl.textContent = `총 ${filtered.length}개의 안내`;
      }

      if (!filtered.length) {
        listEl.innerHTML = `<div class="bg-white border border-[#E2E2E2] py-16 text-center text-sm font-light text-[#767676]">선택하신 카테고리에 등록된 질문이 없습니다.</div>`;
        return;
      }

      listEl.innerHTML = filtered
        .map((item, idx) => {
          const isOpen = openId === item.id;
          const num = String(idx + 1).padStart(2, '0');
          return `
            <article class="bg-white border-x border-b first:border-t border-[#E2E2E2] transition-colors">
              <h3>
                <button
                  type="button"
                  data-q-toggle="${escapeHtml(item.id)}"
                  aria-expanded="${isOpen ? 'true' : 'false'}"
                  class="w-full px-5 sm:px-7 py-5 sm:py-6 flex items-start justify-between gap-4 text-left cursor-pointer group"
                >
                  <div class="flex items-start gap-3.5 sm:gap-5">
                    <span class="text-[11px] font-extrabold tracking-[0.18em] text-[#767676] pt-1 shrink-0">${num}</span>
                    <div class="space-y-1">
                      <span class="block text-[10px] font-bold tracking-[0.18em] uppercase text-[#767676]">${escapeHtml(item.categoryLabel || item.category)}</span>
                      <span class="block text-[15.5px] sm:text-[17.5px] font-bold text-[#111111] leading-snug group-hover:opacity-75 transition-opacity">
                        ${escapeHtml(item.question)}
                      </span>
                    </div>
                  </div>
                  <span class="w-7 h-7 shrink-0 border border-[#E2E2E2] flex items-center justify-center text-[#111111] mt-1 transition-colors ${isOpen ? 'bg-[#111111] text-white border-[#111111]' : 'group-hover:border-[#111111]'}" aria-hidden="true">
                    ${isOpen ? '−' : '+'}
                  </span>
                </button>
              </h3>
              <div class="${isOpen ? 'block' : 'hidden'} px-5 sm:px-7 pb-6 sm:pb-7 pl-[52px] sm:pl-[68px] pr-6 sm:pr-12 border-t border-[#F0F0F0] pt-4 space-y-2.5">
                ${
                  item.lead
                    ? `<p class="text-[14px] sm:text-[14.5px] font-bold text-[#111111] leading-[1.75]">${escapeHtml(item.lead)}</p>`
                    : ''
                }
                <p class="text-[13.5px] sm:text-[14px] font-light text-[#525252] leading-[1.85]">
                  ${escapeHtml(item.answer)}
                </p>
              </div>
            </article>
          `;
        })
        .join('');

      listEl.querySelectorAll('[data-q-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.dataset.qToggle;
          openId = openId === targetId ? null : targetId;
          renderAccordion();
        });
      });
    }

    renderControls();
    renderAccordion();
  }

  // -------------------------------------------------------------------------
  // 5. Boot Current Subpage
  // -------------------------------------------------------------------------
  if (typeof window.lucide !== 'undefined') {
    window.lucide.createIcons();
  }
  observeReveals();

  if (pageType === 'stories') initStoriesPage();
  if (pageType === 'gallery') initGalleryPage();
  if (pageType === 'questions') initQuestionsPage();
});
