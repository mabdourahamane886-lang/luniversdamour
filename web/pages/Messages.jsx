import { useState } from "react";
import Envoi from "../components/Envoi.jsx";
import Photo from "../components/Photo.jsx";
import { MODELES, OCCASIONS, PRENOM_MAX, TONS, composer, modelesPour } from "../lib/messages.js";
import { useEspace } from "../lib/useEspace.js";

export default function Messages() {
  const [filtre, setFiltre] = useState("tendre");
  const [ton, setTon] = useState("");
  const [prenom, setPrenom] = useState("");
  const [choisi, setChoisi] = useState(null);
  const [espace, modifier] = useEspace();
  const favoris = filtre === "favoris";
  const liste = (favoris ? MODELES.filter((x) => espace.favoris.includes(x.id)) : modelesPour(filtre))
    .filter((x) => !ton || x.ton === ton);
  const basculer = (id) => modifier((e) => ({
    ...e, favoris: e.favoris.includes(id) ? e.favoris.filter((x) => x !== id) : [...e.favoris, id]
  }));
  return (
    <>
      <section className="titre-page avec-photo">
        <div className="cadre">
          <div><h1>Un message pour chaque moment</h1><p>Choisissez, ajoutez un prénom, envoyez. Ou changez tout avec Amour AI.</p></div>
          <Photo nom="ecrire" prioritaire alt="Un couple regarde ensemble ses téléphones, dans la rue" />
        </div>
      </section>
      <section className="cadre bibliotheque">
        <div className="filtres">
          <fieldset>
            <legend>Occasion</legend>
            {[...OCCASIONS, { id: "favoris", titre: `Mes favoris (${espace.favoris.length})` }].map((o) => (
              <label key={o.id}><input type="radio" name="occasion" checked={filtre === o.id} onChange={() => setFiltre(o.id)} /><span>{o.titre}</span></label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Ton</legend>
            {[{ id: "", titre: "Tous" }, ...TONS].map((t) => (
              <label key={t.id}><input type="radio" name="ton" checked={ton === t.id} onChange={() => setTon(t.id)} /><span>{t.titre}</span></label>
            ))}
          </fieldset>
          <label className="champ">Son prénom (facultatif)
            <input value={prenom} maxLength={PRENOM_MAX} autoComplete="off" onChange={(e) => setPrenom(e.target.value)} />
          </label>
        </div>
        <ul className="modeles">
          {liste.map((modele) => {
            const texte = composer(modele, prenom);
            const favori = espace.favoris.includes(modele.id);
            return (
              <li key={modele.id}>
                <p className="modele-texte">{texte}</p>
                <div className="rangee">
                  <button className="bouton plein" type="button" aria-expanded={choisi === modele.id} onClick={() => setChoisi(choisi === modele.id ? null : modele.id)}>Utiliser ce message</button>
                  <button className="lien" type="button" aria-pressed={favori} onClick={() => basculer(modele.id)}>{favori ? "Retirer des favoris" : "Garder en favori"}</button>
                </div>
                {choisi === modele.id && <Envoi texte={texte} />}
              </li>
            );
          })}
          {!liste.length && <li className="vide">{favoris ? "Aucun favori ici. Ouvrez une occasion et choisissez « Garder en favori »." : "Aucun message pour ce choix."}</li>}
        </ul>
      </section>
    </>
  );
}
