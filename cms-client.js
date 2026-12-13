/* ==========================================================================
   DARAM CMS 1.0 — Public Content Hydration & Real-Time Preview Bridge
   · Single CDN-cached fetch (/api/public/bundle) with static /data fallback
   · Zero LocalStorage content persistence (strictly Netlify Blobs)
   · Instant postMessage live preview inside /admin.html Visual Editor
   ========================================================================== */
(function () {
  const isPreviewIframe = new URLSearchParams(window.location.search).get('preview') === '1';
  let currentBundle = null;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function nl2brHtml(str) {
    return escapeHtml(str).replace(/\n/g, '<br />');
  }

  function isMobileViewport() {
    return window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
  }

  const DEFAULT_THEME_COLORS = {
    heading: '#111111',
    body: '#525252',
    muted: '#767676',
    accent: '#111111',
    darkHeading: '#FFFFFF',
    darkBody: '#D4D4D4'
  };

  function resolveEffectiveMono(itemMono) {
    const mode = window.__daramPhotoMode || 'mono';
    if (mode === 'force-color') return false;
    if (itemMono === false) return false;
    if (itemMono === true) return true;
    return mode !== 'color';
  }

  function applyThemeSettings(settings) {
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
    if (isCustom) {
      root.dataset.daramCustomColors = '1';
    } else {
      delete root.dataset.daramCustomColors;
    }
  }

  function applySectionColors(selector, secObj) {
    const el = document.querySelector(selector);
    if (!el || !secObj) return;
    const hc = String(secObj.headingColor || '').trim();
    const bc = String(secObj.bodyColor || '').trim();
    const ac = String(secObj.accentColor || '').trim();

    if (hc) el.style.setProperty('--sec-heading', hc);
    else el.style.removeProperty('--sec-heading');

    if (bc) el.style.setProperty('--sec-body', bc);
    else el.style.removeProperty('--sec-body');

    if (ac) el.style.setProperty('--sec-accent', ac);
    else el.style.removeProperty('--sec-accent');

    if (hc || bc || ac) {
      el.dataset.secColors = '1';
    } else {
      delete el.dataset.secColors;
    }
  }

  function applyImageSpec(imgEl, spec, defaultFilter = '') {
    if (!imgEl || !spec) return;
    const pcSrc = spec.pcImage || spec.image || '';
    const mobSrc = spec.mobileImage || '';
    const effectiveSrc = isMobileViewport() && mobSrc ? mobSrc : pcSrc;
    if (effectiveSrc) {
      imgEl.src = effectiveSrc;
    }
    if (pcSrc) imgEl.dataset.pcSrc = pcSrc;
    if (mobSrc) imgEl.dataset.mobSrc = mobSrc;
    if (spec.alt !== undefined) imgEl.alt = spec.alt;
    if (spec.position) imgEl.style.objectPosition = spec.position;

    const isMono = resolveEffectiveMono(spec.monochrome);
    imgEl.dataset.mono = isMono ? 'on' : 'off';

    const filters = [];
    if (isMono) filters.push('grayscale(1)');
    const br = Number(spec.brightness ?? 100);
    const ct = Number(spec.contrast ?? (isMono ? 105 : 100));
    if (br !== 100) filters.push(`brightness(${(br / 100).toFixed(2)})`);
    if (ct !== 100) filters.push(`contrast(${(ct / 100).toFixed(2)})`);
    if (filters.length > 0) {
      imgEl.style.filter = filters.join(' ');
    } else if (!isMono) {
      imgEl.style.filter = 'none';
    } else if (defaultFilter) {
      imgEl.style.filter = defaultFilter;
    } else {
      imgEl.style.filter = '';
    }
  }

  function setSectionVisible(selector, visible) {
    const el = document.querySelector(selector);
    if (!el) return;
    const isVis = visible !== false;
    el.hidden = !isVis;
    el.style.display = isVis ? '' : 'none';
  }

  function applySettings(settings) {
    if (!settings) return;
    applyThemeSettings(settings);
    if (settings.siteTitle && !isPreviewIframe) {
      document.title = settings.siteTitle;
    }
    if (settings.metaDescription && !isPreviewIframe) {
      const md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', settings.metaDescription);
    }
    if (settings.addressLine) {
      window.__dhyanaCurrentAddress = settings.addressLine;
    }
    if (settings.inquiryEmail) {
      window.__dhyanaInquiryEmail = settings.inquiryEmail;
    }

    // Header wordmark
    if (settings.siteName) {
      const headerLogo = document.querySelector('.header-center-logo');
      if (headerLogo) headerLogo.textContent = settings.siteName;
    }

    // Update social & booking links across header, menu overlay, and footer
    const updateLinks = (matchOld, newHref) => {
      if (!newHref) return;
      document.querySelectorAll(`a[href*="${matchOld}"]`).forEach((a) => {
        a.setAttribute('href', newHref);
      });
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

    // Location section (#access)
    const stationEl = document.getElementById('cmsStationLine');
    if (stationEl && settings.stationLine) stationEl.textContent = settings.stationLine;

    const hintEl = document.getElementById('cmsBuildingHint');
    if (hintEl && settings.buildingHint) hintEl.textContent = settings.buildingHint;

    const addrEl = document.getElementById('cmsAddressDisplay');
    if (addrEl && settings.addressLine) {
      // Preserve clean architectural line formatting when default address is present
      if (settings.addressLine.includes('동탄감배산로 143') && settings.addressLine.includes('203동')) {
        const parts = settings.addressLine.split('203동');
        addrEl.innerHTML = `${escapeHtml(parts[0].trim()).replace('동탄감배산로 143', '<br /><strong class="font-extrabold">동탄감배산로 143</strong>')}<br /><span class="text-[20px] sm:text-[24px] font-light text-white/85">203동${escapeHtml(parts[1] || '')}</span>`;
      } else {
        addrEl.innerHTML = `<strong class="font-extrabold">${nl2brHtml(settings.addressLine)}</strong>`;
      }
    }

    const hoursEl = document.getElementById('cmsHoursDisplay');
    if (hoursEl && (settings.hoursWeekday || settings.hoursWeekend)) {
      hoursEl.innerHTML = `${escapeHtml(settings.hoursWeekday || '')}<br />${escapeHtml(settings.hoursWeekend || '')}`;
    }

    const contactEl = document.getElementById('cmsContactDisplay');
    if (contactEl && (settings.smartCall || settings.smsPhone)) {
      const sc = escapeHtml(settings.smartCall || '0507-1316-1921');
      const sp = escapeHtml(settings.smsPhone || '010-4125-1920');
      const phoneSvg = '<svg class="w-3.5 h-3.5 text-white/75 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
      const msgSvg = '<svg class="w-3.5 h-3.5 text-white/75 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      contactEl.innerHTML = `<a href="tel:${sc}" class="inline-flex items-center gap-1.5 font-bold text-white hover:underline">${phoneSvg}<span data-tel-text>${sc}</span></a><br /><a href="tel:${sp}" class="inline-flex items-center gap-1.5 font-bold text-white hover:underline mt-1">${msgSvg}<span data-tel-text>${sp}</span></a>`;
    }

    const parkingEl = document.getElementById('cmsParkingDisplay');
    if (parkingEl && settings.parkingGuide) {
      parkingEl.textContent = settings.parkingGuide;
    }

    const mapBtn = document.getElementById('cmsMapPlaceBtn');
    if (mapBtn && settings.naverPlaceUrl) {
      mapBtn.setAttribute('href', settings.naverPlaceUrl);
    }

    const copyEl = document.getElementById('cmsCopyright');
    if (copyEl && settings.copyright) {
      copyEl.textContent = settings.copyright;
    }
  }

  function applyHome(home, storiesDoc) {
    if (!home) return;

    // 1. Hero
    if (home.hero) {
      setSectionVisible('#heroSection', home.hero.visible);
      applySectionColors('#heroSection', home.hero);
      applyImageSpec(document.getElementById('cmsHeroImg'), home.hero);
      const wm = document.getElementById('cmsHeroWordmark');
      if (wm && home.hero.wordmark !== undefined) wm.textContent = home.hero.wordmark;
      const sl = document.getElementById('cmsHeroSubLight');
      if (sl && home.hero.subheadLight !== undefined) sl.textContent = home.hero.subheadLight;
      const sb = document.getElementById('cmsHeroSubBold');
      if (sb && home.hero.subheadBold !== undefined) sb.textContent = home.hero.subheadBold;
    }

    // 2. Philosophy
    if (home.philosophy) {
      const p = home.philosophy;
      setSectionVisible('#philosophy', p.visible);
      applySectionColors('#philosophy', p);
      const pt = document.getElementById('cmsPhilTitle');
      if (pt && p.brandTitle !== undefined) pt.textContent = p.brandTitle;
      const pb = document.getElementById('cmsPhilBody');
      if (pb && p.introBody !== undefined) pb.textContent = p.introBody;
      applyImageSpec(document.getElementById('cmsPhilImg'), p);

      const pq = document.getElementById('cmsPhilQuote');
      if (pq && (p.quoteLight !== undefined || p.quoteBold !== undefined)) {
        pq.innerHTML = `“${nl2brHtml(p.quoteLight || '')}<br /><strong class="font-extrabold">${nl2brHtml(p.quoteBold || '')}</strong>”`;
      }
      const pa = document.getElementById('cmsPhilAuthor');
      if (pa && p.quoteAuthor !== undefined) pa.textContent = p.quoteAuthor;

      const btnWrap = document.getElementById('cmsPhilBtnWrap');
      const btn = document.getElementById('cmsPhilBtn');
      if (btnWrap) btnWrap.style.display = p.btnVisible === false ? 'none' : '';
      if (btn) {
        if (p.btnUrl) btn.setAttribute('href', p.btnUrl);
        const span = btn.querySelector('span');
        if (span && p.btnText !== undefined) span.textContent = p.btnText;
      }
    }

    // 3. Showcase
    if (home.showcase) {
      const s = home.showcase;
      setSectionVisible('#showcaseSection', s.visible);
      applySectionColors('#showcaseSection', s);
      applyImageSpec(document.getElementById('cmsShowcaseImg'), s);
      const st = document.getElementById('cmsShowcaseTitle');
      if (st && s.titlePlain !== undefined) {
        if (s.titlePlain.includes('SANCTUARY')) {
          st.innerHTML = escapeHtml(s.titlePlain).replace(
            'SANCTUARY',
            '<strong class="font-extrabold">SANCTUARY</strong>'
          );
        } else {
          st.innerHTML = `<strong class="font-extrabold">${escapeHtml(s.titlePlain)}</strong>`;
        }
      }
      const ss = document.getElementById('cmsShowcaseSub');
      if (ss && s.subtitle !== undefined) ss.textContent = s.subtitle;

      const sBtnWrap = document.getElementById('cmsShowcaseBtnWrap');
      const sBtn = document.getElementById('cmsShowcaseBtn');
      if (sBtnWrap) sBtnWrap.style.display = s.btnVisible === false ? 'none' : '';
      if (sBtn) {
        if (s.btnUrl) sBtn.setAttribute('href', s.btnUrl);
        const span = sBtn.querySelector('span');
        if (span && s.btnText !== undefined) span.textContent = s.btnText;
      }
    }

    // 4. Manifesto
    if (home.manifesto) {
      const m = home.manifesto;
      setSectionVisible('#manifestoSection', m.visible);
      applySectionColors('#manifestoSection', m);
      const mt = document.getElementById('cmsManifestoTitle');
      if (mt && (m.titleLight !== undefined || m.titleBold !== undefined)) {
        mt.innerHTML = `${escapeHtml(m.titleLight || '')}<br /><strong class="font-extrabold">${escapeHtml(m.titleBold || '')}</strong>`;
      }
      const mb = document.getElementById('cmsManifestoBody');
      if (mb && m.body !== undefined) mb.textContent = m.body;
    }

    // 5. Programs
    if (home.programs) {
      setSectionVisible('#programs', home.programs.visible);
      applySectionColors('#programs', home.programs);
      if (Array.isArray(home.programs.items) && typeof window.updateDhyanaPrograms === 'function') {
        window.updateDhyanaPrograms(home.programs.items);
      }
    }

    // 6. Stories Section (Shared directly with stories.json — zero duplicate entry!)
    if (home.storiesSection) {
      const ss = home.storiesSection;
      setSectionVisible('#stories', ss.visible);
      applySectionColors('#stories', ss);
      const sh = document.getElementById('cmsStoriesHeading');
      if (sh && (ss.titleLight !== undefined || ss.titleBold !== undefined)) {
        sh.innerHTML = `${escapeHtml(ss.titleLight || '')}<br /><strong class="font-extrabold">${escapeHtml(ss.titleBold || '')}</strong>`;
      }

      const grid = document.getElementById('cmsMainStoriesGrid');
      const publishedStories = Array.isArray(storiesDoc?.items)
        ? storiesDoc.items.filter((x) => x.published !== false)
        : [];
      if (grid && publishedStories.length > 0) {
        if (typeof grid.__storiesCarouselCleanup === 'function') {
          grid.__storiesCarouselCleanup();
          grid.__storiesCarouselCleanup = null;
        }

        let chosen = [];
        if (Array.isArray(ss.featuredStoryIds) && ss.featuredStoryIds.length) {
          for (const id of ss.featuredStoryIds) {
            const found = publishedStories.find((x) => x.id === id);
            if (found && !chosen.includes(found)) chosen.push(found);
          }
        }
        // Fallback if no featured stories selected: top 2 (pinned first)
        if (chosen.length === 0) {
          const sortedFallback = [
            ...publishedStories.filter((x) => x.pinned),
            ...publishedStories.filter((x) => !x.pinned)
          ];
          chosen = sortedFallback.slice(0, 2);
        }

        const renderStoryCard = (item, extraClass) => {
          const href = `stories.html#${encodeURIComponent(item.id)}`;
          const oneLineSummary = String(item.summary || '').replace(/\s+/g, ' ').trim();
          const stMono = resolveEffectiveMono(item.monochrome);
          return `
            <a href="${escapeHtml(href)}" class="group flex flex-col cursor-pointer ${extraClass || ''}" aria-label="${escapeHtml(item.title)} 자세히 보기">
              <div class="ed-photo-frame relative aspect-[16/10] md:aspect-[16/9] bg-[#111111]">
                <img
                  src="${escapeHtml(item.image)}"
                  alt="${escapeHtml(item.title)}"
                  data-mono="${stMono ? 'on' : 'off'}"
                  class="w-full h-full object-cover object-center"
                />
              </div>
              <div class="pt-4 pb-2 px-4 sm:px-6 text-center bg-[#F6F6F6] flex flex-col items-center flex-1 justify-between">
                <div class="w-full">
                  <h3 class="text-[17px] sm:text-[18.5px] lg:text-[20px] font-bold leading-snug tracking-[-0.02em] text-[#111111]">
                    ${escapeHtml(item.title)}
                  </h3>
                  <p class="mt-1.5 mx-auto max-w-md text-[13px] sm:text-[13.5px] font-normal leading-relaxed tracking-normal text-[#525252] line-clamp-1">
                    ${escapeHtml(oneLineSummary)}
                  </p>
                </div>
                <span class="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.12em] text-[#111111] border-b border-[#111111]/75 pb-0.5 transition-opacity duration-300 group-hover:opacity-65">
                  <span>자세히 보기</span>
                  <span aria-hidden="true" class="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </span>
              </div>
            </a>
          `;
        };

        if (chosen.length <= 2) {
          grid.className = 'max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-7';
          grid.innerHTML = chosen.map((item) => renderStoryCard(item)).join('');
        } else {
          grid.className = 'max-w-[1440px] mx-auto ed-stories-carousel';
          grid.innerHTML = `
            <div class="ed-stories-stage">
              <div class="ed-stories-viewport">
                <div class="ed-stories-track">
                  ${chosen.map((item) => renderStoryCard(item, 'ed-stories-slide')).join('')}
                </div>
              </div>
              <button type="button" class="ed-stories-arrow ed-stories-arrow-prev" aria-label="이전 소식">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <button type="button" class="ed-stories-arrow ed-stories-arrow-next" aria-label="다음 소식">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
            <div class="ed-stories-controls">
              <div class="ed-stories-dots" role="tablist" aria-label="소식 슬라이드 선택"></div>
              <span class="ed-stories-counter" aria-live="polite">01 / ${String(chosen.length).padStart(2, '0')}</span>
            </div>
          `;

          const track = grid.querySelector('.ed-stories-track');
          const viewport = grid.querySelector('.ed-stories-viewport');
          const prevBtn = grid.querySelector('.ed-stories-arrow-prev');
          const nextBtn = grid.querySelector('.ed-stories-arrow-next');
          const dotsWrap = grid.querySelector('.ed-stories-dots');
          const counterEl = grid.querySelector('.ed-stories-counter');
          const total = chosen.length;
          let index = 0;
          let isPaused = false;
          let timerId = null;

          const getPerView = () => (window.innerWidth >= 768 ? 2 : 1);
          const getMaxIndex = () => Math.max(0, total - getPerView());

          const positionArrows = () => {
            const photo = track.querySelector('.ed-photo-frame');
            if (!photo) return;
            const midY = Math.round(photo.offsetHeight / 2);
            if (midY > 0) {
              prevBtn.style.top = `${midY}px`;
              nextBtn.style.top = `${midY}px`;
            }
          };

          const rebuildDots = () => {
            const stops = getMaxIndex() + 1;
            dotsWrap.innerHTML = Array.from({ length: stops })
              .map(
                (_, i) =>
                  `<button type="button" class="ed-stories-dot${i === index ? ' is-active' : ''}" data-slide-idx="${i}" aria-label="${i + 1}번째 소식 보기" aria-selected="${i === index ? 'true' : 'false'}"></button>`
              )
              .join('');
            dotsWrap.querySelectorAll('.ed-stories-dot').forEach((btn) => {
              btn.addEventListener('click', () => {
                goTo(Number(btn.dataset.slideIdx), true);
              });
            });
          };

          const applyTransform = () => {
            const maxIdx = getMaxIndex();
            if (index > maxIdx) index = maxIdx;
            if (index < 0) index = 0;

            const firstSlide = track.querySelector('.ed-stories-slide');
            if (firstSlide) {
              const style = window.getComputedStyle(track);
              const gap = parseFloat(style.columnGap || style.gap) || 28;
              const stepPx = firstSlide.getBoundingClientRect().width + gap;
              track.style.transform = `translate3d(${-(index * stepPx)}px, 0, 0)`;
            }

            const stops = maxIdx + 1;
            if (dotsWrap.children.length !== stops) {
              rebuildDots();
            } else {
              dotsWrap.querySelectorAll('.ed-stories-dot').forEach((btn, i) => {
                const active = i === index;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-selected', active ? 'true' : 'false');
              });
            }
            if (counterEl) {
              counterEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(stops).padStart(2, '0')}`;
            }
            positionArrows();
          };

          const goTo = (nextIdx, userInitiated) => {
            const maxIdx = getMaxIndex();
            if (nextIdx > maxIdx) index = 0;
            else if (nextIdx < 0) index = maxIdx;
            else index = nextIdx;
            applyTransform();
            if (userInitiated) restartAuto();
          };

          const stopAuto = () => {
            if (timerId) {
              window.clearInterval(timerId);
              timerId = null;
            }
          };

          const startAuto = () => {
            stopAuto();
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            timerId = window.setInterval(() => {
              if (!isPaused && !document.hidden) {
                goTo(index + 1, false);
              }
            }, 5000);
          };

          const restartAuto = () => {
            startAuto();
          };

          prevBtn.addEventListener('click', () => goTo(index - 1, true));
          nextBtn.addEventListener('click', () => goTo(index + 1, true));

          const onEnter = () => { isPaused = true; };
          const onLeave = () => { isPaused = false; };
          grid.addEventListener('mouseenter', onEnter);
          grid.addEventListener('mouseleave', onLeave);
          grid.addEventListener('focusin', onEnter);
          grid.addEventListener('focusout', onLeave);

          let touchStartX = 0;
          let touchStartY = 0;
          let touchActive = false;
          const onTouchStart = (e) => {
            if (!e.touches || e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            touchActive = true;
            isPaused = true;
          };
          const onTouchEnd = (e) => {
            if (!touchActive) return;
            touchActive = false;
            isPaused = false;
            const touch = e.changedTouches && e.changedTouches[0];
            if (!touch) return;
            const dx = touch.clientX - touchStartX;
            const dy = touch.clientY - touchStartY;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
              goTo(dx < 0 ? index + 1 : index - 1, true);
            }
          };
          viewport.addEventListener('touchstart', onTouchStart, { passive: true });
          viewport.addEventListener('touchend', onTouchEnd, { passive: true });

          let resizeRaf = 0;
          const onResize = () => {
            if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
            resizeRaf = window.requestAnimationFrame(() => {
              applyTransform();
            });
          };
          window.addEventListener('resize', onResize);

          rebuildDots();
          applyTransform();
          window.requestAnimationFrame(applyTransform);
          startAuto();

          grid.__storiesCarouselCleanup = () => {
            stopAuto();
            window.removeEventListener('resize', onResize);
            grid.removeEventListener('mouseenter', onEnter);
            grid.removeEventListener('mouseleave', onLeave);
            grid.removeEventListener('focusin', onEnter);
            grid.removeEventListener('focusout', onLeave);
            viewport.removeEventListener('touchstart', onTouchStart);
            viewport.removeEventListener('touchend', onTouchEnd);
          };
        }
      }
    }

    // 8. Eight Limbs (#membership)
    if (home.eightLimbs) {
      const el = home.eightLimbs;
      setSectionVisible('#membership', el.visible);
      applySectionColors('#membership', el);
      const en = document.getElementById('cmsLimbsEnLabel');
      if (en && el.enLabel !== undefined) en.textContent = el.enLabel;
      const hd = document.getElementById('cmsLimbsHeading');
      if (hd && (el.titleLight !== undefined || el.titleBold !== undefined)) {
        const light = String(el.titleLight || '').trim();
        const bold = String(el.titleBold || '').trim();
        hd.innerHTML = light
          ? `${escapeHtml(light)} <strong class="font-extrabold whitespace-nowrap">${escapeHtml(bold)}</strong>`
          : `<strong class="font-extrabold whitespace-nowrap">${escapeHtml(bold)}</strong>`;
      }
      const intro = document.getElementById('cmsLimbsIntro');
      if (intro && el.intro !== undefined) {
        const introText = String(el.intro || '').trim();
        intro.textContent = introText;
        intro.hidden = !introText;
      }

      const limbsGrid = document.getElementById('cmsLimbsGrid');
      if (limbsGrid && Array.isArray(el.items) && el.items.length) {
        limbsGrid.innerHTML = el.items
          .map((item) => {
            const isDhyana = item.num === '07' || String(item.en).toUpperCase() === 'DHYANA';
            if (isDhyana) {
              return `
                <div class="relative overflow-hidden p-4 sm:p-6 border-r border-b border-[#111111] bg-[#141414] text-white flex flex-col justify-between">
                  <img src="images/dhyana-emblem-dark.png" alt="" aria-hidden="true" class="pointer-events-none select-none absolute -right-5 -bottom-6 w-32 sm:w-36 h-32 sm:h-36 object-contain invert ed-emblem" />
                  <div class="relative z-10">
                    <div class="flex items-center justify-between gap-1">
                      <span class="text-[10px] sm:text-[11px] font-extrabold tracking-[0.16em] text-[#CFCFCF]">${escapeHtml(item.num)}</span>
                      <span class="text-[9px] sm:text-[10px] font-bold tracking-[0.16em] uppercase text-[#CFCFCF]">${escapeHtml(item.en)}</span>
                    </div>
                    <h3 class="text-[14px] sm:text-[16px] font-bold text-white mt-2.5">${escapeHtml(item.kr)} <span class="text-[11px] sm:text-xs font-light text-white/65 ml-0.5">${escapeHtml(item.sub)}</span></h3>
                    <p class="text-[11.5px] sm:text-xs font-light text-white/80 mt-1.5 leading-[1.65]">${escapeHtml(item.desc)}</p>
                  </div>
                </div>
              `;
            }
            return `
              <div class="ed-price-tile p-4 sm:p-6 border-r border-b border-[#E2E2E2] flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="pt-cta text-[10px] sm:text-[11px] font-extrabold tracking-[0.16em]">${escapeHtml(item.num)}</span>
                    <span class="pt-unit text-[9px] sm:text-[10px] font-bold tracking-[0.16em] uppercase">${escapeHtml(item.en)}</span>
                  </div>
                  <h3 class="pt-title text-[14px] sm:text-[16px] font-bold mt-2.5">${escapeHtml(item.kr)} <span class="text-[11px] sm:text-xs font-light opacity-70 ml-0.5">${escapeHtml(item.sub)}</span></h3>
                  <p class="pt-desc text-[11.5px] sm:text-xs font-light mt-1.5 leading-[1.65]">${escapeHtml(item.desc)}</p>
                </div>
              </div>
            `;
          })
          .join('');
      }
    }

    // 9. Concierge (#concierge)
    if (home.concierge) {
      const c = home.concierge;
      setSectionVisible('#concierge', c.visible);
      applySectionColors('#concierge', c);
      applyImageSpec(document.getElementById('cmsConciergeImg'), c);
      const cl = document.getElementById('cmsConciergeEnLabel');
      if (cl && c.enLabel !== undefined) cl.textContent = c.enLabel;
      const ch = document.getElementById('cmsConciergeHeading');
      if (ch && (c.titleLight !== undefined || c.titleBold !== undefined)) {
        ch.innerHTML = `${escapeHtml(c.titleLight || '')} <strong class="font-extrabold">${escapeHtml(c.titleBold || '')}</strong>`;
      }
      const cb = document.getElementById('cmsConciergeBody');
      if (cb && c.body !== undefined) cb.textContent = c.body;

      const eqGrid = document.getElementById('cmsEtiquetteGrid');
      if (eqGrid) {
        const visibleItems = Array.isArray(c.etiquette)
          ? c.etiquette.filter((e) => e && e.visible !== false)
          : [];
        if (c.etiquetteVisible === false || visibleItems.length === 0) {
          eqGrid.hidden = true;
          eqGrid.style.display = 'none';
        } else {
          eqGrid.hidden = false;
          eqGrid.style.display = '';
          const lgCols =
            visibleItems.length === 1
              ? 'lg:grid-cols-1'
              : visibleItems.length === 2
                ? 'lg:grid-cols-2'
                : visibleItems.length === 3
                  ? 'lg:grid-cols-3'
                  : 'lg:grid-cols-4';
          eqGrid.className = `ed-studio-etiquette bg-white border border-[#E5E5E5] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 ${lgCols} gap-5 text-sm leading-relaxed tracking-normal ed-reveal is-visible`;
          eqGrid.innerHTML = visibleItems
            .map(
              (e, i) => `
              <div>
                <p class="font-bold text-[#111111]"><span class="text-[#767676] mr-1.5">${String(i + 1).padStart(2, '0')}</span>${escapeHtml(e.title)}</p>
                <p class="mt-1 font-normal text-[#525252] whitespace-pre-line">${escapeHtml(e.desc)}</p>
              </div>
            `
            )
            .join('');
        }
      }
    }

    // 10. Location visibility
    if (home.location) {
      setSectionVisible('#access', home.location.visible);
    }

    // 11. Footer
    if (home.footer) {
      const f = home.footer;
      applySectionColors('#siteFooter', f);
      applyImageSpec(document.getElementById('cmsFooterImg'), f);
      const fh = document.getElementById('cmsFooterHeading');
      if (fh && (f.titleLight !== undefined || f.titleBold !== undefined)) {
        fh.innerHTML = `${escapeHtml(f.titleLight || '')}<br /><strong class="font-bold">${escapeHtml(f.titleBold || '')}</strong>`;
      }
      const fb1 = document.getElementById('cmsFooterBody1');
      const fb2 = document.getElementById('cmsFooterBody2');
      if (fb1 && (f.body1 !== undefined || f.body2 !== undefined)) {
        const merged = [f.body1, f.body2]
          .map((s) => String(s || '').trim())
          .filter(Boolean)
          .join('\n');
        fb1.classList.add('whitespace-pre-line');
        fb1.textContent = merged;
      }
      if (fb2) {
        fb2.textContent = '';
        fb2.hidden = true;
      }
    }
  }

  function applySchedule(schedule) {
    if (!schedule) return;
    setSectionVisible('#timetable', schedule.visible);
    if (typeof window.applyDhyanaSchedule === 'function') {
      window.applyDhyanaSchedule(schedule);
    }
  }

  function getTodayDateStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function applyPopup(popup, { forceShow = false } = {}) {
    if (!popup) return;
    // Prefer shared layout-aware widget (card / image / text · center / bottom floating · N-day dismiss)
    if (window.DaramPopup && typeof window.DaramPopup.render === 'function') {
      const legacy = document.getElementById('daramMainPopup');
      if (legacy) {
        legacy.classList.add('hidden');
        legacy.classList.remove('flex');
      }
      window.DaramPopup.render(popup, { forceShow });
      return;
    }
    const modal = document.getElementById('daramMainPopup');
    if (!modal) return;

    const closePopup = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    };

    if (!forceShow) {
      if (!popup.enabled) {
        closePopup();
        return;
      }
      const today = getTodayDateStr();
      if (popup.startDate && today < popup.startDate) {
        closePopup();
        return;
      }
      if (popup.endDate && today > popup.endDate) {
        closePopup();
        return;
      }
      try {
        const dismissKey = `daram_popup_hide_${popup.id || 'default'}`;
        if (localStorage.getItem(dismissKey) === today) {
          closePopup();
          return;
        }
      } catch {
        // Ignore storage error
      }
    }

    const imgWrap = document.getElementById('daramPopupImgWrap');
    const imgEl = document.getElementById('daramPopupImg');
    if (imgWrap && imgEl) {
      if (popup.image) {
        imgWrap.style.display = '';
        imgEl.src = popup.image;
        imgEl.alt = popup.imageAlt || popup.title || '공지 팝업';
        imgEl.style.filter = popup.monochrome ? 'grayscale(1)' : '';
      } else {
        imgWrap.style.display = 'none';
      }
    }

    const lbl = document.getElementById('daramPopupLabel');
    if (lbl) lbl.textContent = popup.label || 'NOTICE';
    const ttl = document.getElementById('daramPopupTitle');
    if (ttl) ttl.textContent = popup.title || '';
    const bdy = document.getElementById('daramPopupBody');
    if (bdy) bdy.textContent = popup.body || '';

    const ctaWrap = document.getElementById('daramPopupCtaWrap');
    const cta = document.getElementById('daramPopupCta');
    if (ctaWrap && cta) {
      if (popup.linkVisible === false || !popup.linkUrl) {
        ctaWrap.style.display = 'none';
      } else {
        ctaWrap.style.display = '';
        cta.setAttribute('href', popup.linkUrl);
        if (/^https?:\/\//i.test(popup.linkUrl)) {
          cta.setAttribute('target', '_blank');
          cta.setAttribute('rel', 'noopener noreferrer');
        } else {
          cta.removeAttribute('target');
        }
        const sp = cta.querySelector('span');
        if (sp) sp.textContent = popup.linkText || '자세히 보기';
      }
    }

    const dismissBtn = document.getElementById('daramPopupDismissTodayBtn');
    if (dismissBtn) {
      dismissBtn.style.display = popup.dismissTodayEnabled === false ? 'none' : '';
      dismissBtn.onclick = () => {
        try {
          localStorage.setItem(`daram_popup_hide_${popup.id || 'default'}`, getTodayDateStr());
        } catch {
          // Ignore
        }
        closePopup();
      };
    }

    const closeBtn = document.getElementById('daramPopupCloseBtn');
    if (closeBtn) closeBtn.onclick = closePopup;
    modal.onclick = (e) => {
      if (e.target === modal) closePopup();
    };

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function applyBundle(bundle, opts = {}) {
    if (!bundle) return;
    currentBundle = bundle;
    if (!opts.forcePopup && !isPreviewIframe && new URLSearchParams(window.location.search).get('popupPreview') === '1') {
      opts = { ...opts, forcePopup: true };
    }
    if (bundle.settings) applySettings(bundle.settings);
    if (bundle.home) applyHome(bundle.home, bundle.stories);
    if (bundle.schedule) applySchedule(bundle.schedule);
    if (bundle.popup && (!isPreviewIframe || opts.forcePopup)) {
      applyPopup(bundle.popup, { forceShow: Boolean(opts.forcePopup) });
    }
  }

  async function fetchInitialBundle() {
    try {
      const res = await fetch('/api/public/bundle');
      if (res.ok) {
        const json = await res.json();
        applyBundle(json);
        return;
      }
    } catch {
      // Fallback to static seed JSONs when previewing static files offline
    }

    try {
      const [home, schedule, popup, settings, stories] = await Promise.all([
        fetch('data/home.json').then((r) => (r.ok ? r.json() : null)),
        fetch('data/schedule.json').then((r) => (r.ok ? r.json() : null)),
        fetch('data/popup.json').then((r) => (r.ok ? r.json() : null)),
        fetch('data/settings.json').then((r) => (r.ok ? r.json() : null)),
        fetch('data/stories.json').then((r) => (r.ok ? r.json() : null))
      ]);
      applyBundle({ home, schedule, popup, settings, stories });
    } catch {
      // Built-in HTML defaults remain active
    }
  }

  // Re-evaluate responsive PC vs Mobile image when viewport width crosses 768px
  if (window.matchMedia) {
    const mq = window.matchMedia('(max-width: 767px)');
    const onViewportChange = () => {
      if (currentBundle) applyBundle(currentBundle);
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onViewportChange);
  }

  // Real-Time Visual Editor Preview Bridge (Same-Origin postMessage Only)
  if (isPreviewIframe) {
    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin) return;
      const msg = e.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'DARAM_PREVIEW_BUNDLE' && msg.payload) {
        const mergedPayload = currentBundle ? { ...currentBundle, ...msg.payload } : msg.payload;
        applyBundle(mergedPayload, { forcePopup: Boolean(msg.payload.forcePopup) });
      }

      if (msg.type === 'DARAM_SCROLL_SECTION' && msg.sectionKey) {
        const target = document.querySelector(`[data-cms-section="${msg.sectionKey}"]`);
        if (target && !target.hidden) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.style.outline = '2px solid #141414';
          target.style.outlineOffset = '-2px';
          setTimeout(() => {
            target.style.outline = '';
            target.style.outlineOffset = '';
          }, 900);
        }
      }
    });

    // Notify parent Visual Editor when iframe is ready
    window.addEventListener('load', () => {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'DARAM_PREVIEW_READY' }, window.location.origin);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fetchInitialBundle);
  } else {
    fetchInitialBundle();
  }
})();
