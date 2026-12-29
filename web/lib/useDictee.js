import { useEffect, useRef, useState } from "react";

const Reconnaissance = () => window.SpeechRecognition || window.webkitSpeechRecognition;

/** Dictée du navigateur. `surTexte` reçoit chaque phrase reconnue. */
export function useDictee(surTexte, surErreur) {
  const [ecoute, setEcoute] = useState(false);
  const courante = useRef(null);
  useEffect(() => () => courante.current?.abort(), []);
  function basculer() {
    if (ecoute) {
      courante.current?.stop();
      return;
    }
    const Type = Reconnaissance();
    if (!Type) {
      surErreur("La dictée n’est pas disponible dans ce navigateur.");
      return;
    }
    const r = new Type();
    r.lang = "fr-FR";
    r.onresult = (e) => surTexte(e.results[0][0].transcript);
    r.onerror = (e) => {
      if (e.error === "not-allowed") surErreur("Autorisez le micro dans votre navigateur pour dicter.");
      else if (e.error !== "aborted" && e.error !== "no-speech") surErreur("La dictée s’est arrêtée. Réessayez.");
    };
    r.onend = () => setEcoute(false);
    courante.current = r;
    r.start();
    setEcoute(true);
  }
  return [ecoute, basculer];
}
