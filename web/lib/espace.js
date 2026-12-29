import { DEFIS } from "./jeux.js";

export const CLE_ESPACE = "luniversdamour.experience.v1";
// L'ancien site affichait 34 défis fictifs au départ : on ne garde que les vrais.
const DEFIS_FICTIFS = 34;

export function jour(date = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function veille(cle) {
  const [a, mo, j] = cle.split("-").map(Number);
  return jour(new Date(a, mo - 1, j - 1));
}

export function lireEspace(brut) {
  const s = brut && typeof brut === "object" && !Array.isArray(brut) ? brut : {};
  const objet = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const defis = {};
  for (const [cle, ids] of Object.entries(objet(s.defis))) if (Array.isArray(ids)) defis[cle] = ids;
  return {
    ...s,
    profile: objet(s.profile),
    memories: Array.isArray(s.memories) ? s.memories.filter((x) => x && typeof x === "object") : [],
    favoris: Array.isArray(s.favoris) ? s.favoris : [],
    defis,
    quiz: objet(s.quiz)
  };
}

export function defisDuJour(cle, nombre = 3) {
  const [a, mo, j] = cle.split("-").map(Number);
  const rang = Math.floor(Date.UTC(a, mo - 1, j) / 86400000);
  return Array.from({ length: nombre }, (_, i) => DEFIS[(rang * nombre + i) % DEFIS.length]);
}

export function basculerDefi(espace, cle, id) {
  const faits = espace.defis[cle] || [];
  const suite = faits.includes(id) ? faits.filter((x) => x !== id) : [...faits, id];
  return { ...espace, defis: { ...espace.defis, [cle]: suite } };
}

export function serie(defis, aujourdhui) {
  const fait = (cle) => (defis[cle] || []).length > 0;
  let cle = fait(aujourdhui) ? aujourdhui : veille(aujourdhui);
  let total = 0;
  while (fait(cle)) {
    total += 1;
    cle = veille(cle);
  }
  return total;
}

export function totalDefis(espace) {
  const anciens = Math.max(0, (Number(espace.done) || DEFIS_FICTIFS) - DEFIS_FICTIFS);
  return anciens + Object.values(espace.defis).reduce((n, ids) => n + ids.length, 0);
}

export function dateLisible(cle) {
  const d = new Date(`${cle}T12:00:00`);
  return Number.isNaN(d.getTime())
    ? String(cle || "")
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}
