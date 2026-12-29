// Affiche paragraphes, listes et **gras** des réponses, sans jamais insérer de HTML.
function gras(ligne) {
  return ligne.split(/(\*\*[^*]+\*\*)/).map((bout, i) =>
    bout.startsWith("**") && bout.endsWith("**") && bout.length > 4 ? <strong key={i}>{bout.slice(2, -2)}</strong> : bout
  );
}

const PUCE = /^\s*[-*•]\s+/;
const NUMERO = /^\s*\d+[.)]\s+/;

export default function TexteRiche({ texte }) {
  const blocs = [];
  for (const ligne of texte.split("\n")) {
    const type = PUCE.test(ligne) ? "ul" : NUMERO.test(ligne) ? "ol" : ligne.trim() ? "p" : null;
    if (!type) {
      blocs.push(null);
      continue;
    }
    const contenu = ligne.replace(type === "ul" ? PUCE : type === "ol" ? NUMERO : /^#{1,6}\s+/, "");
    const dernier = blocs.at(-1);
    if (dernier?.type === type) dernier.lignes.push(contenu);
    else blocs.push({ type, lignes: [contenu], debut: type === "ol" ? parseInt(ligne, 10) : undefined });
  }
  return blocs.filter(Boolean).map(({ type: Balise, lignes, debut }, i) =>
    Balise === "p"
      ? <p key={i}>{lignes.map((l, k) => <span key={k}>{k > 0 && <br />}{gras(l)}</span>)}</p>
      : <Balise key={i} start={debut}>{lignes.map((l, k) => <li key={k}>{gras(l)}</li>)}</Balise>
  );
}
