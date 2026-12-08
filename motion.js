/* ==========================================================================
   DHYANA_YOGA — Signature Breath Motion System
   · PC: Lenis inertia scroll (slow exhale glide) + hero / story parallax
   · Mobile: native touch scroll, text reveals and fades
   · prefers-reduced-motion: everything off
   ========================================================================== */
(function () {
  'use strict';
  window.__dhyMotion = true;

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    root.classList.remove('motion-on');
    return;
  }
  root.classList.add('motion-on');

  var isDesktop = function () {
    return window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
  };

  // -----------------------------------------------------------------------
  // 1. Lenis inertia scroll (desktop pointer only)
  // -----------------------------------------------------------------------
  var header = document.getElementById('siteHeader');
  var lenis = null;
  if (isDesktop() && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.35,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
    });
    var raf = function (time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    window.__dhyLenis = lenis;

    // Let overlays / modals scroll natively
    var markPrevent = function () {
      document.querySelectorAll('.ed-overlay, [id$="Overlay"], [id$="Modal"]').forEach(function (el) {
        el.setAttribute('data-lenis-prevent', '');
      });
    };
    markPrevent();

    // Pause inertia while app.js locks body scroll (menus, modals)
    var syncLock = function () {
      if (document.body.style.overflow === 'hidden') lenis.stop();
      else lenis.start();
    };
    new MutationObserver(syncLock).observe(document.body, { attributes: true, attributeFilter: ['style'] });

    // Smooth in-page anchors with header offset
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      requestAnimationFrame(function () {
        syncLock();
        var top = target.getBoundingClientRect().top + window.scrollY;
        var headerHeight = header ? header.offsetHeight : 56;
        lenis.scrollTo(top, { offset: -headerHeight, duration: 1.6 });
      });
    });
  }

  // -----------------------------------------------------------------------
  // 2. Reveal observer for curtain / stagger / emblem / map route
  // -----------------------------------------------------------------------
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.id === 'access') el.classList.add('is-drawn');
        else (el.__edRevealTarget || el).classList.add('is-visible');
        io.unobserve(el);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  document.querySelectorAll('.ed-curtain, .ed-stagger').forEach(function (el) {
    // A self-clipped curtain (clip-path on itself) has zero visible area,
    // so observe its unclipped parent instead.
    if (el.classList.contains('ed-photo-frame') && el.parentElement) {
      el.parentElement.__edRevealTarget = el;
      io.observe(el.parentElement);
    } else {
      io.observe(el);
    }
  });
  var consultationPhoto = document.querySelector('.ed-consultation-photo');
  if (consultationPhoto) io.observe(consultationPhoto);

  // Program cards are rendered by app.js and can be replaced by the carousel.
  var programs = document.getElementById('programCarouselTrack');
  if (programs) {
    Array.prototype.forEach.call(programs.children, function (card) {
      io.observe(card);
    });
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.removedNodes.forEach(function (node) {
          if (node.nodeType === 1) io.unobserve(node);
        });
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) io.observe(node);
        });
      });
    }).observe(programs, { childList: true });
  }

  var access = document.getElementById('access');
  if (access) io.observe(access);

  // -----------------------------------------------------------------------
  // 3. Scroll-linked frame: breath line, hero, parallax
  // -----------------------------------------------------------------------
  var line = null;
  if (header) {
    line = document.createElement('span');
    line.className = 'ed-breath-line';
    line.setAttribute('aria-hidden', 'true');
    header.appendChild(line);
  }

  var heroes = [];
  document.querySelectorAll('[data-hero-img]').forEach(function (img) {
    var section = img.closest('section');
    if (!section) return;
    heroes.push({
      section: section,
      img: img,
      content: section.querySelector('[data-hero-content]'),
      cue: section.querySelector('[data-hero-cue]'),
    });
  });
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));

  var ticking = false;
  var update = function () {
    ticking = false;
    var y = lenis ? lenis.scroll : window.scrollY;
    var vh = window.innerHeight;
    var desktop = isDesktop();

    // Breath line
    if (line) {
      var max = document.documentElement.scrollHeight - vh;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      line.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }

    // Hero exit: the image drifts and scales while the text lifts and fades.
    heroes.forEach(function (hero) {
      var box = hero.section.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= vh) return;

      var progress = Math.max(0, -box.top / box.height);
      if (desktop) {
        hero.img.style.translate = '0 ' + (progress * box.height * 0.28).toFixed(1) + 'px';
        hero.img.style.scale = (1.04 + progress * 0.06).toFixed(4);
      } else {
        hero.img.style.translate = '';
        hero.img.style.scale = '';
      }

      if (hero.content) {
        hero.content.style.opacity = desktop ? Math.max(0, 1 - progress / 0.85).toFixed(3) : '';
        hero.content.style.translate = desktop ? '0 ' + (-progress * 48).toFixed(1) + 'px' : '';
      }
      if (hero.cue) hero.cue.style.opacity = Math.max(0, 1 - progress * 3).toFixed(3);
    });

    // Parallax depth for story images (desktop only — zero scale/jump on mobile)
    parallaxEls.forEach(function (el) {
      if (!desktop) { el.style.translate = ''; return; }
      var box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) return;
      var amp = parseFloat(el.getAttribute('data-parallax')) || 0;
      var prog = (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2);
      prog = Math.max(-1, Math.min(1, prog));
      el.style.translate = '0 ' + (prog * amp).toFixed(2) + 'px';
    });
  };

  var request = function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  if (lenis) lenis.on('scroll', request);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();

  // -----------------------------------------------------------------------
  // 4. Smooth page-to-page dissolve on internal subpage navigation
  // -----------------------------------------------------------------------
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('ed-page-leave');
  });

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:')) return;

    var url;
    try {
      url = new URL(a.href, window.location.href);
    } catch (_) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    var samePath = url.pathname.replace(/\/index\.html$/, '/') === window.location.pathname.replace(/\/index\.html$/, '/');
    if (samePath) return;

    // If native cross-document View Transitions API is supported, let the browser handle it directly
    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('view-transition-name: root')) return;

    e.preventDefault();
    document.body.classList.add('ed-page-leave');
    setTimeout(function () {
      window.location.href = url.href;
    }, 320);
  });
})();
