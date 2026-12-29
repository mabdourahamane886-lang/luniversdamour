import { useState } from "react";
import { Link } from "react-router";
import Photo from "../components/Photo.jsx";
import { QUIZZES, scoreQuiz } from "../../src/ai/quizzes.js";
import { appeler } from "../lib/chat.js";
import { dateLisible, jour } from "../lib/espace.js";
import { useEspace } from "../lib/useEspace.js";

const lecture = (score) =>
  score >= 75 ? "Vos réponses décrivent un lien solide. Dites-vous ce qui marche : on oublie souvent de le nommer."
    : score >= 45 ? "Il y a de bonnes bases et des points à éclaircir. Choisissez une seule question et parlez-en au calme."
      : "Certaines réponses montrent une période difficile. Ce n’est pas un verdict : commencez par dire un besoin, sans reproche.";

export default function Quiz() {
  const [slug, setSlug] = useState(null);
  const [reponses, setReponses] = useState({});
  const [score, setScore] = useState(null);
  const [pistes, setPistes] = useState({ etat: "", texte: "" });
  const [espace, modifier] = useEspace();
  const quiz = QUIZZES.find((q) => q.slug === slug);

  function ouvrir(suivant) {
    setSlug(suivant);
    setReponses({});
    setScore(null);
    setPistes({ etat: "", texte: "" });
    window.scrollTo(0, 0);
  }
  function terminer(e) {
    e.preventDefault();
    const s = scoreQuiz(quiz, reponses);
    setScore(s);
    modifier((x) => ({ ...x, quiz: { ...x.quiz, [slug]: { score: s, date: jour() } } }));
  }
  async function demanderPistes() {
    setPistes({ etat: "attente", texte: "" });
    try {
      const data = await appeler("/api/quiz", { slug, answers: reponses });
      setPistes({ etat: "", texte: String(data.commentary || "") });
    } catch (err) {
      setPistes({ etat: "erreur", texte: err.message });
    }
  }

  if (!quiz) {
    return (
      <>
        <section className="titre-page avec-photo">
          <div className="cadre">
            <div><h1>Où en êtes-vous, tous les deux ?</h1><p>Quatre questions par quiz. Le score vient de vos réponses, pas du hasard. C’est un point de départ pour parler, pas un verdict.</p></div>
            <Photo nom="quiz" prioritaire alt="Une femme, les yeux fermés, appuyée contre son compagnon" />
          </div>
        </section>
        <section className="cadre section">
          <ul className="liste-quiz">
            {QUIZZES.map((q) => (
              <li key={q.slug}>
                <h2>{q.title}</h2>
                <p>{espace.quiz[q.slug] ? `Dernier score : ${espace.quiz[q.slug].score} sur 100, le ${dateLisible(espace.quiz[q.slug].date)}` : "Pas encore fait"}</p>
                <button className="bouton plein" type="button" onClick={() => ouvrir(q.slug)}>Commencer<span className="invisible"> le quiz {q.title}</span></button>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  }
  return (
    <section className="cadre section etroit">
      <button className="lien" type="button" onClick={() => ouvrir(null)}>Tous les quiz</button>
      <h1>{quiz.title}</h1>
      {score === null ? (
        <form onSubmit={terminer}>
          {quiz.questions.map((q) => (
            <fieldset className="question" key={q.id}>
              <legend>{q.text}</legend>
              {q.options.map((o) => (
                <label key={o}><input type="radio" required name={q.id} checked={reponses[q.id] === o} onChange={() => setReponses((r) => ({ ...r, [q.id]: o }))} /><span>{o}</span></label>
              ))}
            </fieldset>
          ))}
          <button className="bouton plein" type="submit">Voir mon résultat</button>
        </form>
      ) : (
        <div className="resultat" role="status">
          <p className="score">{score}<span> sur 100</span></p>
          <p className="resultat-texte">{lecture(score)}</p>
          {pistes.texte && <p className={pistes.etat === "erreur" ? "alerte" : "pistes"}>{pistes.texte}</p>}
          <div className="rangee">
            <button className="bouton plein" type="button" disabled={pistes.etat === "attente"} onClick={demanderPistes}>{pistes.etat === "attente" ? "Amour AI écrit…" : "Demander deux pistes à Amour AI"}</button>
            <button className="lien" type="button" onClick={() => ouvrir(slug)}>Refaire le quiz</button>
            <Link className="lien" to="/jeux">Tirer une question</Link>
          </div>
          <p className="petit">Pour ces pistes, seuls le nom du quiz et votre score sont transmis au service d’intelligence artificielle.</p>
        </div>
      )}
    </section>
  );
}
