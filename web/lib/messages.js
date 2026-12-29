// {n} = prénom saisi, sinon le mot par défaut du modèle.
export const OCCASIONS = [
  { id: "tendre", choix: "dire un mot tendre", titre: "Un mot tendre" },
  { id: "matin", choix: "souhaiter une belle journée", titre: "Bonjour" },
  { id: "nuit", choix: "souhaiter bonne nuit", titre: "Bonne nuit" },
  { id: "pardon", choix: "demander pardon", titre: "Demander pardon" },
  { id: "merci", choix: "dire merci", titre: "Dire merci" },
  { id: "anniversaire", choix: "souhaiter un anniversaire", titre: "Un anniversaire" },
  { id: "declaration", choix: "déclarer ma flamme", titre: "Une déclaration" },
  { id: "distance", choix: "dire « tu me manques »", titre: "À distance" }
];

export const TONS = [
  { id: "sincere", choix: "avec sincérité", titre: "Sincère" },
  { id: "leger", choix: "avec humour", titre: "Léger" }
];

const m = (occasion, ton, defaut, texte) => ({ id: "", occasion, ton, defaut, texte });

export const MODELES = [
  m("tendre", "sincere", "Mon amour", "{n},\nje ne te le dis pas assez : les jours ordinaires avec toi sont mes préférés."),
  m("tendre", "sincere", "Mon cœur", "{n},\navec toi, je n’ai pas besoin de faire semblant d’aller bien. C’est rare, et je voulais t’en remercier."),
  m("tendre", "leger", "Mon amour", "{n},\nje pensais à toi. Bon, comme à peu près toutes les dix minutes, mais cette fois je te l’écris."),
  m("tendre", "leger", "Mon cœur", "{n},\nj’ai fait la liste de mes endroits préférés. Tu es dans tous, surtout le canapé."),
  m("matin", "sincere", "mon amour", "Bonjour {n}.\nJe ne sais pas ce que ta journée te réserve, mais je suis avec toi, même de loin."),
  m("matin", "sincere", "mon cœur", "Bonjour {n}.\nPrends soin de toi aujourd’hui. Et ce soir, raconte-moi tout, même les détails."),
  m("matin", "leger", "mon amour", "Bonjour {n}.\nLe soleil s’est levé, moi aussi, et un seul de nous deux l’a fait avec le sourire. C’est lui."),
  m("matin", "leger", "mon cœur", "Bonjour {n}.\nMission du jour : boire de l’eau, sourire une fois, et penser à moi au moins trois."),
  m("nuit", "sincere", "mon amour", "Bonne nuit {n}.\nPose tout ce qui pèse. Demain, on s’en occupera à deux."),
  m("nuit", "sincere", "mon cœur", "Dors bien, {n}.\nMa journée se termine mieux quand le dernier mot est pour toi."),
  m("nuit", "leger", "mon amour", "Bonne nuit {n}.\nSi tu rêves de moi, ménage un peu mon personnage."),
  m("nuit", "leger", "mon cœur", "Bonne nuit {n}.\nJe te laisse toute la couette. Profites-en, c’est seulement parce que je ne suis pas là."),
  m("pardon", "sincere", "Mon amour", "{n}, pardon pour mes mots d’hier.\nJe voulais avoir raison, alors que je voulais surtout te comprendre. On en reparle ce soir ?"),
  m("pardon", "sincere", "Mon cœur", "{n}, je t’ai fait de la peine et je le regrette.\nJe ne cherche pas d’excuse. J’aimerais t’écouter, quand tu seras d’accord."),
  m("pardon", "leger", "Mon amour", "{n}, j’ai rejoué notre dispute dans ma tête.\nMême dans ma version, c’est moi qui ai tort. Pardon. J’apporte le dîner ?"),
  m("pardon", "leger", "Mon cœur", "{n}, après enquête, le coupable a été retrouvé : c’est moi.\nPardon. Je me rends, avec un câlin."),
  m("merci", "sincere", "Mon amour", "{n}, merci.\nPour ce que tu fais, et surtout pour ce que tu fais sans le dire. Je le vois."),
  m("merci", "sincere", "Mon cœur", "{n}, merci d’avoir été là.\nTu n’as pas tout réglé, ta présence a suffi. C’était exactement ce qu’il fallait."),
  m("merci", "leger", "Mon amour", "{n}, merci de me supporter.\nJe sais que le poste est exigeant et que les congés sont rares."),
  m("merci", "leger", "Mon cœur", "{n}, merci pour tout.\nJe voulais t’offrir une médaille, mais tu aurais dit que ce n’était pas la peine."),
  m("anniversaire", "sincere", "mon amour", "Joyeux anniversaire, {n}.\nTu rends chaque année plus belle que la précédente. J’ai hâte de vivre la prochaine à tes côtés."),
  m("anniversaire", "sincere", "mon cœur", "Joyeux anniversaire, {n}.\nJe te souhaite une année qui te ressemble : généreuse, vivante, et pleine de rires."),
  m("anniversaire", "leger", "mon amour", "Joyeux anniversaire, {n} !\nUn an de plus, et toujours aucune envie de partager le dessert avec quelqu’un d’autre que toi."),
  m("anniversaire", "leger", "mon cœur", "Joyeux anniversaire, {n} !\nTu ne vieillis pas, tu prends de la valeur. Je garde le certificat."),
  m("declaration", "sincere", "Tu sais", "{n},\nje ne sais pas faire de grandes phrases. Mais quand quelque chose de beau m’arrive, c’est à toi que je veux le raconter."),
  m("declaration", "sincere", "Écoute", "{n},\nje t’aime. Je l’ai pensé souvent avant d’oser l’écrire, et je le pense encore plus en l’écrivant."),
  m("declaration", "leger", "Bon", "{n},\nj’ai cherché une excuse pour t’écrire, puis je me suis dit que « tu me plais » suffisait."),
  m("declaration", "leger", "Voilà", "{n},\nj’ai essayé de ne pas penser à toi. J’ai tenu quatre minutes, ce qui est déjà un record."),
  m("distance", "sincere", "Mon amour", "{n},\nil y a des kilomètres entre nous, mais ma journée commence quand même par toi."),
  m("distance", "sincere", "Mon cœur", "{n},\ntu me manques dans les petites choses : deux tasses, ta voix dans la pièce d’à côté, ton rire."),
  m("distance", "leger", "Mon amour", "{n},\nla distance a un seul avantage : personne ne me vole la couette. Reviens vite la prendre."),
  m("distance", "leger", "Mon cœur", "{n},\nje compte les jours. J’ai perdu le fil deux fois et j’ai recommencé : c’est dire si je pense à toi.")
];
{
  const rang = {};
  for (const modele of MODELES) {
    const cle = `${modele.occasion}-${modele.ton}`;
    rang[cle] = (rang[cle] || 0) + 1;
    modele.id = `${cle}-${rang[cle]}`;
  }
}

export const PRENOM_MAX = 30;

export function composer(modele, prenom = "") {
  const nom = String(prenom).trim().slice(0, PRENOM_MAX) || modele.defaut;
  // Fonction et non chaîne : un prénom contenant « $& » ne doit rien déclencher.
  return modele.texte.replace("{n}", () => nom);
}

export function modelesPour(occasion, ton) {
  return MODELES.filter((x) => (!occasion || x.occasion === occasion) && (!ton || x.ton === ton));
}

export const lienWhatsApp = (texte) => `https://wa.me/?text=${encodeURIComponent(texte)}`;
