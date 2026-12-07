/* ==========================================================================
   DHYANA_YOGA — Signature Breath Motion System
   · PC: Lenis inertia scroll (slow exhale glide) + hero / story parallax
   · Mobile: native touch scroll, reveal choreography only (60fps friendly)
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

  var heroImg = document.querySelector('[data-hero-img]');
  var heroContent = document.querySelector('[data-hero-content]');
  var heroCue = document.querySelector('[data-hero-cue]');
  var heroSection = heroImg ? heroImg.closest('section') : null;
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

    // Hero: deep entrance — image sinks & scales, words exhale away
    if (heroSection) {
      var h = heroSection.offsetHeight || vh;
      if (y < h * 1.1) {
        var hp = Math.min(1, Math.max(0, y / h));
        if (desktop && heroImg) {
          heroImg.style.translate = '0 ' + (y * 0.28).toFixed(1) + 'px';
          heroImg.style.scale = (1.04 + hp * 0.06).toFixed(4);
        } else if (heroImg) {
          heroImg.style.translate = '';
          heroImg.style.scale = '';
        }
        if (heroContent) {
          heroContent.style.opacity = Math.max(0, 1 - hp * 1.5).toFixed(3);
          heroContent.style.translate = '0 ' + (-hp * (desktop ? 48 : 24)).toFixed(1) + 'px';
        }
        if (heroCue) heroCue.style.opacity = Math.max(0, 1 - hp * 3).toFixed(3);
      }
    }

    // Parallax depth (stories: desktop only; showcase: all, softened on mobile)
    parallaxEls.forEach(function (el) {
      var desktopOnly = el.hasAttribute('data-parallax-desktop');
      if (desktopOnly && !desktop) { el.style.translate = ''; return; }
      var box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) return;
      var amp = parseFloat(el.getAttribute('data-parallax')) || 0;
      if (!desktop) amp *= 0.4;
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
})();
