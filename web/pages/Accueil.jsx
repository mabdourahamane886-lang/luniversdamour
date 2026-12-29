import { useState } from "react";
import { Link } from "react-router";
import Lettre from "../components/Lettre.jsx";
import Photo from "../components/Photo.jsx";
import { OCCASIONS, PRENOM_MAX, TONS, composer, modelesPour } from "../lib/messages.js";
import { PAQUETS, tirer } from "../lib/jeux.js";

const QUESTIONS = PAQUETS[0].cartes;

function Heros() {
  const [occasion, setOccasion] = useState("tendre");
  const [ton, setTon] = useState("sincere");
  const [prenom, setPrenom] = useState("");
  const [rang, setRang] = useState(0);
  const choix = modelesPour(occasion, ton);
  const modele = choix[rang % choix.length];
  return (
    <section className="heros">
      <div className="cadre heros-grille">
        <div className="heros-texte">
          <h1>Dites-lui ce que vous ressentez</h1>
          <form className="phrase" onSubmit={(e) => e.preventDefault()}>
            Je veux{" "}
            <select aria-label="Occasion" value={occasion} onChange={(e) => { setOccasion(e.target.value); setRang(0); }}>
              {OCCASIONS.map((o) => <option key={o.id} value={o.id}>{o.choix}</option>)}
            </select>{" "}
            à{" "}
            <input aria-label="Son prénom (facultatif)" placeholder="son prénom" maxLength={PRENOM_MAX} autoComplete="off" value={prenom} onChange={(e) => setPrenom(e.target.value)} />,{" "}
            <select aria-label="Ton" value={ton} onChange={(e) => { setTon(e.target.value); setRang(0); }}>
              {TONS.map((t) => <option key={t.id} value={t.id}>{t.choix}</option>)}
            </select>.
          </form>
          <p className="heros-note">Gratuit et sans compte. Le message s’écrit dans votre navigateur.</p>
        </div>
        <div className="heros-scene">
          <Photo nom="heros" prioritaire alt="Une femme rit, accrochée au dos de son compagnon qui sourit" />
          <Lettre texte={composer(modele, prenom)} cle={modele.id} enfants={
            <button className="lien-clair" type="button" onClick={() => setRang((r) => r + 1)}>Une autre version</button>
          } />
        </div>
      </div>
    </section>
  );
}

function QuestionDuSoir() {
  const [tirage, setTirage] = useState({ carte: 0, vues: [0] });
  return (
    <section className="soir">
      <div className="cadre">
        <h2>À vous demander ce soir</h2>
        <p className="soir-question" aria-live="polite">{QUESTIONS[tirage.carte]}</p>
        <div className="rangee">
          <button className="bouton plein" type="button" onClick={() => setTirage((t) => tirer(QUESTIONS.length, t.vues))}>Tirer une autre question</button>
          <Link className="lien" to="/jeux">Voir tous les jeux</Link>
        </div>
      </div>
    </section>
  );
}

export default function Accueil() {
  return (
    <>
      <Heros />
      <section className="parler">
        <Photo nom="parler" alt="Un couple discute, face à face sur un canapé" />
        <div className="parler-texte">
          <h2>Une conversation difficile se prépare</h2>
          <p>Racontez la situation à Amour AI. L’assistant vous aide à y voir clair, à choisir le bon moment et à formuler ce que vous voulez dire. Le dernier mot reste le vôtre.</p>
          <div className="extrait" role="group" aria-label="Exemple d’échange avec Amour AI">
            <p className="moi">On s’est disputés hier. Je veux en reparler sans que ça reparte.</p>
            <p>Commencez par ce que vous avez ressenti, pas par ce que l’autre a fait.</p>
          </div>
          <Link className="bouton plein" to="/amour-ai">Parler à Amour AI</Link>
        </div>
      </section>
      <section className="deux">
        <div className="cadre">
          <h2>De quoi se retrouver à deux</h2>
          <div className="tuiles">
            <Link className="tuile grande" to="/jeux">
              <Photo nom="jouer" alt="" tailles="(max-width: 860px) 100vw, 60vw" />
              <span className="tuile-texte"><strong>Jeux pour se parler</strong><span>Questions, vérités, défis et idées de rendez-vous à tirer au hasard.</span></span>
            </Link>
            <Link className="tuile" to="/quiz">
              <Photo nom="quiz" alt="" tailles="(max-width: 860px) 100vw, 36vw" />
              <span className="tuile-texte"><strong>Quiz de couple</strong><span>Quatre questions pour ouvrir la discussion.</span></span>
            </Link>
            <Link className="tuile" to="/journal">
              <Photo nom="souvenir" alt="" tailles="(max-width: 860px) 100vw, 36vw" />
              <span className="tuile-texte"><strong>Journal de souvenirs</strong><span>Vos moments, gardés sur votre appareil.</span></span>
            </Link>
          </div>
        </div>
      </section>
      <QuestionDuSoir />
      <section className="cadre confiance">
        <div>
          <h2>Ce que deviennent vos mots</h2>
          <p>Votre journal, votre profil et vos favoris restent sur votre appareil. Le message composé ici n’est envoyé nulle part tant que vous ne le partagez pas.</p>
          <p>Amour AI, lui, a besoin de lire pour répondre : vos messages passent par un service d’intelligence artificielle.</p>
          <Link className="lien" to="/confidentialite">Lire la page Confidentialité</Link>
        </div>
        <div>
          <h2>Avant de commencer</h2>
          <details><summary>Est-ce vraiment gratuit ?</summary><p>Oui, et sans inscription. Une limite d’usage protège simplement le service.</p></details>
          <details><summary>Mon message aura-t-il l’air écrit par une machine ?</summary><p>Pas si vous y mettez du vôtre. Gardez le modèle comme point de départ, puis ajoutez un détail que personne d’autre ne connaît.</p></details>
          <details><summary>Et si je ne suis pas en couple ?</summary><p>Vous pouvez préparer une déclaration, réfléchir à une rupture ou mieux comprendre ce que vous attendez d’une relation.</p></details>
          <details><summary>Amour AI remplace-t-il un thérapeute ?</summary><p>Non. C’est un assistant : il peut se tromper. Si vous êtes en danger ou subissez des violences, contactez les services d’urgence de votre pays.</p></details>
        </div>
      </section>
    </>
  );
}
