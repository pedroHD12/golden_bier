(function () {
  'use strict';

  var DATA = window.GOLDEN_BIER_DATA;
  if (!DATA) return;

  var page = document.body.dataset.page || 'home';
  var STORAGE = {
    cart: 'golden-bier-cart-v1',
    previous: 'golden-bier-previous-order-v1',
    pending: 'golden-bier-whatsapp-pending-v1',
    scroll: 'golden-bier-scroll:',
    transition: 'golden-bier-page-transition-v1'
  };
  var activeElementBeforeDrawer = null;
  var removedItem = null;
  var modalCallbacks = {};
  var pendingPromptShown = false;
  var pendingCartOrigin = null;
  var searchAnimationTimer = null;
  var allItems = [];
  var selectedCategoryId = 'file-mignon';
  var cart = loadJSON(STORAGE.cart, { items: [], generalNote: '', fulfillment: 'retirada' });

  DATA.nightCategories.forEach(function (category) {
    category.items.forEach(function (item) {
      allItems.push(item);
    });
  });

  function qs(selector, root) { return (root || document).querySelector(selector); }
  function qsa(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }
  function loadJSON(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* storage may be unavailable */ }
  }
  function money(value) {
    if (value == null || !Number.isFinite(Number(value))) return 'Valor a confirmar';
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function currentFile() {
    var map = { home: 'index.html', 'day-menu': 'menu-dia.html', 'night-menu': 'menu-noite.html', 'night-category': 'menu-categoria.html', specials: 'especiais.html', reservations: 'reservas.html' };
    return map[page] || 'index.html';
  }
  function pageLinks() {
    return [
      { id: 'home', label: 'Bem-vindo', href: 'index.html' },
      { id: 'day-menu', label: 'Menu do Dia', href: 'menu-dia.html' },
      { id: 'night-menu', label: 'Menu da Noite', href: 'menu-noite.html' },
      { id: 'specials', label: 'Especiais', href: 'especiais.html' },
      { id: 'reservations', label: 'Reservas', href: 'reservas.html' }
    ];
  }
  function icon(name) {
    if (name === 'cart') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L20.4 8H6.1"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>';
    if (name === 'menu') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    if (name === 'close') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    if (name === 'search') return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
    return '';
  }
  function navMarkup(className) {
    return '<nav class="' + className + '" aria-label="Navegação principal">' +
      (className === 'desktop-nav' ? '<span class="nav-glider" aria-hidden="true"></span>' : '') +
      pageLinks().map(function (link) {
        var isCurrent = link.id === page || (page === 'night-category' && link.id === 'night-menu');
        return '<a href="' + link.href + '"' + (isCurrent ? ' aria-current="page"' : '') + '>' + link.label + '</a>';
      }).join('') + '</nav>';
  }

  function getTimeParts() {
    var formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    });
    var values = {};
    formatter.formatToParts(new Date()).forEach(function (part) { values[part.type] = part.value; });
    var weekdays = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: weekdays[values.weekday], minutes: Number(values.hour) * 60 + Number(values.minute) };
  }
  function toMinutes(time) {
    var parts = time.split(':').map(Number);
    return parts[0] * 60 + parts[1];
  }
  function openStatus() {
    var now = getTimeParts();
    var slots = DATA.restaurant.schedule[now.day] || [];
    for (var i = 0; i < slots.length; i += 1) {
      if (now.minutes >= toMinutes(slots[i][0]) && now.minutes < toMinutes(slots[i][1])) {
        return { open: true, short: 'Aberto agora', detail: 'até ' + slots[i][1] };
      }
    }
    for (var j = 0; j < slots.length; j += 1) {
      if (now.minutes < toMinutes(slots[j][0])) return { open: false, short: 'Fechado agora', detail: 'abre às ' + slots[j][0] };
    }
    return { open: false, short: 'Fechado agora', detail: now.day === 0 ? 'abre segunda às 11h' : 'abre amanhã às 11h' };
  }
  function renderShell() {
    var status = openStatus();
    qs('#site-header').innerHTML = [
      '<header class="site-header">',
        '<div class="nav-shell">',
          '<a class="brand-small" href="index.html" aria-label="Golden Bier, página inicial"><img src="assets/logo-golden-bier.png" alt=""></a>',
          navMarkup('desktop-nav'),
          '<div class="nav-actions">',
            '<span class="status-pill ' + (status.open ? '' : 'is-closed') + '" title="Horário calculado no fuso de Marechal Cândido Rondon">',
              '<span>' + status.short + '</span><span class="status-detail"> · ' + status.detail + '</span>',
            '</span>',
            '<button class="icon-button" type="button" data-open-cart aria-label="Abrir carrinho">',
              icon('cart'), '<span class="count-badge" data-cart-count hidden>0</span>',
            '</button>',
            '<button class="icon-button" type="button" data-open-menu aria-label="Abrir menu de navegação">', icon('menu'), '</button>',
          '</div>',
        '</div>',
      '</header>'
    ].join('');

    qs('#site-footer').innerHTML = [
      '<footer class="site-footer"><div class="container">',
        '<div class="footer-grid">',
          '<div class="footer-brand"><img src="assets/logo-golden-bier.png" alt="Golden Bier Restaurante">',
            '<p>Comida, encontros e boas histórias em Marechal Cândido Rondon.</p></div>',
          '<div class="footer-links"><strong>Navegação</strong>',
            pageLinks().map(function (link) { return '<a href="' + link.href + '">' + link.label + '</a>'; }).join(''),
          '</div>',
          '<div class="footer-links"><strong>Contato</strong>',
            '<a href="' + DATA.restaurant.mapUrl + '" target="_blank" rel="noopener">' + escapeHTML(DATA.restaurant.address) + '</a>',
            '<a href="https://wa.me/' + DATA.restaurant.whatsapp + '" target="_blank" rel="noopener">' + DATA.restaurant.phoneDisplay + '</a>',
            '<span>' + DATA.restaurant.instagram + '</span>',
          '</div>',
        '</div>',
        '<p class="footer-note">Os valores exibidos são estimativas baseadas no cardápio fornecido e podem ser atualizados pelo restaurante. Pedidos e reservas só são confirmados após a resposta da Golden Bier no WhatsApp. Imagens provisórias serão substituídas pelas fotografias oficiais.</p>',
      '</div></footer>'
    ].join('');

    qs('#site-ui').innerHTML = [
      '<div class="page-overlay" data-overlay></div>',
      '<aside class="side-drawer" id="menu-drawer" aria-hidden="true" aria-label="Menu">',
        '<div class="drawer-head"><img src="assets/logo-golden-bier.png" alt="Golden Bier">',
          '<button class="icon-button" type="button" data-close-drawers aria-label="Fechar menu">', icon('close'), '</button></div>',
        navMarkup('drawer-nav'),
        '<div class="drawer-contact"><strong class="gold">Fale conosco</strong><p class="small muted">Dúvidas sobre pedidos, eventos ou reservas?</p>',
          '<a class="button button-primary button-full" href="https://wa.me/' + DATA.restaurant.whatsapp + '" target="_blank" rel="noopener">Conversar no WhatsApp</a></div>',
      '</aside>',
      '<aside class="side-drawer cart-drawer" id="cart-drawer" aria-hidden="true" aria-label="Carrinho">',
        '<div class="drawer-head"><div><span class="eyebrow">Seu pedido</span><h2 class="serif" style="font-size:2.4rem;margin:0">Carrinho</h2></div>',
          '<button class="icon-button" type="button" data-close-drawers aria-label="Fechar carrinho">', icon('close'), '</button></div>',
        '<div class="cart-body" id="cart-body"></div><div class="cart-footer" id="cart-footer"></div>',
      '</aside>',
      '<div class="modal" id="site-modal" aria-hidden="true" role="dialog" aria-modal="true"><div class="modal-card" id="modal-card"></div></div>',
      '<div class="site-transition" data-site-transition aria-hidden="true">',
        '<span class="transition-ring" aria-hidden="true"></span>',
        '<span class="transition-orbit" aria-hidden="true"><span class="transition-horizon"></span><span class="transition-orb"></span></span>',
        '<span class="transition-spotlight" aria-hidden="true"></span>',
        '<span class="transition-reservation-card" aria-hidden="true"><span>Reserva</span></span>',
      '</div>',
      '<div class="toast-region" id="toast-region" aria-live="polite"></div>'
    ].join('');
  }

  function normalizedPage(pageId) {
    return pageId === 'night-category' ? 'night-menu' : pageId;
  }
  function pageFromHref(href) {
    try {
      var url = new URL(href, window.location.href);
      var filename = url.pathname.split('/').pop() || 'index.html';
      var map = {
        'index.html': 'home',
        'menu-dia.html': 'day-menu',
        'menu-noite.html': 'night-menu',
        'menu-categoria.html': 'night-category',
        'especiais.html': 'specials',
        'reservas.html': 'reservations'
      };
      return map[filename] || '';
    } catch (error) {
      return '';
    }
  }
  function transitionFor(fromPage, toPage) {
    var from = normalizedPage(fromPage);
    var to = normalizedPage(toPage);
    var order = ['home', 'day-menu', 'night-menu', 'specials', 'reservations'];
    var direction = order.indexOf(to) >= order.indexOf(from) ? 'forward' : 'backward';
    if (from === 'home' || to === 'home') return { type: 'golden-ring', direction: direction };
    if ((from === 'day-menu' && to === 'night-menu') || (from === 'night-menu' && to === 'day-menu')) {
      return { type: 'celestial', direction: from === 'day-menu' ? 'sunset' : 'sunrise' };
    }
    if (to === 'specials') return { type: 'specials-spotlight', direction: direction };
    if (to === 'reservations') return { type: 'reservation-card', direction: direction };
    return { type: 'soft-slide', direction: direction };
  }
  function canAnimateNavigation(event, link) {
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (link.target === '_blank' || link.hasAttribute('download')) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      var url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || !pageFromHref(url.href)) return false;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return false;
      return true;
    } catch (error) {
      return false;
    }
  }
  function startPageTransition(event, link) {
    if (!canAnimateNavigation(event, link) || document.body.classList.contains('is-page-leaving')) return false;
    var targetPage = pageFromHref(link.href);
    var transition = transitionFor(page, targetPage);
    event.preventDefault();
    transition.targetPage = targetPage;
    transition.createdAt = Date.now();
    try { sessionStorage.setItem(STORAGE.transition, JSON.stringify(transition)); } catch (error) { /* navigation still works */ }
    document.body.dataset.pageTransition = transition.type;
    document.body.dataset.transitionDirection = transition.direction;
    document.body.classList.add('is-page-leaving');
    window.setTimeout(function () { window.location.assign(link.href); }, transition.type === 'golden-ring' ? 660 : 540);
    return true;
  }
  function playPageEntryTransition() {
    var transition;
    try {
      transition = JSON.parse(sessionStorage.getItem(STORAGE.transition) || 'null');
      sessionStorage.removeItem(STORAGE.transition);
    } catch (error) {
      transition = null;
    }
    if (!transition || transition.targetPage !== page || Date.now() - transition.createdAt > 5000) return;
    document.body.dataset.pageTransition = transition.type;
    document.body.dataset.transitionDirection = transition.direction;
    document.body.classList.add('is-page-entering');
    window.setTimeout(function () {
      document.body.classList.remove('is-page-entering');
      delete document.body.dataset.pageTransition;
      delete document.body.dataset.transitionDirection;
    }, transition.type === 'golden-ring' ? 760 : 640);
  }
  function setupNavGlider() {
    var nav = qs('.desktop-nav');
    var glider = nav && qs('.nav-glider', nav);
    if (!nav || !glider) return;
    var links = qsa('a', nav);
    function moveTo(link) {
      if (!link) return;
      nav.style.setProperty('--glider-left', link.offsetLeft + 'px');
      nav.style.setProperty('--glider-width', link.offsetWidth + 'px');
    }
    function returnToCurrent() { moveTo(qs('[aria-current="page"]', nav)); }
    links.forEach(function (link) {
      link.addEventListener('pointerenter', function () { moveTo(link); });
      link.addEventListener('focus', function () { moveTo(link); });
    });
    nav.addEventListener('pointerleave', returnToCurrent);
    nav.addEventListener('focusout', function (event) { if (!nav.contains(event.relatedTarget)) returnToCurrent(); });
    window.addEventListener('resize', returnToCurrent);
    returnToCurrent();
    window.requestAnimationFrame(function () { nav.classList.add('is-ready'); });
  }
  function revealCategoryCards(root) {
    var grid = root || qs('#category-grid');
    if (!grid) return;
    qsa('.category-card', grid).forEach(function (card, index) {
      card.style.setProperty('--reveal-delay', Math.min(index, 7) * 55 + 'ms');
      card.classList.add('is-revealing');
      window.setTimeout(function () { card.classList.remove('is-revealing'); }, 760 + Math.min(index, 7) * 55);
    });
  }
  function setupLineReveals() {
    var eyebrows = qsa('.eyebrow');
    if (!eyebrows.length) return;
    document.body.classList.add('motion-ready');
    if (!('IntersectionObserver' in window)) {
      eyebrows.forEach(function (node) { node.classList.add('is-revealed'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    eyebrows.forEach(function (node) { observer.observe(node); });
  }
  function setupChoiceGliders() {
    qsa('.choice-row').forEach(function (row) {
      var choices = qsa('.choice-card', row);
      if (choices.length !== 3) return;
      row.classList.add('has-choice-glider');
      function update() {
        var selected = qs('input:checked', row);
        var index = choices.findIndex(function (choice) { return choice.contains(selected); });
        row.style.setProperty('--choice-index', Math.max(0, index));
      }
      qsa('input', row).forEach(function (input) { input.addEventListener('change', update); });
      update();
    });
  }
  function setupPizzaSizePreview() {
    var showcase = qs('.pizza-size-showcase');
    var stage = showcase && qs('.pizza-size-stage', showcase);
    if (!showcase || !stage) return;
    var cards = qsa('[data-pizza-size-preview]', showcase);
    function activate(card) {
      cards.forEach(function (entry) {
        var selected = entry === card;
        entry.classList.toggle('is-previewing', selected);
        entry.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      stage.dataset.size = card.dataset.pizzaSizePreview;
      qs('[data-pizza-size-label]', stage).textContent = card.dataset.pizzaSizeLabel;
    }
    cards.forEach(function (card) {
      card.addEventListener('click', function () { activate(card); });
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(card); }
      });
    });
    if (cards[0]) activate(cards[0]);
  }
  function setupPageMotion() {
    setupNavGlider();
    setupLineReveals();
    setupChoiceGliders();
    setupPizzaSizePreview();
    revealCategoryCards();
    playPageEntryTransition();
  }

  function renderPage() {
    if (page === 'home') renderHome();
    if (page === 'night-menu') renderNightMenu();
    if (page === 'night-category') renderNightCategory();
    if (page === 'day-menu') renderDayMenu();
    if (page === 'specials') renderSpecials();
    if (page === 'reservations') renderReservations();
  }

  function renderHome() {
    var status = openStatus();
    qs('#main-content').innerHTML = [
      '<section class="home-hero">',
        '<img class="hero-photo" src="' + DATA.photos.restaurant + '" alt="Ambiente acolhedor de restaurante" fetchpriority="high">',
        '<div class="container"><div class="hero-copy">',
          '<img class="hero-logo" src="assets/logo-golden-bier.png" alt="Golden Bier Restaurante">',
          '<span class="eyebrow">Marechal Cândido Rondon</span>',
          '<h1>Um lugar para <span>reunir quem importa.</span></h1>',
          '<p class="hero-lead">Tradição, pratos para compartilhar e um ambiente preparado para receber famílias e amigos.</p>',
          '<div class="hero-actions">',
            '<a class="button button-primary" href="menu-noite.html">Ver cardápio da noite</a>',
            '<a class="button button-outline" href="reservas.html">Solicitar reserva</a>',
          '</div>',
          '<div class="hero-status"><span>● ' + status.short + ' · ' + status.detail + '</span><span>Av. Maripá, 796 · Centro</span></div>',
        '</div></div>',
      '</section>',
      '<section class="section section-warm" id="historia"><div class="container story-grid">',
        '<div class="story-photo"><img src="' + DATA.photos.family + '" alt="Mesa preparada para uma refeição em família" loading="lazy"></div>',
        '<div class="story-copy"><span class="eyebrow">Nossa história</span><h2>Tradição servida à mesa desde 1990.</h2>',
          '<p>A Golden Bier faz parte de Marechal Cândido Rondon há décadas. É um restaurante para almoços, jantares, comemorações e aqueles encontros que não precisam de ocasião especial.</p>',
          '<p>O cardápio reúne carnes, peixes, massas, pizzas, porções, lanches e bebidas, com alternativas para dividir ou aproveitar individualmente.</p>',
          '<div class="fact-row"><div class="fact"><strong>1990</strong><span>início dessa história</span></div><div class="fact"><strong>200+</strong><span>opções e variações</span></div><div class="fact"><strong>Família</strong><span>no centro da experiência</span></div></div>',
        '</div>',
      '</div></section>',
      '<section class="section section-dark signature-section"><div class="container">',
        '<div class="section-head"><div><span class="eyebrow">Sabores da casa</span><h2>Três jeitos de reconhecer a Golden Bier.</h2></div><p>Pizza, porções e feijoada representam a mesa compartilhada que faz parte da história do restaurante.</p></div>',
        '<div class="feature-grid">',
          '<article class="feature-card signature-card signature-pizza"><img src="' + DATA.photos.pizza + '" alt="Pizza servida na Golden Bier" loading="lazy"><div class="feature-content"><span class="hand-note">Para dividir</span><h3>Pizza no centro</h3><p>Sabores para compartilhar e deixar todo mundo por perto.</p></div></article>',
          '<article class="feature-card signature-card signature-portions"><img src="' + DATA.photos.portions + '" alt="Porção servida para compartilhar" loading="lazy"><div class="feature-content"><span class="hand-note">Mesa cheia</span><h3>Porções da casa</h3><p>Petiscos, acompanhamentos e pratos que prolongam a conversa.</p></div></article>',
          '<article class="feature-card signature-card signature-feijoada"><img src="' + DATA.photos.lunch + '" alt="Feijoada servida no almoço" loading="lazy"><div class="feature-content"><span class="hand-note">Tradição</span><h3>Feijoada</h3><p>Comida de encontro, servida com o sabor de um almoço sem pressa.</p></div></article>',
        '</div>',
        '<aside class="music-note"><span class="music-note-mark" aria-hidden="true">♪</span><div><strong>Música ao vivo em noites selecionadas</strong><p>Quando houver atração, poderá ser cobrado couvert artístico de ' + money(DATA.restaurant.coverCharge) + ' por pessoa.</p></div></aside>',
      '</div></section>',
      '<section class="section" id="localizacao"><div class="container contact-grid">',
        '<div class="contact-panel"><span class="eyebrow">Localização</span><h2>Venha fazer parte da nossa mesa.</h2>',
          '<div class="contact-list"><a href="' + DATA.restaurant.mapUrl + '" target="_blank" rel="noopener">' + escapeHTML(DATA.restaurant.address) + '</a>',
            '<a href="https://wa.me/' + DATA.restaurant.whatsapp + '" target="_blank" rel="noopener">' + DATA.restaurant.phoneDisplay + '</a></div>',
          '<a class="button button-outline" href="' + DATA.restaurant.mapUrl + '" target="_blank" rel="noopener">Abrir no mapa</a>',
        '</div>',
        '<div class="contact-panel"><span class="eyebrow">Horários informados</span><h3>Quando estamos servindo</h3>',
          '<div class="hours"><div class="hours-row"><span>Segunda a sábado</span><strong>11h–13h30</strong></div><div class="hours-row"><span>Segunda a sábado</span><strong>17h30–23h30</strong></div><div class="hours-row"><span>Domingo</span><strong>Fechado</strong></div></div>',
          '<p class="small muted" style="margin-top:1rem">Em feriados e eventos, confirme o horário pelo WhatsApp.</p>',
        '</div>',
      '</div></section>'
    ].join('');
  }

  function priceRange(category) {
    var prices = [];
    category.items.forEach(function (item) {
      if (item.price != null) prices.push(Number(item.price));
      if (item.priceOptions) item.priceOptions.forEach(function (option) { prices.push(Number(option.price)); });
    });
    if (!prices.length) return 'Valores a confirmar';
    var min = Math.min.apply(Math, prices);
    var max = Math.max.apply(Math, prices);
    return min === max ? money(min) : money(min) + '–' + money(max);
  }
  function itemPriceLabel(item) {
    if (item.priceOptions && item.priceOptions.length) return 'A partir de ' + money(item.priceOptions[0].price);
    return money(item.price);
  }
  function categoryCards(categories) {
    return (categories || DATA.nightCategories).map(function (category) {
      return [
        '<article class="category-card" data-category-card="' + category.id + '">',
          '<a class="category-card-link" href="menu-categoria.html?categoria=' + encodeURIComponent(category.id) + '" aria-label="Ver pratos de ' + escapeHTML(category.name) + '">',
            '<img src="' + category.image + '" alt="" loading="lazy">',
            '<div class="category-card-body"><h3>' + escapeHTML(category.name) + '</h3><p>' + escapeHTML(category.description) + '</p>',
              '<div class="category-meta"><span>' + category.items.length + ' opções</span><span>' + priceRange(category) + '</span></div>',
              '<span class="category-action"><span>Ver pratos</span><span aria-hidden="true">→</span></span>',
            '</div>',
          '</a>',
        '</article>'
      ].join('');
    }).join('');
  }
  function itemConfigFields(item) {
    var config = [];
    config.push('<div class="field"><span class="field-label">Quantidade</span><div class="quantity-control"><button type="button" data-form-qty="-1" aria-label="Diminuir quantidade">−</button><input type="number" name="quantity" min="1" max="20" value="1" aria-label="Quantidade"><button type="button" data-form-qty="1" aria-label="Aumentar quantidade">+</button></div></div>');
    if (item.priceOptions) {
      config.push('<div class="field"><label for="size-' + item.id + '">Tamanho</label><select id="size-' + item.id + '" name="priceOption" required><option value="">Selecione o tamanho</option>' +
        item.priceOptions.map(function (option, index) { return '<option value="' + index + '">' + escapeHTML(option.label) + ' · ' + money(option.price) + '</option>'; }).join('') + '</select></div>');
      config.push('<div class="field"><label for="addon-' + item.id + '">Borda</label><select id="addon-' + item.id + '" name="addon">' +
        item.addons.map(function (addon, index) { return '<option value="' + index + '">' + escapeHTML(addon.label) + (addon.price ? ' · +' + money(addon.price) : '') + '</option>'; }).join('') + '</select></div>');
    }
    if (item.optionPrompt) {
      config.push('<div class="field"><label for="custom-' + item.id + '">' + escapeHTML(item.optionPrompt) + '</label><input id="custom-' + item.id + '" name="customOption" maxlength="120" placeholder="Informe sua escolha" required></div>');
    }
    config.push('<div class="field"><label for="note-' + item.id + '">Observação para este prato <span class="muted">(opcional)</span></label><input id="note-' + item.id + '" name="note" maxlength="240" placeholder="Ex.: sem batata palito, por favor."></div>');
    config.push('<div class="config-action"><button class="button button-primary button-full" type="submit">Adicionar ao carrinho</button></div>');
    return config.join('');
  }
  function menuItemMarkup(item) {
    var code = item.code ? escapeHTML(item.code) + ' · ' : '';
    var detail = item.description ? escapeHTML(item.description) : 'Escolha a quantidade e adicione uma observação, se desejar.';
    return [
      '<details class="menu-item" data-menu-item="' + item.id + '">',
        '<summary><span class="item-title"><strong>' + code + escapeHTML(item.name) + '</strong><small>' + detail + '</small></span>',
          '<span class="item-price ' + (item.price == null && !item.priceOptions ? 'confirm' : '') + '">' + itemPriceLabel(item) + '</span>',
          '<span class="expand-pill"><span class="when-closed">Ver opções</span><span class="when-open">Ocultar opções</span></span>',
        '</summary>',
        '<form class="item-config ' + (item.priceOptions ? 'pizza-config' : '') + '" data-add-form="' + item.id + '">' + itemConfigFields(item) + '</form>',
        '<p class="form-error" data-form-error hidden></p>',
      '</details>'
    ].join('');
  }
  function categoryListMarkup(category) {
    return [
      '<div class="menu-results-head" id="lista-pratos"><div><h2>' + escapeHTML(category.name) + '</h2><p>' + escapeHTML(category.serves || category.description) + '</p></div><span class="result-count">' + category.items.length + ' opções</span></div>',
      '<div class="menu-list">' + category.items.map(menuItemMarkup).join('') + '</div>'
    ].join('');
  }
  function isPizzaCategory(category) {
    return category && (category.id === 'pizzas-salgadas' || category.id === 'pizzas-doces');
  }
  function pizzaSizeMarkup(category) {
    var sample = category.items.filter(function (item) { return item.priceOptions && item.priceOptions.length; })[0];
    var sizes = sample ? sample.priceOptions : [];
    var paidBorder = sample && sample.addons ? sample.addons.filter(function (addon) { return Number(addon.price) > 0; })[0] : null;
    return [
      '<section class="pizza-size-showcase" aria-labelledby="pizza-size-title">',
        '<div class="pizza-size-heading"><span aria-hidden="true"></span><h2 id="pizza-size-title">Escolha o tamanho</h2><span aria-hidden="true"></span></div>',
        '<div class="pizza-size-grid">',
          sizes.map(function (option, index) {
            var parts = option.label.split('·').map(function (part) { return part.trim(); });
            return [
              '<article class="pizza-size-card pizza-size-' + (index + 1) + '" data-pizza-size-preview="' + (index + 1) + '" data-pizza-size-label="' + escapeHTML(parts[0] || option.label) + '" tabindex="0" role="button" aria-label="Visualizar proporção do tamanho ' + escapeHTML(parts[0] || option.label) + '" aria-pressed="false">',
                '<span class="pizza-size-slice" aria-hidden="true"></span>',
                '<div><h3>' + escapeHTML(parts[0] || option.label) + '</h3><p>' + escapeHTML(parts[1] || '') + '</p><small>' + escapeHTML(parts[2] || '') + '</small></div>',
                '<strong>' + money(option.price) + '</strong>',
              '</article>'
            ].join('');
          }).join(''),
        '</div>',
        (paidBorder ? '<p class="pizza-border-note">Borda recheada: acréscimo de <strong>' + money(paidBorder.price) + '</strong></p>' : ''),
        '<div class="pizza-size-stage" data-size="1" aria-live="polite"><span class="pizza-stage-pie" aria-hidden="true"></span><span class="pizza-stage-copy"><small>Prévia de tamanho</small><strong data-pizza-size-label>Brotinho</strong></span></div>',
      '</section>'
    ].join('');
  }
  function pizzaFlavorRowMarkup(item, index) {
    return [
      '<article class="pizza-flavor-row ' + (index % 2 === 0 ? 'is-red' : 'is-gold') + '">',
        '<span class="pizza-flavor-number">' + (index + 1) + '.</span>',
        '<div class="pizza-flavor-copy"><h3>' + escapeHTML(item.name) + '</h3><p>' + escapeHTML(item.description || 'Consulte os ingredientes deste sabor.') + '</p></div>',
        '<button class="pizza-flavor-add" type="button" data-configure-item="' + item.id + '" aria-label="Escolher tamanho e adicionar ' + escapeHTML(item.name) + '" aria-expanded="false">',
          '<small>Adicionar</small><span aria-hidden="true">+</span>',
        '</button>',
        '<div class="pizza-flavor-tray" data-pizza-tray><div class="pizza-flavor-tray-inner">',
          '<form class="item-config pizza-config pizza-inline-config" data-add-form="' + item.id + '">' + itemConfigFields(item) + '</form>',
          '<p class="form-error" data-form-error hidden></p>',
        '</div></div>',
      '</article>'
    ].join('');
  }
  function pizzaCategoryMarkup(category) {
    var middle = Math.ceil(category.items.length / 2);
    var columns = [category.items.slice(0, middle), category.items.slice(middle)];
    return [
      '<div class="pizza-menu-columns">',
        columns.map(function (items, columnIndex) {
          return '<div class="pizza-menu-column">' + items.map(function (item, itemIndex) {
            return pizzaFlavorRowMarkup(item, columnIndex === 0 ? itemIndex : middle + itemIndex);
          }).join('') + '</div>';
        }).join(''),
      '</div>',
      '<p class="pizza-menu-footnote"><span aria-hidden="true">❧</span> Selecione “Adicionar” para escolher tamanho, borda e quantidade. <span aria-hidden="true">❧</span></p>'
    ].join('');
  }
  function pizzaCategoryPageMarkup(category) {
    return [
      '<section class="pizza-menu-masthead">',
        '<img class="pizza-menu-photo" src="' + category.image + '" alt="Pizza servida no restaurante Golden Bier" fetchpriority="high">',
        '<div class="container pizza-menu-masthead-inner">',
          '<a class="category-back" href="menu-noite.html#categorias"><span class="category-back-icon" aria-hidden="true">←</span><span>Voltar às categorias</span></a>',
          '<div class="pizza-menu-heading">',
            '<div class="pizza-menu-title"><span class="eyebrow">' + escapeHTML(category.name) + '</span><h1><span aria-hidden="true">❧</span> Pizzas <span aria-hidden="true">❧</span></h1><p>' + escapeHTML(category.serves || category.description) + '</p></div>',
            pizzaSizeMarkup(category),
          '</div>',
        '</div>',
      '</section>',
      '<section class="menu-layout pizza-category-page"><div class="container">' + pizzaCategoryMarkup(category) + '</div></section>'
    ].join('');
  }
  function renderNightMenu() {
    qs('#main-content').innerHTML = [
      '<section class="menu-hero"><img src="' + DATA.photos.steak + '" alt="Prato servido no jantar" fetchpriority="high"><div class="container menu-hero-copy"><span class="eyebrow">Cardápio completo</span><h1>Menu da Noite</h1><p>Explore as categorias, abra um prato para ver as opções e monte seu pedido sem cadastro ou pagamento no site.</p></div></section>',
      '<section class="menu-layout"><div class="container">',
        '<div class="menu-tools"><div class="search-wrap"><label class="hidden" for="menu-search">Pesquisar no cardápio</label><input id="menu-search" type="search" placeholder="Busque por prato, ingrediente, categoria ou código" autocomplete="off">', icon('search'), '</div></div>',
        '<div class="category-block" id="categorias"><div class="category-heading"><div><span class="eyebrow">Escolha uma categoria</span><h2>Todas as opções da noite.</h2><p class="muted small">Clique em um card para abrir os pratos daquela categoria.</p></div></div>',
          '<div class="category-grid" id="category-grid">' + categoryCards() + '</div>',
        '</div>',
      '</div></section>'
    ].join('');
    renderMiniCart();
  }
  function renderNightCategory() {
    var category = DATA.nightCategories.filter(function (entry) { return entry.id === selectedCategoryId; })[0];
    if (!category) {
      qs('#main-content').innerHTML = '<section class="section"><div class="container empty-state"><h1>Categoria não encontrada</h1><a class="button button-outline" href="menu-noite.html">Voltar ao Menu da Noite</a></div></section>';
      return;
    }
    var pizzaCategory = isPizzaCategory(category);
    if (pizzaCategory) {
      qs('#main-content').innerHTML = pizzaCategoryPageMarkup(category);
      renderMiniCart();
      return;
    }
    qs('#main-content').innerHTML = [
      '<section class="menu-hero category-hero"><img src="' + category.image + '" alt="' + escapeHTML(category.name) + '" fetchpriority="high"><div class="container menu-hero-copy">',
        '<a class="category-back" href="menu-noite.html#categorias"><span class="category-back-icon" aria-hidden="true">←</span><span>Voltar para todas as categorias</span></a>',
        '<span class="eyebrow">Menu da Noite</span><h1>' + escapeHTML(category.name) + '</h1><p>' + escapeHTML(category.serves || category.description) + '</p>',
      '</div></section>',
      '<section class="menu-layout category-page"><div class="container">',
        '<div class="instruction"><span class="instruction-icon">i</span><span>Toque em <strong>“Ver opções”</strong> para escolher quantidade, tamanho, observações e adicionar o prato ao carrinho.</span></div>' + categoryListMarkup(category),
      '</div></section>'
    ].join('');
    renderMiniCart();
  }
  function searchMenu(term) {
    var query = normalize(term).trim();
    var categories = DATA.nightCategories.filter(function (category) {
      if (!query) return true;
      var categoryText = [category.name, category.description, category.serves].concat(category.items.map(function (item) {
        return [item.name, item.code, item.description].join(' ');
      })).join(' ');
      return normalize(categoryText).indexOf(query) !== -1;
    });
    var grid = qs('#category-grid');
    if (!grid) return;
    clearTimeout(searchAnimationTimer);
    grid.classList.add('is-filtering');
    searchAnimationTimer = setTimeout(function () {
      grid.innerHTML = categories.length ? categoryCards(categories) : '<div class="empty-state category-empty"><h3>Nenhuma categoria encontrada</h3><p>Tente buscar por outro prato, ingrediente ou categoria.</p></div>';
      grid.classList.remove('is-filtering');
      revealCategoryCards(grid);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 120);
  }

  function saoPauloWeekday() { return getTimeParts().day; }
  function dayMenuPhoto(index) {
    var photos = [DATA.photos.lunch, DATA.photos.chicken, DATA.photos.steak, DATA.photos.fish, DATA.photos.pasta, DATA.photos.picanha];
    return photos[index % photos.length];
  }
  function renderDayMenu() {
    var today = saoPauloWeekday();
    qs('#main-content').innerHTML = [
      '<section class="menu-hero"><img src="' + DATA.photos.lunch + '" alt="Almoço completo" fetchpriority="high"><div class="container menu-hero-copy"><span class="eyebrow">Almoço</span><h1>Menu do Dia</h1><p>Confira as opções de segunda a sábado e peça sua marmita diretamente pelo carrinho.</p></div></section>',
      '<section class="day-landing"><div class="container">',
        '<div class="section-head day-intro"><div><span class="eyebrow">Cardápio semanal</span><h2>Escolha o dia da sua marmita.</h2></div><p>Pratos, carnes, acompanhamentos e valores serão atualizados conforme as informações confirmadas pela Golden Bier.</p></div>',
        '<div class="weekday-menu-list">' + DATA.dayMenu.map(function (entry, index) {
          return [
            '<article class="weekday-menu-section ' + (entry.day === today ? 'is-today' : '') + '" id="dia-' + entry.day + '">',
              '<div class="weekday-photo"><img src="' + dayMenuPhoto(index) + '" alt="Imagem ilustrativa do cardápio de ' + escapeHTML(entry.label) + '" loading="lazy"><span>Imagem ilustrativa</span></div>',
              '<div class="weekday-copy">',
                '<div class="weekday-heading"><span class="eyebrow">' + escapeHTML(entry.label) + '</span>' + (entry.day === today ? '<span class="today-badge">Hoje</span>' : '') + '</div>',
                '<h2>Cardápio de ' + escapeHTML(entry.label.toLowerCase()) + '</h2>',
                '<p class="weekday-description">' + escapeHTML(entry.description) + '</p>',
                '<div class="weekday-menu-details"><dl>',
                  '<div><dt>Prato principal</dt><dd>' + escapeHTML(entry.dish) + '</dd></div>',
                  '<div><dt>Tipo de carne</dt><dd>' + escapeHTML(entry.meat) + '</dd></div>',
                  '<div><dt>Acompanhamentos</dt><dd>' + escapeHTML(entry.sides) + '</dd></div>',
                  '<div><dt>Valor</dt><dd>' + (entry.price == null ? 'A confirmar' : money(entry.price)) + '</dd></div>',
                '</dl></div>',
                '<div class="weekday-order-action"><button class="button button-primary" type="button" data-add-daily="' + entry.day + '">Pedir Marmita</button></div>',
              '</div>',
            '</article>'
          ].join('');
        }).join('') + '</div>',
      '</div></section>'
    ].join('');
    renderMiniCart();
  }

  function renderSpecials() {
    qs('#main-content').innerHTML = [
      '<section class="menu-hero"><img src="' + DATA.photos.portions + '" alt="Especial servido pela casa" fetchpriority="high"><div class="container menu-hero-copy"><span class="eyebrow">Edições ocasionais</span><h1>Especiais</h1><p>Pastéis, caldo de cana e outras novidades que aparecem em datas selecionadas.</p></div></section>',
      '<section class="section"><div class="container"><div class="section-head"><div><span class="eyebrow">Por tempo limitado</span><h2>Novidades fora do cardápio fixo.</h2></div><p>Disponibilidade e valores são sempre confirmados pelo WhatsApp para evitar informações desatualizadas.</p></div>',
        '<div class="special-grid">' + DATA.specials.map(function (special) {
          return '<article class="special-card"><img src="' + special.image + '" alt="" loading="lazy"><div class="special-card-content"><h2>' + escapeHTML(special.name) + '</h2><p class="muted">' + escapeHTML(special.description) + '</p><button class="button button-primary" type="button" data-add-special="' + special.id + '">Adicionar solicitação</button></div></article>';
        }).join('') + '</div>',
      '</div></section>'
    ].join('');
    renderMiniCart();
  }

  function todayISO() {
    var now = new Date();
    var formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
    return formatter.format(now);
  }
  function reservationItemsMarkup() {
    if (!cart.items.length) return '<div class="empty-state"><p>Nenhum pedido foi levado para a reserva.</p><a class="button button-outline" href="menu-noite.html">Escolher pratos</a></div>';
    return '<div class="summary-items">' + cart.items.map(function (item) {
      return '<div class="summary-item"><span>' + item.qty + '× ' + escapeHTML(item.name) + (item.option ? '<br><small class="muted">' + escapeHTML(item.option) + '</small>' : '') + '</span><strong>' + (item.unitPrice == null ? 'A confirmar' : money(item.unitPrice * item.qty)) + '</strong></div>';
    }).join('') + '</div>';
  }
  function renderReservations() {
    qs('#main-content').innerHTML = [
      '<section class="menu-hero"><img src="' + DATA.photos.restaurant + '" alt="Mesa de restaurante preparada" fetchpriority="high"><div class="container menu-hero-copy"><span class="eyebrow">Solicitação pelo WhatsApp</span><h1>Reservas</h1><p>Reserve uma mesa, marmitas ou pedidos da noite. Nenhuma reserva é confirmada sem a resposta da equipe.</p></div></section>',
      '<section class="reservation-wrap"><div class="container reservation-grid">',
        '<form class="form-panel" id="reservation-form" novalidate><span class="eyebrow">Dados da solicitação</span><h2 class="serif" style="font-size:3rem">Quando você pretende vir?</h2>',
          '<div class="field field-full"><span class="field-label">Tipo de reserva</span><div class="choice-row">',
            '<label class="choice-card"><input type="radio" name="reservationType" value="Mesa" checked><span>Reserva de mesa</span></label>',
            '<label class="choice-card"><input type="radio" name="reservationType" value="Marmita"><span>Reserva de marmita</span></label>',
            '<label class="choice-card"><input type="radio" name="reservationType" value="Pedido da noite"><span>Pedido da noite</span></label>',
          '</div></div>',
          '<div class="form-grid" style="margin-top:1rem">',
            '<div class="field"><label for="reservation-date">Data</label><input id="reservation-date" name="date" type="date" min="' + todayISO() + '" required></div>',
            '<div class="field"><label for="reservation-time">Horário</label><input id="reservation-time" name="time" type="time" required></div>',
            '<div class="field"><label for="reservation-people">Quantidade de pessoas ou unidades</label><input id="reservation-people" name="people" type="number" min="1" max="100" required></div>',
            '<div class="field"><label for="reservation-name">Nome para identificar a reserva</label><input id="reservation-name" name="name" maxlength="80" autocomplete="name" placeholder="Será usado somente na mensagem"></div>',
            '<div class="field field-full"><label for="reservation-note">Observações gerais</label><textarea id="reservation-note" name="note" maxlength="400" placeholder="Ex.: mesa próxima ao espaço infantil."></textarea></div>',
          '</div>',
          '<p class="small muted">Essas informações não são enviadas para um banco de dados. Elas são usadas apenas para montar a mensagem que você decidir enviar pelo WhatsApp.</p>',
          '<p class="form-error" id="reservation-error" hidden></p>',
          '<button class="button button-primary button-full" type="submit">Revisar e enviar pelo WhatsApp</button>',
        '</form>',
        '<aside class="summary-panel"><div class="reservation-photo"><img src="' + DATA.photos.family + '" alt="Mesa preparada para receber pessoas" loading="lazy"><span class="reservation-ring-mark" aria-hidden="true"></span></div><span class="eyebrow">Pedidos incluídos</span><h2 class="serif" style="font-size:2.5rem">Resumo</h2><div id="reservation-items">' + reservationItemsMarkup() + '</div>',
          '<div class="cart-total"><span>Subtotal estimado</span><strong>' + cartSubtotalLabel() + '</strong></div><p class="small muted">Entrega, taxas, disponibilidade e valor final são confirmados pela equipe.</p></aside>',
      '</div></section>'
    ].join('');
    renderMiniCart();
  }

  function getDataItem(id) {
    return allItems.filter(function (item) { return item.id === id; })[0] || null;
  }
  function itemCurrentPrice(item, optionLabel, addonLabel) {
    if (!item) return null;
    if (!item.priceOptions) return item.price == null ? null : Number(item.price);
    var option = item.priceOptions.filter(function (entry) { return entry.label === optionLabel; })[0];
    var addon = (item.addons || []).filter(function (entry) { return entry.label === addonLabel; })[0];
    if (!option) return null;
    return Number(option.price) + (addon ? Number(addon.price) : 0);
  }
  function cartCount() { return cart.items.reduce(function (total, item) { return total + Number(item.qty || 0); }, 0); }
  function cartSubtotal() {
    return cart.items.reduce(function (total, item) {
      return total + (item.unitPrice == null ? 0 : Number(item.unitPrice) * Number(item.qty));
    }, 0);
  }
  function cartSubtotalLabel() {
    var total = cartSubtotal();
    var hasUnpriced = cart.items.some(function (item) { return item.unitPrice == null; });
    if (!hasUnpriced) return money(total);
    return total > 0 ? money(total) + ' + itens a confirmar' : 'A confirmar';
  }
  function saveCart(deferUI) {
    cart.items = cart.items.filter(function (item) { return item.qty > 0; });
    saveJSON(STORAGE.cart, cart);
    if (!deferUI) updateCartUI();
  }
  function animateItemToCart(payload, origin, done) {
    var target = qs('.site-header [data-open-cart]');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!origin || !target || reducedMotion || !Element.prototype.animate) { done(); return; }
    var start = origin.getBoundingClientRect();
    var finish = target.getBoundingClientRect();
    var token = document.createElement('div');
    var isPizza = normalize(payload.category + ' ' + payload.name).indexOf('pizza') !== -1;
    token.className = 'cart-journey ' + (isPizza ? 'is-pizza' : 'is-dish');
    token.setAttribute('aria-hidden', 'true');
    token.innerHTML = '<span class="cart-journey-token"></span><strong class="cart-journey-name">' + escapeHTML(payload.name) + '</strong>';
    document.body.appendChild(token);
    var startX = start.left + start.width / 2 - 28;
    var startY = start.top + start.height / 2 - 28;
    var centerX = window.innerWidth / 2 - 28;
    var centerY = window.innerHeight / 2 - 28;
    var finishX = finish.left + finish.width / 2 - 16;
    var finishY = finish.top + finish.height / 2 - 16;
    var finished = false;
    function complete() {
      if (finished) return;
      finished = true;
      token.remove();
      target.classList.add('cart-arrival');
      setTimeout(function () { target.classList.remove('cart-arrival'); }, 520);
      done();
    }
    token.style.transform = 'translate3d(' + startX + 'px,' + startY + 'px,0)';
    token.animate([
      { transform: 'translate3d(' + startX + 'px,' + startY + 'px,0) scale(.72)', opacity: .35 },
      { transform: 'translate3d(' + centerX + 'px,' + centerY + 'px,0) scale(1)', opacity: 1 }
    ], { duration: 440, easing: 'cubic-bezier(.22,.8,.28,1)', fill: 'forwards' }).finished.then(function () {
      token.classList.add('is-staging');
      return token.animate([
        { transform: 'translate3d(' + centerX + 'px,' + centerY + 'px,0) scale(1) rotate(0deg)' },
        { transform: 'translate3d(' + centerX + 'px,' + centerY + 'px,0) scale(1.18) rotate(-8deg)', offset: .38 },
        { transform: 'translate3d(' + centerX + 'px,' + centerY + 'px,0) scale(1.04) rotate(5deg)', offset: .72 },
        { transform: 'translate3d(' + centerX + 'px,' + centerY + 'px,0) scale(1) rotate(0deg)' }
      ], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }).finished;
    }).then(function () {
      token.classList.remove('is-staging');
      return token.animate([
        { transform: 'translate3d(' + centerX + 'px,' + centerY + 'px,0) scale(1)', opacity: 1 },
        { transform: 'translate3d(' + finishX + 'px,' + finishY + 'px,0) scale(.3)', opacity: .25 }
      ], { duration: 460, easing: 'cubic-bezier(.62,0,.8,.35)', fill: 'forwards' }).finished;
    }).then(complete).catch(complete);
    setTimeout(complete, 1900);
  }
  function addToCart(payload, origin) {
    var key = [payload.itemId, payload.option || '', payload.addon || '', payload.customOption || ''].join('|');
    var existing = cart.items.filter(function (item) { return item.key === key; })[0];
    if (existing) {
      existing.qty += payload.qty;
      if (payload.note) existing.note = payload.note;
    } else {
      payload.key = key;
      payload.addedAt = Date.now();
      cart.items.push(payload);
    }
    saveCart(true);
    animateItemToCart(payload, origin, function () {
      updateCartUI();
      showToast(payload.name + ' foi adicionado ao carrinho.');
    });
  }
  function addMenuItem(form, origin) {
    var item = getDataItem(form.dataset.addForm);
    if (!item) return;
    var error = qs('[data-form-error]', form.parentElement);
    var quantity = Math.max(1, Math.min(20, Number(form.elements.quantity.value || 1)));
    var option = '';
    var addon = '';
    var price = item.price == null ? null : Number(item.price);
    if (item.priceOptions) {
      if (form.elements.priceOption.value === '') {
        error.textContent = 'Escolha o tamanho antes de adicionar.';
        error.hidden = false;
        form.elements.priceOption.focus();
        return;
      }
      var selectedOption = item.priceOptions[Number(form.elements.priceOption.value)];
      var selectedAddon = item.addons[Number(form.elements.addon.value)];
      option = selectedOption.label;
      addon = selectedAddon.label;
      price = Number(selectedOption.price) + Number(selectedAddon.price);
    }
    var customOption = form.elements.customOption ? form.elements.customOption.value.trim() : '';
    if (item.optionPrompt && !customOption) {
      error.textContent = 'Informe a opção ou o sabor desejado.';
      error.hidden = false;
      form.elements.customOption.focus();
      return;
    }
    error.hidden = true;
    addToCart({
      itemId: item.id, name: item.name, category: item.categoryName, qty: quantity,
      unitPrice: price, priceSnapshot: price, option: option, addon: addon,
      customOption: customOption, note: form.elements.note.value.trim()
    }, origin || qs('[type="submit"]', form));
    form.reset();
    form.elements.quantity.value = 1;
    var details = form.closest('details');
    if (details) details.open = false;
    var pizzaRow = form.closest('.pizza-flavor-row');
    if (pizzaRow) {
      pizzaRow.classList.remove('is-open');
      var pizzaToggle = qs('[data-configure-item]', pizzaRow);
      if (pizzaToggle) pizzaToggle.setAttribute('aria-expanded', 'false');
    }
    if (form.closest('#site-modal')) closeModal();
  }
  function openItemConfigurator(itemId) {
    var item = getDataItem(itemId);
    if (!item || !item.priceOptions) return;
    openModal({
      title: item.name,
      body: [
        '<div class="pizza-configurator">',
          '<p class="pizza-configurator-description">' + escapeHTML(item.description || 'Escolha como deseja sua pizza.') + '</p>',
          '<form class="item-config pizza-config modal-pizza-config" data-add-form="' + item.id + '">' + itemConfigFields(item) + '</form>',
          '<p class="form-error" data-form-error hidden></p>',
        '</div>'
      ].join(''),
      actions: [
        { label: 'Cancelar', className: 'button-quiet', action: closeModal }
      ]
    });
  }
  function togglePizzaTray(row, button) {
    var willOpen = !row.classList.contains('is-open');
    qsa('.pizza-flavor-row.is-open').forEach(function (openRow) {
      if (openRow === row) return;
      openRow.classList.remove('is-open');
      var openButton = qs('[data-configure-item]', openRow);
      if (openButton) openButton.setAttribute('aria-expanded', 'false');
    });
    row.classList.toggle('is-open', willOpen);
    button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    if (willOpen) {
      window.setTimeout(function () {
        var firstField = qs('select, input', row);
        if (firstField) firstField.focus({ preventScroll: true });
      }, 280);
    }
  }
  function addDaily(day, origin) {
    var entry = DATA.dayMenu.filter(function (item) { return item.day === Number(day); })[0];
    if (!entry) return;
    addToCart({ itemId: 'daily-' + entry.day, name: entry.title, category: 'Menu do Dia', qty: 1, unitPrice: null, priceSnapshot: null, option: entry.label, addon: '', customOption: '', note: '' }, origin);
  }
  function addSpecial(id, origin) {
    var special = DATA.specials.filter(function (item) { return item.id === id; })[0];
    if (!special) return;
    addToCart({ itemId: special.id, name: special.name, category: 'Especiais', qty: 1, unitPrice: null, priceSnapshot: null, option: 'Disponibilidade a confirmar', addon: '', customOption: '', note: '' }, origin);
  }
  function updateCartUI() {
    var count = cartCount();
    qsa('[data-cart-count]').forEach(function (badge) {
      badge.textContent = count;
      badge.hidden = count === 0;
    });
    renderMiniCart();
    if (qs('#cart-drawer') && qs('#cart-drawer').classList.contains('is-open')) renderCart();
    if (page === 'reservations' && qs('#reservation-items')) {
      qs('#reservation-items').innerHTML = reservationItemsMarkup();
    }
  }
  function renderMiniCart() {
    var old = qs('.mini-cart');
    if (old) old.remove();
    var count = cartCount();
    if (!count || ['night-menu', 'night-category', 'day-menu', 'specials'].indexOf(page) === -1) return;
    var bar = document.createElement('div');
    bar.className = 'mini-cart';
    bar.innerHTML = '<div class="mini-cart-info"><strong>' + count + ' ' + (count === 1 ? 'item' : 'itens') + '</strong><span>Subtotal estimado · ' + cartSubtotalLabel() + '</span></div><button class="button button-primary" type="button" data-open-cart>Ver carrinho</button>';
    document.body.appendChild(bar);
  }
  function quantityMarkup(item) {
    return '<div class="quantity-control"><button type="button" data-cart-qty="-1" data-key="' + escapeHTML(item.key) + '" aria-label="Diminuir">−</button><input type="number" value="' + item.qty + '" readonly aria-label="Quantidade de ' + escapeHTML(item.name) + '"><button type="button" data-cart-qty="1" data-key="' + escapeHTML(item.key) + '" aria-label="Aumentar">+</button></div>';
  }
  function renderCart() {
    var body = qs('#cart-body');
    var footer = qs('#cart-footer');
    var previous = loadJSON(STORAGE.previous, null);
    if (!cart.items.length) {
      body.innerHTML = '<div class="cart-empty"><div><h3>Seu carrinho está vazio</h3><p>Escolha um prato e toque em “Ver opções”.</p>' + (previous ? '<button class="button button-outline" type="button" data-repeat-previous>Repetir pedido anterior</button>' : '<a class="button button-outline" href="menu-noite.html">Ver cardápio</a>') + '</div></div>';
      footer.innerHTML = '';
      return;
    }
    body.innerHTML = [
      '<div class="cart-list">' + cart.items.map(function (item) {
        var meta = [item.category, item.option, item.addon && item.addon !== 'Sem borda recheada' ? item.addon : '', item.customOption].filter(Boolean).join(' · ');
        return '<article class="cart-item ' + (item.unavailable ? 'is-unavailable' : '') + '"><div class="cart-item-head"><div><h3>' + escapeHTML(item.name) + (item.unavailable ? ' · Indisponível' : '') + '</h3><div class="cart-item-meta">' + escapeHTML(meta) + '</div></div><strong>' + (item.unitPrice == null ? 'A confirmar' : money(item.unitPrice * item.qty)) + '</strong></div>' +
          '<div class="cart-item-actions">' + quantityMarkup(item) + '<button class="text-button" type="button" data-remove-item="' + escapeHTML(item.key) + '">Remover</button></div>' +
          '<div class="field cart-note"><label for="cart-note-' + encodeURIComponent(item.key) + '">Observação deste item</label><textarea id="cart-note-' + encodeURIComponent(item.key) + '" maxlength="240" data-item-note="' + escapeHTML(item.key) + '" placeholder="Observação específica">' + escapeHTML(item.note || '') + '</textarea></div></article>';
      }).join('') + '</div>',
      '<div class="cart-suggestions"><a href="menu-noite.html?categoria=bebidas">Escolher bebida</a><a href="menu-noite.html?categoria=sobremesas">Escolher sobremesa</a></div>',
      previous ? '<div class="previous-order"><strong>Pedido anterior disponível</strong><p class="small muted">Os preços serão recalculados com os valores atuais.</p><button class="button button-quiet button-full" type="button" data-repeat-previous>Adicionar pedido anterior</button></div>' : '',
      '<div class="field"><label for="general-note">Observação geral do pedido</label><textarea id="general-note" maxlength="400" data-general-note placeholder="Ex.: enviar talheres descartáveis.">' + escapeHTML(cart.generalNote || '') + '</textarea></div>'
    ].join('');
    footer.innerHTML = [
      '<div class="cart-total"><span>Subtotal estimado</span><strong>' + cartSubtotalLabel() + '</strong></div>',
      '<div class="field"><span class="field-label">Como você prefere?</span><div class="choice-row">',
        ['retirada', 'entrega', 'reserva'].map(function (choice) {
          var labels = { retirada: 'Retirada', entrega: 'Entrega', reserva: 'Reserva' };
          return '<label class="choice-card"><input type="radio" name="fulfillment" value="' + choice + '"' + (cart.fulfillment === choice ? ' checked' : '') + '><span>' + labels[choice] + '</span></label>';
        }).join(''),
      '</div></div>',
      '<div class="delivery-fields ' + (cart.fulfillment === 'entrega' ? '' : 'hidden') + '" data-delivery-fields><div class="field"><label for="delivery-address">Endereço temporário para entrega</label><textarea id="delivery-address" maxlength="260" data-delivery-address placeholder="Rua, número, bairro e referência">' + escapeHTML(sessionStorage.getItem('golden-bier-delivery-address') || '') + '</textarea><span class="small muted">O endereço não é salvo no histórico e é apagado após a confirmação.</span></div></div>',
      '<div class="cart-actions"><button class="button button-primary button-full" type="button" data-finish-cart>' + (cart.fulfillment === 'reserva' ? 'Continuar para reservas' : 'Revisar pedido') + '</button>',
        '<button class="button button-quiet button-full" type="button" data-copy-cart>Copiar pedido</button>',
        '<button class="button button-danger button-full" type="button" data-clear-cart>Limpar carrinho</button></div>'
    ].join('');
  }
  function removeCartItem(key) {
    var index = cart.items.findIndex(function (item) { return item.key === key; });
    if (index < 0) return;
    removedItem = { item: cart.items[index], index: index };
    cart.items.splice(index, 1);
    saveCart();
    showToast('Item removido do carrinho.', 'Desfazer', function () {
      if (!removedItem) return;
      cart.items.splice(removedItem.index, 0, removedItem.item);
      removedItem = null;
      saveCart();
    });
  }
  function clearCart() {
    cart = { items: [], generalNote: '', fulfillment: 'retirada' };
    sessionStorage.removeItem('golden-bier-delivery-address');
    saveCart();
  }
  function repeatPrevious() {
    var previous = loadJSON(STORAGE.previous, null);
    if (!previous || !previous.items) return;
    var added = 0;
    previous.items.forEach(function (saved) {
      var item = getDataItem(saved.itemId);
      if (!item) return;
      var price = itemCurrentPrice(item, saved.option, saved.addon);
      addToCart({
        itemId: item.id, name: item.name, category: item.categoryName, qty: saved.qty,
        unitPrice: price, priceSnapshot: price, option: saved.option || '', addon: saved.addon || '',
        customOption: saved.customOption || '', note: ''
      });
      added += 1;
    });
    if (!added) showToast('Os itens do pedido anterior não estão mais disponíveis.');
  }
  function reconcilePrices() {
    var changes = [];
    cart.items.forEach(function (cartItem) {
      var source = getDataItem(cartItem.itemId);
      if (!source) {
        if (cartItem.category !== 'Menu do Dia' && cartItem.category !== 'Especiais') {
          cartItem.unavailable = true;
          changes.push(cartItem.name + ': item indisponível');
        }
        return;
      }
      cartItem.unavailable = false;
      var current = itemCurrentPrice(source, cartItem.option, cartItem.addon);
      if (current !== cartItem.unitPrice) {
        changes.push(cartItem.name + ': ' + money(cartItem.unitPrice) + ' → ' + money(current));
        cartItem.unitPrice = current;
      }
    });
    if (changes.length) {
      saveCart();
      setTimeout(function () { showToast('Valores atualizados: ' + changes.slice(0, 2).join(' · ')); }, 700);
    }
  }

  function cartMessage() {
    var labels = { retirada: 'RETIRADA', entrega: 'ENTREGA', reserva: 'RESERVA' };
    var lines = ['Olá, Golden Bier! Gostaria de solicitar um pedido.', '', 'TIPO: ' + labels[cart.fulfillment], '', 'PEDIDO:'];
    cart.items.forEach(function (item, index) {
      lines.push((index + 1) + '. ' + item.qty + 'x ' + item.name);
      if (item.option) lines.push('   Opção: ' + item.option);
      if (item.addon && item.addon !== 'Sem borda recheada') lines.push('   Borda/complemento: ' + item.addon);
      if (item.customOption) lines.push('   Escolha: ' + item.customOption);
      if (item.note) lines.push('   Observação: ' + item.note);
      lines.push('   Valor estimado: ' + (item.unitPrice == null ? 'a confirmar' : money(item.unitPrice * item.qty)));
    });
    lines.push('', 'SUBTOTAL ESTIMADO: ' + cartSubtotalLabel());
    if (cart.fulfillment === 'entrega') lines.push('ENDEREÇO PARA ENTREGA: ' + (sessionStorage.getItem('golden-bier-delivery-address') || ''));
    if (cart.generalNote) lines.push('OBSERVAÇÃO GERAL: ' + cart.generalNote);
    lines.push('', 'Entendo que disponibilidade, entrega, taxas e valor final serão confirmados pela equipe no WhatsApp.');
    return lines.join('\n');
  }
  function validateCart() {
    if (!cart.items.length) return 'Adicione pelo menos um item ao carrinho.';
    if (cart.items.some(function (item) { return item.unavailable; })) return 'Remova os itens marcados como indisponíveis antes de continuar.';
    if (cart.fulfillment === 'entrega') {
      var address = (sessionStorage.getItem('golden-bier-delivery-address') || '').trim();
      if (address.length < 8) return 'Informe o endereço completo para entrega.';
    }
    return '';
  }
  function cartSummaryHTML() {
    return '<div class="summary-items">' + cart.items.map(function (item) {
      return '<div class="summary-item"><span>' + item.qty + '× ' + escapeHTML(item.name) + '</span><strong>' + (item.unitPrice == null ? 'A confirmar' : money(item.unitPrice * item.qty)) + '</strong></div>';
    }).join('') + '</div><div class="cart-total"><span>Subtotal estimado</span><strong>' + cartSubtotalLabel() + '</strong></div>';
  }
  function reviewCart() {
    if (cart.fulfillment === 'reserva') {
      window.location.href = 'reservas.html';
      return;
    }
    var error = validateCart();
    if (error) { showToast(error); return; }
    openModal({
      title: 'Revise antes de continuar',
      body: cartSummaryHTML() + '<p class="small muted">O pedido ainda não foi enviado. No WhatsApp, você deverá tocar em enviar e aguardar a confirmação da equipe.</p>',
      actions: [
        { label: 'Ir para o WhatsApp', className: 'button-primary', action: function () { closeModal(); openWhatsApp(cartMessage(), 'pedido'); } },
        { label: 'Copiar pedido', className: 'button-outline', action: function () { copyText(cartMessage()); } },
        { label: 'Voltar ao carrinho', className: 'button-quiet', action: closeModal }
      ]
    });
  }
  function reservationMessage(form) {
    var type = form.elements.reservationType.value;
    var lines = ['Olá, Golden Bier! Gostaria de solicitar uma reserva.', '', 'TIPO: ' + type.toUpperCase(), 'DATA: ' + form.elements.date.value.split('-').reverse().join('/'), 'HORÁRIO: ' + form.elements.time.value, 'QUANTIDADE: ' + form.elements.people.value];
    if (form.elements.name.value.trim()) lines.push('NOME PARA IDENTIFICAÇÃO: ' + form.elements.name.value.trim());
    if (cart.items.length) {
      lines.push('', 'PEDIDOS INCLUÍDOS:');
      cart.items.forEach(function (item, index) {
        lines.push((index + 1) + '. ' + item.qty + 'x ' + item.name + (item.option ? ' · ' + item.option : ''));
        if (item.addon && item.addon !== 'Sem borda recheada') lines.push('   Borda/complemento: ' + item.addon);
        if (item.customOption) lines.push('   Escolha: ' + item.customOption);
        if (item.note) lines.push('   Observação: ' + item.note);
      });
      lines.push('SUBTOTAL ESTIMADO: ' + cartSubtotalLabel());
    }
    if (cart.generalNote) lines.push('OBSERVAÇÃO GERAL DO PEDIDO: ' + cart.generalNote);
    if (form.elements.note.value.trim()) lines.push('OBSERVAÇÕES: ' + form.elements.note.value.trim());
    lines.push('', 'Sei que esta é uma solicitação e aguardarei a confirmação da equipe pelo WhatsApp.');
    return lines.join('\n');
  }
  function validReservationTime(dateValue, timeValue) {
    if (!dateValue || !timeValue) return false;
    var date = new Date(dateValue + 'T12:00:00');
    var day = date.getDay();
    var slots = DATA.restaurant.schedule[day] || [];
    var minutes = toMinutes(timeValue);
    return slots.some(function (slot) { return minutes >= toMinutes(slot[0]) && minutes < toMinutes(slot[1]); });
  }
  function validateReservation(form) {
    var type = form.elements.reservationType.value;
    if (!form.elements.date.value) return 'Escolha a data da reserva.';
    if (form.elements.date.value < todayISO()) return 'A data da reserva não pode estar no passado.';
    if (!form.elements.time.value) return 'Escolha o horário da reserva.';
    if (!validReservationTime(form.elements.date.value, form.elements.time.value)) return 'Escolha um horário dentro do funcionamento informado.';
    if (!form.elements.people.value || Number(form.elements.people.value) < 1) return 'Informe a quantidade de pessoas ou unidades.';
    if ((type === 'Marmita' || type === 'Pedido da noite') && !cart.items.length) return 'Escolha pelo menos um pedido antes de solicitar esta reserva.';
    return '';
  }
  function reviewReservation(form) {
    var error = validateReservation(form);
    var errorNode = qs('#reservation-error');
    if (error) {
      errorNode.textContent = error;
      errorNode.hidden = false;
      return;
    }
    errorNode.hidden = true;
    var message = reservationMessage(form);
    openModal({
      title: 'Confira sua solicitação',
      body: '<div class="reservation-confirmation-mark" aria-hidden="true"><span></span></div><p><strong>' + escapeHTML(form.elements.reservationType.value) + '</strong> para <strong>' + escapeHTML(form.elements.date.value.split('-').reverse().join('/')) + '</strong> às <strong>' + escapeHTML(form.elements.time.value) + '</strong>.</p>' + reservationItemsMarkup() + '<p class="small muted">A reserva só existe depois que a equipe responder confirmando.</p>',
      actions: [
        { label: 'Ir para o WhatsApp', className: 'button-primary', action: function () { closeModal(); openWhatsApp(message, 'reserva'); } },
        { label: 'Copiar solicitação', className: 'button-outline', action: function () { copyText(message); } },
        { label: 'Continuar editando', className: 'button-quiet', action: closeModal }
      ]
    });
  }

  function openWhatsApp(message, kind) {
    saveJSON(STORAGE.pending, { kind: kind, openedAt: Date.now() });
    pendingPromptShown = false;
    var url = 'https://wa.me/' + DATA.restaurant.whatsapp + '?text=' + encodeURIComponent(message);
    var opened = window.open(url, '_blank');
    if (opened) opened.opener = null;
    else window.location.href = url;
    setTimeout(checkPendingWhatsApp, 1800);
  }
  function checkPendingWhatsApp() {
    var pending = loadJSON(STORAGE.pending, null);
    if (!pending || pendingPromptShown || Date.now() - pending.openedAt < 1200) return;
    pendingPromptShown = true;
    openModal({
      title: 'Você enviou a mensagem?',
      body: '<p>O site não consegue verificar o envio no WhatsApp. Confirme o que aconteceu para manter seu carrinho correto.</p>',
      actions: [
        { label: 'Sim, enviei', className: 'button-primary', action: confirmSent },
        { label: 'Não enviei, continuar editando', className: 'button-outline', action: function () { localStorage.removeItem(STORAGE.pending); pendingPromptShown = false; closeModal(); } },
        { label: 'Descartar carrinho', className: 'button-danger', action: confirmDiscardAfterWhatsApp }
      ]
    });
  }
  function confirmSent() {
    var previousItems = cart.items.map(function (item) {
      return { itemId: item.itemId, qty: item.qty, option: item.option || '', addon: item.addon || '', customOption: item.customOption || '' };
    });
    if (previousItems.length) saveJSON(STORAGE.previous, { savedAt: Date.now(), items: previousItems });
    localStorage.removeItem(STORAGE.pending);
    clearCart();
    pendingPromptShown = false;
    closeModal();
    showToast('Carrinho encerrado. O pedido anterior ficou disponível neste aparelho.');
  }
  function confirmDiscardAfterWhatsApp() {
    openModal({
      title: 'Descartar o carrinho?',
      body: '<p>Os itens atuais serão removidos. Essa ação não cancela nenhuma mensagem já enviada no WhatsApp.</p>',
      actions: [
        { label: 'Descartar carrinho', className: 'button-danger', action: function () { localStorage.removeItem(STORAGE.pending); clearCart(); pendingPromptShown = false; closeModal(); } },
        { label: 'Cancelar', className: 'button-quiet', action: closeModal }
      ]
    });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { showToast('Mensagem copiada.'); });
    } else {
      var field = document.createElement('textarea');
      field.value = text;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
      showToast('Mensagem copiada.');
    }
  }

  function openModal(config) {
    modalCallbacks = {};
    var actions = (config.actions || []).map(function (action, index) {
      var id = 'modal-action-' + index;
      modalCallbacks[id] = action.action;
      return '<button id="' + id + '" class="button ' + (action.className || 'button-quiet') + ' button-full" type="button" data-modal-action="' + id + '">' + escapeHTML(action.label) + '</button>';
    }).join('');
    qs('#modal-card').innerHTML = '<h2>' + escapeHTML(config.title) + '</h2><div>' + config.body + '</div><div class="modal-actions">' + actions + '</div>';
    qs('#site-modal').classList.add('is-open');
    qs('#site-modal').setAttribute('aria-hidden', 'false');
    setTimeout(function () { var first = qs('[data-modal-action]', qs('#site-modal')); if (first) first.focus(); }, 20);
  }
  function closeModal() {
    qs('#site-modal').classList.remove('is-open');
    qs('#site-modal').setAttribute('aria-hidden', 'true');
    modalCallbacks = {};
  }
  function showToast(message, actionLabel, callback) {
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<span>' + escapeHTML(message) + '</span>' + (actionLabel ? '<button type="button">' + escapeHTML(actionLabel) + '</button>' : '');
    if (actionLabel) qs('button', toast).addEventListener('click', function () { callback(); toast.remove(); });
    qs('#toast-region').appendChild(toast);
    setTimeout(function () { if (toast.isConnected) toast.remove(); }, actionLabel ? 7000 : 4200);
  }
  function openDrawer(id) {
    closeDrawers();
    activeElementBeforeDrawer = document.activeElement;
    qs('[data-overlay]').classList.add('is-open');
    var drawer = qs(id);
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    if (id === '#cart-drawer') renderCart();
    setTimeout(function () { var close = qs('[data-close-drawers]', drawer); if (close) close.focus(); }, 20);
  }
  function closeDrawers() {
    qsa('.side-drawer').forEach(function (drawer) { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); });
    var overlay = qs('[data-overlay]');
    if (overlay) overlay.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    if (activeElementBeforeDrawer && document.contains(activeElementBeforeDrawer)) activeElementBeforeDrawer.focus();
    activeElementBeforeDrawer = null;
  }

  function handleClick(event) {
    var target;
    var navigationLink = event.target.closest('a[href]');
    if (navigationLink && startPageTransition(event, navigationLink)) return;
    target = event.target.closest('[data-open-menu]');
    if (target) { openDrawer('#menu-drawer'); return; }
    target = event.target.closest('[data-open-cart]');
    if (target) { openDrawer('#cart-drawer'); return; }
    if (event.target.closest('[data-close-drawers]') || event.target.matches('[data-overlay]')) { closeDrawers(); return; }
    target = event.target.closest('[data-configure-item]');
    if (target) {
      var pizzaRow = target.closest('.pizza-flavor-row');
      if (pizzaRow) togglePizzaTray(pizzaRow, target);
      else openItemConfigurator(target.dataset.configureItem);
      return;
    }
    target = event.target.closest('[data-form-qty]');
    if (target) {
      var input = qs('input[name="quantity"]', target.closest('form'));
      input.value = Math.max(1, Math.min(20, Number(input.value) + Number(target.dataset.formQty)));
      return;
    }
    target = event.target.closest('[data-add-daily]');
    if (target) { addDaily(target.dataset.addDaily, target); return; }
    target = event.target.closest('[data-add-special]');
    if (target) { addSpecial(target.dataset.addSpecial, target); return; }
    target = event.target.closest('[data-cart-qty]');
    if (target) {
      var cartItem = cart.items.filter(function (item) { return item.key === target.dataset.key; })[0];
      if (cartItem) { cartItem.qty = Math.max(1, Math.min(99, cartItem.qty + Number(target.dataset.cartQty))); saveCart(); }
      return;
    }
    target = event.target.closest('[data-remove-item]');
    if (target) { removeCartItem(target.dataset.removeItem); return; }
    target = event.target.closest('[data-repeat-previous]');
    if (target) { repeatPrevious(); return; }
    target = event.target.closest('[data-finish-cart]');
    if (target) { reviewCart(); return; }
    target = event.target.closest('[data-copy-cart]');
    if (target) {
      var cartError = validateCart();
      if (cartError) showToast(cartError); else copyText(cartMessage());
      return;
    }
    target = event.target.closest('[data-clear-cart]');
    if (target) {
      openModal({
        title: 'Limpar o carrinho?',
        body: '<p>Você removerá ' + cartCount() + ' ' + (cartCount() === 1 ? 'item' : 'itens') + ' do pedido.</p>',
        actions: [
          { label: 'Limpar carrinho', className: 'button-danger', action: function () { clearCart(); closeModal(); } },
          { label: 'Cancelar', className: 'button-quiet', action: closeModal }
        ]
      });
      return;
    }
    target = event.target.closest('[data-modal-action]');
    if (target && modalCallbacks[target.dataset.modalAction]) { modalCallbacks[target.dataset.modalAction](); }
  }
  function handleInput(event) {
    if (event.target.matches('#menu-search')) searchMenu(event.target.value);
    if (event.target.matches('[data-general-note]')) { cart.generalNote = event.target.value; saveJSON(STORAGE.cart, cart); }
    if (event.target.matches('[data-item-note]')) {
      var item = cart.items.filter(function (entry) { return entry.key === event.target.dataset.itemNote; })[0];
      if (item) { item.note = event.target.value; saveJSON(STORAGE.cart, cart); }
    }
    if (event.target.matches('[data-delivery-address]')) sessionStorage.setItem('golden-bier-delivery-address', event.target.value);
  }
  function handleChange(event) {
    if (event.target.matches('input[name="fulfillment"]')) {
      cart.fulfillment = event.target.value;
      saveCart();
      renderCart();
    }
  }
  function handleSubmit(event) {
    var addForm = event.target.closest('[data-add-form]');
    if (addForm) { event.preventDefault(); addMenuItem(addForm, event.submitter || qs('[type="submit"]', addForm)); return; }
    if (event.target.matches('#reservation-form')) { event.preventDefault(); reviewReservation(event.target); }
  }
  function restoreCategoryFromURL() {
    if (page !== 'night-category') return;
    var category = new URLSearchParams(window.location.search).get('categoria');
    if (category && DATA.nightCategories.some(function (entry) { return entry.id === category; })) {
      selectedCategoryId = category;
    }
  }
  function preserveScroll() {
    var key = STORAGE.scroll + currentFile();
    var position = Number(sessionStorage.getItem(key) || 0);
    if (position > 0) setTimeout(function () { window.scrollTo(0, position); }, 80);
    window.addEventListener('beforeunload', function () { sessionStorage.setItem(key, String(window.scrollY)); });
    qsa('a[href]').forEach(function (link) {
      link.addEventListener('click', function () { sessionStorage.setItem(key, String(window.scrollY)); });
    });
  }
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('service-worker.js').catch(function () { /* site remains functional without offline cache */ });
    }
  }
  function setupEvents() {
    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { closeDrawers(); closeModal(); }
    });
    window.addEventListener('focus', function () { setTimeout(checkPendingWhatsApp, 300); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(checkPendingWhatsApp, 300); });
  }

  restoreCategoryFromURL();
  renderShell();
  reconcilePrices();
  renderPage();
  updateCartUI();
  setupEvents();
  setupPageMotion();
  preserveScroll();
  registerServiceWorker();
  setTimeout(checkPendingWhatsApp, 900);
})();
