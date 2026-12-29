export const SITE = "https://luniversdamour.vercel.app";

export const PAGES = {
  "/": ["L’univers d’amour, trouvez les mots pour lui dire", "Composez un message d’amour, préparez une conversation délicate avec Amour AI et retrouvez-vous à deux. Gratuit et sans compte."],
  "/messages": ["Messages d’amour à envoyer", "Mots tendres, pardon, anniversaire, bonne nuit : des modèles sincères ou légers à personnaliser et à envoyer."],
  "/amour-ai": ["Amour AI, préparer une conversation", "Racontez la situation. Amour AI vous aide à y voir clair et à formuler ce que vous voulez dire."],
  "/jeux": ["Jeux pour couple", "Questions, vérités, défis et idées de rendez-vous à tirer au hasard, à deux."],
  "/quiz": ["Quiz de couple", "Confiance, communication, complicité : quatre questions pour ouvrir la discussion."],
  "/journal": ["Journal de souvenirs", "Notez vos moments à deux. Ils restent sur votre appareil."],
  "/mon-espace": ["Mon espace", "Vos défis du jour, votre profil et vos données."],
  "/confidentialite": ["Confidentialité", "Ce que le site garde, ce qu’il transmet et comment tout effacer."]
};
export const INTROUVABLE = ["Page introuvable", "Cette page n’existe pas ou a changé d’adresse."];

export function titrePage(chemin) {
  const [titre] = PAGES[chemin] || INTROUVABLE;
  return chemin === "/" ? titre : `${titre} | L’univers d’amour`;
}

/** Anciennes ancres de experience.html vers les nouvelles pages. */
export const ANCRES = {
  "#journal": "/journal", "#jeux": "/jeux", "#messages": "/messages",
  "#compatibilite": "/quiz", "#securite": "/confidentialite"
};
