/* ==========================================================================
   Papa Seydou Wane — portfolio · scripts partagés
   Menu mobile · filtres des projets · mise en avant du profil (Parcours)
   · formulaire de contact (EmailJS) · copie de l'e-mail · assistant IA (accueil)
   ========================================================================== */
(function () {
  'use strict';

  /* Configuration EmailJS — https://dashboard.emailjs.com
     Le modèle d'e-mail utilise {{from_name}} {{reply_to}} {{phone}} {{subject}}
     {{message}} (et, si besoin, {{organisation}} {{objet}} {{delai}} {{page}}). */
  var EMAILJS = {
    publicKey: 'jmpEOeOOXPtI_9bo2',
    serviceId: 'service_qfhrf3s',
    templateId: 'template_l1twk2m'
  };
  var CONTACT_EMAIL = 'papaseydou.wane@unchk.edu.sn';

  /* Assistant IA de l'accueil : fonction serveur hébergée sur Vercel (dossier assistant/).
     La clé Gemini reste sur Vercel ; le site n'envoie que la conversation en cours. */
  var ASSISTANT_URL = 'https://seydou-assistant.vercel.app/api/ask';

  /* Textes de l'interface selon la langue de la page (<html lang="fr|en">).
     Les e-mails reçus restent en français ; les demandes venues du site anglais
     sont signalées dans l'objet par « [Portfolio · EN] ». */
  var LANG = document.documentElement.lang === 'en' ? 'en' : 'fr';
  var T = {
    fr: {
      menu: 'Menu', close: 'Fermer', copied: 'Copié',
      project: ' projet', projects: ' projets',
      sending: 'Envoi en cours…', send: 'Envoyer le message',
      noService: "Le service d'envoi n'a pas pu être chargé (connexion ou bloqueur de contenu).",
      tooFast: 'Trop de messages en peu de temps. Patientez quelques secondes puis réessayez.',
      failed: "Le message n'a pas pu être envoyé. Ce que vous avez écrit est conservé.",
      subjectTag: '[Portfolio] ',
      askWait: 'Réflexion en cours…',
      askDown: "L'assistant ne peut pas répondre pour le moment. Choisissez une question ci-dessus ou ",
      askRate: 'Beaucoup de questions en peu de temps. Réessayez dans quelques minutes ou ',
      askContact: 'écrivez-moi',
      prefill: {
        cv: "Bonjour,\n\nPourriez-vous m'envoyer votre CV à jour ?\n\nPoste ou mission envisagé : \nOrganisation : \n",
        formation: "Bonjour,\n\nNous souhaitons organiser une formation.\n\nPublic (nombre, niveau) : \nThèmes : \nFormat (présentiel / en ligne) : \n"
      }
    },
    en: {
      menu: 'Menu', close: 'Close', copied: 'Copied',
      project: ' project', projects: ' projects',
      sending: 'Sending…', send: 'Send message',
      noService: 'The messaging service could not be loaded (connection or content blocker).',
      tooFast: 'Too many messages in a short time. Please wait a few seconds and try again.',
      failed: 'Your message could not be sent. What you wrote has been kept.',
      subjectTag: '[Portfolio · EN] ',
      askWait: 'Thinking…',
      askDown: "The assistant can't answer right now. Pick a question above or ",
      askRate: 'Many questions in a short time. Try again in a few minutes or ',
      askContact: 'write to me',
      prefill: {
        cv: "Hello,\n\nCould you send me your up-to-date CV?\n\nRole or assignment: \nOrganisation: \n",
        formation: "Hello,\n\nWe would like to organise a training course.\n\nAudience (number, level): \nTopics: \nFormat (on site / online): \n"
      }
    }
  }[LANG];

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    var btn = $('.hd-menu');
    var nav = $('#site-nav');
    if (!btn || !nav) return;
    var setOpen = function (open) {
      document.documentElement.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? T.close : T.menu;
    };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setOpen(false); });
  }

  /* ---------- Utilitaires ---------- */
  function initYear() {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.dataset.copy;
        var label = btn.textContent;
        var done = function () {
          btn.textContent = T.copied;
          setTimeout(function () { btn.textContent = label; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
        } else {
          window.location.href = 'mailto:' + text;
        }
      });
    });
  }

  /* Ouvre la fiche projet ciblée par l'ancre (#assistant-forcen, …) */
  function initHashDetails() {
    var open = function () {
      var id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      var el = document.getElementById(id);
      if (el && el.tagName === 'DETAILS') {
        el.open = true;
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    };
    open();
    window.addEventListener('hashchange', open);
  }

  /* ---------- Projets : filtres ---------- */
  function initFilters() {
    var bar = $('[data-filters]');
    var list = $('[data-projects]');
    if (!bar || !list) return;
    var items = $$('[data-cat]', list);
    var buttons = $$('[data-filter]', bar);
    var status = $('[data-filter-status]');
    var has = function (el, key) { return el.dataset.cat.split(' ').indexOf(key) !== -1; };

    buttons.forEach(function (btn) {
      var key = btn.dataset.filter;
      var n = key === 'all' ? items.length : items.filter(function (el) { return has(el, key); }).length;
      var sup = $('sup', btn);
      if (sup) sup.textContent = n;
    });

    var apply = function (key, updateUrl) {
      var shown = 0;
      items.forEach(function (el) {
        var match = key === 'all' || has(el, key);
        el.hidden = !match;
        if (match) shown++;
      });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === key)); });
      if (status) status.textContent = shown + (shown > 1 ? T.projects : T.project);
      if (updateUrl && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (key === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', key);
        url.hash = '';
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
    var scopes = $$('[data-focus-scope]');

    var apply = function (role, updateUrl) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.focus === role)); });
      var active = buttons.filter(function (b) { return b.dataset.focus === role; })[0];
      if (summary && active) summary.textContent = active.dataset.summary;

      scopes.forEach(function (scope) {
        Array.prototype.slice.call(scope.children).forEach(function (el, i) {
          if (!el.dataset.roles) return;
          var featured = role !== 'all' && el.dataset.roles.split(' ').indexOf(role) !== -1;
          var last = el.dataset.last === 'true';
          el.style.order = role === 'all' ? i : (last ? 900 + i : (featured ? 0 : 300) + i);
          el.classList.toggle('is-featured', featured);
          el.classList.toggle('is-dimmed', role !== 'all' && !featured);
        });
      });

      try { localStorage.setItem('psw-focus', role); } catch (e) { /* stockage indisponible */ }
      if (updateUrl && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (role === 'all') url.searchParams.delete('profil'); else url.searchParams.set('profil', role);
        window.history.replaceState(null, '', url);
      }
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.dataset.focus, true); });
    });

    var valid = function (r) { return buttons.some(function (b) { return b.dataset.focus === r; }); };
    var fromUrl = new URLSearchParams(window.location.search).get('profil');
    var stored = null;
    try { stored = localStorage.getItem('psw-focus'); } catch (e) { /* ignore */ }
    apply(valid(fromUrl) ? fromUrl : (valid(stored) ? stored : 'all'), false);
  }

  /* ---------- Formulaire de contact (EmailJS) ---------- */
  var OBJETS = {
    consultance: 'Consultance data & IA',
    mission: 'Mission / contrat',
    formation: 'Formation',
    autre: 'Autre demande'
  };
  var PREFILL = T.prefill;

  function initContactForms() {
    $$('form[data-contact-form]').forEach(setupForm);
  }

  function setupForm(form) {
    var loadedAt = Date.now();
    var root = form.parentNode;
    var submitBtn = $('[type="submit"]', form);
    var success = $('[data-alert="success"]', root);
    var error = $('[data-alert="error"]', root);
    var errorText = error && $('[data-error-text]', error);
    var fallbackLink = error && $('[data-fallback-mail]', error);
    var message = form.elements.message;
    var counter = $('[data-counter]', form);
    var attempted = false;

    if (window.emailjs && typeof window.emailjs.init === 'function') {
      window.emailjs.init({ publicKey: EMAILJS.publicKey, limitRate: { id: 'portfolio-contact', throttle: 8000 } });
    }

    // Pré-remplissage depuis l'URL : ?objet=formation&demande=cv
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
      if (!el) return;
      el.classList.add('is-visible');
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    };

    var setLoading = function (on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-loading', on);
      var label = $('[data-label]', submitBtn);
      if (label) label.textContent = on ? T.sending : T.send;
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
      data.subject = T.subjectTag + data.objet + (data.organisation !== 'Non renseignée' ? ' — ' + data.organisation : '');
      data.message =
        'Objet : ' + data.objet + '\n' +
        'Langue du site : ' + (LANG === 'en' ? 'anglais (répondre en anglais)' : 'français') + '\n' +
        'Organisation : ' + data.organisation + '\n' +
        'Échéance : ' + data.delai + '\n' +
        'Téléphone : ' + data.phone + '\n' +
        '──────────────\n\n' + body;

      if (fallbackLink) {
        fallbackLink.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(data.subject) +
          '&body=' + encodeURIComponent(data.message + '\n\n— ' + data.from_name + ' (' + data.reply_to + ')');
      }

      // Anti-spam : champ piège rempli ou envoi instantané → succès simulé, rien n'est envoyé.
      var trap = form.elements.website;
      if ((trap && trap.value) || Date.now() - loadedAt < 2500) {
        form.reset(); updateCounter(); show(success); return;
      }

      if (!window.emailjs || typeof window.emailjs.send !== 'function') {
        if (errorText) errorText.textContent = T.noService;
        show(error);
        return;
      }

      setLoading(true);
      window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, data).then(function () {
        setLoading(false);
        var who = success && $('[data-reply-email]', success);
        if (who) who.textContent = data.reply_to;
        form.reset();
        attempted = false;
        updateCounter();
        show(success);
      }, function (err) {
        setLoading(false);
        // Détail technique pour le diagnostic (console du navigateur, F12).
        if (window.console) console.error('EmailJS a refusé l\'envoi :', err && err.status, err && err.text);
        var tooFast = err && (err.status === 429 || /limit/i.test(String(err.text || '')));
        if (errorText) {
          errorText.textContent = tooFast ? T.tooFast : T.failed;
        }
        show(error);
      });
    });
  }

  /* ---------- Assistant IA (accueil) ----------
     Questions suggérées : réponses écrites à l'avance dans la page (aucun appel réseau).
     Questions libres : envoyées à ASSISTANT_URL avec les derniers échanges ;
     en cas d'échec, message de repli et lien vers le formulaire. Rien n'est conservé
     après la fermeture de la page. */
  function initAssistant() {
    var box = $('[data-ask]');
    if (!box) return;
    var log = $('[data-ask-log]', box);
    var form = $('[data-ask-form]', box);
    var input = form && $('input', form);
    var btn = form && $('button[type="submit"]', form);
    if (!log || !input || !btn) return;
    var history = [];
    var busy = false;

    // Texte brut → paragraphes et listes à tirets (aucun HTML venant du modèle n'est interprété).
    var render = function (el, text) {
      el.textContent = '';
      var list = null, para = null;
      String(text).replace(/\*\*/g, '').split('\n').forEach(function (raw) {
        var line = raw.trim();
        var item = line.match(/^[-•*]\s+(.*)$/);
        if (!line) { list = null; para = null; return; }
        if (item) {
          para = null;
          if (!list) { list = document.createElement('ul'); el.appendChild(list); }
          var li = document.createElement('li');
          li.textContent = item[1];
          list.appendChild(li);
        } else {
          list = null;
          if (!para) { para = document.createElement('p'); el.appendChild(para); }
          else para.appendChild(document.createTextNode(' '));
          para.appendChild(document.createTextNode(line));
        }
      });
    };

    var addItem = function (question) {
      var li = document.createElement('li');
      li.className = 'ask-item';
      var q = document.createElement('p');
      q.className = 'ask-q';
      q.textContent = question;
      var a = document.createElement('div');
      a.className = 'ask-a';
      li.appendChild(q);
      li.appendChild(a);
      log.appendChild(li);
      return a;
    };

    var fail = function (a, message) {
      a.textContent = '';
      var p = document.createElement('p');
      p.appendChild(document.createTextNode(message));
      var link = document.createElement('a');
      link.href = '#contact';
      link.textContent = T.askContact;
      p.appendChild(link);
      p.appendChild(document.createTextNode('.'));
      a.appendChild(p);
    };

    var setBusy = function (on) {
      busy = on;
      btn.disabled = on;
      btn.classList.toggle('is-loading', on);
    };

    $$('[data-answer]', box).forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (busy) return;
        var question = chip.textContent.trim();
        var answer = chip.getAttribute('data-answer');
        render(addItem(question), answer);
        history.push({ role: 'user', text: question }, { role: 'assistant', text: answer });
        log.lastChild.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var question = input.value.trim().slice(0, 500);
      if (!question || busy) return;
      var a = addItem(question);
      a.classList.add('is-loading');
      a.textContent = T.askWait;
      log.lastChild.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      input.value = '';
      setBusy(true);
      history.push({ role: 'user', text: question });

      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 35000);
      fetch(ASSISTANT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-8), lang: LANG }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { status: r.status, data: data }; });
      }).then(function (res) {
        if (res.status === 200 && res.data && res.data.answer) {
          render(a, res.data.answer);
          history.push({ role: 'assistant', text: res.data.answer });
        } else {
          history.pop();
          fail(a, res.status === 429 ? T.askRate : T.askDown);
        }
      }).catch(function () {
        history.pop();
        fail(a, T.askDown);
      }).then(function () {
        clearTimeout(timer);
        a.classList.remove('is-loading');
        setBusy(false);
      });
    });
  }

  initMenu();
  initYear();
  initCopy();
  initHashDetails();
  initFilters();
  initFocus();
  initContactForms();
  initAssistant();
})();
