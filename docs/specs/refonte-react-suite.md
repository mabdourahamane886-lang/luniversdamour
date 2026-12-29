# Refonte React : consigne de reprise

À lire avec `refonte-react.md` (décisions et critères CA-01 à CA-10). Branche : `refonte-react`.

## Déjà fait
- Ancien site rangé dans `ancien-site/` (référence, jamais publié).
- `vite.config.js`, `eslint.config.js`, scripts de `package.json`, `web/index.html`.
- `web/public/` : 7 photos (`<nom>-640.webp` et `-1280.webp`, format 4:3), `partage.jpg`, icône, manifeste, robots.
- `web/lib/` : toute la logique (messages, jeux, espace, stockage, chat, pages). Pas encore testée.

## Reste à faire
1. Dépendances : `react react-dom react-router @fontsource/young-serif @fontsource-variable/albert-sans` ; dev : `vite @vitejs/plugin-react eslint @eslint/js eslint-plugin-react-hooks globals playwright-core axe-core` (`wrangler` reste). Committer `package-lock.json`.
2. `web/main.jsx` (hydratation), `web/entry-server.jsx` (exporte `rendre(chemin)`), `web/App.jsx`, `web/styles.css`, `web/components/`, `web/pages/`.
3. `scripts/prerender.mjs` : une page HTML par route dans `dist/` (`index.html`, `messages.html`, …, `404.html` en noindex), avec titre, description, canonique et Open Graph à la place de `<!--tete-->`, plus `sitemap.xml`.
4. `scripts/verify.mjs` : ne plus chercher `js/` ni `index.html` à la racine.
5. `vercel.json` : `outputDirectory: "dist"`, `framework: null`, `cleanUrls: true`, redirections `/experience` et `/experience.html` vers `/mon-espace`, `/app` et `/amour-ai-dashboard` vers `/amour-ai` ; en-têtes de sécurité et CSP. Garder `functions`.
6. `cloudflare-worker.js` et `wrangler.toml` : servir `dist`, garder `html_handling = "none"` (sinon boucle de redirection), associer `/messages` à `/messages.html`, mêmes redirections et en-têtes, vraie page 404.
7. `server.js` : serveur local qui sert `dist` à travers `cloudflare-worker.js`, pour tester l'API et les pages ensemble.
8. `api/quiz.js` : ajouter `rateLimit` et valider `answers`.
9. Tests unitaires de `web/lib` (`node --test`), tests navigateur des critères (playwright-core), contrôle axe, débordement à 320, 390, 768 et 1440 px. `npm run lint`, `npm test`, `npm run build` doivent réussir. Ajouter lint et tests au workflow `verify-production-build.yml`, aussi sur les demandes de fusion.
10. Relecture du code et audit de sécurité, corrections, puis README à jour.
11. Ouvrir une demande de fusion vers `main`. **Ne pas fusionner, ne pas déployer.** Dire qu'elle remplace la demande n°7, sans la fermer.

## Design
- Couleurs : nuit `#1E1B54` (texte, fonds sombres), rose `#FFC7D6` (surface principale), rose pâle `#FFF0F4`, cerise `#D3154B` (enveloppe, actions), mangue `#FFB627` (une seule grande section), blanc. Sur rose, le texte est toujours nuit.
- Titres : Young Serif. Textes : Albert Sans. Polices hébergées dans le site.
- **Élément signature, en haut de l'accueil** : une phrase à compléter, « Je veux [dire un mot tendre] à [prénom], [avec sincérité]. » (listes et champ intégrés à la phrase). À côté, la photo `heros` et, par-dessus, la lettre qui sort d'une enveloppe cerise. La poche de l'enveloppe porte les boutons Copier, WhatsApp et Adapter avec Amour AI. Seule animation : la lettre ressort de l'enveloppe quand le message change.
- Accueil ensuite : Amour AI (photo `parler`, fond mangue, extrait d'échange signalé comme exemple) ; jeux, quiz et journal en tuiles de tailles différentes sur fond nuit ; une question du soir en très grand ; ce que deviennent vos mots et questions fréquentes.
- Pages : `/messages` (filtres, favoris), `/amour-ai` (conversations à gauche, tiroir sur mobile, dictée, lecture à voix haute, image, mémoire désactivée par défaut), `/jeux` (une grande carte), `/quiz` (vrai score), `/journal` (ajouter, modifier, supprimer avec annulation), `/mon-espace` (défis, série réelle, profil, télécharger ou effacer ses données), `/confidentialite`.
- À éviter : étiquettes en capitales au-dessus des titres, un mot du titre en couleur, cartes toutes identiques, flèches dans les boutons, faux avis, faux chiffres. Formulations sans accord de genre.
- Textes utiles à reprendre : `index.html` de la branche `claude/blissful-lovelace-jwh3h3`.

## Vérité sur la confidentialité (doit rester conforme au code)
Profil, journal, favoris et conversations restent dans le navigateur. Les messages à Amour AI passent par un service d'IA. Si la mémoire est activée, un détail peut être enregistré côté serveur, lié à un cookie d'un an ; aucun bouton ne l'efface aujourd'hui. Effacer les données locales n'efface pas cette mémoire : le dire clairement.
