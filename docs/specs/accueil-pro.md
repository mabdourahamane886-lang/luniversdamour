# Page d'accueil professionnelle

État : **maquette validée et intégrée** dans `index.html`. Maquette : `docs/design/maquettes/accueil.html`. Tests : `npm run test:accueil`.

## Dit par l'humain
- Une page d'accueil professionnelle, en suivant les règles de l'équipe.

## Mes hypothèses
- « Pro » veut dire : claire dès le premier écran, utile sans détour, rassurante, sans promesse fausse.
- L'identité actuelle reste (rose et bordeaux, Newsreader et Figtree, photo du couple).
- Public : personnes francophones, surtout sur téléphone.

## Problème
La page actuelle est soignée, mais le premier écran ne montre pas l'outil. Elle n'explique pas non plus comment ça marche, si c'est gratuit, ni ce que deviennent les données.

## Règles
- Un seul rôle : visiteur, sans compte.
- Aucun faux avis, faux chiffre ni logo de partenaire.
- Le score de compatibilité n'est pas mis en avant : `experience.html` le tire au hasard.
- Le texte sur la confidentialité doit rester conforme au code.

## Critères d'acceptation
- **CA-01** Étant donné un visiteur, quand la page s'ouvre, alors il voit la promesse, « Écrire un message », « Parler à Amour AI » et « Gratuit et sans compte ».
- **CA-02** Quand il change l'occasion, le ton ou le prénom, alors le message change aussitôt et le prénom est affiché comme du texte, jamais comme du HTML.
- **CA-03** Quand il clique sur « Copier le message », alors le texte est copié et confirmé. Si la copie est bloquée, le texte est sélectionné et la marche à suivre est affichée.
- **CA-04** Quand il clique sur « Envoyer sur WhatsApp », alors WhatsApp s'ouvre avec le message affiché.
- **CA-05** Quand il clique sur « Adapter avec Amour AI », alors le message est prêt dans le champ d'Amour AI, sans être envoyé, et n'apparaît pas dans l'adresse.
- **CA-06** Quand il tire une autre question, alors une question différente s'affiche.
- **CA-07** À 320, 390, 768 et 1440 px, rien ne déborde. Sur petit écran, le menu s'ouvre et se ferme au bouton et avec Échap.
- **CA-08** Tout est utilisable au clavier et le contraste atteint WCAG AA.

## Données personnelles
- Prénom et message : composés dans le navigateur. « Adapter » les garde dans `sessionStorage` (clé `luniversdamour.prompt`), effacé dès la lecture.
- Amour AI : les messages passent par un fournisseur d'IA. `src/services/ai-memory-service.js` peut enregistrer un prénom, un goût ou un objectif dans Supabase, lié à un cookie d'un an. Aucun bouton ne permet aujourd'hui de supprimer cette mémoire. À revoir par `protection-donnees`.

## Intégration
1. Fait : reporter la maquette dans `index.html` : liens, URL canonique, balises Open Graph, `robots` en `index,follow`.
2. Fait : dans Amour AI, lire `luniversdamour.prompt` et remplir le champ. Lire aussi `?prompt=`, que `experience.html` envoie et que personne ne lisait.
3. Fait : tests des critères. Reste à faire avant la mise en production : relecture et audit de sécurité indépendants.

## Plus tard
- Remplacer les chiffres fictifs de Mon espace (12 jours, 34 défis, 87 %).
- Bouton « Effacer ma mémoire Amour AI ».
- Vrais témoignages, avec accord écrit.
