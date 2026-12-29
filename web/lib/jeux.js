export const PAQUETS = [
  { id: "question", titre: "Questions", aide: "Chacun répond à son tour, sans couper l’autre.", cartes: [
    "Quel est ton souvenir préféré de nous ?",
    "Quelle habitude veux-tu garder toute ta vie ?",
    "Quelle petite chose te fait sentir que je t’aime ?",
    "Quel voyage rêves-tu de faire ensemble ?",
    "Qu’aimerais-tu qu’on améliore tous les deux ?",
    "Quel moment récent t’a fait du bien ?",
    "Qu’est-ce que tu veux construire dans les trois prochaines années ?",
    "Quand as-tu eu l’impression que je t’écoutais vraiment ?",
    "Quelle qualité de tes parents aimerais-tu transmettre ?",
    "De quoi as-tu besoin quand tu te tais ?"
  ] },
  { id: "verite", titre: "Vérité", aide: "Une réponse honnête, et le droit de passer.", cartes: [
    "Quelle a été ta première impression de moi ?",
    "Quel cadeau as-tu fait semblant d’aimer ?",
    "Quelle est ta plus petite jalousie ?",
    "Quel compliment aimerais-tu entendre plus souvent ?",
    "Qu’as-tu raconté de moi à tes amis en premier ?",
    "Quelle manie de moi te fait sourire en secret ?",
    "Quel sujet évites-tu avec moi ?",
    "Quelle chanson te fait penser à nous ?"
  ] },
  { id: "defi", titre: "Défi", aide: "À faire maintenant, tous les deux.", cartes: [
    "Imitez l’autre au téléphone pendant une minute.",
    "Regardez-vous dans les yeux trente secondes, sans rire.",
    "Dansez sur la prochaine chanson que la radio propose.",
    "Dites trois qualités de l’autre en moins de dix secondes.",
    "Refaites votre toute première photo ensemble.",
    "Écrivez un mot doux de la main avec laquelle vous n’écrivez pas.",
    "Racontez votre rencontre en exagérant tout.",
    "Offrez un massage des mains de deux minutes."
  ] },
  { id: "rendezvous", titre: "Rendez-vous", aide: "Une idée simple pour cette semaine.", cartes: [
    "Préparez une boisson et regardez le coucher du soleil ensemble.",
    "Marchez trente minutes sans téléphone.",
    "Écrivez chacun trois choses que vous aimez chez l’autre, puis échangez.",
    "Cuisinez le plat d’enfance de l’un, puis de l’autre.",
    "Retournez à l’endroit de votre premier rendez-vous.",
    "Faites le marché ensemble avec un petit budget et une surprise chacun.",
    "Choisissez cinq photos de vous deux et racontez-les.",
    "Passez une soirée sans écran, à la bougie."
  ] }
];

export const DEFIS = [
  { id: "gratitude", titre: "Remercier", texte: "Remerciez votre partenaire pour une chose précise, faite cette semaine." },
  { id: "question", titre: "Poser une vraie question", texte: "Parlez d’un rêve, d’un projet ou d’un souvenir pendant dix minutes." },
  { id: "souvenir", titre: "Créer un souvenir", texte: "Une promenade, un appel, une photo : même court, ça compte." },
  { id: "compliment", titre: "Complimenter", texte: "Dites une qualité que vous admirez, avec un exemple." },
  { id: "ecoute", titre: "Écouter jusqu’au bout", texte: "Laissez l’autre finir, puis redites avec vos mots ce que vous avez compris." },
  { id: "aide", titre: "Alléger sa journée", texte: "Prenez en charge une tâche que l’autre fait d’habitude." },
  { id: "message", titre: "Envoyer un mot", texte: "Un message au milieu de la journée, sans rien demander en retour." },
  { id: "ecran", titre: "Poser le téléphone", texte: "Un repas entier sans écran." },
  { id: "projet", titre: "Prévoir quelque chose", texte: "Fixez ensemble la date de votre prochain moment à deux." }
];

/** Choisit une carte différente ; ne répète rien tant que le paquet n'est pas épuisé. */
export function tirer(total, vues, hasard = Math.random) {
  const derniere = vues.at(-1);
  let restantes = [...Array(total).keys()].filter((i) => !vues.includes(i));
  let base = vues;
  if (!restantes.length) {
    restantes = [...Array(total).keys()].filter((i) => i !== derniere);
    base = [];
  }
  const carte = restantes[Math.floor(hasard() * restantes.length)];
  return { carte, vues: [...base, carte] };
}
