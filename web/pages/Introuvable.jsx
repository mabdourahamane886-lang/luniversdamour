import { Link } from "react-router";

export default function Introuvable() {
  return (
    <section className="cadre section texte">
      <h1>Cette page n’existe pas</h1>
      <p className="chapeau">Elle a peut-être changé d’adresse.</p>
      <div className="rangee"><Link className="bouton plein" to="/">Revenir à l’accueil</Link><Link className="lien" to="/messages">Trouver un message</Link></div>
    </section>
  );
}
