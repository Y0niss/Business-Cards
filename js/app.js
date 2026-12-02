/* ==========================================================
   Business card — theme switcher
   - Prev / Next arrows, keyboard ← →, swipe on phones
   - "Choose a theme" popup with a colour palette per theme
   - Theme is kept in the URL (#vintage) and remembered
   To add a theme: add css/themes/<id>.css, a <link> in index.html,
   UI colours in css/ui.css, and one entry below.
   ========================================================== */
(function () {
  'use strict';

  // palette[0] = page background, the rest = card colours
  var THEMES = [
    { id: 'terminal',   name: 'Terminal',     tag: 'Hacker · mono',    font: "'JetBrains Mono', monospace", icon: 'fa-terminal', corner: '',  palette: ['#030603', '#07100a', '#1d4a2b', '#39ff7a', '#b6ffc9'] },
    { id: 'cyberpunk',  name: 'Cyberpunk',    tag: 'Neon · dark',      font: "'Orbitron', monospace",     icon: 'fa-code',        corner: '',  palette: ['#0b0d15', '#00ffff', '#ff00ff', '#7a9bb5', '#d0e8f5'] },
    { id: 'colorful',   name: 'Color Splash', tag: 'Rainbow · dark',   font: "'Poppins', sans-serif",     icon: 'fa-code',        corner: '',  palette: ['#0a0a0f', '#ff0066', '#ff00cc', '#6600ff', '#00ffcc'] },
    { id: 'minimal',    name: 'Swiss',        tag: 'Minimal · bold type',    font: "'Inter', sans-serif",       icon: 'fa-code',        corner: '',  palette: ['#f5f5f7', '#ffffff', '#e8e8ea', '#6e6e78', '#1a1a1e'] },
    { id: 'vintage',    name: 'Postcard',     tag: 'Sepia · stamp',    font: "'Playfair Display', serif", icon: 'fa-feather-alt', corner: '',  palette: ['#d4c5a9', '#f5ede1', '#c4ad93', '#6a5a48', '#3d3228'] },
    { id: 'maximalist', name: 'Art Deco',     tag: 'Gold · sunburst',     font: "'Playfair Display', serif", icon: 'fa-code',        corner: '❧', palette: ['#0a0808', '#1a1210', '#c9a84c', '#ff6b35', '#2d1f1a'] },
    { id: 'vangogh',    name: 'Van Gogh',     tag: 'Starry night',     font: "'Playfair Display', serif", icon: 'fa-palette',     corner: '✦', palette: ['#1a1410', '#1f1714', '#d4a843', '#e8b84a', '#4a7a9a'] },
    { id: 'cowboy',     name: 'Wild West',    tag: 'Poster · brass',  font: "'Playfair Display', serif", icon: 'fa-hat-cowboy',  corner: '✦', palette: ['#2a1f18', '#3d2a1a', '#b8863a', '#d4a84a', '#8a6a3a'] },
    { id: 'natural',    name: 'Natural',      tag: 'Sage · linen',     font: "'Playfair Display', serif", icon: 'fa-leaf',        corner: '✦', palette: ['#e8e0d8', '#f5f0ea', '#8a9a7a', '#6a7a5a', '#4a5a3a'] },
    { id: 'aurora',     name: 'Aurora Glass', tag: 'Frosted · glow',   font: "'Space Grotesk', sans-serif", icon: 'fa-code',     corner: '',  palette: ['#070b1a', '#7cf5d3', '#b58cff', '#ff50aa', '#eef3ff'] },
    { id: 'brutalist',  name: 'Brutalist',    tag: 'Bold · blocky',    font: "'Space Grotesk', sans-serif", icon: 'fa-bolt',     corner: '',  palette: ['#fff1b8', '#ffffff', '#ffd23f', '#7aa2ff', '#111111'] },
    { id: 'ocean',      name: 'Ocean',        tag: 'Deep sea · sand',  font: "'Poppins', sans-serif",       icon: 'fa-water',    corner: '',  palette: ['#021a2e', '#053457', '#0f6e94', '#4fd1e8', '#f6e7c1'] },
    { id: 'sakura',     name: 'Sakura',       tag: 'Blossom · soft',   font: "'DM Serif Display', serif",   icon: 'fa-seedling', corner: '',  palette: ['#fff0f3', '#fffafb', '#f4b9c7', '#e8708c', '#6b2c3e'] },
    { id: 'editorial',  name: 'Editorial',    tag: 'Newsprint · ink',  font: "'DM Serif Display', serif",   icon: 'fa-pen-nib',  corner: '',  palette: ['#e9e7e1', '#fbfaf6', '#d6d2c8', '#c8102e', '#141414'] },
    { id: 'clay',       name: 'Clay',         tag: 'Pastel · 3D',      font: "'Quicksand', sans-serif",     icon: 'fa-shapes',   corner: '',  palette: ['#e8e3ff', '#f5f2ff', '#ffd6cc', '#c9f2e8', '#7b61ff'] }
  ];
  var STORAGE_KEY = 'card-theme';

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var sheets = {};
  $$('link[data-theme-sheet]').forEach(function (l) { sheets[l.getAttribute('data-theme-sheet')] = l; });

  var card = $('.card');
  var corners = $$('.corner', card);
  var titleIcon = $('.title-icon', card);
  var themeBtn = $('.theme-btn');
  var themeBtnName = $('.theme-btn-name', themeBtn);
  var themeBtnCount = $('.theme-btn-count', themeBtn);
  var themeBtnDots = $('.dots', themeBtn);
  var metaColor = $('meta[name="theme-color"]');
  var tabIcon = $('#tab-icon');
  var picker = $('#picker');
  var grid = $('.picker-grid', picker);

  function indexOf(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return i;
    return -1;
  }

  var current = Math.max(0, indexOf(root.getAttribute('data-theme')));

  function paletteSpans(colors) {
    return colors.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join('');
  }

  // ---------- apply a theme ----------
  function apply(i, opts) {
    opts = opts || {};
    current = (i + THEMES.length) % THEMES.length;
    var t = THEMES[current];

    Object.keys(sheets).forEach(function (id) { sheets[id].media = id === t.id ? 'all' : 'not all'; });
    root.setAttribute('data-theme', t.id);

    corners.forEach(function (c) { c.textContent = t.corner; });
    titleIcon.className = 'fas ' + t.icon + ' title-icon';
    card.setAttribute('aria-label', 'Business card of Younis Ibrahim — ' + t.name + ' theme');

    themeBtnName.textContent = t.name;
    themeBtnCount.textContent = (current + 1) + '/' + THEMES.length;
    themeBtnDots.innerHTML = paletteSpans(t.palette.slice(1, 4));
    themeBtn.setAttribute('aria-label', 'Choose a theme. Current: ' + t.name);
    if (metaColor) metaColor.setAttribute('content', t.palette[0]);
    if (tabIcon) tabIcon.setAttribute('href', 'img/icons/' + t.id + '.svg');

    $$('.swatch', grid).forEach(function (s) {
      s.setAttribute('aria-pressed', s.getAttribute('data-id') === t.id ? 'true' : 'false');
    });

    if (opts.updateUrl !== false && history.replaceState) {
      history.replaceState(null, '', '#' + t.id);
    }
    try { localStorage.setItem(STORAGE_KEY, t.id); } catch (e) { /* private mode */ }
  }

  function next() { apply(current + 1); }
  function prev() { apply(current - 1); }

  // ---------- picker popup ----------
  grid.innerHTML = THEMES.map(function (t) {
    return '<button type="button" class="swatch" data-id="' + t.id + '" aria-pressed="false">' +
      '<span class="swatch-palette" aria-hidden="true">' + paletteSpans(t.palette) + '</span>' +
      '<span class="swatch-name" style="font-family:' + t.font.replace(/"/g, '&quot;') + '">' + t.name + '</span>' +
      '<span class="swatch-tag">' + t.tag + '</span>' +
      '<span class="swatch-check" aria-hidden="true"><i class="fas fa-check"></i></span>' +
      '</button>';
  }).join('');

  function openPicker() {
    if (typeof picker.showModal === 'function') picker.showModal();
    else picker.setAttribute('open', '');
    var active = $('.swatch[aria-pressed="true"]', grid);
    if (active) active.focus();
  }

  function closePicker() {
    if (typeof picker.close === 'function') picker.close();
    else picker.removeAttribute('open');
    themeBtn.focus();
  }

  themeBtn.addEventListener('click', openPicker);
  $('.picker-close', picker).addEventListener('click', closePicker);

  grid.addEventListener('click', function (e) {
    var tile = e.target.closest('.swatch');
    if (!tile) return;
    apply(indexOf(tile.getAttribute('data-id')));
    closePicker();
  });

  // click on the dimmed backdrop closes the popup
  picker.addEventListener('click', function (e) { if (e.target === picker) closePicker(); });

  // ---------- arrows, keyboard, swipe ----------
  $('.nav-prev').addEventListener('click', prev);
  $('.nav-next').addEventListener('click', next);

  document.addEventListener('keydown', function (e) {
    if (picker.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
  });

  var touchX = null, touchY = null;
  card.addEventListener('touchstart', function (e) {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
  }, { passive: true });
  card.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    touchX = touchY = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) next(); else prev(); }
  }, { passive: true });

  // links like …/index.html#natural switch the theme
  window.addEventListener('hashchange', function () {
    var i = indexOf(location.hash.slice(1).toLowerCase());
    if (i !== -1 && i !== current) apply(i, { updateUrl: false });
  });

  apply(current, { updateUrl: location.hash.length > 1 });
})();
