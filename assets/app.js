/* Portfolio site behavior: nav, scroll progress, filters, counters, reveal. */
(function () {
  'use strict';

  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menu-btn');
  var navLinks = document.getElementById('nav-links');

  /* ---- Mobile menu ---- */
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (navLinks) {
      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          nav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  /* ---- Scroll progress + back-to-top ---- */
  var progress = document.getElementById('progress');
  var toTop = document.getElementById('to-top');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if (progress) progress.style.width = (pct * 100).toFixed(2) + '%';
    if (toTop) toTop.classList.toggle('show', h.scrollTop > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Active nav link ---- */
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navAnchors
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navAnchors.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { nio.observe(s); });
  }

  /* ---- Technique filter + search ---- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.tech'));
  var search = document.getElementById('tech-search');
  var empty = document.getElementById('tech-empty');
  var count = document.getElementById('tech-count');
  var total = cards.length;
  var activeDomain = 'all';

  function apply() {
    var q = (search && search.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var domainOk = activeDomain === 'all' || card.getAttribute('data-domain') === activeDomain;
      var textOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var show = domainOk && textOk;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
    if (count) count.innerHTML = 'Showing <b>' + visible + '</b> of ' + total;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      activeDomain = chip.getAttribute('data-filter');
      apply();
    });
  });
  if (search) search.addEventListener('input', apply);
  apply();

  /* ---- Stat counters ---- */
  var stats = Array.prototype.slice.call(document.querySelectorAll('[data-target]'));
  function animate(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null;
    var dur = 1100;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    stats.forEach(function (s) { io.observe(s); });
  } else {
    stats.forEach(animate);
  }

  /* ---- Domain bars fill on reveal ---- */
  var bars = Array.prototype.slice.call(document.querySelectorAll('.bar[data-width]'));
  function fill(el) { el.style.width = el.getAttribute('data-width') + '%'; }
  if ('IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { fill(e.target); bio.unobserve(e.target); }
      });
    }, { threshold: 0.3 });
    bars.forEach(function (b) { bio.observe(b); });
  } else {
    bars.forEach(fill);
  }

  /* ---- Scroll reveal ---- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (r) { rio.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add('in'); });
  }

  /* ---- Footer year ---- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
