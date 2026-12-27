/* Shen Sheng — personal site behaviour. No dependencies except lazy-loaded Leaflet/Firebase for the visitor map. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- language & theme ---- */
  document.getElementById('lang').addEventListener('click', function () {
    var next = root.dataset.lang === 'zh' ? 'en' : 'zh';
    root.dataset.lang = next; root.lang = next === 'zh' ? 'zh-CN' : 'en';
    try { localStorage.setItem('lang', next); } catch (_) {}
  });
  function isDark() {
    return root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  document.getElementById('theme').addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next; try { localStorage.setItem('theme', next); } catch (_) {}
    paletteChanged();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paletteChanged);
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---- nav: border on scroll, brand appears once the intro name scrolls away, section spy ---- */
  var nav = document.getElementById('nav');
  var menu = document.getElementById('menu');
  var h1 = document.querySelector('.intro h1');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    if (menu) menu.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menu) {
    menu.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.querySelectorAll('.ds-nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) setMenu(false);
    });
    document.addEventListener('keydown', function(e) { if(e.key==='Escape' && nav.classList.contains('is-open')) { setMenu(false); menu.focus(); } });
    document.addEventListener('click', function(e) { if(nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false); });
  }
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 8);
    nav.classList.toggle('show-brand', h1.getBoundingClientRect().bottom < 56);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var links = [].slice.call(document.querySelectorAll('.nav nav a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s); });

    var els = reduce ? [] : [].slice.call(document.querySelectorAll('.block h2, .news li, .pub, .cols > div'));
    els.forEach(function (el) { el.classList.add('reveal'); });
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { rv.observe(el); });
  }

  /* ---- figure lightbox ---- */
  var lbox = document.getElementById('lightbox'), limg = lbox.querySelector('img'), lclose = lbox.querySelector('button'), lastFocus = null, lastOverflow = '';
  function closeLb() { if(lbox.hidden)return; lbox.hidden = true; limg.removeAttribute('src'); document.body.style.overflow = lastOverflow; if(lastFocus)lastFocus.focus(); }
  [].forEach.call(document.querySelectorAll('.zoom'), function (b) {
    b.addEventListener('click', function () {
      lastFocus=b; lastOverflow=document.body.style.overflow; limg.src=b.dataset.full; limg.alt=b.querySelector('img').alt; lbox.hidden=false; document.body.style.overflow='hidden'; lclose.focus();
    });
  });
  lbox.addEventListener('click', closeLb);
  document.addEventListener('keydown', function (e) { if(lbox.hidden)return; if(e.key==='Escape')closeLb(); if(e.key==='Tab'){e.preventDefault();lclose.focus();} });

  /* ---- avatar placeholder: a small flow field that settles from noise into flow (hidden by a real photo) ---- */
  var canvas = document.getElementById('field');
  var ctx = canvas.getContext('2d');
  var photo = document.querySelector('.avatar img');
  function hasPhoto() { return photo && photo.isConnected && photo.complete && photo.naturalWidth>0; }
  var S, parts = [], t = 0, raf = 0, ink, paper;
  function readPalette() {
    var cs = getComputedStyle(root);
    ink = cs.getPropertyValue('--accent').trim() || '#2b50ff';
    paper = cs.getPropertyValue('--surface').trim() || '#fffdf9';
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    S = canvas.clientWidth || 176;
    canvas.width = S * dpr; canvas.height = S * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readPalette(); ctx.fillStyle = paper; ctx.fillRect(0, 0, S, S);
    parts = [];
    for (var i = 0; i < 260; i++) parts.push({ x: Math.random() * S, y: Math.random() * S, life: Math.random() * 160 });
  }
  function angle(x, y, tt) {
    var k = 0.022, u = tt * 0.004;
    var n = Math.sin(x * k + u) * Math.cos(y * k * 1.2 - u) + 0.5 * Math.sin((x - y) * k * 1.9 + u * 1.5);
    var jitter = Math.sin(x * .6 + y * .53 + tt * .05) * Math.max(0, 1 - tt / 420);
    return (n + jitter * 1.3) * Math.PI * 1.4;
  }
  function step() {
    ctx.globalAlpha = .07; ctx.fillStyle = paper; ctx.fillRect(0, 0, S, S);
    ctx.globalAlpha = isDark() ? .7 : .55; ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath();
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], a = angle(p.x, p.y, t), ox = p.x, oy = p.y;
      p.x += Math.cos(a) * .7; p.y += Math.sin(a) * .7;
      ctx.moveTo(ox, oy); ctx.lineTo(p.x, p.y);
      if (--p.life < 0 || p.x < 0 || p.x > S || p.y < 0 || p.y > S) { p.x = Math.random() * S; p.y = Math.random() * S; p.life = 80 + Math.random() * 140; }
    }
    ctx.stroke(); ctx.globalAlpha = 1; t++;
  }
  function loop() { step(); raf = requestAnimationFrame(loop); }
  function paletteChanged() { readPalette(); ctx.globalAlpha = 1; ctx.fillStyle = paper; ctx.fillRect(0, 0, S, S); }
  function start() { cancelAnimationFrame(raf); if(hasPhoto())return; if(reduce) { for(var i=0;i<180;i++)step(); return; } loop(); }
  if(photo){photo.addEventListener('load',function(){cancelAnimationFrame(raf);});photo.addEventListener('error',function(){start();});}
  resize(); start();
  window.addEventListener('resize', function () { resize(); start(); });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (es) {
      cancelAnimationFrame(raf); if (es[0].isIntersecting && !document.hidden && !hasPhoto()) loop();
    }).observe(canvas);
    document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); if (!document.hidden && !hasPhoto()) loop(); });
  }

  /* The historical visitor section stays hidden. No automatic location lookup,
     network tracking, or visitor record writes run on page load. */
})();
