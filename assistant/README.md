# Assistant IA du portfolio

Petite fonction serveur (Vercel, projet `seydou-assistant`) qui répond aux questions
posées dans la section « Assistant IA » de l'accueil, avec Google Gemini (offre gratuite).

- `api/ask.js` : la fonction (`POST /api/ask`). Elle n'accepte que les deux adresses du
  portfolio, limite le nombre de questions par visiteur et passe sur un second modèle
  si le premier est saturé.
- `lib/profil.js` : la fiche et les règles de l'assistant. **Tout ce qui s'y trouve peut
  être répété à un visiteur** : n'y mettre que des informations publiables.

## La clé Gemini

Elle est enregistrée dans Vercel (Settings → Environment Variables → `GEMINI_API_KEY`),
jamais dans ce dépôt, qui est public. Pour la changer : générer une nouvelle clé dans
Google AI Studio, remplacer la valeur dans Vercel, puis redéployer.

## Mettre à jour la fiche

1. Modifier `lib/profil.js`.
2. Depuis ce dossier : `vercel deploy --prod`.

Le site n'a pas besoin d'être republié : il appelle toujours la même adresse
(`ASSISTANT_URL` dans `js/site.js`).

## Si l'assistant ne répond plus

Le site affiche alors un message de repli et les questions suggérées continuent de
fonctionner. Causes probables : quota gratuit du jour épuisé (il se réinitialise à minuit,
heure du Pacifique ; environ 500 requêtes par jour pour Flash-Lite, 20 pour Flash), clé
révoquée, ou modèle retiré par Google. Dans ce dernier cas, définir la variable
`GEMINI_MODELS` dans Vercel (par défaut `gemini-3.5-flash-lite,gemini-3.5-flash`, dans
l'ordre d'essai) avec des modèles disponibles, puis redéployer. Les journaux Vercel
(`vercel logs`) indiquent le code d'erreur de Google, sans le contenu des questions.
