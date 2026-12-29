import { useCallback, useSyncExternalStore } from "react";

// Tout reste dans le navigateur. Si le stockage est bloqué, la valeur vit en mémoire pour la visite.
const memoire = new Map();
const abonnes = new Set();
const prevenir = () => abonnes.forEach((f) => f());

export function lireBrut(cle) {
  if (memoire.has(cle)) return memoire.get(cle);
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

/** Renvoie false si le navigateur a refusé d'enregistrer (stockage plein ou bloqué). */
export function ecrire(cle, valeur) {
  const texte = JSON.stringify(valeur);
  let garde = true;
  try {
    localStorage.setItem(cle, texte);
    memoire.delete(cle);
  } catch {
    memoire.set(cle, texte);
    garde = false;
  }
  prevenir();
  return garde;
}

export function analyser(texte) {
  try {
    return texte ? JSON.parse(texte) : null;
  } catch {
    return null;
  }
}

function abonner(f) {
  abonnes.add(f);
  const autreOnglet = (e) => {
    if (e.storageArea === localStorage) f();
  };
  window.addEventListener("storage", autreOnglet);
  return () => {
    abonnes.delete(f);
    window.removeEventListener("storage", autreOnglet);
  };
}

/** Texte brut de la clé ; null pendant la préparation des pages, pour garder un affichage identique. */
export function useBrut(cle) {
  return useSyncExternalStore(abonner, useCallback(() => lireBrut(cle), [cle]), () => null);
}

const rien = () => () => {};
/** Faux dans la page préparée, vrai une fois React démarré. */
export const usePret = () => useSyncExternalStore(rien, () => true, () => false);

const PREFIXE = "luniversdamour.";

export function toutesLesDonnees() {
  const sortie = {};
  try {
    for (const cle of Object.keys(localStorage)) {
      if (cle.startsWith(PREFIXE)) sortie[cle] = analyser(localStorage.getItem(cle)) ?? localStorage.getItem(cle);
    }
  } catch {
    // Stockage bloqué : seules les données en mémoire existent.
  }
  for (const [cle, texte] of memoire) sortie[cle] = analyser(texte);
  return sortie;
}

export function toutEffacer() {
  memoire.clear();
  for (const zone of ["localStorage", "sessionStorage"]) {
    try {
      const stockage = window[zone];
      Object.keys(stockage).filter((c) => c.startsWith(PREFIXE)).forEach((c) => stockage.removeItem(c));
    } catch {
      // Rien à effacer si le stockage est bloqué.
    }
  }
  prevenir();
}
