/* =====================================================================
   FidgetFolks by Stefano — BEHAVIOUR
   =====================================================================
   All words, prices and products come from js/content.js.
   This file has these parts:
     1. Helpers and state (comfort settings, reserve list)
     2. Icons
     3. Page rendering (sections, dialogs, loader)
     4. Reserve list and order form
     5. The shop showcase (3D row + detail panel) and the calm grid
     6. Reading comfort, menu, dialogs, scroll effects, deep links
   No cookies. No tracking. No payment. localStorage is wrapped in
   try/catch so the page still works when storage is blocked.
   ===================================================================== */
(function () {
  'use strict';

  /* ==================================================================
     1. HELPERS AND STATE
     ================================================================== */
  var C = window.FIDGETFOLKS;
  if (!C) { console.error('FidgetFolks: js/content.js did not load.'); return; }

  var root = document.documentElement;
  var app = document.getElementById('app');
  var products = C.products;
  var ST = C.shop.stage;

  function qs(sel, el) { return (el || document).querySelector(sel); }
  function qsa(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function fmt(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return (k in vars ? vars[k] : m); });
  }
  function isNum(n) { return typeof n === 'number' && isFinite(n); }
  function priceText(p) {
    if (isNum(p.price)) return C.ui.priceSign(p.price);
    return p.priceLabel || C.ui.priceTbcShort;
  }
  function availKey(p) {
    return p.availability === 'Few left' ? 'few' : (p.availability === 'Sold out' ? 'out' : 'in');
  }
  function availText(p) {
    if (!p.availability) return '';
    if (p.availabilityLabel) return p.availabilityLabel;
    return ST.availability[availKey(p)];
  }

  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Small storage helper. Never throws. */
  var store = {
    get: function (key, fallback) {
      try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    }
  };

  /* ---------- Reading comfort ---------- */
  var COMFORT_KEY = 'fidgetfolks-comfort-v1';
  var CART_KEY = 'fidgetfolks-cart-v1';
  var FORM_TIMES_KEY = 'fidgetfolks-form-times-v1';

  var defaultComfort = function () { return { text: 'normal', space: 'normal', font: 'lexend', calm: false }; };
  var comfort = Object.assign(defaultComfort(), store.get(COMFORT_KEY, {}) || {});
  if (['normal', 'big', 'extra'].indexOf(comfort.text) < 0) comfort.text = 'normal';
  if (['normal', 'wide'].indexOf(comfort.space) < 0) comfort.space = 'normal';
  if (['lexend', 'plain'].indexOf(comfort.font) < 0) comfort.font = 'lexend';
  comfort.calm = comfort.calm === true;

  /* Calm mode is on when the visitor chose it, or when the device asks
     for less motion. */
  function calmActive() { return motionQuery.matches || comfort.calm === true; }
  function saveComfort() { store.set(COMFORT_KEY, comfort); }

  /* Can this device show the 3D row? */
  var supports3D = (function () {
    try { return window.CSS && CSS.supports('transform-style', 'preserve-3d') && CSS.supports('perspective', '1200px'); }
    catch (e) { return false; }
  })();
  var slowDevice = (navigator.deviceMemory && navigator.deviceMemory <= 1) ||
                   (navigator.hardwareConcurrency && navigator.hardwareConcurrency === 1);
  var mode = '3d';
  var modeApplied = false;

  /* ---------- Reserve list ---------- */
  function loadCart() {
    var raw = store.get(CART_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (it) {
      return it && typeof it.key === 'string' && typeof it.id === 'string' && typeof it.name === 'string' && isNum(it.qty) && it.qty > 0;
    }).map(function (it) {
      it.qty = clamp(Math.round(it.qty), 1, 99);
      it.price = isNum(it.price) ? it.price : null;
      it.options = (it.options && typeof it.options === 'object') ? it.options : {};
      return it;
    });
  }
  var cart = loadCart();
  function saveCart() { store.set(CART_KEY, cart); }
  function cartCount() { return cart.reduce(function (n, it) { return n + it.qty; }, 0); }

  function lineName(it) { return it.name; }
  function linePrice(it) { return isNum(it.price) ? C.ui.priceSign(it.price) : (it.priceLabel || C.ui.priceTbcShort); }
  function lineOptions(it) {
    var keys = Object.keys(it.options || {});
    return keys.map(function (k) { return k + ': ' + it.options[k]; }).join(' · ');
  }

  function addToCart(def, n, options) {
    options = options || {};
    var keys = Object.keys(options).sort();
    var key = [def.id].concat(keys.map(function (k) { return k + ':' + options[k]; })).join('|');
    var found = null;
    for (var i = 0; i < cart.length; i++) if (cart[i].key === key) found = cart[i];
    if (found) found.qty = clamp(found.qty + n, 1, 99);
    else cart.push({
      key: key, id: def.id, name: def.name, price: isNum(def.price) ? def.price : null,
      priceLabel: def.priceLabel || null, qty: clamp(n, 1, 99), options: options, kind: def.kind || 'product'
    });
    saveCart();
    syncCartUI();
  }

  function cartTotals() {
    var total = 0, hasTbc = false, hasPriced = false;
    cart.forEach(function (it) {
      if (isNum(it.price)) { total += it.price * it.qty; hasPriced = true; } else hasTbc = true;
    });
    return { total: total, hasTbc: hasTbc, hasPriced: hasPriced };
  }
  function totalText() {
    if (!cart.length) return '';
    var t = cartTotals();
    if (!t.hasPriced && t.hasTbc) return C.reserve.totalNoPrices;
    var total = Number.isInteger(t.total) ? String(t.total) : t.total.toFixed(2);
    return fmt(t.hasTbc ? C.reserve.totalWithTbcTemplate : C.reserve.totalTemplate, { total: total });
  }

  /* ---------- Quantity chosen for each product (1-10) ---------- */
  var qty = {};
  function qtyOf(id) { return qty[id] || 1; }
  function setQty(id, n) {
    qty[id] = clamp(Math.round(n), 1, 10);
    qsa('[data-qty-value="' + id + '"]').forEach(function (el) { el.textContent = String(qty[id]); });
    qsa('[data-action="qty-dec"][data-id="' + id + '"]').forEach(function (b) { b.disabled = qty[id] <= 1; });
    qsa('[data-action="qty-inc"][data-id="' + id + '"]').forEach(function (b) { b.disabled = qty[id] >= 10; });
  }

  /* ==================================================================
     2. ICONS (simple hand-drawn-style line icons, drawn for this site)
     ================================================================== */
  var ICONS = {
    star: '<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
    ball: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6.2 6.2c3 3 3 8.6 0 11.6M17.8 6.2c-3 3-3 8.6 0 11.6"/>',
    bulb: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 00-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0012 3z"/>',
    heart: '<path d="M12 20.2S4.6 15.8 4.6 10.4A4.1 4.1 0 0112 7.5a4.1 4.1 0 017.4 2.9c0 5.4-7.4 9.8-7.4 9.8z"/>',
    tap: '<path d="M9 11.5V5.8a1.8 1.8 0 013.6 0v4.7m0-2a1.8 1.8 0 013.6 0v2m0-.8a1.8 1.8 0 013.6 0v4.6c0 3.3-2.2 5.7-5.6 5.7h-1.4c-2.2 0-3.7-.8-5-2.6l-3-4.2a1.7 1.7 0 012.6-2.1l2.6 2.7"/>',
    send: '<path d="M21 3L10.5 13.5M21 3l-6.5 18-4-8.5L2 8.5z"/>',
    chat: '<path d="M4 5.5h16v11H10l-5 4v-4H4z"/><path d="M8 10h8M8 13h5"/>',
    check: '<path d="M4.5 12.6l5 5 10-11.2"/>',
    arrowLeft: '<path d="M14.5 5l-7 7 7 7"/>',
    arrowRight: '<path d="M9.5 5l7 7-7 7"/>',
    arrowDown: '<path d="M5 9.5l7 7 7-7"/>',
    close: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    list: '<path d="M8.5 6h11.5M8.5 12h11.5M8.5 18h11.5M4.2 6h.02M4.2 12h.02M4.2 18h.02"/>',
    sliders: '<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
    book: '<path d="M5 4.5h9a3 3 0 013 3v12H8a3 3 0 01-3-3z"/><path d="M5 16.5a3 3 0 013-3h9"/>',
    squishy: '<path d="M12 4c5 0 8 3.2 7.5 8S16 20 12 20s-6.8-3.2-7.5-8S7 4 12 4z"/><path d="M9.3 11h.02M14.7 11h.02M10 14.5c1.3 1 2.7 1 4 0"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S9.5 9 12 9zm0 0c2-4 6-4 6-1.5S14.5 9 12 9z"/>',
    spinner: '<g fill="currentColor" stroke="none"><ellipse cx="12" cy="6.6" rx="3.6" ry="5.4"/><ellipse cx="12" cy="6.6" rx="3.6" ry="5.4" transform="rotate(120 12 12)"/><ellipse cx="12" cy="6.6" rx="3.6" ry="5.4" transform="rotate(240 12 12)"/></g><circle cx="12" cy="12" r="2.1" fill="#F5EFE0" stroke="none"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  /* ==================================================================
     3. PAGE RENDERING
     ================================================================== */
  function headerHTML() {
    return '' +
      '<div class="scroll-progress" aria-hidden="true"><span id="scrollProgress"></span></div>' +
      '<header class="header">' +
        '<div class="wrap header__inner">' +
          '<a class="header__logo" href="#home" aria-label="' + esc(C.ui.homeLabel) + '">' +
            '<img src="' + esc(C.brand.logo) + '" alt="' + esc(C.brand.logoAlt) + '" width="210" height="52">' +
            '<span class="header__wordmark" aria-hidden="true"><strong>' + esc(C.brand.name) + '</strong><small>' + esc(C.brand.byline) + '</small></span>' +
          '</a>' +
          '<div class="header__actions">' +
            '<button type="button" class="btn btn--primary btn--small header__reserve" data-action="open-reserve" id="headerReserve">' +
              icon('list') + '<span data-reserve-label>' + esc(fmt(C.ui.reserveOpen, { count: cartCount() })) + '</span>' +
            '</button>' +
            '<button type="button" class="btn btn--outline btn--small header__menu" data-action="open-menu" aria-haspopup="dialog">' +
              icon('menu') + '<span>' + esc(C.ui.menuOpen) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  function heroHTML() {
    var floaters = C.hero.floaters.map(function (src, i) {
      return '<img class="hero__floater hero__floater--' + (i + 1) + '" src="' + esc(src) + '" alt="" width="220" height="220" draggable="false">';
    }).join('');
    var chips = C.hero.chips.map(function (c) {
      return '<li class="chip">' + icon('check') + '<span>' + esc(c) + '</span></li>';
    }).join('');
    return '' +
      '<section class="hero" id="home" aria-labelledby="heroTitle">' +
        '<div class="hero__blobs" aria-hidden="true"><span class="blob blob--1"></span><span class="blob blob--2"></span><span class="blob blob--3"></span><span class="blob blob--4"></span></div>' +
        '<div class="wrap hero__grid">' +
          '<div class="hero__text">' +
            '<h1 class="hero__title" id="heroTitle"><span class="hero__line">' + esc(C.hero.titleLine1) + '</span> <span class="hero__line hero__line--accent">' + esc(C.hero.titleLine2) + '</span></h1>' +
            '<p class="hero__sub">' + esc(C.hero.subline) + '</p>' +
            '<div class="hero__cta">' +
              '<a class="btn btn--primary btn--big" href="' + esc(C.hero.primary.href) + '"><span>' + esc(C.hero.primary.label) + '</span>' + icon('arrowDown') + '</a>' +
              '<a class="btn btn--outline btn--big" href="' + esc(C.hero.secondary.href) + '"><span>' + esc(C.hero.secondary.label) + '</span></a>' +
            '</div>' +
            '<ul class="chips" aria-label="' + esc(C.ui.goodToKnow) + '">' + chips + '</ul>' +
          '</div>' +
          '<div class="hero__art" aria-hidden="true"><span class="hero__ring"></span>' + floaters + '</div>' +
        '</div>' +
      '</section>';
  }

  function stefanoHTML() {
    var cards = C.stefano.cards.map(function (c) {
      return '<li class="fact-card"><span class="fact-card__icon">' + icon(c.icon) + '</span><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></li>';
    }).join('');
    var voice = C.stefano.voice.map(function (v) {
      return '<article class="voice-card"><h3>' + esc(v.heading) + '</h3><p class="voice-card__text">' + esc(v.text) + '</p><p class="voice-card__note">' + esc(v.note) + '</p></article>';
    }).join('');
    return '' +
      '<section class="section section--white" id="stefano" aria-labelledby="stefanoTitle" data-reveal>' +
        '<div class="wrap">' +
          '<p class="eyebrow">' + icon('spinner', 'eyebrow__icon') + '<span>' + esc(C.stefano.eyebrow) + '</span></p>' +
          '<div class="stefano__head">' +
            '<div class="stefano__intro">' +
              '<h2 class="section__title" id="stefanoTitle">' + esc(C.stefano.title) + '</h2>' +
              '<p class="section__lead">' + esc(C.stefano.intro) + '</p>' +
            '</div>' +
            '<img class="stefano__art" src="' + esc(C.stefano.illustration) + '" alt="' + esc(C.stefano.illustrationAlt) + '" width="260" height="260" loading="lazy" decoding="async">' +
          '</div>' +
          '<ul class="fact-grid">' + cards + '</ul>' +
          '<div class="voice-grid">' + voice + '</div>' +
        '</div>' +
      '</section>';
  }

  function bookHTML() {
    var points = C.book.points.map(function (p) {
      return '<li>' + icon('check') + '<span>' + esc(p) + '</span></li>';
    }).join('');
    var editions = C.book.editions.map(function (e, i) {
      return '<label class="pill"><input type="radio" name="book-edition" value="' + esc(e) + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(e) + '</span></label>';
    }).join('');
    var formats = C.book.formats.map(function (f, i) {
      return '<label class="pill"><input type="radio" name="book-format" value="' + esc(f) + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(f) + '</span></label>';
    }).join('');
    var frames = C.book.peek.frames.map(function (t) {
      return '<li class="peek__frame">' + icon('book') + '<span class="peek__quote">' + esc(t) + '</span></li>';
    }).join('');
    return '' +
      '<section class="section section--green book" id="the-book" aria-labelledby="bookTitle" data-reveal>' +
        '<div class="wrap">' +
          '<p class="eyebrow eyebrow--light">' + icon('book', 'eyebrow__icon') + '<span>' + esc(C.book.eyebrow) + '</span></p>' +
          '<h2 class="section__title" id="bookTitle">' + esc(C.book.title) + '</h2>' +
          '<p class="section__lead">' + esc(C.book.byline) + '</p>' +
          '<div class="book-card">' +
            '<div class="book-card__cover">' +
              '<div class="covers">' +
                '<figure class="cover cover--front">' +
                  '<img src="' + esc(C.book.cover) + '" alt="' + esc(C.book.coverAlt) + '" width="600" height="800" loading="lazy" decoding="async">' +
                '</figure>' +
                '<figure class="cover cover--back">' +
                  '<img src="' + esc(C.book.backCover) + '" alt="' + esc(C.book.backCoverAlt) + '" width="600" height="800" loading="lazy" decoding="async">' +
                '</figure>' +
              '</div>' +
            '</div>' +
            '<div class="book-card__body">' +
              '<p class="book-intro">' + esc(C.book.intro) + '</p>' +
              '<ul class="ticks">' + points + '</ul>' +
              '<p class="placeholder-text placeholder-text--inline">' + esc(C.book.signingNote) + '</p>' +
              '<div class="book-picker">' +
                '<fieldset class="pills"><legend>' + esc(C.book.editionLabel) + '</legend><div class="pills__row">' + editions + '</div></fieldset>' +
                '<fieldset class="pills"><legend>' + esc(C.book.formatLabel) + '</legend><div class="pills__row">' + formats + '</div></fieldset>' +
              '</div>' +
              '<div class="book-buy">' +
                '<div class="book-buy__info">' +
                  '<p class="price book-price" id="bookPrice"></p>' +
                '</div>' +
                '<button type="button" class="btn btn--primary btn--big" data-action="add-book">' + icon('heart') + '<span>' + esc(C.book.reserveLabel) + '</span></button>' +
              '</div>' +
              '<p class="status" id="bookStatus" role="status" aria-live="polite"></p>' +
            '</div>' +
          '</div>' +
          '<div class="peek">' +
            '<h3 class="peek__title">' + esc(C.book.peek.title) + '</h3>' +
            '<p class="peek__lead">' + esc(C.book.peek.text) + '</p>' +
            '<ul class="peek__frames">' + frames + '</ul>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function showcaseHTML() {
    var items = products.map(function (p, i) {
      return '' +
        '<li class="stage__item" data-id="' + esc(p.id) + '">' +
          '<button type="button" class="stage__btn" data-stage-index="' + i + '" aria-label="' + esc(p.name + ', ' + C.ui.priceSpoken(p.price, p)) + '">' +
            '<span class="stage__float">' +
              '<img class="stage__img" alt="" width="600" height="600" draggable="false" data-src="' + esc(p.photo) + '">' +
              '<span class="stage__reflect" aria-hidden="true"><img alt="" width="600" height="600" draggable="false" data-src="' + esc(p.photo) + '" data-reflect></span>' +
            '</span>' +
          '</button>' +
        '</li>';
    }).join('');
    var dots = products.map(function (p, i) {
      return '<button type="button" class="stage__dot" data-stage-dot="' + i + '" aria-label="' + esc(fmt(ST.dot, { n: i + 1, name: p.name })) + '"><span></span></button>';
    }).join('');
    return '' +
      '<div class="showcase" id="showcase" data-reveal>' +
        '<div class="showcase__progress" aria-hidden="true"><span id="stageProgress"></span></div>' +
        '<div class="showcase__viewport" id="stageViewport" role="region" aria-roledescription="carousel" aria-label="' + esc(ST.carouselLabel) + '">' +
          '<div class="stage" aria-hidden="true">' +
            '<div class="stage__glow" id="glowA"></div>' +
            '<div class="stage__glow" id="glowB"></div>' +
            '<div class="stage__spot"></div>' +
            '<div class="stage__halo"></div>' +
            '<div class="stage__floor"></div>' +
          '</div>' +
          '<div class="stage__track">' +
            '<ul class="stage__list" id="stageList" aria-label="' + esc(ST.listLabel) + '">' + items + '</ul>' +
          '</div>' +
          '<div class="stage__label" id="stageLabel" aria-hidden="true"></div>' +
          '<button type="button" class="stage__arrow stage__arrow--prev" id="stagePrev" data-action="stage-prev" aria-label="' + esc(ST.prev) + '">' + icon('arrowLeft') + '</button>' +
          '<button type="button" class="stage__arrow stage__arrow--next" id="stageNext" data-action="stage-next" aria-label="' + esc(ST.next) + '">' + icon('arrowRight') + '</button>' +
          '<div class="stage__dots" id="stageDots" role="group" aria-label="' + esc(ST.listLabel) + '">' + dots + '</div>' +
          '<p class="showcase__hint" id="stageHint" hidden>' + icon('spinner') + '<span>' + esc(ST.hint) + '</span></p>' +
          '<p class="sr-only" id="stageLive" aria-live="polite" aria-atomic="true"></p>' +
        '</div>' +
        '<aside class="detail" id="detailPanel" role="region" aria-label="' + esc(ST.panelLabel) + '" tabindex="-1"></aside>' +
      '</div>';
  }

  function optionsHTML(p, idPrefix, attr) {
    if (!p.options) return '';
    return p.options.map(function (opt) {
      var opts = opt.choices.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
      return '<label class="select-field" for="' + idPrefix + '-' + esc(opt.key) + '"><span>' + esc(opt.label) + '</span>' +
        '<select id="' + idPrefix + '-' + esc(opt.key) + '" ' + attr + '="' + esc(opt.key) + '" data-product="' + esc(p.id) + '">' + opts + '</select></label>';
    }).join('');
  }

  function qtyStepper(id, where) {
    var n = qtyOf(id);
    return '' +
      '<div class="stepper" role="group" aria-label="' + esc(ST.quantity) + '">' +
        '<button type="button" class="stepper__btn" data-action="qty-dec" data-id="' + esc(id) + '" data-where="' + where + '" aria-label="' + esc(ST.minus) + '"' + (n <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
        '<output class="stepper__value" data-qty-value="' + esc(id) + '" aria-live="polite">' + n + '</output>' +
        '<button type="button" class="stepper__btn" data-action="qty-inc" data-id="' + esc(id) + '" data-where="' + where + '" aria-label="' + esc(ST.plus) + '"' + (n >= 10 ? ' disabled' : '') + '>' + icon('plus') + '</button>' +
      '</div>';
  }

  function gridCard(p) {
    var out = p.availability === 'Sold out';
    var ph = p.photoNeeded ? '<span class="ph-tag ph-tag--media">' + esc(fmt(C.ui.photoTag, { what: p.photoNeeded })) + '</span>' : '';
    return '' +
      '<li class="product-card' + (out ? ' is-out' : '') + '" id="card-' + esc(p.id) + '" data-card="' + esc(p.id) + '">' +
        '<div class="product-card__media">' +
          '<img src="' + esc(p.photo) + '" alt="' + esc(p.photoAlt) + '" width="600" height="600" loading="lazy" decoding="async">' +
          ph +
        '</div>' +
        '<div class="product-card__body">' +
          '<p class="tag">' + esc(p.category || ST.categoryFallback) + '</p>' +
          '<h3 class="product-card__name">' + esc(p.name) + '</h3>' +
          '<p class="price' + (isNum(p.price) || p.priceLabel ? '' : ' price--tbc') + '">' + esc(priceText(p)) + '</p>' +
          (availText(p) ? '<p class="avail avail--' + availKey(p) + '">' + esc(availText(p)) + '</p>' : '') +
          '<p class="product-card__desc">' + esc(p.short) + '</p>' +
          (p.long ? '<p class="product-card__desc product-card__desc--more">' + esc(p.long) + '</p>' : '') +
          '<p class="product-card__get"><strong>' + esc(C.shop.grid.whatYouGet) + ':</strong> ' + esc(p.whatYouGet) + '</p>' +
          optionsHTML(p, 'grid-' + p.id, 'data-opt') +
          '<div class="reserve-row">' +
            qtyStepper(p.id, 'grid') +
            '<button type="button" class="btn btn--primary btn--reserve" data-action="add-product" data-id="' + esc(p.id) + '" data-source="grid"' + (out ? ' disabled' : '') + '>' +
              icon(out ? 'close' : 'heart') + '<span>' + esc(out ? ST.soldOut : C.shop.grid.reserve) + '</span>' +
            '</button>' +
          '</div>' +
          '<p class="status" role="status" aria-live="polite" data-status="' + esc(p.id) + '"></p>' +
        '</div>' +
      '</li>';
  }

  function shopHTML() {
    var grid = products.map(gridCard).join('');
    return '' +
      '<section class="section section--cream shop" id="shop" aria-labelledby="shopTitle" data-reveal>' +
        '<div class="wrap">' +
          '<p class="eyebrow">' + icon('spinner', 'eyebrow__icon') + '<span>' + esc(C.shop.eyebrow) + '</span></p>' +
          '<div class="shop__head">' +
            '<div>' +
              '<h2 class="section__title" id="shopTitle">' + esc(C.shop.title) + '</h2>' +
              '<p class="section__lead">' + esc(C.shop.intro) + '</p>' +
              '<p class="shop__tip">' + esc(C.shop.mouseTip) + '</p>' +
            '</div>' +
            '<button type="button" class="btn btn--outline btn--small shop__calm" data-action="toggle-calm" id="calmToggle">' + icon('sliders') + '<span></span></button>' +
          '</div>' +
          '<noscript><p>The product list needs JavaScript. Please turn it on, or find us on Instagram.</p></noscript>' +
          showcaseHTML() +
          '<ul class="grid" id="productGrid" aria-label="' + esc(C.shop.grid.label) + '" hidden>' + grid + '</ul>' +
          '<p class="fineprint shop__draft">' + icon('check') + '<span>' + esc(C.shop.draftNote) + '</span></p>' +
        '</div>' +
      '</section>';
  }

  function bundlesHTML() {
    var cards = C.bundles.items.map(function (b, i) {
      var opts = (b.variants || []).map(function (v, j) {
        return '<option value="' + j + '">' + esc(v.label + ' · ' + C.ui.priceSign(v.price)) + '</option>';
      }).join('');
      var picker = (b.variants && b.variants.length > 1)
        ? '<label class="select-field"><span>' + esc(C.bundles.variantLabel) + '</span>' + '<select data-bundle-variant="' + i + '">' + opts + '</select></label>'
        : '';
      return '' +
        '<li class="bundle-card" style="--glow:' + esc(b.glow) + '">' +
          '<span class="bundle-card__icon">' + icon(b.icon) + '</span>' +
          '<p class="tag">' + esc(fmt(C.bundles.ideaLabel, { n: i + 1, idea: b.idea })) + '</p>' +
          '<h3>' + esc(b.name) + '</h3>' +
          '<p class="bundle-card__contents">' + esc(b.contents) + '</p>' +
          '<p class="price">' + esc(b.priceLabel) + '</p>' +
          picker +
          '<button type="button" class="btn btn--outline" data-action="add-bundle" data-bundle="' + i + '">' + icon('gift') + '<span>' + esc(C.bundles.askLabel) + '</span></button>' +
        '</li>';
    }).join('');
    return '' +
      '<section class="section section--white" id="bundles" aria-labelledby="bundlesTitle" data-reveal>' +
        '<div class="wrap">' +
          '<p class="eyebrow">' + icon('gift', 'eyebrow__icon') + '<span>' + esc(C.bundles.eyebrow) + '</span></p>' +
          '<h2 class="section__title" id="bundlesTitle">' + esc(C.bundles.title) + '</h2>' +
          '<p class="section__lead">' + esc(C.bundles.intro) + '</p>' +
          '<ul class="bundle-grid">' + cards + '</ul>' +
          '<p class="status" id="bundleStatus" role="status" aria-live="polite"></p>' +
        '</div>' +
      '</section>';
  }

  function orderHTML() {
    var steps = C.order.steps.map(function (s, i) {
      return '' +
        '<li class="step">' +
          '<span class="step__num" aria-hidden="true">' + (i + 1) + '</span>' +
          '<span class="step__icon">' + icon(s.icon) + '</span>' +
          '<h3>' + esc(s.title) + '</h3>' +
          '<p>' + esc(s.text) + '</p>' +
        '</li>';
    }).join('');
    return '' +
      '<section class="section section--cream" id="order" aria-labelledby="orderTitle" data-reveal>' +
        '<div class="wrap">' +
          '<p class="eyebrow">' + icon('spinner', 'eyebrow__icon') + '<span>' + esc(C.order.eyebrow) + '</span></p>' +
          '<h2 class="section__title" id="orderTitle">' + esc(C.order.title) + '</h2>' +
          '<ol class="steps">' + steps + '</ol>' +
          '<div class="order-note">' + icon('heart') + '<p>' + esc(C.order.note) + '</p></div>' +
          '<p class="order-small">' + esc(C.order.under18) + '</p>' +
        '</div>' +
      '</section>';
  }

  function followHTML() {
    return '' +
      '<section class="section section--green follow" id="follow" aria-labelledby="followTitle" data-reveal>' +
        '<div class="wrap">' +
          '<p class="eyebrow eyebrow--light">' + icon('spinner', 'eyebrow__icon') + '<span>' + esc(C.follow.eyebrow) + '</span></p>' +
          '<h2 class="section__title" id="followTitle">' + esc(C.follow.title) + '</h2>' +
          '<p class="section__lead">' + esc(C.follow.text) + '</p>' +
          '<p class="follow__handle">' + esc(C.follow.handleNote) + '</p>' +
          '<a class="btn btn--primary btn--big" href="' + esc(C.brand.instagramUrl) + '" target="_blank" rel="noopener">' +
            icon('instagram') + '<span>' + esc(C.follow.buttonLabel) + '</span>' +
            '<span class="sr-only"> ' + esc(C.ui.opensNewTab) + '</span>' +
          '</a>' +
        '</div>' +
      '</section>';
  }

  function footerHTML() {
    return '' +
      '<footer class="footer">' +
        '<div class="wrap footer__inner">' +
          '<img class="footer__logo" src="' + esc(C.brand.logo) + '" alt="' + esc(C.footer.logoAlt) + '" width="210" height="52" loading="lazy">' +
          '<p class="footer__disclaimer">' + esc(C.footer.disclaimer) + '</p>' +
          '<button type="button" class="link-btn" data-action="open-privacy">' + esc(C.footer.privacyLink) + '</button>' +
          '<p class="footer__copy">' + esc(C.footer.copyright) + '</p>' +
        '</div>' +
      '</footer>';
  }

  function dialogsHTML() {
    /* --- Full-screen menu --- */
    var navLinks = C.nav.map(function (n) {
      return '<li><a class="menu-link" href="#' + esc(n.id) + '" data-action="menu-link"><span>' + esc(n.label) + '</span>' + icon('arrowRight') + '</a></li>';
    }).join('');
    var menu = '' +
      '<dialog class="menu-dialog" id="menuDialog" aria-label="' + esc(C.ui.menuOpen) + '">' +
        '<div class="menu-dialog__inner wrap">' +
          '<div class="menu-dialog__top">' +
            '<img src="' + esc(C.brand.logo) + '" alt="' + esc(C.brand.logoAlt) + '" width="200" height="50">' +
            '<button type="button" class="icon-btn" data-action="close-menu" aria-label="' + esc(C.ui.menuClose) + '">' + icon('close') + '</button>' +
          '</div>' +
          '<nav aria-label="' + esc(C.ui.mainMenu) + '"><ul class="menu-list">' + navLinks + '</ul></nav>' +
        '</div>' +
      '</dialog>';

    /* --- Reserve list drawer + order form --- */
    var F = C.reserve.fields;
    var reserve = '' +
      '<dialog class="drawer" id="reserveDialog" aria-labelledby="reserveTitle">' +
        '<div class="drawer__inner">' +
          '<div class="drawer__top">' +
            '<h2 id="reserveTitle">' + esc(C.reserve.title) + '</h2>' +
            '<button type="button" class="icon-btn" data-action="close-reserve" aria-label="' + esc(C.ui.close) + '">' + icon('close') + '</button>' +
          '</div>' +
          '<div class="drawer__body">' +
            '<div id="reserveList"></div>' +
            '<div id="reserveSuccess" class="success" tabindex="-1" role="status" hidden></div>' +
            '<div id="reserveOrder">' +
              '<p class="total" id="reserveTotal"></p>' +
              '<form id="reserveForm" class="form" novalidate>' +
                '<h3>' + esc(C.reserve.formTitle) + '</h3>' +
                '<p class="form__intro">' + esc(C.reserve.formIntro) + '</p>' +
                '<div class="form__summary" id="formSummary" role="alert" tabindex="-1" hidden></div>' +
                '<div class="field">' +
                  '<label for="ff-name">' + esc(F.name.label) + '</label>' +
                  '<input id="ff-name" name="name" type="text" autocomplete="name" required aria-describedby="ff-name-err">' +
                  '<p class="field__error" id="ff-name-err" hidden></p>' +
                '</div>' +
                '<div class="field">' +
                  '<label for="ff-contact">' + esc(F.contact.label) + '</label>' +
                  '<p class="field__hint" id="ff-contact-hint">' + esc(F.contact.hint) + '</p>' +
                  '<input id="ff-contact" name="contact" type="text" autocomplete="off" required aria-describedby="ff-contact-hint ff-contact-err">' +
                  '<p class="field__error" id="ff-contact-err" hidden></p>' +
                '</div>' +
                '<div class="field">' +
                  '<label for="ff-pickup">' + esc(F.pickup.label) + ' <span class="optional">' + esc(F.pickup.optional) + '</span></label>' +
                  '<p class="field__hint" id="ff-pickup-hint">' + esc(F.pickup.hint) + '</p>' +
                  '<input id="ff-pickup" name="pickup" type="text" placeholder="' + esc(F.pickup.placeholder) + '" aria-describedby="ff-pickup-hint">' +
                '</div>' +
                '<div class="field">' +
                  '<label for="ff-notes">' + esc(F.notes.label) + ' <span class="optional">' + esc(F.notes.optional) + '</span></label>' +
                  '<textarea id="ff-notes" name="notes" rows="3" placeholder="' + esc(F.notes.placeholder) + '"></textarea>' +
                '</div>' +
                '<div class="field field--check">' +
                  '<input id="ff-consent" name="consent" type="checkbox" required aria-describedby="ff-consent-err">' +
                  '<label for="ff-consent">' + esc(F.consent.label) + '</label>' +
                  '<p class="field__error" id="ff-consent-err" hidden></p>' +
                '</div>' +
                '<div class="hp" aria-hidden="true"><label for="ff-website">' + esc(C.ui.honeypot) + '</label><input id="ff-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>' +
                '<button type="submit" class="btn btn--primary btn--big btn--block" id="reserveSubmit">' + icon('send') + '<span>' + esc(C.reserve.submit) + '</span></button>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</dialog>';

    /* --- Reading comfort panel --- */
    function seg(name, items, current, hint) {
      return '<fieldset class="seg"><legend>' + esc(name.legend) + '</legend>' +
        (hint ? '<p class="seg__hint">' + esc(hint) + '</p>' : '') +
        items.map(function (it) {
          return '<label class="pill"><input type="radio" name="' + name.input + '" value="' + esc(it.value) + '"' + (it.value === current ? ' checked' : '') + '><span>' + esc(it.label) + '</span></label>';
        }).join('') + '</fieldset>';
    }
    var comfortDialog = '' +
      '<dialog class="comfort" id="comfortDialog" aria-labelledby="comfortTitle">' +
        '<div class="comfort__top">' +
          '<h2 id="comfortTitle">' + icon('sliders') + '<span>' + esc(C.comfort.title) + '</span></h2>' +
          '<button type="button" class="icon-btn" data-action="close-comfort" aria-label="' + esc(C.comfort.close) + '">' + icon('close') + '</button>' +
        '</div>' +
        seg({ legend: C.comfort.textSizeLabel, input: 'ff-textsize' }, C.comfort.textSize, comfort.text) +
        '<div class="comfort__calm">' +
          '<label class="switch" for="ff-calm"><input type="checkbox" id="ff-calm" role="switch"><span class="switch__track" aria-hidden="true"></span><span>' + esc(C.comfort.calmLabel) + '</span></label>' +
          '<p class="seg__hint" id="calmHint">' + esc(C.comfort.calmHint) + '</p>' +
        '</div>' +
        seg({ legend: C.comfort.spacingLabel, input: 'ff-space' }, C.comfort.spacing, comfort.space) +
        seg({ legend: C.comfort.fontLabel, input: 'ff-font' }, C.comfort.fonts, comfort.font, C.comfort.fontHint) +
        '<button type="button" class="btn btn--outline btn--small" data-action="comfort-reset">' + esc(C.comfort.reset) + '</button>' +
        '<p class="fineprint">' + esc(C.comfort.savedNote) + '</p>' +
      '</dialog>';

    /* --- Privacy window --- */
    var blocks = C.privacy.blocks.map(function (b) {
      return '<h3>' + esc(b.heading) + '</h3><p>' + esc(b.text) + '</p>';
    }).join('');
    var privacy = '' +
      '<dialog class="modal" id="privacyDialog" aria-labelledby="privacyTitle">' +
        '<div class="modal__inner">' +
          '<div class="modal__top">' +
            '<h2 id="privacyTitle">' + esc(C.privacy.title) + '</h2>' +
            '<button type="button" class="icon-btn" data-action="close-privacy" aria-label="' + esc(C.ui.close) + '">' + icon('close') + '</button>' +
          '</div>' +
          '<p class="lead">' + esc(C.privacy.intro) + '</p>' +
          blocks +
        '</div>' +
      '</dialog>';

    return menu + reserve + comfortDialog + privacy;
  }

  function loaderHTML() {
    return '' +
      '<div class="loader" id="loader" role="status">' +
        '<div class="loader__box">' +
          '<img src="' + esc(C.brand.logo) + '" alt="" width="220" height="54">' +
          '<span class="loader__spinner" aria-hidden="true">' + icon('spinner') + '</span>' +
          '<p>' + esc(C.loader.text) + '</p>' +
          '<p class="loader__hint">' + esc(C.loader.hint) + '</p>' +
        '</div>' +
      '</div>';
  }

  function render() {
    app.innerHTML =
      headerHTML() +
      '<main id="main" tabindex="-1">' +
        heroHTML() + stefanoHTML() + bookHTML() + shopHTML() + bundlesHTML() + orderHTML() + followHTML() +
      '</main>' +
      footerHTML() +
      '<button type="button" class="comfort-fab" data-action="open-comfort" aria-haspopup="dialog" aria-label="' + esc(C.comfort.open) + '" title="' + esc(C.comfort.open) + '">' + icon('sliders') + '<span>' + esc(C.comfort.open) + '</span></button>' +
      dialogsHTML();
    document.body.insertAdjacentHTML('beforeend', loaderHTML());
  }

  /* ==================================================================
     4. RESERVE LIST, FORM AND SUCCESS MESSAGE
     ================================================================== */
  var lastAddedAt = 0;

  function cartLineHTML(it) {
    var p = null;
    for (var i = 0; i < products.length; i++) if (products[i].id === it.id) p = products[i];
    var media = p
      ? '<img class="cart-item__img" src="' + esc(p.photo) + '" alt="" width="64" height="64">'
      : '<span class="cart-item__img cart-item__icon">' + icon('gift') + '</span>';
    var opts = lineOptions(it);
    return '' +
      '<li class="cart-item" data-key="' + esc(it.key) + '">' +
        media +
        '<div class="cart-item__info">' +
          '<p class="cart-item__name">' + esc(lineName(it)) + '</p>' +
          (opts ? '<p class="cart-item__opts">' + esc(opts) + '</p>' : '') +
          '<p class="cart-item__price">' + esc(linePrice(it) + C.ui.each) + '</p>' +
          '<div class="cart-item__controls">' +
            '<div class="stepper stepper--small" role="group" aria-label="' + esc(ST.quantity + ': ' + it.name) + '">' +
              '<button type="button" class="stepper__btn" data-action="cart-dec" data-key="' + esc(it.key) + '" aria-label="' + esc(C.reserve.minus) + '"' + (it.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
              '<span class="stepper__value" aria-label="' + esc(ST.quantity) + '">' + it.qty + '</span>' +
              '<button type="button" class="stepper__btn" data-action="cart-inc" data-key="' + esc(it.key) + '" aria-label="' + esc(C.reserve.plus) + '">' + icon('plus') + '</button>' +
            '</div>' +
            '<button type="button" class="link-btn link-btn--danger" data-action="cart-remove" data-key="' + esc(it.key) + '" aria-label="' + esc(fmt(C.reserve.removeLabel, { name: it.name })) + '">' + esc(C.reserve.remove) + '</button>' +
          '</div>' +
        '</div>' +
      '</li>';
  }

  function renderReserveList() {
    var listEl = qs('#reserveList'), orderEl = qs('#reserveOrder'), successEl = qs('#reserveSuccess'), totalEl = qs('#reserveTotal');
    if (!listEl) return;
    successEl.hidden = true;
    successEl.innerHTML = '';
    if (!cart.length) {
      listEl.innerHTML = '<div class="empty"><p class="empty__title">' + icon('squishy') + '<span>' + esc(C.reserve.emptyTitle) + '</span></p>' +
        '<button type="button" class="btn btn--outline" data-action="empty-shop">' + icon('arrowDown') + '<span>' + esc(C.reserve.emptyCta) + '</span></button></div>';
      orderEl.hidden = true;
      return;
    }
    orderEl.hidden = false;
    listEl.innerHTML = '<ul class="cart-list">' + cart.map(cartLineHTML).join('') + '</ul>';
    totalEl.textContent = totalText();
  }

  /* Update every "My reserve list (n)" label and the open drawer. */
  function syncCartUI() {
    qsa('[data-reserve-label]').forEach(function (el) { el.textContent = fmt(C.ui.reserveOpen, { count: cartCount() }); });
    var d = qs('#reserveDialog');
    if (d && d.open) renderReserveList();
    var btn = qs('#headerReserve');
    if (btn) { btn.classList.remove('is-pulse'); void btn.offsetWidth; btn.classList.add('is-pulse'); }
  }

  var submitting = false;

  function setFieldError(field, errorEl, message) {
    if (errorEl) { errorEl.textContent = message; errorEl.hidden = !message; }
    if (field) {
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  }
  function clearFormErrors() {
    [['#ff-name', '#ff-name-err'], ['#ff-contact', '#ff-contact-err'], ['#ff-consent', '#ff-consent-err']].forEach(function (pair) {
      setFieldError(qs(pair[0]), qs(pair[1]), '');
    });
    var s = qs('#formSummary'); s.hidden = true; s.textContent = '';
  }

  function cartAsText() {
    var lines = cart.map(function (it, i) {
      var opts = lineOptions(it);
      return (i + 1) + '. ' + it.qty + ' x ' + lineName(it) + (opts ? ' (' + opts + ')' : '') + ' - ' + linePrice(it) + ' each';
    });
    return lines.join('\n') + '\n' + totalText();
  }

  function showSuccess() {
    var listEl = qs('#reserveList'), orderEl = qs('#reserveOrder'), successEl = qs('#reserveSuccess');
    cart = [];
    saveCart();
    qsa('[data-reserve-label]').forEach(function (el) { el.textContent = fmt(C.ui.reserveOpen, { count: 0 }); });
    listEl.innerHTML = '';
    orderEl.hidden = true;
    successEl.hidden = false;
    successEl.innerHTML = '<span class="success__icon">' + icon('check') + '</span>' +
      '<h3>' + esc(C.reserve.successTitle) + '</h3>' +
      '<p>' + esc(C.reserve.successText) + '</p>' +
      '<button type="button" class="btn btn--primary" data-action="close-reserve">' + esc(C.reserve.successClose) + '</button>';
    var form = qs('#reserveForm');
    if (form) { form.reset(); }
    clearFormErrors();
    successEl.focus();
  }

  function onReserveSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    clearFormErrors();
    var summary = qs('#formSummary');
    var name = qs('#ff-name'), contact = qs('#ff-contact'), pickup = qs('#ff-pickup'), notes = qs('#ff-notes'), consent = qs('#ff-consent');
    var F = C.reserve.fields;

    /* 1. Honeypot: real visitors never see this box. Bots that fill it get a quiet "thank you". */
    if (qs('#ff-website').value.trim() !== '') { showSuccess(); return; }

    /* 2. Something must be in the list. */
    if (!cart.length) {
      summary.textContent = C.reserve.errors.emptyList;
      summary.hidden = false; summary.focus();
      return;
    }

    /* 3. Plain-language checks. */
    var firstInvalid = null;
    if (!name.value.trim()) { setFieldError(name, qs('#ff-name-err'), F.name.requiredError); firstInvalid = firstInvalid || name; }
    var cVal = contact.value.trim();
    var contactOk = cVal.length > 0;
    if (contactOk && cVal.indexOf('@') > -1 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cVal)) contactOk = false;
    if (contactOk && cVal.indexOf('@') < 0 && cVal.replace(/[^\d]/g, '').length < 6) contactOk = false;
    if (!contactOk) { setFieldError(contact, qs('#ff-contact-err'), F.contact.requiredError); firstInvalid = firstInvalid || contact; }
    if (!consent.checked) { setFieldError(consent, qs('#ff-consent-err'), F.consent.requiredError); firstInvalid = firstInvalid || consent; }

    if (firstInvalid) {
      summary.textContent = C.reserve.errorSummary;
      summary.hidden = false;
      firstInvalid.focus();
      return;
    }

    /* 4. Basic rate limit in this browser: one send per 45 seconds, three per 10 minutes. */
    var now = Date.now();
    var times = store.get(FORM_TIMES_KEY, []);
    if (!Array.isArray(times)) times = [];
    times = times.filter(function (t) { return isNum(t) && now - t < 600000; });
    var tooSoon = times.length > 0 && (now - Math.max.apply(null, times)) < 45000;
    if (tooSoon || times.length >= 3) {
      summary.textContent = C.reserve.errors.rate;
      summary.hidden = false; summary.focus();
      return;
    }

    /* 5. Is the form service connected? (The endpoint is a public form link, not a secret.) */
    var endpoint = String(C.reserve.formEndpoint || '');
    if (!/^https:\/\/[^\s\[\]]+$/.test(endpoint)) {
      summary.textContent = C.reserve.errors.notConnected;
      summary.hidden = false; summary.focus();
      return;
    }

    /* 6. Send it. */
    var payload = {
      _subject: C.reserve.formSubject,
      name: name.value.trim(),
      contact: cVal,
      pickup: pickup.value.trim(),
      notes: notes.value.trim(),
      consent: 'Yes, for replying to this request only',
      reserve_list: cartAsText(),
      estimated_total: totalText(),
      page: location.href
    };
    submitting = true;
    var submitBtn = qs('#reserveSubmit');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.querySelector('span').textContent = C.reserve.sending; }

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) { var err = new Error('bad response'); err.kind = res.status === 429 ? 'rate' : 'server'; throw err; }
      times.push(now);
      store.set(FORM_TIMES_KEY, times);
      showSuccess();
    }).catch(function (err) {
      var key = err && err.kind === 'rate' ? 'rate' : (err && err.kind === 'server' ? 'server' : 'network');
      summary.textContent = C.reserve.errors[key];
      summary.hidden = false; summary.focus();
    }).then(function () {
      submitting = false;
      if (submitBtn) { submitBtn.disabled = false; submitBtn.querySelector('span').textContent = C.reserve.submit; }
    });
  }

  /* ==================================================================
     5. THE SHOWCASE
     ================================================================== */
  var SC = {
    root: null, viewport: null, list: null, items: [], dots: [], dotsWrap: null, label: null, live: null,
    hint: null, panel: null, prev: null, next: null, progress: null, glow: [], glowOn: 0,
    index: 0, pos: 0, open: false, engaged: false, drag: null, wheelAcc: 0, liveTimer: 0, raf: 0,
    suppressClickUntil: 0, bound: false, loaded: {},
    m: { spacing: 220, depth: 190, range: 2.4, mobile: false, w: 0, h: 0 }
  };
  var N = products.length;

  var easeCss = 'cubic-bezier(.2,.8,.2,1)';

  function measure() {
    if (!SC.viewport) return;
    var m = SC.m, w = SC.viewport.clientWidth, h = SC.viewport.clientHeight;
    m.w = w; m.h = h;
    m.mobile = window.matchMedia('(max-width: 820px)').matches;
    m.spacing = m.mobile ? Math.min(w * 0.40, 170) : Math.min(w * 0.205, 292);
    m.depth = m.mobile ? 120 : 200;
    m.range = m.mobile ? 1.45 : 2.4;
  }

  function ensureImages(i) {
    if (SC.loaded[i]) return;
    var li = SC.items[i]; if (!li) return;
    var im = li.querySelector('img[data-src]'), rf = li.querySelector('img[data-reflect]');
    if (im && !im.getAttribute('src')) im.src = im.getAttribute('data-src');
    if (rf && !rf.getAttribute('src')) rf.src = rf.getAttribute('data-src');
    SC.loaded[i] = true;
  }

  /* Put every product where it belongs for the current SC.pos / SC.open. */
  function applyLayout() {
    if (!SC.root || !SC.items.length) return;
    var m = SC.m;
    SC.items.forEach(function (li, i) {
      var d = i - SC.pos, ad = Math.abs(d);
      var tf, op, blur = 0, pe = '';

      if (SC.open) {
        if (i === SC.index) {
          var sc = m.mobile ? 1.32 : 1.6;
          var x = m.mobile ? 0 : Math.round(m.w * 0.17);
          var y = m.mobile ? Math.round(m.h * 0.04) : -Math.round(m.h * 0.02);
          tf = 'translate3d(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px), 0px) rotateY(0deg) scale(' + sc + ')';
          op = 1;
          ensureImages(i);
        } else {
          var dd = i - SC.index, ad2 = Math.abs(dd);
          var x2 = dd * m.spacing, y2 = Math.pow(Math.min(ad2, 3), 1.35) * (m.mobile ? 8 : 14);
          tf = 'translate3d(calc(-50% + ' + x2.toFixed(1) + 'px), calc(-50% + ' + y2.toFixed(1) + 'px), 0px) rotateY(0deg) scale(.9)';
          op = 0;
        }
        li.style.zIndex = i === SC.index ? '5' : '1';
      } else {
        var vis = ad <= m.range;
        var x3 = d * m.spacing;
        var y3 = Math.pow(Math.min(ad, 3), 1.35) * (m.mobile ? 8 : 14);
        var z3 = -Math.min(ad, 4.2) * m.depth;
        var rot = -clamp(d, -2.6, 2.6) * 21;
        var scale = ad <= 1 ? 1.25 - 0.35 * ad : 0.9 - 0.08 * Math.min(ad - 1, 3);
        op = clamp(1 - 0.26 * ad, 0, 1);
        if (!vis) op = 0;
        blur = ad > 0.6 ? Math.min((ad - 0.6) * 1.9, 3.4) : 0;
        tf = 'translate3d(calc(-50% + ' + x3.toFixed(2) + 'px), calc(-50% + ' + y3.toFixed(2) + 'px), ' + z3.toFixed(1) + 'px) rotateY(' + rot.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
        li.style.zIndex = '';
        pe = ad > m.range ? 'none' : '';
        if (ad <= m.range + 0.8) ensureImages(i);
      }

      li.style.transform = tf;
      li.style.opacity = op.toFixed(3);
      li.style.filter = (!SC.open && blur > 0.05) ? 'blur(' + blur.toFixed(2) + 'px)' : '';
      li.style.pointerEvents = SC.open ? 'none' : pe;
    });
  }

  function showHint() {
    if (!SC.hint) return;
    if (SC.engaged && !SC.open && !SC.m.mobile) SC.hint.hidden = false;
    else SC.hint.hidden = true;
  }

  function announce() {
    if (!SC.live) return;
    var p = products[SC.index];
    window.clearTimeout(SC.liveTimer);
    SC.liveTimer = window.setTimeout(function () {
      SC.live.textContent = fmt(C.ui.productSpoken, { n: SC.index + 1, total: N, name: p.name, price: C.ui.priceSpoken(p.price, p) });
    }, 320);
  }

  function updateControls() {
    if (!SC.root) return;
    var p = products[SC.index];
    SC.prev.disabled = SC.open || SC.index === 0;
    SC.next.disabled = SC.open || SC.index === N - 1;
    SC.dots.forEach(function (d, i) {
      d.classList.toggle('is-active', i === SC.index);
      if (i === SC.index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    SC.progress.style.transform = 'scaleX(' + ((SC.index + 1) / N).toFixed(4) + ')';
    SC.label.innerHTML = '<span class="stage__label-name">' + esc(p.name) + '</span><span class="stage__label-price">' + esc(priceText(p)) + '</span>';
    var ct = qs('#calmToggle');
    if (ct) {
      ct.hidden = motionQuery.matches;
      ct.querySelector('span').textContent = calmActive() ? C.shop.calmLinkBack : C.shop.calmLink;
    }
  }

  function setGlow(hex) {
    /* Make two radial layers and crossfade between them (about 700 ms in CSS). */
    var m = SC.m;
    var gx = m.mobile ? '50%' : '67%', gy = m.mobile ? '32%' : '46%';
    var rgb = hexToRgb(hex);
    var grad = 'radial-gradient(ellipse 95% 120% at ' + gx + ' ' + gy + ', rgba(' + rgb + ',.96) 0%, rgba(' + rgb + ',.66) 40%, rgba(' + rgb + ',.1) 90%)';
    var nextLayer = SC.glow[SC.glowOn], other = SC.glow[1 - SC.glowOn];
    nextLayer.style.background = grad;
    nextLayer.classList.add('is-on');
    other.classList.remove('is-on');
    SC.glowOn = 1 - SC.glowOn;
  }
  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (!isFinite(n)) return '232,121,142';
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  function goTo(i, opts) {
    opts = opts || {};
    i = clamp(i, 0, N - 1);
    if (SC.open && i === SC.index) return;
    SC.index = i;
    SC.pos = i;
    SC.list.classList.remove('is-dragging');
    if (SC.open) {
      renderDetail(i);
      setGlow(products[i].glow);
      /* keep the shareable link in step while moving through the row */
      try { history.replaceState(null, '', '#' + products[i].id); } catch (e) { /* file:// */ }
    }
    applyLayout();
    updateControls();
    announce();
    if (opts.focusItem) {
      var b = SC.items[i].querySelector('button');
      if (b) b.focus({ preventScroll: true });
    }
  }

  function renderDetail(i) {
    var p = products[i];
    var out = p.availability === 'Sold out';
    var opts = p.options ? '<div class="detail__opts">' + optionsHTML(p, 'detail', 'data-detail-opt') + '</div>' : '';
    SC.panel.innerHTML = '' +
      '<div class="detail__top">' +
        '<p class="tag">' + esc(p.category || ST.categoryFallback) + '</p>' +
        '<button type="button" class="icon-btn detail__close" data-action="stage-close" aria-label="' + esc(ST.close) + '">' + icon('close') + '</button>' +
      '</div>' +
      '<h3 class="detail__name">' + esc(p.name) + '</h3>' +
      '<p class="price' + (isNum(p.price) || p.priceLabel ? '' : ' price--tbc') + '">' + esc(priceText(p)) + '</p>' +
      (availText(p) ? '<p class="avail avail--' + availKey(p) + '">' + esc(availText(p)) + '</p>' : '') +
      '<p class="detail__desc">' + esc(p.short) + '</p>' +
      (p.long ? '<p class="detail__desc detail__long">' + esc(p.long) + '</p>' : '') +
      '<p class="detail__get"><strong>' + esc(ST.whatYouGet) + ':</strong> ' + esc(p.whatYouGet) + '</p>' +
      opts +
      '<div class="detail__actions">' +
        qtyStepper(p.id, 'detail') +
        '<button type="button" class="btn btn--primary btn--big detail__reserve" data-action="add-product" data-id="' + esc(p.id) + '" data-source="detail"' + (out ? ' disabled' : '') + '>' +
          icon(out ? 'close' : 'heart') + '<span>' + esc(out ? ST.soldOut : ST.reserve) + '</span>' +
        '</button>' +
      '</div>' +
      '<p class="status" id="detailStatus" role="status" aria-live="polite"></p>' +
      (out ? '<p class="detail__out">' + esc(ST.soldOutNote) + '</p>' : '') +
      '<div class="detail__nav">' +
        '<button type="button" class="btn btn--outline btn--nav" data-action="stage-back"' + (i === 0 ? ' disabled' : '') + '>' + icon('arrowLeft') + '<span>' + esc(ST.back) + '</span></button>' +
        '<button type="button" class="btn btn--outline btn--nav" data-action="stage-next-product"' + (i === N - 1 ? ' disabled' : '') + '><span>' + esc(ST.nextProduct) + '</span>' + icon('arrowRight') + '</button>' +
      '</div>';
    SC.panel.scrollTop = 0;
  }

  function openProduct(i, opts) {
    opts = opts || {};
    if (mode !== '3d' || !SC.root) return;
    i = clamp(i, 0, N - 1);
    SC.index = i; SC.pos = i;
    SC.open = true;
    SC.root.classList.add('is-open');
    if (SC.m.mobile) root.classList.add('showcase-open');
    SC.items.forEach(function (li, j) {
      var b = li.querySelector('button');
      b.tabIndex = -1;
      if (j === i) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
    });
    [SC.prev, SC.next, SC.dotsWrap].forEach(function (el) { el.inert = true; el.setAttribute('aria-hidden', 'true'); });
    SC.hint.hidden = true;
    setGlow(products[i].glow);
    renderDetail(i);
    applyLayout();
    updateControls();
    announce();
    if (!opts.keepHash) { try { history.replaceState(null, '', '#' + products[i].id); } catch (e) { /* file:// */ } }
    if (!opts.noFocus) SC.panel.focus({ preventScroll: true });
  }

  function closeProduct(opts) {
    opts = opts || {};
    if (!SC.open) return;
    var idx = SC.index;
    SC.open = false;
    SC.root.classList.remove('is-open');
    root.classList.remove('showcase-open');
    SC.panel.innerHTML = '';
    SC.glow.forEach(function (g) { g.classList.remove('is-on'); });
    SC.items.forEach(function (li) {
      var b = li.querySelector('button');
      b.tabIndex = 0;
      b.removeAttribute('aria-hidden');
    });
    [SC.prev, SC.next, SC.dotsWrap].forEach(function (el) { el.inert = false; el.removeAttribute('aria-hidden'); });
    applyLayout();
    updateControls();
    if (!opts.keepHash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// */ } }
    if (!opts.noFocus) {
      var b2 = SC.items[idx].querySelector('button');
      if (b2) b2.focus({ preventScroll: true });
    }
  }

  function onStageKeydown(e) {
    if (mode !== '3d') return;
    if (SC.open) return; /* handled at document level */
    var btn = e.target.closest ? e.target.closest('[data-stage-index]') : null;
    if (btn) {
      var i = parseInt(btn.getAttribute('data-stage-index'), 10);
      if (e.key === 'ArrowLeft') { e.preventDefault(); if (i > 0) goTo(i - 1, { focusItem: true }); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (i < N - 1) goTo(i + 1, { focusItem: true }); }
      else if (e.key === 'Home') { e.preventDefault(); goTo(0, { focusItem: true }); }
      else if (e.key === 'End') { e.preventDefault(); goTo(N - 1, { focusItem: true }); }
      return;
    }
    if (e.key === 'Escape' && SC.engaged && !SC.open) {
      SC.engaged = false;
      showHint();
      if (document.activeElement && SC.root.contains(document.activeElement) && document.activeElement.blur) document.activeElement.blur();
      e.preventDefault();
    }
  }

  function onDocKeydown(e) {
    if (mode !== '3d') return;
    if (!SC.open) {
      /* Esc leaves the row even after a mouse click moved focus to the page body. */
      if (e.key === 'Escape' && SC.engaged) {
        SC.engaged = false; SC.wheelAcc = 0; showHint();
        if (document.activeElement && SC.root.contains(document.activeElement) && document.activeElement.blur) document.activeElement.blur();
      }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closeProduct(); return; }
    var t = e.target;
    if (t && t.closest && t.closest('select, input, textarea')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); if (SC.index > 0) goTo(SC.index - 1); else flashPanelEdge(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (SC.index < N - 1) goTo(SC.index + 1); else flashPanelEdge(); }
  }
  function flashPanelEdge() {
    if (!SC.panel) return;
    SC.panel.classList.remove('is-nudge'); void SC.panel.offsetWidth; SC.panel.classList.add('is-nudge');
  }

  /* ----- pointer dragging / swiping ----- */
  function onPointerDown(e) {
    if (mode !== '3d') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!SC.open) {
      /* drags may start on a product or on the stage; not on arrows, dots or the hint */
      if (e.target.closest && e.target.closest('.stage__arrow, .stage__dots, .showcase__hint')) return;
    }
    SC.engaged = true;
    showHint();
    SC.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: SC.pos, t0: performance.now(), lastX: e.clientX, lastT: performance.now(), vx: 0, moved: false, open: SC.open, raf: 0, captured: false };
    /* Do NOT capture the pointer yet: pointer capture would turn a simple tap
       on a product into a click on the stage. Capture only when a drag starts. */
  }

  function onPointerMove(e) {
    var d = SC.drag;
    if (!d || d.id !== e.pointerId) return;
    var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    var now = performance.now();
    if (now - d.lastT > 0) d.vx = 0.7 * ((e.clientX - d.lastX) / (now - d.lastT)) + 0.3 * d.vx;
    d.lastX = e.clientX; d.lastT = now;

    if (d.open) {
      if (Math.abs(dx) > 12 || Math.abs(dy) > 12) d.moved = true;
      return;
    }
    if (!d.moved && Math.abs(dx) < 7) return;
    if (!d.moved) {
      d.moved = true;
      SC.list.classList.add('is-dragging');
      try { SC.viewport.setPointerCapture(e.pointerId); d.captured = true; } catch (err) { /* ignore */ }
    }
    var m = SC.m, p = clamp(d.pos0 - dx / m.spacing, -0.35, (N - 1) + 0.35);
    if (!d.raf) {
      d.raf = requestAnimationFrame(function () {
        d.raf = 0;
        if (!SC.drag || SC.drag !== d || SC.open) return;
        SC.pos = p;
        applyLayout();
      });
    }
    d.pending = dx;
  }

  function onPointerUp(e) {
    var d = SC.drag;
    if (!d || d.id !== e.pointerId) return;
    SC.drag = null;
    if (d.captured) { try { SC.viewport.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    if (d.raf) { cancelAnimationFrame(d.raf); d.raf = 0; }
    var dx = e.clientX - d.x0, dy = e.clientY - d.y0;

    if (d.open) {
      if (!d.moved) return;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 0.8) {
        if (dx < 0) { if (SC.index < N - 1) goTo(SC.index + 1); else flashPanelEdge(); }
        else { if (SC.index > 0) goTo(SC.index - 1); else flashPanelEdge(); }
      } else if (dy > 70 && dy > Math.abs(dx)) {
        closeProduct();
      }
      return;
    }

    SC.list.classList.remove('is-dragging');
    if (!d.moved) return; /* it was a tap: the click handler deals with it */
    SC.suppressClickUntil = performance.now() + 250;
    var m = SC.m;
    /* Dragging left (dx negative, vx negative) moves the row forward. */
    var rowV = -d.vx / m.spacing;           /* products per ms */
    var predicted = d.pos0 - dx / m.spacing + rowV * 130;   /* short inertia */
    var target = clamp(Math.round(predicted), 0, N - 1);
    goTo(target);
  }

  /* ----- mouse wheel / trackpad ----- */
  function onWheel(e) {
    if (mode !== '3d' || SC.open || !SC.engaged) return;
    var raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(raw) < 1) return;
    var delta = e.deltaMode === 1 ? raw * 16 : raw;
    var dir = delta > 0 ? 1 : -1;
    var target = SC.index + dir;
    if (target < 0 || target > N - 1) {
      /* End of the row: let the page scroll normally. */
      SC.engaged = false; SC.wheelAcc = 0; showHint();
      return;
    }
    e.preventDefault();
    SC.wheelAcc += delta;
    if (Math.abs(SC.wheelAcc) >= 36) { SC.wheelAcc = 0; goTo(target); }
  }

  function initShowcase() {
    SC.root = qs('#showcase');
    if (!SC.root) return;
    SC.viewport = qs('#stageViewport');
    SC.list = qs('#stageList');
    SC.items = qsa('.stage__item', SC.list);
    SC.dots = qsa('.stage__dot', SC.root);
    SC.dotsWrap = qs('#stageDots');
    SC.label = qs('#stageLabel');
    SC.live = qs('#stageLive');
    SC.hint = qs('#stageHint');
    SC.panel = qs('#detailPanel');
    SC.prev = qs('#stagePrev');
    SC.next = qs('#stageNext');
    SC.progress = qs('#stageProgress');
    SC.glow = [qs('#glowA'), qs('#glowB')];
    if (SC.bound) return;
    SC.bound = true;

    /* Clicks on products, arrows and dots */
    SC.root.addEventListener('click', function (e) {
      if (mode !== '3d') return;
      var dot = e.target.closest('[data-stage-dot]');
      if (dot) {
        if (SC.open) return;
        goTo(parseInt(dot.getAttribute('data-stage-dot'), 10));
        return;
      }
      var btn = e.target.closest('[data-stage-index]');
      if (btn) {
        if (SC.open) return;
        if (performance.now() < SC.suppressClickUntil) return;
        var i = parseInt(btn.getAttribute('data-stage-index'), 10);
        if (i !== SC.index) goTo(i);
        else openProduct(i);
      }
    });

    SC.root.addEventListener('keydown', onStageKeydown);
    document.addEventListener('keydown', onDocKeydown);

    /* Focus inside the showcase = the wheel moves the row. Focus out = page scroll is normal again. */
    SC.root.addEventListener('focusin', function (e) {
      if (mode !== '3d' || SC.open) return;
      SC.engaged = true;
      showHint();
      var btn = e.target.closest ? e.target.closest('[data-stage-index]') : null;
      if (btn) {
        var i = parseInt(btn.getAttribute('data-stage-index'), 10);
        if (i !== SC.index && !SC.drag) goTo(i);
      }
    });
    SC.root.addEventListener('focusout', function (e) {
      /* A click on the stage blurs the old button while the pointer is down:
         keep the row engaged in that case (SC.drag is set until pointerup). */
      if (SC.drag || SC.root.contains(e.relatedTarget)) return;
      SC.engaged = false;
      showHint();
    });

    /* Drag, swipe, tap */
    SC.viewport.addEventListener('pointerdown', onPointerDown);
    SC.viewport.addEventListener('pointermove', onPointerMove);
    SC.viewport.addEventListener('pointerup', onPointerUp);
    SC.viewport.addEventListener('pointercancel', onPointerUp);

    /* Wheel: only while the visitor is "in" the row (focused or clicked it) */
    SC.root.addEventListener('wheel', onWheel, { passive: false });

    /* If the mouse leaves the showcase, the row lets go of the wheel. */
    SC.root.addEventListener('mouseleave', function () {
      if (SC.open || SC.drag) return;
      SC.engaged = false; showHint();
    });

    measure();
    applyLayout();
    updateControls();
  }

  /* ==================================================================
     SHOWCASE / GRID MODE SWITCHING
     ================================================================== */
  function updateMode() {
    var next = (!calmActive() && supports3D && !slowDevice) ? '3d' : 'grid';
    mode = next;
    modeApplied = true;
    var sc = qs('#showcase'), grid = qs('#productGrid');
    if (sc) sc.hidden = mode !== '3d';
    if (grid) grid.hidden = mode !== 'grid';
    var ct = qs('#calmToggle');
    if (ct) { ct.hidden = motionQuery.matches; ct.querySelector('span').textContent = calmActive() ? C.shop.calmLinkBack : C.shop.calmLink; }
    if (mode === 'grid') {
      if (SC.open) closeProduct({ noFocus: true });
      SC.engaged = false;
      if (SC.hint) SC.hint.hidden = true;
      qsa('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
    } else if (SC.root && !SC.root.hidden) {
      window.requestAnimationFrame(function () {
        if (mode !== '3d') return;
        measure();
        applyLayout();
        updateControls();
      });
    }
  }

  /* ==================================================================
     6. COMFORT, DIALOGS, ACTIONS, SCROLL, DEEP LINKS
     ================================================================== */
  function applyComfort() {
    root.dataset.text = comfort.text;
    root.dataset.space = comfort.space;
    root.dataset.font = comfort.font;
    root.dataset.calm = calmActive() ? 'true' : 'false';
    syncComfortPanel();
    updateMode();
  }

  function syncComfortPanel() {
    var d = qs('#comfortDialog'); if (!d) return;
    var setRadio = function (name, val) {
      qsa('input[name="' + name + '"]', d).forEach(function (r) { r.checked = (r.value === val); });
    };
    setRadio('ff-textsize', comfort.text);
    setRadio('ff-space', comfort.space);
    setRadio('ff-font', comfort.font);
    var calm = qs('#ff-calm'), hint = qs('#calmHint');
    if (calm) {
      calm.checked = calmActive();
      calm.disabled = motionQuery.matches;
      if (hint) hint.textContent = motionQuery.matches ? C.comfort.calmForced : C.comfort.calmHint;
    }
  }

  /* --- dialogs --- */
  function openDialog(d) {
    if (!d || d.open) return;
    d.showModal();
    root.classList.add('modal-open');
  }
  function bindDialogs() {
    document.addEventListener('close', function () {
      if (!qs('dialog[open]')) root.classList.remove('modal-open');
    }, true);
    qsa('dialog').forEach(function (d) {
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });
    var form = qs('#reserveForm');
    if (form) {
      form.addEventListener('submit', onReserveSubmit);
      form.addEventListener('input', function (e) {
        var id = e.target.id;
        if (id === 'ff-name') setFieldError(e.target, qs('#ff-name-err'), '');
        if (id === 'ff-contact') setFieldError(e.target, qs('#ff-contact-err'), '');
        if (id === 'ff-consent') setFieldError(e.target, qs('#ff-consent-err'), '');
      });
    }
    var cd = qs('#comfortDialog');
    if (cd) {
      cd.addEventListener('change', function (e) {
        var t = e.target;
        if (t.name === 'ff-textsize') comfort.text = t.value;
        else if (t.name === 'ff-space') comfort.space = t.value;
        else if (t.name === 'ff-font') comfort.font = t.value;
        else if (t.id === 'ff-calm') comfort.calm = t.checked;
        else return;
        saveComfort();
        applyComfort();
      });
    }
    var book = qs('#the-book');
    if (book) {
      book.addEventListener('change', function (e) {
        if (e.target.name === 'book-edition' || e.target.name === 'book-format') updateBookInfo();
      });
    }
  }

  /* --- book section price (same in every language, changes with format) --- */
  function bookPrice(format) {
    var list = C.book.pricesByFormat || {};
    return isNum(list[format]) ? list[format] : null;
  }
  function updateBookInfo() {
    var ed = qs('input[name="book-edition"]:checked'), fo = qs('input[name="book-format"]:checked');
    if (!ed || !fo) return;
    var vars = { edition: ed.value, format: fo.value, price: bookPrice(fo.value) };
    var pr = qs('#bookPrice');
    if (pr) pr.textContent = fmt(C.book.priceTemplate, vars);
  }

  /* --- status helper for Reserve buttons --- */
  function flashStatus(el, text) {
    if (!el) return;
    el.textContent = text;
    window.clearTimeout(el._ffTimer);
    el._ffTimer = window.setTimeout(function () { el.textContent = ''; }, 4000);
  }

  function addProductFrom(id, source, btn) {
    var p = null;
    for (var i = 0; i < products.length; i++) if (products[i].id === id) p = products[i];
    if (!p || p.availability === 'Sold out') return;
    var options = {};
    if (p.options) {
      var scope = source === 'detail' ? SC.panel : (btn.closest('[data-card]') || document);
      p.options.forEach(function (opt) {
        var sel = qs('select[data-opt="' + opt.key + '"], select[data-detail-opt="' + opt.key + '"]', scope);
        options[opt.label] = sel ? sel.value : opt.choices[0];
      });
    }
    addToCart(p, qtyOf(id), options);
    var st = source === 'detail' ? qs('#detailStatus') : qs('[data-status="' + id + '"]');
    flashStatus(st, ST.added);
  }

  /* --- one click handler for all data-action buttons --- */
  function onActionClick(e) {
    var t = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!t) return;
    var a = t.getAttribute('data-action');
    var id, key, idx;

    switch (a) {
      case 'open-menu': openDialog(qs('#menuDialog')); break;
      case 'close-menu': qs('#menuDialog').close(); break;
      case 'menu-link': {
        /* Close the full-screen menu first, then glide to the section. */
        e.preventDefault();
        var target = (t.getAttribute('href') || '').replace(/^#/, '');
        qs('#menuDialog').close();
        root.classList.remove('modal-open');
        if (target) {
          scrollToId(target);
          try { history.replaceState(null, '', '#' + target); } catch (err) { /* file:// */ }
        }
        break;
      }
      case 'open-reserve':
        renderReserveList();
        openDialog(qs('#reserveDialog'));
        break;
      case 'close-reserve': qs('#reserveDialog').close(); break;
      case 'empty-shop':
        qs('#reserveDialog').close();
        scrollToId('shop');
        break;
      case 'open-comfort': openDialog(qs('#comfortDialog')); break;
      case 'close-comfort': qs('#comfortDialog').close(); break;
      case 'open-privacy': openDialog(qs('#privacyDialog')); break;
      case 'close-privacy': qs('#privacyDialog').close(); break;
      case 'comfort-reset':
        comfort = defaultComfort();
        saveComfort();
        applyComfort();
        break;
      case 'toggle-calm':
        if (motionQuery.matches) break;
        comfort.calm = !calmActive();
        saveComfort();
        applyComfort();
        break;
      case 'add-book': {
        var book = null;
        for (var i = 0; i < products.length; i++) if (products[i].id === 'book') book = products[i];
        if (!book) break;
        var ed = qs('input[name="book-edition"]:checked'), fo = qs('input[name="book-format"]:checked');
        var fmtV = fo ? fo.value : C.book.formats[0];
        addToCart(Object.assign({}, book, { price: bookPrice(fmtV), priceLabel: null }), 1, { Edition: ed ? ed.value : C.book.editions[0], Format: fmtV });
        flashStatus(qs('#bookStatus'), C.book.reserveAdded);
        break;
      }
      case 'add-bundle': {
        idx = parseInt(t.getAttribute('data-bundle'), 10);
        var b = C.bundles.items[idx];
        if (!b) break;
        var sel = qs('select[data-bundle-variant="' + idx + '"]');
        var v = (b.variants && b.variants.length) ? b.variants[sel ? parseInt(sel.value, 10) || 0 : 0] : null;
        addToCart({
          id: b.id, name: b.name, price: v ? v.price : null, kind: 'bundle'
        }, 1, { Bundle: b.idea, Version: v ? v.label : '' });
        flashStatus(qs('#bundleStatus'), C.bundles.added);
        break;
      }
      case 'add-product':
        addProductFrom(t.getAttribute('data-id'), t.getAttribute('data-source'), t);
        break;
      case 'qty-dec':
      case 'qty-inc':
        id = t.getAttribute('data-id');
        setQty(id, qtyOf(id) + (a === 'qty-inc' ? 1 : -1));
        break;
      case 'cart-dec':
      case 'cart-inc':
      case 'cart-remove': {
        key = t.getAttribute('data-key');
        var it = null;
        for (var c = 0; c < cart.length; c++) if (cart[c].key === key) it = cart[c];
        if (!it) break;
        if (a === 'cart-remove') cart = cart.filter(function (x) { return x.key !== key; });
        else if (a === 'cart-inc') it.qty = clamp(it.qty + 1, 1, 99);
        else if (a === 'cart-dec') { if (it.qty <= 1) cart = cart.filter(function (x) { return x.key !== key; }); else it.qty -= 1; }
        saveCart();
        syncCartUI();
        break;
      }
      case 'stage-prev':
        if (mode === '3d' && !SC.open) goTo(SC.index - 1);
        break;
      case 'stage-next':
        if (mode === '3d' && !SC.open) goTo(SC.index + 1);
        break;
      case 'stage-close':
        closeProduct();
        break;
      case 'stage-back':
        if (SC.open && SC.index > 0) goTo(SC.index - 1);
        break;
      case 'stage-next-product':
        if (SC.open && SC.index < N - 1) goTo(SC.index + 1);
        break;
      default: break;
    }
  }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - 78;
    var smooth = !calmActive() && !motionQuery.matches;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
  }

  /* --- scroll progress bar --- */
  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      scrollTick = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? clamp(window.scrollY / h, 0, 1) : 0;
      var bar = qs('#scrollProgress');
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    });
  }

  /* --- gentle fade-up when a section scrolls into view --- */
  function initReveal() {
    var els = qsa('[data-reveal]');
    if (calmActive() || motionQuery.matches || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* --- shareable links like #mochi-squishy or #privacy --- */
  function handleHash() {
    var h = '';
    try { h = decodeURIComponent(location.hash.replace(/^#/, '')); } catch (e) { h = ''; }
    if (!h) return;
    if (h === 'privacy') { openDialog(qs('#privacyDialog')); return; }
    var i = -1;
    for (var k = 0; k < products.length; k++) if (products[k].id === h) i = k;
    if (i < 0) return;
    var shop = qs('#shop');
    if (shop) {
      shop.classList.add('is-visible');
      var top = shop.getBoundingClientRect().top + window.scrollY - 78;
      try { window.scrollTo({ top: Math.max(0, top), left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, Math.max(0, top)); }
    }
    if (mode === '3d') {
      goTo(i);
      openProduct(i, { noFocus: false });
    } else {
      var card = qs('#card-' + h);
      if (card) {
        card.classList.add('is-target');
        card.scrollIntoView({ block: 'center' });
        card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });
        window.setTimeout(function () { card.classList.remove('is-target'); }, 2600);
      }
    }
  }

  /* --- structured data for search engines ("Product", no ratings, no reviews) --- */
  function injectStructuredData() {
    var base = /^https?:\/\//.test(C.meta.siteUrl || '') ? C.meta.siteUrl.replace(/\/+$/, '') : (location.origin + location.pathname);
    var items = products.map(function (p, i) {
      var offer = {
        '@type': 'Offer',
        priceCurrency: C.meta.currency || 'EUR',
        availability: 'https://schema.org/' + (p.availability === 'Sold out' ? 'SoldOut' : 'InStock'),
        url: base + '#' + p.id
      };
      if (isNum(p.price)) offer.price = p.price.toFixed(2);
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Product',
          name: p.name,
          description: p.short + (p.long ? ' ' + p.long : ''),
          category: p.category,
          image: base.replace(/[^/]*$/, '') + p.photo,
          brand: { '@type': 'Brand', name: C.meta.siteName },
          offers: offer
        }
      };
    });
    var data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: C.meta.siteName + ' shop',
      itemListElement: items
    };
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = 'ff-structured-data';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  /* --- loading screen: short, skippable, never in Calm mode --- */
  function initLoader() {
    var el = qs('#loader');
    if (!el) return;
    if (calmActive() || motionQuery.matches) { el.remove(); return; }
    var gone = false;
    var dismiss = function () {
      if (gone) return; gone = true;
      el.classList.add('is-leaving');
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    };
    window.setTimeout(dismiss, 850);
    el.addEventListener('pointerdown', dismiss);
    window.addEventListener('keydown', dismiss);
  }

  /* ==================================================================
     START
     ================================================================== */
  render();
  initShowcase();
  bindDialogs();
  applyComfort();
  initReveal();
  updateBookInfo();
  renderReserveList();
  injectStructuredData();

  document.addEventListener('click', onActionClick);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (mode !== '3d' || !SC.root) return;
    measure(); applyLayout();
  });
  window.addEventListener('hashchange', handleHash);

  if (motionQuery.addEventListener) motionQuery.addEventListener('change', applyComfort);
  else if (motionQuery.addListener) motionQuery.addListener(applyComfort);

  initLoader();
  onScroll();
  handleHash();
})();
