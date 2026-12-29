import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

const LIENS = [
  ["/messages", "Messages"], ["/amour-ai", "Amour AI"], ["/jeux", "Jeux"],
  ["/quiz", "Quiz"], ["/journal", "Journal"], ["/mon-espace", "Mon espace"]
];

export default function Entete() {
  const { pathname } = useLocation();
  // Le menu est lié à la page où il a été ouvert : changer de page le ferme.
  const [ouvertSur, setOuvertSur] = useState(null);
  const ouvert = ouvertSur === pathname;
  const bouton = useRef(null);
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e) => {
      if (e.key === "Escape") {
        setOuvertSur(null);
        bouton.current?.focus();
      }
    };
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [ouvert]);
  return (
    <header className="entete">
      <div className="cadre entete-ligne">
        <Link className="marque" to="/">
          <svg viewBox="0 0 40 28" width="34" height="24" aria-hidden="true"><path d="M0 0h40v28H0z" fill="#fff" /><path d="M0 0l20 17L40 0z" fill="#d3154b" /></svg>
          L’univers d’amour
        </Link>
        <button ref={bouton} className="menu-bouton" type="button" aria-expanded={ouvert} aria-controls="menu" onClick={() => setOuvertSur(ouvert ? null : pathname)}>
          {ouvert ? "Fermer" : "Menu"}
        </button>
        <nav id="menu" className={ouvert ? "menu ouvert" : "menu"} aria-label="Navigation principale">
          {LIENS.map(([vers, nom]) => <NavLink key={vers} to={vers} onClick={() => setOuvertSur(null)}>{nom}</NavLink>)}
        </nav>
      </div>
    </header>
  );
}
