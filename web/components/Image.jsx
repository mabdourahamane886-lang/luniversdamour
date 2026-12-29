import { useState } from "react";
import { appeler } from "../lib/chat.js";

export default function CreationImage({ fermer }) {
  const [description, setDescription] = useState("");
  const [etat, setEtat] = useState({ attente: false, erreur: "", image: "" });
  async function creer(e) {
    e.preventDefault();
    const prompt = description.trim();
    if (!prompt || etat.attente) return;
    setEtat({ attente: true, erreur: "", image: "" });
    try {
      const data = await appeler("/api/image", { prompt }, 120000);
      const image = data.b64_json ? `data:image/png;base64,${data.b64_json}` : data.url;
      setEtat(image ? { attente: false, erreur: "", image } : { attente: false, erreur: "Aucune image reçue. Réessayez.", image: "" });
    } catch (err) {
      setEtat({ attente: false, erreur: err.message, image: "" });
    }
  }
  return (
    <form className="creation-image" onSubmit={creer}>
      <label className="champ">Décrivez l’image à créer
        <textarea autoFocus rows={2} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      {etat.erreur && <p className="alerte" role="alert">{etat.erreur}</p>}
      {etat.image && <img src={etat.image} alt={`Image créée : ${description}`} />}
      <div className="rangee">
        <button className="bouton plein" type="submit" disabled={etat.attente || !description.trim()}>{etat.attente ? "Création en cours…" : "Créer l’image"}</button>
        {etat.image && <a className="lien" href={etat.image} download="amour-ai.png">Télécharger</a>}
        <button className="lien" type="button" onClick={fermer}>Fermer</button>
      </div>
    </form>
  );
}
