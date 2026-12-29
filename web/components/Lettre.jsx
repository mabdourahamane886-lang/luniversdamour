import Envoi from "./Envoi.jsx";

/** La lettre sort de l'enveloppe ; la poche porte les façons de l'envoyer. */
export default function Lettre({ texte, cle, enfants }) {
  return (
    <div className="enveloppe">
      <div className="feuille" key={cle}><p aria-live="polite">{texte}</p></div>
      <div className="poche"><Envoi texte={texte} enfants={enfants} /></div>
    </div>
  );
}
