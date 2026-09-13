/* ═══════════════════════════════════════════════════════════
   PSWRoles — moteur de personnalisation du portfolio
   Permet d'adapter le hero, les compétences mises en avant et
   l'ordre des projets/expériences selon le poste ciblé par le
   visiteur (Full Stack Python, Data Analyst, BI, Data Scientist,
   Data Engineer). Le choix est mémorisé (localStorage) et partagé
   entre toutes les pages du site.
   ═══════════════════════════════════════════════════════════ */
(function (global) {
  const STORAGE_KEY = 'psw_role';
  const DEFAULT_ROLE = 'all';

  const ROLES = {
    all: {
      label: 'Vue complète',
      heroTitle: 'Développeur Python · Data Analyst · Data Scientist',
      heroDesc: "Je construis des <strong>solutions intelligentes</strong> à l'intersection du Big Data, de l'IA et de la visualisation. Passionné par l'impact technologique en <strong>Afrique</strong>.",
      heroBadge: 'Disponible · Sénégal 🇸🇳',
      resumeSubtitle: "Développeur Python · Data Analyst · Data Scientist · Formateur — Basé à Mbour, Sénégal 🇸🇳",
      projectsSubtitle: "Des solutions concrètes à l'intersection de l'IA, du Big Data et du développement web — au service de l'Afrique et au-delà.",
    },
    fullstack: {
      label: 'Développeur Full Stack Python',
      heroTitle: 'Développeur Full Stack Python',
      heroDesc: "Je conçois et déploie des <strong>plateformes web complètes</strong> — back-end Flask / FastAPI / Django, bases de données PostgreSQL / MongoDB et intégrations API — du prototype à la mise en production.",
      heroBadge: 'Disponible pour un poste de Développeur Full Stack Python · Sénégal 🇸🇳',
      resumeSubtitle: "Flask · FastAPI · Django · PostgreSQL · APIs REST — Basé à Mbour, Sénégal 🇸🇳",
      projectsSubtitle: "Plateformes web, APIs et applications Python conçues de A à Z et déployées en production.",
    },
    'data-analyst': {
      label: 'Data Analyst',
      heroTitle: 'Data Analyst',
      heroDesc: "Je transforme des données brutes en <strong>tableaux de bord clairs et exploitables</strong> : collecte, nettoyage, analyse statistique et reporting Power BI / Excel pour éclairer la décision.",
      heroBadge: 'Disponible pour un poste de Data Analyst · Sénégal 🇸🇳',
      resumeSubtitle: "Power BI · Excel · KPI · Reporting · Analyse statistique — Basé à Mbour, Sénégal 🇸🇳",
      projectsSubtitle: "Collecte, analyse et visualisation de données au service d'indicateurs de performance actionnables.",
    },
    bi: {
      label: 'Business Analyst BI',
      heroTitle: 'Business Analyst · Business Intelligence',
      heroDesc: "J'aligne <strong>données et stratégie</strong> : suivi des indicateurs de performance (KPI), tableaux de bord Power BI et recommandations concrètes pour le pilotage des équipes métier.",
      heroBadge: 'Disponible pour un poste de Business Analyst BI · Sénégal 🇸🇳',
      resumeSubtitle: "Pilotage stratégique · KPI · Power BI · Reporting métier — Basé à Mbour, Sénégal 🇸🇳",
      projectsSubtitle: "Tableaux de bord et systèmes de pilotage pensés pour la prise de décision des équipes métier.",
    },
    'data-scientist': {
      label: 'Data Scientist',
      heroTitle: 'Data Scientist',
      heroDesc: "Je construis des <strong>modèles prédictifs et des systèmes IA</strong> (Machine Learning, Deep Learning, LLM/RAG) validés par la recherche — publications scientifiques et compétitions internationales à l'appui.",
      heroBadge: 'Disponible pour un poste de Data Scientist · Sénégal 🇸🇳',
      resumeSubtitle: "Machine Learning · Deep Learning · NLP/LLM · Recherche — Basé à Mbour, Sénégal 🇸🇳",
      projectsSubtitle: "Modélisation prédictive, deep learning et systèmes RAG/LLM, du prototype à la publication scientifique.",
    },
    'data-engineer': {
      label: 'Data Engineer',
      heroTitle: 'Data Engineer',
      heroDesc: "Je conçois des <strong>pipelines de données fiables</strong> : ingestion ETL, API REST, normalisation, bases SQL/NoSQL et mise en production de modèles (Docker, MLflow, monitoring).",
      heroBadge: 'Disponible pour un poste de Data Engineer · Sénégal 🇸🇳',
      resumeSubtitle: "ETL · API REST · MLOps · SQL/NoSQL · Docker — Basé à Mbour, Sénégal 🇸🇳",
      projectsSubtitle: "Pipelines de données, intégrations API et mise en production de modèles IA, de l'ingestion au monitoring.",
    },
  };

  function get() {
    try { return localStorage.getItem(STORAGE_KEY) || DEFAULT_ROLE; } catch (e) { return DEFAULT_ROLE; }
  }

  function set(role) {
    try { localStorage.setItem(STORAGE_KEY, role); } catch (e) { /* ignore */ }
  }

  /** Reorders the direct children (matching itemSel) of a flex/grid container
   *  by role relevance, using each item's data-roles (space separated) and
   *  optional data-always="last" flag. Also toggles a .role-featured class. */
  function reorder(containerSel, itemSel, role) {
    const container = document.querySelector(containerSel);
    if (!container) return;
    const items = Array.from(container.querySelectorAll(itemSel));
    items.forEach((el, i) => {
      const tags = (el.dataset.roles || '').split(/\s+/).filter(Boolean);
      const featured = role !== 'all' && tags.includes(role);
      const always = el.dataset.always === 'last';
      let order;
      if (role === 'all') order = i;
      else if (always) order = 900 + i;
      else order = (featured ? 0 : 300) + i;
      el.style.order = order;
      el.classList.toggle('role-featured', featured);
    });
  }

  function applyHero(role) {
    const def = ROLES[role] || ROLES.all;
    const titleEl = document.getElementById('heroTitle');
    const descEl = document.getElementById('heroDesc');
    const badgeEl = document.getElementById('heroBadge');
    if (titleEl) titleEl.textContent = def.heroTitle;
    if (descEl) descEl.innerHTML = def.heroDesc;
    if (badgeEl) badgeEl.textContent = def.heroBadge;
  }

  function applyText(elementId, role, field) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const def = ROLES[role] || ROLES.all;
    el.textContent = def[field] || ROLES.all[field] || '';
  }

  function applyPills(role) {
    document.querySelectorAll('.role-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.role === role);
    });
  }

  function initPillBar(containerSel, onChange) {
    const bar = document.querySelector(containerSel);
    if (!bar) return;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.role-pill');
      if (!btn) return;
      const role = btn.dataset.role;
      set(role);
      applyPills(role);
      if (typeof onChange === 'function') onChange(role);
    });
  }

  global.PSWRoles = { ROLES, get, set, reorder, applyHero, applyText, applyPills, initPillBar };
})(window);
