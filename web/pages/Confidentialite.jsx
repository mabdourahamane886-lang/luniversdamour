import { Link } from "react-router";

export default function Confidentialite() {
  return (
    <article className="cadre section texte">
      <h1>Confidentialité</h1>
      <p className="chapeau">Pas de compte, pas de publicité. Voici ce qui reste chez vous et ce qui part.</p>
      <h2>Ce qui reste sur votre appareil</h2>
      <p>Votre profil, votre journal, vos défis, vos favoris, vos résultats de quiz et l’historique de vos conversations sont enregistrés dans votre navigateur. Une personne qui utilise le même navigateur peut les lire.</p>
      <h2>Ce qui est transmis</h2>
      <p>Quand vous écrivez à Amour AI ou demandez une image, votre texte passe par notre serveur, puis par un service d’intelligence artificielle, comme OpenAI ou Google. N’écrivez ni mot de passe, ni adresse, ni information que vous ne voulez pas transmettre.</p>
      <p>Pour les pistes du quiz, seuls le nom du quiz et votre score sont transmis à ce service.</p>
      <p>Quand vous choisissez WhatsApp, le message est transmis à WhatsApp.</p>
      <p>La dictée vocale utilise la fonction de votre navigateur, qui peut envoyer votre voix à son éditeur.</p>
      <h2>La mémoire d’Amour AI</h2>
      <p>Elle est désactivée au départ. Si vous l’activez, Amour AI peut enregistrer sur notre serveur un détail que vous lui confiez, comme un prénom ou un goût, pour s’en souvenir ensuite.</p>
      <p>Cette mémoire est reliée à un cookie gardé un an, sans votre nom de compte puisqu’il n’y en a pas. Ce cookie est créé dès votre premier message à Amour AI. Désactiver la mémoire arrête les nouveaux enregistrements, mais n’efface pas les anciens.</p>
      <p>Pour surveiller le service, notre serveur note aussi des informations techniques liées à ce cookie : type de demande, service utilisé, durée. Le texte de vos messages n’y figure pas.</p>
      <h2>Effacer</h2>
      <p>Dans <Link to="/mon-espace">Mon espace</Link>, « Tout effacer » supprime ce qui est sur votre appareil. Cela n’efface pas ce qu’Amour AI aurait déjà mémorisé sur le serveur.</p>
    </article>
  );
}
