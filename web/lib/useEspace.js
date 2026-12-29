import { useCallback, useMemo } from "react";
import { CLE_ESPACE, lireEspace } from "./espace.js";
import { analyser, ecrire, lireBrut, useBrut } from "./stockage.js";

export function useEspace() {
  const brut = useBrut(CLE_ESPACE);
  const espace = useMemo(() => lireEspace(analyser(brut)), [brut]);
  // On relit avant d'écrire : un autre onglet a pu modifier les données.
  const modifier = useCallback((f) => ecrire(CLE_ESPACE, f(lireEspace(analyser(lireBrut(CLE_ESPACE))))), []);
  return [espace, modifier];
}
