/* ============================================================
   portfolio.js — Kazi Zehad Mostofa Portfolio
   Minimal vanilla JS: fade-in, nav highlighting, mobile menu
   ============================================================ */

(function () {
  'use strict';

  /* ── 0. Dispatch-network background (canvas particle grid) ─ */
  var netCanvas = document.getElementById('bg-network');

  if (netCanvas) {
    var ctx = netCanvas.getContext('2d');
    var netReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];
    var W = 0, H = 0;
    var netRunning = true;

    var ACCENT = '124, 108, 255';
    var ACCENT_2 = '198, 255, 58';
    var LINK_DIST = 140;

    function resizeNet() {
      W = window.innerWidth;
      H = window.innerHeight;
      netCanvas.width = W * dpr;
      netCanvas.height = H * dpr;
      netCanvas.style.width = W + 'px';
      netCanvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.min(70, Math.max(28, Math.round((W * H) / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() < 0.12 ? 2.4 : 1.4,
          accent2: Math.random() < 0.18
        });
      }
    }

    function stepNet() {
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0) n.x = W; else if (n.x > W) n.x = 0;
        if (n.y < 0) n.y = H; else if (n.y > H) n.y = 0;
      }

      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var dx = nodes[a].x - nodes[b].x;
          var dy = nodes[a].y - nodes[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            var alpha = (1 - dist / LINK_DIST) * 0.18;
            ctx.strokeStyle = 'rgba(' + ACCENT + ', ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[a].x, nodes[a].y);
            ctx.lineTo(nodes[b].x, nodes[b].y);
            ctx.stroke();
          }
        }
      }

      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        ctx.fillStyle = 'rgba(' + (node.accent2 ? ACCENT_2 : ACCENT) + ', 0.55)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (netRunning && !netReducedMotion) {
        window.requestAnimationFrame(stepNet);
      }
    }

    document.addEventListener('visibilitychange', function () {
      netRunning = document.visibilityState === 'visible';
      if (netRunning && !netReducedMotion) {
        window.requestAnimationFrame(stepNet);
      }
    });

    var resizeNetTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeNetTimer);
      resizeNetTimer = window.setTimeout(function () {
        resizeNet();
        if (netReducedMotion) stepNet();
      }, 200);
    });

    resizeNet();
    stepNet();
  }

  /* ── 1. Scroll-based fade-in via IntersectionObserver ─── */
  const fadeEls = document.querySelectorAll('.fade-in');

  if (fadeEls.length > 0) {
    const fadeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            fadeObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    fadeEls.forEach(function (el) {
      fadeObserver.observe(el);
    });
  }

  /* ── 2. Navbar active section highlighting ─────────────── */
  /* Scroll-position based (not IntersectionObserver threshold-based):
     sections here can be very tall (e.g. Research), so a percentage
     threshold of the section's own height is unreliable. Instead, track
     which section's top has most recently crossed a fixed line near the
     top of the viewport. */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#navbar .nav-links a, #nav-mobile a');

  if (sections.length > 0 && navLinks.length > 0) {
    var sectionList = Array.prototype.slice.call(sections);
    var activeLine = 140; // px from top of viewport

    function setActiveLink(id) {
      navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        var isMatch = href === '#' + id || href.indexOf('#' + id) === href.length - ('#' + id).length;
        link.classList.toggle('active', isMatch);
      });
    }

    function updateActiveSection() {
      var current = sectionList[0];
      for (var i = 0; i < sectionList.length; i++) {
        if (sectionList[i].getBoundingClientRect().top <= activeLine) {
          current = sectionList[i];
        } else {
          break;
        }
      }
      setActiveLink(current.getAttribute('id'));
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateActiveSection();
          ticking = false;
        });
        ticking = true;
      }
    });

    updateActiveSection();
  }

  /* ── 3. Mobile nav toggle ──────────────────────────────── */
  var hamburger = document.getElementById('nav-hamburger');
  var mobileNav = document.getElementById('nav-mobile');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.classList.toggle('menu-open', isOpen);
    });

    // Close mobile nav when a link is clicked
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      }
    });
  }

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── 4. Scroll progress bar ──────────────────────────────── */
  var progressBar = document.getElementById('scroll-progress');

  if (progressBar) {
    var progressTicking = false;

    function updateProgress() {
      var doc = document.documentElement;
      var scrollTop = doc.scrollTop || document.body.scrollTop;
      var scrollHeight = doc.scrollHeight - doc.clientHeight;
      var pct = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
      progressBar.style.transform = 'scaleX(' + pct + ')';
    }

    window.addEventListener('scroll', function () {
      if (!progressTicking) {
        window.requestAnimationFrame(function () {
          updateProgress();
          progressTicking = false;
        });
        progressTicking = true;
      }
    });

    updateProgress();
  }

  /* ── 4b. Top bar glass background on scroll ───────────────── */
  var topbar = document.querySelector('.topbar');

  if (topbar) {
    var topbarTicking = false;

    function updateTopbar() {
      topbar.classList.toggle('scrolled', window.scrollY > 8);
    }

    window.addEventListener('scroll', function () {
      if (!topbarTicking) {
        window.requestAnimationFrame(function () {
          updateTopbar();
          topbarTicking = false;
        });
        topbarTicking = true;
      }
    });

    updateTopbar();
  }

  /* ── 5. Cursor glow (eased follow, fine pointers only) ───── */
  var cursorGlow = document.getElementById('cursor-glow');

  if (cursorGlow && hasFinePointer && !prefersReducedMotion) {
    var glowX = window.innerWidth / 2;
    var glowY = window.innerHeight / 2;
    var targetX = glowX;
    var targetY = glowY;

    document.addEventListener('mousemove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      cursorGlow.classList.add('active');
    });

    document.addEventListener('mouseleave', function () {
      cursorGlow.classList.remove('active');
    });

    (function animateGlow() {
      glowX += (targetX - glowX) * 0.12;
      glowY += (targetY - glowY) * 0.12;
      cursorGlow.style.transform = 'translate(' + glowX + 'px, ' + glowY + 'px)';
      window.requestAnimationFrame(animateGlow);
    })();
  }

  /* ── 6. Card cursor-spotlight ─────────────────────────────── */
  if (hasFinePointer && !prefersReducedMotion) {
    var spotlightSelector =
      '.card, .edu-card, .project-card, .skill-card, .pub-card, ' +
      '.conf-item, .leadership-card, .kpi-card, .stat-card';

    document.addEventListener('mousemove', function (e) {
      var el = e.target.closest ? e.target.closest(spotlightSelector) : null;
      if (!el) return;
      var rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      el.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  }

  /* ── 7. Sliding sidebar nav indicator ─────────────────────── */
  var navIndicator = document.querySelector('.nav-indicator');

  if (navIndicator) {
    var indicatorParent = navIndicator.parentElement;

    function moveIndicatorTo(link) {
      if (!link) {
        navIndicator.classList.remove('ready');
        return;
      }
      var parentRect = indicatorParent.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();
      navIndicator.style.top = (linkRect.top - parentRect.top) + 'px';
      navIndicator.style.height = linkRect.height + 'px';
      navIndicator.classList.add('ready');
    }

    function syncIndicatorToActive() {
      moveIndicatorTo(indicatorParent.querySelector('a.active'));
    }

    // Re-sync whenever the active link changes (nav links are small in
    // number, so observing class changes is cheap).
    var navObserver = new MutationObserver(syncIndicatorToActive);
    indicatorParent.querySelectorAll('a').forEach(function (a) {
      navObserver.observe(a, { attributes: true, attributeFilter: ['class'] });
    });

    window.addEventListener('resize', syncIndicatorToActive);
    syncIndicatorToActive();
  }

  /* ── 8. Count-up animation for KPI / stat numbers ─────────── */
  var countEls = document.querySelectorAll('.kpi-value, .stat-value');

  if (countEls.length > 0) {
    var numberPattern = /-?\d[\d,]*\.?\d*/;

    function animateCount(el) {
      var text = el.textContent;
      var match = text.match(numberPattern);
      if (!match) return;

      var raw = match[0].replace(/,/g, '');
      var target = parseFloat(raw);
      if (isNaN(target)) return;

      var decimals = (raw.split('.')[1] || '').length;
      var prefix = text.slice(0, match.index);
      var suffix = text.slice(match.index + match[0].length);
      var duration = 900;
      var startTime = null;

      if (prefersReducedMotion) return;

      function hasThousandsComma() {
        return /,/.test(match[0]);
      }

      function formatNumber(value) {
        var fixed = value.toFixed(decimals);
        if (hasThousandsComma()) {
          var parts = fixed.split('.');
          parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          fixed = parts.join('.');
        }
        return fixed;
      }

      function step(timestamp) {
        if (startTime === null) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = target * eased;
        el.textContent = prefix + formatNumber(current) + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = text;
        }
      }

      window.requestAnimationFrame(step);
    }

    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    countEls.forEach(function (el) {
      countObserver.observe(el);
    });
  }

})();
