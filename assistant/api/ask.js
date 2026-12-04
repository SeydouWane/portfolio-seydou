/* Assistant du portfolio : POST /api/ask
   Reçoit la conversation d'un visiteur et répond à partir de la fiche (lib/profil.js)
   avec Google Gemini (offre gratuite).

   La clé GEMINI_API_KEY est une variable d'environnement du projet Vercel :
   elle n'est jamais écrite dans le dépôt, qui est public.

   Entrée  : { "messages": [{ "role": "user" | "assistant", "text": "…" }, …], "lang": "fr" | "en" }
   Sortie  : 200 { "answer": "…" } · 400 question invalide · 403 origine refusée
             429 trop de questions · 503 service indisponible (le site affiche alors un message de repli) */
'use strict';

const { SYSTEM } = require('../lib/profil');

// Modèle principal puis relais si le premier est saturé ou hors quota.
// Flash-Lite d'abord : son quota gratuit (environ 500 requêtes par jour) est bien plus large
// que celui de Flash (20 par jour).
const MODELS = (process.env.GEMINI_MODELS || 'gemini-3.5-flash-lite,gemini-3.5-flash')
  .split(',').map(function (s) { return s.trim(); }).filter(Boolean);

// Un modèle hors quota (429) est mis de côté quelque temps pour ne pas perdre un appel à chaque question.
const REST = 10 * 60 * 1000;
const resting = new Map();
function order() {
  const now = Date.now();
  const ready = MODELS.filter(function (m) { return !(resting.get(m) > now); });
  return ready.length ? ready : MODELS.slice();
}

// Sites autorisés à appeler l'assistant (les deux adresses du portfolio).
const ORIGINS = ['https://portfolio-seydouwane.onrender.com', 'https://seydouwane.github.io']
  .concat((process.env.EXTRA_ORIGINS || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean));

const MAX_QUESTION = 500;     // caractères par question
const MAX_HISTORY = 8;        // messages de conversation transmis au modèle
const MAX_TURN = 2000;        // caractères par message d'historique
const TIME_LIMIT = 25000;     // ms, tous essais confondus

// Limite par visiteur, en mémoire de l'instance : approximative, suffisante contre un abus simple.
const WINDOW = 10 * 60 * 1000;
const PER_WINDOW = 15;
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(function (t) { return now - t < WINDOW; });
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > PER_WINDOW;
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 30000) throw new Error('body too large');
  }
  return JSON.parse(raw || '{}');
}

// Langue de la réponse : celle de la question (mots courants et accents), sinon celle de la page.
const FR_WORDS = /\b(le|la|les|des|du|est|sont|vous|votre|vos|tu|ton|ta|tes|il|elle|je|et|pour|avec|quel|quelle|quels|quelles|que|qui|quoi|pas|une|un|sur|dans|comment|pourquoi|avez|faites|peux|peut|pouvez|ses|son|sa|ou|mais|combien)\b/g;
const EN_WORDS = /\b(the|is|are|do|does|did|you|your|he|his|him|have|has|what|which|who|why|how|with|for|in|can|could|would|of|to|an|any|about|work|worked|experience|know|and|or|but)\b/g;
function replyLang(text, pageLang) {
  const t = String(text).toLowerCase();
  const fr = (t.match(FR_WORDS) || []).length + (/[éèêàùçôîâœ]/.test(t) ? 2 : 0);
  const en = (t.match(EN_WORDS) || []).length;
  if (fr !== en) return fr > en ? 'fr' : 'en';
  return pageLang === 'en' ? 'en' : 'fr';
}

async function callGemini(model, system, contents, signal) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: contents,
      generationConfig: { temperature: 0.3, maxOutputTokens: 2048 }
    }),
    signal: signal
  });
  const data = await r.json().catch(function () { return {}; });
  if (!r.ok) {
    const err = new Error((data.error && data.error.message) || 'HTTP ' + r.status);
    err.status = r.status;
    throw err;
  }
  const cand = (data.candidates || [])[0] || {};
  const text = ((cand.content || {}).parts || [])
    .filter(function (p) { return !p.thought; })
    .map(function (p) { return p.text || ''; }).join('').trim();
  if (!text) {
    const err = new Error('réponse vide (' + (cand.finishReason || (data.promptFeedback || {}).blockReason || 'inconnu') + ')');
    err.status = 502;
    throw err;
  }
  return text;
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '';
  const allowed = ORIGINS.indexOf(origin) !== -1;
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') { res.statusCode = allowed ? 204 : 403; return res.end(); }
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (!allowed) return send(res, 403, { error: 'origin' });
  if (!process.env.GEMINI_API_KEY) return send(res, 503, { error: 'unavailable' });

  const ip = String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
  if (tooMany(ip)) return send(res, 429, { error: 'rate' });

  let body;
  try { body = await readBody(req); } catch (e) { return send(res, 400, { error: 'body' }); }

  const history = (Array.isArray(body.messages) ? body.messages : []).slice(-MAX_HISTORY);
  const last = history[history.length - 1];
  if (!last || last.role !== 'user' || typeof last.text !== 'string' || !last.text.trim() || last.text.length > MAX_QUESTION) {
    return send(res, 400, { error: 'question' });
  }
  const contents = history
    .filter(function (m) { return m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim(); })
    .map(function (m) { return { role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text.slice(0, MAX_TURN) }] }; });
  while (contents.length && contents[0].role !== 'user') contents.shift();

  const lang = replyLang(last.text, body.lang);
  const system = SYSTEM + '\n\nLangue de réponse pour ce message : ' +
    (lang === 'en' ? 'anglais (English only).' : 'français, en vouvoyant le visiteur.');

  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, TIME_LIMIT);
  // Chaque modèle disponible une fois ; un modèle momentanément saturé (503) est retenté une fois à la fin.
  const queue = order();
  const retried = {};
  try {
    for (let i = 0; i < queue.length; i++) {
      const model = queue[i];
      try {
        const answer = await callGemini(model, system, contents, controller.signal);
        return send(res, 200, { answer: answer });
      } catch (err) {
        // Journal sans le contenu des questions des visiteurs.
        console.error('[assistant] ' + model + ' : ' + (err.status || '') + ' ' + err.message);
        if (controller.signal.aborted || err.status === 400 || err.status === 403) break;
        if (err.status === 429) resting.set(model, Date.now() + REST);
        if (err.status === 503 && !retried[model]) {
          retried[model] = true;
          queue.push(model);
          await new Promise(function (ok) { setTimeout(ok, 1500); });
        }
      }
    }
    return send(res, 503, { error: 'unavailable' });
  } finally {
    clearTimeout(timer);
  }
};
