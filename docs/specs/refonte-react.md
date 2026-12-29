# Refonte complète en React

État : **réalisée sur la branche `refonte-react`, à valider par l'humain avant fusion.**

## Dit par l'humain
- Refonte complète du site, visuels professionnels, interface en React.
- Travailler sans attendre, même s'il se déconnecte.

## Décisions prises sans lui (à corriger si besoin)
- **Le serveur ne change presque pas** : `api/` et `src/` (Amour AI) sont gardés. Seul le quiz reçoit une limite d'usage.
- **Une page par besoin** au lieu d'une très longue page « Mon espace ».
- **Nouvelle identité** : indigo de nuit, rose, cerise, mangue. Titres en Young Serif, textes en Albert Sans.
- **Retirés car ils ne fonctionnaient pas** : code couple, connexion du partenaire, calendrier partagé, blocage, signalement, Premium.
- **Chiffres fictifs supprimés** (12 jours, 34 défis, 87 %). Les chiffres viennent maintenant de l'usage réel.
- **Mémoire d'Amour AI désactivée par défaut**, avec un interrupteur visible.
- L'ancien site est rangé dans `ancien-site/`. Il n'est plus publié.

## Approches comparées
1. React + Vite, pages préparées à la construction : **retenue**. Rapide, lisible par Google, compatible Vercel et Cloudflare sans toucher à l'API.
2. Next.js : obligerait à réécrire l'API et l'hébergement Cloudflare.
3. React ajouté dans les pages existantes : pas une vraie refonte.

## Critères d'acceptation
- **CA-01** Sur l'accueil, le visiteur choisit occasion, ton et prénom, et le message change aussitôt. Le prénom est traité comme du texte.
- **CA-02** Il peut copier le message, l'ouvrir dans WhatsApp ou l'adapter avec Amour AI. Le texte n'apparaît pas dans l'adresse du site.
- **CA-03** Dans Messages, il filtre les modèles et garde ses favoris après rechargement.
- **CA-04** Amour AI : envoyer, recevoir, réessayer après une erreur, chercher et supprimer une conversation. Les anciennes conversations sont conservées.
- **CA-05** Le quiz calcule un vrai score à partir des réponses, même si l'IA est indisponible.
- **CA-06** Journal : ajouter, modifier et supprimer un souvenir. Les anciens souvenirs sont conservés.
- **CA-07** Défis : la série et le total sont réels.
- **CA-08** Le visiteur peut télécharger ou effacer ses données locales.
- **CA-09** Les anciennes adresses mènent aux nouvelles pages.
- **CA-10** Rien ne déborde à 320, 390, 768 et 1440 px. Tout marche au clavier, contraste WCAG AA.

## Photos
Licence Unsplash (usage gratuit, crédit facultatif). Identifiants : heros `eBcKjIvXY78`, parler `U7zb_4mTVPQ`, ecrire `zsppCWsxJy0`, jouer `ENX_6-V0FUQ`, quiz `8dJuApFngFs`, souvenir `gdsV6uOPB1U`, espace `q-kJCPPzya0`.
