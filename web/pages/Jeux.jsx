import { useState } from "react";
import Photo from "../components/Photo.jsx";
import { PAQUETS, tirer } from "../lib/jeux.js";
import { lienWhatsApp } from "../lib/messages.js";

export default function Jeux() {
  const [actif, setActif] = useState(PAQUETS[0].id);
  const [tirages, setTirages] = useState({});
  const paquet = PAQUETS.find((p) => p.id === actif);
  const tirage = tirages[actif];
  const carte = tirage ? paquet.cartes[tirage.carte] : null;
  return (
    <section className="jeux">
      <div className="cadre jeux-grille">
        <div>
          <h1>Tirez une carte, parlez-vous</h1>
          <p>Un seul téléphone suffit. Tirez chacun votre tour. On a toujours le droit de passer.</p>
          <fieldset className="paquets">
            <legend>Choisissez un paquet</legend>
            {PAQUETS.map((p) => (
              <label key={p.id}><input type="radio" name="paquet" checked={actif === p.id} onChange={() => setActif(p.id)} /><span>{p.titre}</span></label>
            ))}
          </fieldset>
          <Photo nom="jouer" alt="Un couple en tenue de fête se regarde en souriant" />
        </div>
        <div className="carte-zone">
          <div className="carte" key={`${actif}-${tirage?.carte ?? "dos"}`}>
            <p aria-live="polite">{carte || "Votre première carte vous attend."}</p>
            <span>{paquet.titre}. {paquet.aide}</span>
          </div>
          <div className="rangee">
            <button className="bouton mangue" type="button" onClick={() => setTirages((t) => ({ ...t, [actif]: tirer(paquet.cartes.length, t[actif]?.vues || []) }))}>
              {carte ? "Tirer la suivante" : "Tirer une carte"}
            </button>
            {carte && <a className="lien-clair" href={lienWhatsApp(carte)} target="_blank" rel="noopener noreferrer">Envoyer sur WhatsApp</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
