import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CreationImage from "../components/Image.jsx";
import TexteRiche from "../components/TexteRiche.jsx";
import {
  CLES_ANCIENNES, CLE_CHAT, MAX_TEXTE, ajouter, chercher, demander, lireChat, nouvelle, reprendrePrompt, supprimer
} from "../lib/chat.js";
import { analyser, ecrire, lireBrut, useBrut, usePret } from "../lib/stockage.js";
import { useDictee } from "../lib/useDictee.js";

const IDEES = [
  ["Mieux communiquer", "Aide-moi à mieux communiquer dans ma relation."],
  ["Écrire un message sincère", "Aide-moi à écrire un message romantique sincère et naturel."],
  ["Reparler d’une dispute", "Aide-moi à préparer une conversation de réconciliation après une dispute."],
  ["Comprendre ce que je ressens", "Aide-moi à mettre des mots sur ce que je ressens dans ma relation."]
];

const lire = () => lireChat(analyser(lireBrut(CLE_CHAT)), CLES_ANCIENNES.map((c) => analyser(lireBrut(c))));

function Conversation() {
  const brut = useBrut(CLE_CHAT);
  // `brut` sert de signal : l'état est relu dès que les données enregistrées changent.
  const etat = useMemo(() => (brut === null ? null : lireChat(analyser(brut))), [brut]);
  const [texte, setTexte] = useState("");
  const [recherche, setRecherche] = useState("");
  const [tiroir, setTiroir] = useState(false);
  const [image, setImage] = useState(false);
  const [attente, setAttente] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [info, setInfo] = useState("");
  const [retire, setRetire] = useState(null);
  const champ = useRef(null);
  const fil = useRef(null);
  const boutonTiroir = useRef(null);
  const ajouterTexte = useCallback((t) => setTexte((x) => `${x}${x && !x.endsWith(" ") ? " " : ""}${t}`.slice(0, MAX_TEXTE)), []);
  const [ecoute, dicter] = useDictee(ajouterTexte, setInfo);

  const modifier = useCallback((f) => {
    if (!ecrire(CLE_CHAT, f(lire()))) setInfo("Votre navigateur bloque l’enregistrement : cette conversation disparaîtra à la fermeture de la page.");
  }, []);

  // Au premier affichage : reprendre les anciennes conversations et le texte préparé ailleurs.
  useEffect(() => {
    const prepare = reprendrePrompt();
    modifier((e) => (prepare ? nouvelle(e) : e));
    if (prepare) {
      setTexte(prepare);
      champ.current?.focus();
    }
    return () => window.speechSynthesis?.cancel();
  }, [modifier]);

  // « Tout effacer » dans un autre onglet : on repart d'une conversation vide.
  useEffect(() => {
    if (brut === null) modifier((e) => e);
  }, [brut, modifier]);

  useEffect(() => {
    const touche = (e) => {
      if (e.key === "Escape" && tiroir) {
        setTiroir(false);
        boutonTiroir.current?.focus();
      }
    };
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [tiroir]);

  const active = etat?.conversations.find((c) => c.id === etat.activeId);
  const messages = active?.messages || [];
  const nombre = messages.length;
  useEffect(() => {
    if (fil.current) fil.current.scrollTop = fil.current.scrollHeight;
  }, [nombre, attente, erreur, etat?.activeId]);

  useEffect(() => {
    const c = champ.current;
    if (!c) return;
    c.style.height = "auto";
    c.style.height = `${Math.min(c.scrollHeight, 160)}px`;
  }, [texte]);

  async function repondre(id) {
    setErreur(null);
    setAttente(id);
    try {
      const e = lire();
      const reponse = await demander(e.conversations.find((c) => c.id === id).messages, e.memoire);
      modifier((x) => ajouter(x, id, "assistant", reponse));
    } catch (err) {
      setErreur({ id, message: err.message });
    } finally {
      setAttente(null);
    }
  }
  function envoyer(valeur) {
    const v = valeur.trim();
    if (!v || attente || !active) return;
    modifier((e) => ajouter(e, active.id, "user", v));
    setTexte("");
    setInfo("");
    repondre(active.id);
  }
  function choisir(id) {
    modifier((e) => ({ ...e, activeId: id }));
    setTiroir(false);
    setErreur(null);
  }
  function retirer(c) {
    modifier((e) => supprimer(e, c.id));
    setRetire(c);
  }
  async function copier(t) {
    try {
      await navigator.clipboard.writeText(t);
      setInfo("Réponse copiée.");
    } catch {
      setInfo("La copie est bloquée par votre navigateur.");
    }
  }
  function ecouter(t) {
    const voix = window.speechSynthesis;
    if (!voix) return setInfo("La lecture à voix haute n’est pas disponible.");
    if (voix.speaking) return voix.cancel();
    const lecture = new SpeechSynthesisUtterance(t.replaceAll("*", ""));
    lecture.lang = "fr-FR";
    voix.speak(lecture);
  }

  const liste = etat ? chercher(etat.conversations, recherche) : [];
  const sansReponse = nombre > 0 && messages.at(-1).role === "user" && !attente;
  return (
    <div className="chat">
      <aside className={tiroir ? "tiroir ouvert" : "tiroir"} id="conversations" aria-label="Vos conversations">
        <button className="bouton plein" type="button" onClick={() => { modifier(nouvelle); setTiroir(false); setErreur(null); champ.current?.focus(); }}>Nouvelle conversation</button>
        <label className="champ">Rechercher<input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} /></label>
        <ul className="conversations">
          {liste.map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c.id === etat.activeId || undefined} onClick={() => choisir(c.id)}>{c.title}</button>
              <button className="retirer" type="button" aria-label={`Supprimer la conversation ${c.title}`} onClick={() => retirer(c)}>×</button>
            </li>
          ))}
          {!liste.length && <li className="petit">{recherche ? "Aucun résultat." : "Vos conversations apparaîtront ici."}</li>}
        </ul>
        <p className="etat" role="status">{retire && <>Conversation supprimée. <button className="lien" type="button" onClick={() => { modifier((e) => ({ ...e, conversations: [retire, ...e.conversations], activeId: retire.id })); setRetire(null); }}>Rétablir</button></>}</p>
        <label className="interrupteur">
          <input type="checkbox" checked={etat?.memoire || false} onChange={(e) => { const { checked } = e.target; modifier((x) => ({ ...x, memoire: checked })); }} />
          <span><strong>Mémoire</strong>Amour AI peut retenir sur le serveur un détail que vous lui confiez.</span>
        </label>
      </aside>
      <button className={tiroir ? "voile ouvert" : "voile"} type="button" tabIndex={-1} aria-hidden="true" onClick={() => setTiroir(false)} />
      <section className="discussion" aria-label="Discussion avec Amour AI">
        <div className="chat-tete">
          <h1>Amour AI</h1>
          <button ref={boutonTiroir} className="lien ouvre-tiroir" type="button" aria-expanded={tiroir} aria-controls="conversations" onClick={() => setTiroir(!tiroir)}>{tiroir ? "Fermer" : "Conversations"}</button>
        </div>
        <div className="fil" ref={fil} role="log" aria-label="Messages" tabIndex={0}>
          {!nombre && (
            <div className="bienvenue">
              <h2>Qu’aimeriez-vous dire, ou mieux comprendre ?</h2>
              <p>Racontez la situation avec vos mots, ou partez d’une de ces idées.</p>
              <div className="idees">
                {IDEES.map(([nom, prompt]) => <button key={nom} type="button" onClick={() => envoyer(prompt)}>{nom}</button>)}
                <button type="button" onClick={() => setImage(true)}>Créer une image</button>
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "bulle moi" : "bulle"}>
              <span className="invisible">{m.role === "user" ? "Vous : " : "Amour AI : "}</span>
              {m.role === "user" ? <p>{m.text}</p> : <TexteRiche texte={m.text} />}
              {m.role !== "user" && (
                <div className="bulle-actions">
                  <button type="button" onClick={() => copier(m.text)}>Copier</button>
                  <button type="button" onClick={() => ecouter(m.text)}>Écouter</button>
                  <a href={`https://wa.me/?text=${encodeURIComponent(m.text)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                </div>
              )}
            </div>
          ))}
          {attente && attente === active?.id && <p className="patience">Amour AI réfléchit…</p>}
          {sansReponse && (
            <p className="alerte" role="alert">
              {erreur?.id === active.id ? erreur.message : "Ce message n’a pas encore de réponse."}{" "}
              <button className="lien" type="button" onClick={() => repondre(active.id)}>Réessayer</button>
            </p>
          )}
        </div>
        <div className="saisie">
          {image && <CreationImage fermer={() => { setImage(false); champ.current?.focus(); }} />}
          <p className="etat" role="status">{info}</p>
          <form onSubmit={(e) => { e.preventDefault(); envoyer(texte); }}>
            <textarea
              ref={champ} rows={1} maxLength={MAX_TEXTE} aria-label="Votre message" placeholder="Écrivez à Amour AI" value={texte}
              onChange={(e) => setTexte(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  envoyer(texte);
                }
              }}
            />
            <div className="saisie-actions">
              <button className="lien" type="button" aria-pressed={ecoute} onClick={dicter}>{ecoute ? "Arrêter" : "Dicter"}</button>
              <button className="lien" type="button" aria-expanded={image} onClick={() => setImage(!image)}>Image</button>
              <button className="bouton cerise" type="submit" disabled={!texte.trim() || Boolean(attente)}>Envoyer</button>
            </div>
          </form>
          <p className="petit">Amour AI peut se tromper et ne remplace pas un professionnel.</p>
        </div>
      </section>
    </div>
  );
}

export default function AmourAI() {
  // L'historique n'existe que dans le navigateur : la page préparée n'en contient que l'annonce.
  return usePret() ? <Conversation /> : (
    <section className="cadre section texte"><h1>Amour AI</h1><p className="chapeau">Un assistant pour préparer une conversation, écrire un message et mieux vous comprendre. Il a besoin de JavaScript pour fonctionner.</p></section>
  );
}
