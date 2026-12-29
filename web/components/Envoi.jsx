import { useState } from "react";
import { Link } from "react-router";
import { deposerPrompt } from "../lib/chat.js";
import { lienWhatsApp } from "../lib/messages.js";

/** Copier, WhatsApp et Amour AI pour un texte donné. */
export default function Envoi({ texte, enfants }) {
  const [etat, setEtat] = useState({ texte: "", info: "" });
  async function copier() {
    try {
      await navigator.clipboard.writeText(texte);
      setEtat({ texte, info: "Message copié." });
    } catch {
      setEtat({ texte, info: "La copie est bloquée par votre navigateur. Sélectionnez le texte, puis copiez-le." });
    }
  }
  return (
    <>
      <div className="envoi">
        <button className="bouton" type="button" onClick={copier}>Copier</button>
        <a className="bouton" href={lienWhatsApp(texte)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <Link className="bouton" to="/amour-ai" onClick={() => deposerPrompt(`Aide-moi à adapter ce message avec mes mots :\n${texte}`)}>Adapter avec Amour AI</Link>
        {enfants}
      </div>
      <p className="etat" role="status">{etat.texte === texte ? etat.info : ""}</p>
    </>
  );
}
