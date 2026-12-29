import { useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router";
import { ANCRES, titrePage } from "./lib/pages.js";
import Entete from "./components/Entete.jsx";
import Pied from "./components/Pied.jsx";
import Accueil from "./pages/Accueil.jsx";
import Messages from "./pages/Messages.jsx";
import AmourAI from "./pages/AmourAI.jsx";
import Jeux from "./pages/Jeux.jsx";
import Quiz from "./pages/Quiz.jsx";
import Journal from "./pages/Journal.jsx";
import MonEspace from "./pages/MonEspace.jsx";
import Confidentialite from "./pages/Confidentialite.jsx";
import Introuvable from "./pages/Introuvable.jsx";

function SuiviPage() {
  const { pathname, hash } = useLocation();
  const aller = useNavigate();
  const premier = useRef(true);
  useEffect(() => {
    if (pathname === "/mon-espace" && ANCRES[hash]) {
      aller(ANCRES[hash], { replace: true });
      return;
    }
    document.title = titrePage(pathname);
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else if (!premier.current) {
      window.scrollTo(0, 0);
      // Le lecteur d'écran repart du début de la nouvelle page.
      document.getElementById("contenu")?.focus({ preventScroll: true });
    }
    premier.current = false;
  }, [pathname, hash, aller]);
  return null;
}

export default function App() {
  const chat = useLocation().pathname === "/amour-ai";
  return (
    <>
      <SuiviPage />
      <a className="evitement" href="#contenu">Aller au contenu</a>
      <Entete />
      <main id="contenu" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/amour-ai" element={<AmourAI />} />
          <Route path="/jeux" element={<Jeux />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/mon-espace" element={<MonEspace />} />
          <Route path="/confidentialite" element={<Confidentialite />} />
          <Route path="*" element={<Introuvable />} />
        </Routes>
      </main>
      {!chat && <Pied />}
    </>
  );
}
