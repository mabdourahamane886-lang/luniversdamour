import { Link } from "react-router";

export default function Pied() {
  return (
    <footer className="pied">
      <div className="cadre pied-ligne">
        <p className="pied-nom">L’univers d’amour</p>
        <nav aria-label="Pied de page">
          <Link to="/messages">Messages</Link>
          <Link to="/amour-ai">Amour AI</Link>
          <Link to="/mon-espace">Mon espace</Link>
          <Link to="/confidentialite">Confidentialité</Link>
        </nav>
        <p>© 2026 L’univers d’amour</p>
      </div>
    </footer>
  );
}
