import { useRef, useState } from "react";
import { Link } from "react-router";
import Photo from "../components/Photo.jsx";
import { basculerDefi, defisDuJour, jour, serie, totalDefis } from "../lib/espace.js";
import { toutEffacer, toutesLesDonnees, usePret } from "../lib/stockage.js";
import { useEspace } from "../lib/useEspace.js";

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

function Defis({ espace, modifier }) {
  const cle = jour();
  const faits = espace.defis[cle] || [];
  const suite = serie(espace.defis, cle);
  return (
    <section className="cadre section">
      <h2>Vos défis du jour</h2>
      <p className="bilan">{suite ? `${pluriel(suite, "jour")} de suite` : "Cochez un défi pour lancer votre série"}. {pluriel(totalDefis(espace), "défi")} en tout, {pluriel(espace.memories.length, "souvenir")} au journal.</p>
      <ul className="defis">
        {defisDuJour(cle).map((d) => (
          <li key={d.id}><label>
            <input type="checkbox" checked={faits.includes(d.id)} onChange={() => modifier((x) => basculerDefi(x, cle, d.id))} />
            <span><strong>{d.titre}</strong>{d.texte}</span>
          </label></li>
        ))}
      </ul>
    </section>
  );
}

function Profil({ espace, modifier }) {
  const [saisie, setSaisie] = useState({ nickname: "", location: "", about: "", ...espace.profile });
  const [info, setInfo] = useState("");
  const changer = (cle) => (e) => { setSaisie((s) => ({ ...s, [cle]: e.target.value })); setInfo(""); };
  function enregistrer(e) {
    e.preventDefault();
    const garde = modifier((x) => ({ ...x, profile: { ...x.profile, ...saisie } }));
    setInfo(garde ? "Profil enregistré sur cet appareil." : "Votre navigateur bloque l’enregistrement.");
  }
  return (
    <form className="formulaire" onSubmit={enregistrer}>
      <h2>Votre profil</h2>
      <label className="champ">Pseudo<input maxLength={60} autoComplete="nickname" value={saisie.nickname} onChange={changer("nickname")} /></label>
      <label className="champ">Ville ou pays<input maxLength={80} value={saisie.location} onChange={changer("location")} /></label>
      <label className="champ">Quelques mots sur vous<textarea rows={4} maxLength={600} value={saisie.about} onChange={changer("about")} /></label>
      <button className="bouton plein" type="submit">Enregistrer</button>
      <p className="etat" role="status">{info}</p>
    </form>
  );
}

function Donnees({ apres }) {
  const boite = useRef(null);
  function telecharger() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(toutesLesDonnees(), null, 2)], { type: "application/json" }));
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = `univers-damour-${jour()}.json`;
    lien.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="donnees">
      <h2>Vos données</h2>
      <p>Profil, journal, défis, favoris et conversations sont enregistrés dans ce navigateur. Si vous videz ses données, ils disparaissent.</p>
      <div className="rangee">
        <button className="bouton" type="button" onClick={telecharger}>Télécharger mes données</button>
        <button className="lien" type="button" onClick={() => boite.current.showModal()}>Tout effacer</button>
      </div>
      <Link className="lien" to="/confidentialite">Ce que le site garde et transmet</Link>
      <dialog ref={boite} aria-labelledby="effacer-titre">
        <h2 id="effacer-titre">Tout effacer de cet appareil ?</h2>
        <p>Votre profil, votre journal, vos défis, vos favoris et vos conversations seront supprimés. Vous ne pourrez pas les récupérer.</p>
        <div className="rangee">
          <button className="bouton cerise" type="button" onClick={() => { toutEffacer(); boite.current.close(); apres(); }}>Tout effacer</button>
          <button className="lien" type="button" onClick={() => boite.current.close()}>Garder mes données</button>
        </div>
      </dialog>
    </div>
  );
}

export default function MonEspace() {
  const [espace, modifier] = useEspace();
  const pret = usePret();
  const [version, setVersion] = useState(0);
  const nom = espace.profile.nickname;
  return (
    <>
      <section className="titre-page avec-photo">
        <div className="cadre">
          <div><h1>{nom ? `Bonjour ${nom}` : "Votre espace"}</h1><p>Un geste par jour, vos souvenirs, et la main sur vos données.</p></div>
          <Photo nom="espace" prioritaire alt="Un couple front contre front, en forêt" />
        </div>
      </section>
      {/* La date et les données n'existent que dans le navigateur. */}
      {pret && <Defis espace={espace} modifier={modifier} />}
      <section className="cadre section deux-colonnes">
        {pret && <Profil key={version} espace={espace} modifier={modifier} />}
        <Donnees apres={() => setVersion((v) => v + 1)} />
      </section>
    </>
  );
}
