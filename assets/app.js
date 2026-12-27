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
  var selects = [
    ['f-vuln', 'data-vuln'],
    ['f-tech', 'data-technology'],
    ['f-diff', 'data-difficulty'],
    ['f-domain', 'data-domain'],
    ['f-source', 'data-source']
  ].map(function (pair) { return [document.getElementById(pair[0]), pair[1]]; });

  cards.forEach(function (card) {
    if (!card.getAttribute('data-difficulty')) {
      var d = card.querySelector('.diff');
      if (d) card.setAttribute('data-difficulty', d.className.split(' ').pop());
    }
    if (!card.getAttribute('data-technology')) {
      var t = card.textContent.toLowerCase();
      card.setAttribute('data-technology',
        t.indexOf('next.js') !== -1 || t.indexOf('express') !== -1 ? 'node' :
        t.indexOf('flask') !== -1 || t.indexOf('python') !== -1 ? 'python' :
        t.indexOf('jwt') !== -1 ? 'jwt' :
        card.getAttribute('data-domain') === 'cloud' ? 'aws' : 'http');
    }
    if (!card.getAttribute('data-vuln')) {
      var text = card.textContent.toLowerCase();
      card.setAttribute('data-vuln',
        text.indexOf('bola') !== -1 || text.indexOf('idor') !== -1 || text.indexOf('iam') !== -1 ? 'authorization' :
        text.indexOf('ssrf') !== -1 ? 'ssrf' :
        text.indexOf('jwt') !== -1 || text.indexOf('otp') !== -1 ? 'auth' :
        text.indexOf('sqli') !== -1 || text.indexOf('xpath') !== -1 || text.indexOf('ssti') !== -1 || text.indexOf('injection') !== -1 ? 'injection' : 'parsing');
    }
    if (!card.getAttribute('data-source')) {
      card.setAttribute('data-source', card.querySelector('.lab') ? 'lab' : 'research');
    }
  });

  function apply() {
    var q = (search && search.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var domainOk = activeDomain === 'all' || card.getAttribute('data-domain') === activeDomain;
      var selectOk = selects.every(function (pair) {
        var el = pair[0], attr = pair[1];
        return !el || el.value === 'all' || card.getAttribute(attr) === el.value;
      });
      var textOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var show = domainOk && selectOk && textOk;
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
  selects.forEach(function (pair) { if (pair[0]) pair[0].addEventListener('change', apply); });
  apply();

  /* ---- Stat counters: always render final value (no zero flash, JS-off safe) ---- */
  document.querySelectorAll('[data-target]').forEach(function (el) {
    var target = el.getAttribute('data-target');
    var suffix = el.getAttribute('data-suffix') || '';
    if (target !== null) el.textContent = String(target) + suffix;
  });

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
  if (reveals.length) {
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
  }

  /* ---- Footer year ---- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ---- Interactive authz-diff demo (real benchmark output) ---- */
(function () {
  var el = document.getElementById('demo-data');
  var sel = document.getElementById('demo-endpoint');
  var out = document.getElementById('demo-console');
  var rolesEl = document.getElementById('demo-roles');
  var findingEl = document.getElementById('demo-finding');
  var replayBtn = document.getElementById('demo-replay');
  if (!el || !sel || !out || !rolesEl || !findingEl) return;
  var data;
  try { data = JSON.parse(el.textContent); } catch (e) { return; }
  var roleOrder = ['anon', 'alice', 'bob', 'carol', 'dave'];
  var timers = [];

  function render(name, step) {
    timers.forEach(clearTimeout);
    timers = [];
    var d = data[name];
    if (!d) return;
    var shown = typeof step === 'number' ? step + 1 : roleOrder.length;
    out.textContent = '';
    function line(text, cls) {
      var s = document.createElement('span');
      if (cls) s.className = cls;
      s.textContent = text + '\n';
      out.appendChild(s);
    }
    line('$ authz-diff --spec examples/multitenant_spec.json --roles examples/multitenant_roles.json', 'p');
    line('  ' + d.method + ' ' + d.path + '  [' + d.status.replace('_', ' ') + ']', 'c');
    roleOrder.slice(0, shown).forEach(function (r) {
      var code = d.responses[r];
      line('  ' + r.padEnd(6) + ' -> HTTP ' + code + (code >= 200 && code < 300 ? '  2xx' : '  denied'), code < 300 ? 'k' : 'c');
    });
    if (shown === roleOrder.length) {
      line('  evidence: ' + (d.evidence.length ? d.evidence.join(', ') : 'none') , 'c');
      line('  kinds:    ' + (d.observed.length ? d.observed.join(', ') : 'no authorization gap'), d.observed.length ? 'k' : 'c');
    }
    rolesEl.innerHTML = '';
    roleOrder.forEach(function (r, i) {
      var chip = document.createElement('span');
      var code = d.responses[r];
      chip.className = 'role-chip ' + (i < shown ? (code < 300 ? 'ok' : 'denied') : 'pending');
      chip.textContent = r + ' ' + (i < shown ? code : '···');
      rolesEl.appendChild(chip);
    });
    findingEl.textContent = shown === roleOrder.length
      ? (d.observed.length ? 'FLAGGED · ' + d.status.replace('_', ' ') : 'CLEAR · control behaved as expected')
      : 'Replaying ' + shown + '/' + roleOrder.length + ' identities…';
    findingEl.className = 'demo-finding ' + (d.observed.length ? 'flagged' : 'clear');
  }

  sel.addEventListener('change', function () { render(sel.value); });
  if (replayBtn) replayBtn.addEventListener('click', function () {
    roleOrder.forEach(function (_, i) {
      timers.push(setTimeout(function () { render(sel.value, i); }, i * 260));
    });
    timers.push(setTimeout(function () { render(sel.value); }, roleOrder.length * 260));
  });
  render(sel.value);
})();
