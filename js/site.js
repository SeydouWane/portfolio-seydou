/* ==========================================================================
   Papa Seydou WANE — Portfolio · scripts partagés
   - Icônes (sprite SVG injecté)        - Thème clair / sombre
   - En-tête + menu mobile              - Animations au scroll, compteurs
   - Filtres des réalisations           - Mise en avant du profil (Parcours)
   - Formulaire de contact (EmailJS)
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Configuration EmailJS (https://dashboard.emailjs.com)
     Le template doit utiliser : {{from_name}} {{reply_to}} {{phone}}
     {{subject}} {{message}} — et optionnellement {{organisation}},
     {{objet}}, {{delai}}, {{page}}.
     ------------------------------------------------------------------ */
  var EMAILJS = {
    publicKey: 'jmpEOeOOXPtI_9bo2',
    serviceId: 'service_qfhrf3s',
    templateId: 'template_uskcwq1'
  };
  var CONTACT_EMAIL = 'papaseydou.wane@unchk.edu.sn';
  var WHATSAPP_URL = 'https://wa.me/221774532238';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Icônes ---------- */
  var ICONS = {
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    'pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'close': '<path d="M18 6 6 18M6 6l12 12"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'compass': '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>',
    'briefcase': '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    'cap': '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    'chart': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'sparkles': '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    'database': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    'network': '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    'flask': '<path d="M10 2v7.31"/><path d="M14 9.3V2"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/>',
    'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    'book': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'user': '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    'message': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    'award': '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'send': '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    'copy': '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    'layers': '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'monitor': '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
    'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    'alert': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    'calendar': '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'file': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4M10 17h4"/>',
    'play': '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4Z"/>',
    'linkedin': '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    'github': '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    'kaggle': '<path d="M7 3v18"/><path d="m17 3-8 9 8 9"/><path d="m9 12 3-.01"/>',
    'whatsapp': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.5 9.5c0 2.5 2.5 5 5 5l1-1.5-2-1-1 .8a3.5 3.5 0 0 1-1.8-1.8l.8-1-1-2Z"/>'
  };

  function injectSprite() {
    var symbols = Object.keys(ICONS).map(function (id) {
      return '<symbol id="i-' + id + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[id] + '</symbol>';
    }).join('');
    document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' + symbols + '</svg>');
  }

  /* ---------- Thème ---------- */
  function initTheme() {
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('psw-theme', next); } catch (e) { /* stockage indisponible */ }
        btn.setAttribute('aria-label', next === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre');
      });
    });
  }

  /* ---------- En-tête & menu mobile ---------- */
  function initHeader() {
    var header = $('.site-header');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var toggle = $('.menu-toggle', header);
    var nav = $('#site-nav');
    if (!toggle || !nav) return;
    var setOpen = function (open) {
      header.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    toggle.addEventListener('click', function () { setOpen(!header.classList.contains('nav-open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('nav-open')) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('nav-open') && !header.contains(e.target)) setOpen(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1020) setOpen(false); });
  }

  /* ---------- Apparition au scroll & compteurs ---------- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    if (isNaN(target) || reduceMotion) return;
    var fmt = new Intl.NumberFormat('fr-FR');
    var start = null;
    var duration = 1400;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt.format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt.format(0);
    requestAnimationFrame(step);
  }

  function initReveal() {
    var items = $$('.reveal');
    var counters = $$('[data-count]');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ---------- Petits utilitaires ---------- */
  function initYear() {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.dataset.copy;
        var label = $('span', btn);
        var done = function () {
          btn.classList.add('is-done');
          if (label) { label.dataset.prev = label.dataset.prev || label.textContent; label.textContent = 'Copié'; }
          setTimeout(function () {
            btn.classList.remove('is-done');
            if (label) label.textContent = label.dataset.prev;
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
        } else {
          window.location.href = 'mailto:' + text;
        }
      });
    });
  }

  /* ---------- Réalisations : filtres ---------- */
  function initFilters() {
    var bar = $('[data-filters]');
    var grid = $('[data-projects]');
    if (!bar || !grid) return;
    var projects = $$('[data-cat]', grid);
    var buttons = $$('[data-filter]', bar);
    var status = $('[data-filter-status]');

    buttons.forEach(function (btn) {
      var key = btn.dataset.filter;
      var n = key === 'all' ? projects.length : projects.filter(function (p) { return p.dataset.cat.split(' ').indexOf(key) !== -1; }).length;
      var count = $('.count', btn);
      if (count) count.textContent = n;
    });

    var apply = function (key, updateUrl) {
      var shown = 0;
      projects.forEach(function (p) {
        var match = key === 'all' || p.dataset.cat.split(' ').indexOf(key) !== -1;
        p.hidden = !match;
        if (match) shown++;
      });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === key)); });
      if (status) status.textContent = shown + (shown > 1 ? ' réalisations affichées' : ' réalisation affichée');
      if (updateUrl && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (key === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', key);
        window.history.replaceState(null, '', url);
      }
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.dataset.filter, true); });
    });
    var initial = new URLSearchParams(window.location.search).get('cat');
    apply(buttons.some(function (b) { return b.dataset.filter === initial; }) ? initial : 'all', false);
  }

  /* ---------- Parcours : mise en avant d'un profil ---------- */
  function initFocus() {
    var bar = $('[data-focus-bar]');
    if (!bar) return;
    var buttons = $$('[data-focus]', bar);
    var summary = $('[data-focus-summary]');
    var groups = $$('[data-focus-scope]');

    var apply = function (role, updateUrl) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.focus === role)); });
      var active = buttons.filter(function (b) { return b.dataset.focus === role; })[0];
      if (summary && active) summary.textContent = active.dataset.summary;

      groups.forEach(function (scope) {
        $$('[data-roles]', scope).forEach(function (el, i) {
          var roles = el.dataset.roles.split(' ');
          var featured = role !== 'all' && roles.indexOf(role) !== -1;
          var last = el.dataset.last === 'true';
          el.style.order = role === 'all' ? i : (last ? 900 + i : (featured ? 0 : 300) + i);
          el.classList.toggle('is-featured', featured);
          el.classList.toggle('is-dimmed', role !== 'all' && !featured);
        });
      });

      try { localStorage.setItem('psw-focus', role); } catch (e) { /* ignore */ }
      if (updateUrl && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (role === 'all') url.searchParams.delete('profil'); else url.searchParams.set('profil', role);
        window.history.replaceState(null, '', url);
      }
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.dataset.focus, true); });
    });

    var fromUrl = new URLSearchParams(window.location.search).get('profil');
    var stored = null;
    try { stored = localStorage.getItem('psw-focus'); } catch (e) { /* ignore */ }
    var valid = function (r) { return buttons.some(function (b) { return b.dataset.focus === r; }); };
    apply(valid(fromUrl) ? fromUrl : (valid(stored) ? stored : 'all'), false);
  }

  /* ---------- Formulaire de contact (EmailJS) ---------- */
  var OBJETS = {
    consultance: 'Consultance Data & IA',
    mission: 'Mission / contrat',
    formation: 'Formation & coaching',
    autre: 'Autre demande'
  };
  var PREFILL = {
    cv: "Bonjour Papa Seydou,\n\nPourriez-vous m'envoyer votre CV à jour ?\n\nPoste / mission envisagé(e) : \nOrganisation : \n",
    formation: "Bonjour Papa Seydou,\n\nNous souhaitons organiser une formation.\n\nPublic (nombre, niveau) : \nThèmes : \nFormat souhaité (présentiel / en ligne) : \n"
  };

  function initContactForms() {
    $$('form[data-contact-form]').forEach(setupForm);
  }

  function setupForm(form) {
    var loadedAt = Date.now();
    var submitBtn = $('[type="submit"]', form);
    var success = $('[data-alert="success"]', form.parentNode);
    var error = $('[data-alert="error"]', form.parentNode);
    var errorText = $('[data-error-text]', error || document);
    var fallbackLink = $('[data-fallback-mail]', error || document);
    var message = form.elements.message;
    var counter = $('[data-counter]', form);
    var attempted = false;

    if (window.emailjs && typeof window.emailjs.init === 'function') {
      window.emailjs.init({ publicKey: EMAILJS.publicKey, limitRate: { id: 'portfolio-contact', throttle: 8000 } });
    }

    // Pré-remplissage depuis l'URL (?objet=formation&demande=cv)
    var params = new URLSearchParams(window.location.search);
    var objet = params.get('objet');
    if (objet && OBJETS[objet]) {
      var radio = form.querySelector('input[name="objet"][value="' + objet + '"]');
      if (radio) radio.checked = true;
    }
    var demande = params.get('demande');
    if (demande && PREFILL[demande] && message && !message.value) message.value = PREFILL[demande];

    var updateCounter = function () {
      if (counter && message) counter.textContent = message.value.length + ' / ' + message.maxLength;
    };
    if (message) message.addEventListener('input', updateCounter);
    updateCounter();

    var rules = {
      from_name: function (v) { return v.trim().length >= 2; },
      reply_to: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
      objet: function () { return !!form.querySelector('input[name="objet"]:checked'); },
      message: function (v) { return v.trim().length >= 20; }
    };

    var fieldOf = function (name) { return form.querySelector('[data-field="' + name + '"]'); };

    var validate = function (name) {
      var field = fieldOf(name);
      if (!field) return true;
      var input = form.elements[name];
      var value = input && input.value !== undefined ? input.value : '';
      var ok = rules[name](value);
      if (ok) field.removeAttribute('data-invalid'); else field.setAttribute('data-invalid', '');
      $$('input, textarea, select', field).forEach(function (el) { el.setAttribute('aria-invalid', String(!ok)); });
      return ok;
    };

    Object.keys(rules).forEach(function (name) {
      var field = fieldOf(name);
      if (!field) return;
      field.addEventListener('input', function () { if (attempted) validate(name); });
      field.addEventListener('change', function () { if (attempted) validate(name); });
    });

    var show = function (el) {
      [success, error].forEach(function (a) { if (a) a.classList.remove('is-visible'); });
      if (el) { el.classList.add('is-visible'); el.focus({ preventScroll: true }); el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
    };

    var setLoading = function (on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-loading', on);
      var label = $('[data-label]', submitBtn);
      if (label) label.textContent = on ? 'Envoi en cours…' : 'Envoyer le message';
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      attempted = true;
      var invalid = Object.keys(rules).filter(function (name) { return !validate(name); });
      if (invalid.length) {
        var first = fieldOf(invalid[0]);
        var focusable = first && $('input, textarea, select', first);
        if (focusable) focusable.focus();
        return;
      }

      var data = {
        from_name: form.elements.from_name.value.trim(),
        reply_to: form.elements.reply_to.value.trim(),
        phone: (form.elements.phone && form.elements.phone.value.trim()) || 'Non renseigné',
        organisation: (form.elements.organisation && form.elements.organisation.value.trim()) || 'Non renseignée',
        objet: OBJETS[form.querySelector('input[name="objet"]:checked').value],
        delai: (form.elements.delai && form.elements.delai.value) || 'Non précisé',
        page: window.location.href
      };
      var body = form.elements.message.value.trim();
      data.subject = '[Portfolio] ' + data.objet + (data.organisation !== 'Non renseignée' ? ' — ' + data.organisation : '');
      data.message =
        'Objet : ' + data.objet + '\n' +
        'Organisation : ' + data.organisation + '\n' +
        'Délai souhaité : ' + data.delai + '\n' +
        'Téléphone : ' + data.phone + '\n' +
        '──────────────\n\n' + body;

      var mailto = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(data.subject) + '&body=' + encodeURIComponent(data.message + '\n\n— ' + data.from_name + ' (' + data.reply_to + ')');
      if (fallbackLink) fallbackLink.href = mailto;

      // Anti-spam : champ piège rempli ou envoi instantané → on simule un succès.
      var honeypot = form.elements.website;
      if ((honeypot && honeypot.value) || Date.now() - loadedAt < 2500) {
        form.reset(); updateCounter(); show(success); return;
      }

      if (!window.emailjs || typeof window.emailjs.send !== 'function') {
        if (errorText) errorText.textContent = "Le service d'envoi n'a pas pu être chargé (connexion ou bloqueur de contenu).";
        show(error);
        return;
      }

      setLoading(true);
      window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, data).then(function () {
        setLoading(false);
        var who = $('[data-reply-email]', success || document);
        if (who) who.textContent = data.reply_to;
        form.reset();
        attempted = false;
        updateCounter();
        show(success);
      }, function (err) {
        setLoading(false);
        var tooFast = err && (err.status === 429 || /limit/i.test(String(err.text || '')));
        if (errorText) {
          errorText.textContent = tooFast
            ? 'Trop de messages envoyés en peu de temps. Patientez quelques secondes puis réessayez.'
            : "Le message n'a pas pu être envoyé. Vos informations sont conservées dans le formulaire.";
        }
        show(error);
      });
    });
  }

  /* ---------- Démarrage ---------- */
  injectSprite();
  initTheme();
  initHeader();
  initReveal();
  initYear();
  initCopy();
  initFilters();
  initFocus();
  initContactForms();
  window.PSW = { whatsapp: WHATSAPP_URL };
})();
