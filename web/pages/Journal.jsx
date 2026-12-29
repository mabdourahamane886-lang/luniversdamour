import { useRef, useState } from "react";
import Photo from "../components/Photo.jsx";
import { dateLisible, jour } from "../lib/espace.js";
import { useEspace } from "../lib/useEspace.js";

const VIDE = { date: "", title: "", text: "" };

export default function Journal() {
  const [espace, modifier] = useEspace();
  const [saisie, setSaisie] = useState(VIDE);
  const [rang, setRang] = useState(null);
  const [info, setInfo] = useState("");
  const [retire, setRetire] = useState(null);
  const titre = useRef(null);
  const souvenirs = espace.memories
    .map((s, i) => ({ s, i }))
    .sort((a, b) => String(b.s.date).localeCompare(String(a.s.date)) || b.i - a.i);
  const changer = (cle) => (e) => setSaisie((s) => ({ ...s, [cle]: e.target.value }));

  function enregistrer(e) {
    e.preventDefault();
    const souvenir = { date: saisie.date || jour(), title: saisie.title.trim(), text: saisie.text.trim() };
    if (!souvenir.title || !souvenir.text) {
      setInfo("Ajoutez un titre et quelques mots.");
      return;
    }
    const garde = modifier((x) => ({
      ...x, memories: rang === null ? [...x.memories, souvenir] : x.memories.map((m, i) => (i === rang ? { ...m, ...souvenir } : m))
    }));
    setInfo(garde ? "Souvenir enregistré sur cet appareil." : "Votre navigateur bloque l’enregistrement : ce souvenir disparaîtra à la fermeture de la page.");
    setSaisie(VIDE);
    setRang(null);
    setRetire(null);
  }
  function modifierSouvenir({ s, i }) {
    setSaisie({ date: s.date || "", title: s.title || "", text: s.text || "" });
    setRang(i);
    setInfo("");
    titre.current?.focus();
  }
  function supprimer({ s, i }) {
    modifier((x) => ({ ...x, memories: x.memories.filter((_, k) => k !== i) }));
    setRetire({ s, i });
    setInfo("Souvenir supprimé.");
    setRang(null);
    setSaisie(VIDE);
  }
  function annuler() {
    modifier((x) => ({ ...x, memories: x.memories.toSpliced(retire.i, 0, retire.s) }));
    setRetire(null);
    setInfo("Souvenir rétabli.");
  }
  return (
    <>
      <section className="titre-page avec-photo">
        <div className="cadre">
          <div><h1>Gardez les petits moments</h1><p>La promenade de dimanche, le fou rire dans la cuisine, le premier message. Ils restent sur cet appareil.</p></div>
          <Photo nom="souvenir" prioritaire alt="Deux mains se tiennent, sur un fond clair" />
        </div>
      </section>
      <section className="cadre section journal">
        <form className="formulaire" onSubmit={enregistrer}>
          <h2>{rang === null ? "Nouveau souvenir" : "Modifier le souvenir"}</h2>
          <label className="champ">Titre<input ref={titre} required maxLength={120} value={saisie.title} onChange={changer("title")} /></label>
          <label className="champ">Date<input type="date" value={saisie.date} onChange={changer("date")} /></label>
          <label className="champ">Ce qui s’est passé<textarea required rows={5} maxLength={5000} value={saisie.text} onChange={changer("text")} /></label>
          <div className="rangee">
            <button className="bouton plein" type="submit">Enregistrer</button>
            {rang !== null && <button className="lien" type="button" onClick={() => { setRang(null); setSaisie(VIDE); }}>Annuler</button>}
          </div>
          <p className="etat" role="status">{info}{" "}{retire && <button className="lien" type="button" onClick={annuler}>Rétablir</button>}</p>
        </form>
        <ol className="souvenirs">
          {souvenirs.map((x) => (
            <li key={x.i}>
              <time dateTime={x.s.date}>{dateLisible(x.s.date)}</time>
              <h3>{x.s.title}</h3>
              <p>{x.s.text}</p>
              <div className="rangee">
                <button className="lien" type="button" onClick={() => modifierSouvenir(x)}>Modifier<span className="invisible"> {x.s.title}</span></button>
                <button className="lien" type="button" onClick={() => supprimer(x)}>Supprimer<span className="invisible"> {x.s.title}</span></button>
              </div>
            </li>
          ))}
          {!souvenirs.length && <li className="vide">Votre journal est vide. Commencez par le dernier moment qui vous a fait sourire.</li>}
        </ol>
      </section>
    </>
  );
}
