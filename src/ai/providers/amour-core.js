import { AIProvider } from "../AIProvider.js";

// Amour Core : moteur local d'Amour AI. Il répond sans clé externe (aperçus,
// panne d'un fournisseur) avec des conseils concrets, des messages prêts à
// envoyer et quelques emojis choisis selon le ton.

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function stableIndex(text, length) {
  let hash = 0;
  for (const char of String(text)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % Math.max(1, length);
}

function pick(list, seed) {
  return list[stableIndex(seed, list.length)];
}

function bullets(items) {
  return items.map((item) => `• ${item}`).join("\n");
}

function wordCount(text) {
  return normalize(text).split(" ").filter(Boolean).length;
}

const GREETING = /^(salut|bonjour|bonsoir|hello|hi|hey|coucou|yo|cc|slt|bjr|bsr|ca va|cava|salam|assalamou|ina kwana|sannu)\b/;
const GREETING_WORDS = /\b(salut|bonjour|bonsoir|hello|hi|hey|coucou|yo|cc|slt|bjr|bsr|salam|alaykoum|aleykoum|assalamou|amour ai|ca va|cava|toi|tu|vas|comment|et|ina kwana|sannu|a|tous|mon|ma)\b/g;

function isPureGreeting(text) {
  const n = normalize(text).replace(/[!?.,;:]/g, " ").replace(/\s+/g, " ").trim();
  if (!GREETING.test(n)) return false;
  return n.replace(GREETING_WORDS, " ").replace(/\s+/g, " ").trim().length < 4;
}

// --- Messages prêts à envoyer -------------------------------------------

const MESSAGE_OCCASIONS = [
  {
    test: /\b(anniv|anniversaire|birthday)\b/,
    title: "pour son anniversaire 🎂",
    drafts: [
      "Joyeux anniversaire mon amour 🎉 Une année de plus à tes côtés, c'est une année de plus à sourire. Je te souhaite tout ce que tu mérites, et tu mérites beaucoup ❤️",
      "Bon anniversaire à la personne qui rend mes journées plus douces 🌹 Merci d'être toi. J'ai hâte de fêter ça avec toi.",
      "Aujourd'hui, c'est ta journée ✨ Je voulais juste te rappeler à quel point tu comptes pour moi. Joyeux anniversaire, mon cœur 💕"
    ]
  },
  {
    test: /\b(pardon|excuse|excuses|desole|desolee|reconcili|me faire pardonner|dispute)/,
    title: "pour t'excuser 🕊️",
    drafts: [
      "Je repense à ce qui s'est passé et je regrette mes mots. Tu ne méritais pas ça. Je veux vraiment comprendre ce que tu as ressenti, on peut en parler quand tu seras prêt(e) ? 🤍",
      "Pardon. J'ai réagi trop vite et je t'ai blessé(e). Ce n'est pas l'image que je veux te donner de moi. Je vais faire attention à ma façon de te parler 🙏",
      "Je n'ai pas envie qu'on reste fâchés. J'ai eu tort sur ce point et je l'assume. Tu comptes plus que le fait d'avoir raison ❤️"
    ]
  },
  {
    test: /\b(bonne nuit|dormir|soir)\b/,
    title: "pour lui souhaiter bonne nuit 🌙",
    drafts: [
      "Bonne nuit mon cœur 🌙 Je m'endors en pensant à toi. Fais de beaux rêves ✨",
      "Dernier message de la journée, et il est pour toi 💫 Repose-toi bien, demain je serai encore là 😊",
      "La journée était longue, mais penser à toi la rend plus douce 🌜 Dors bien, je t'embrasse ❤️"
    ]
  },
  {
    test: /\b(matin|reveil|bonne journee)\b/,
    title: "pour bien commencer sa journée ☀️",
    drafts: [
      "Bonjour mon amour ☀️ Je te souhaite une journée aussi belle que ton sourire. Courage pour tout ce qui t'attend 💪❤️",
      "Premier réflexe ce matin : penser à toi 😊 Passe une excellente journée ✨",
      "Un petit message pour te dire que tu n'es pas seul(e) aujourd'hui 🌸 Je crois en toi. Bonne journée !"
    ]
  },
  {
    test: /\b(declar|avouer|dire que je l'aime|lui dire que je|sentiments pour)/,
    title: "pour déclarer tes sentiments 💌",
    drafts: [
      "Je ne sais pas trop comment le dire, alors je vais faire simple : j'apprécie énormément le temps passé avec toi, et je crois que je ressens plus que de l'amitié 😊 Je ne te demande rien, j'avais juste envie d'être honnête 💕",
      "Depuis quelque temps, je me surprends à attendre tes messages et à sourire en pensant à toi 🙂 J'avais envie que tu le saches. Et toi, comment tu vois les choses entre nous ?",
      "Tu as une place à part dans mes pensées ✨ J'aimerais apprendre à te connaître encore mieux, peut-être autour d'un café ? Aucune pression, ta réponse sera la bonne ☕"
    ]
  },
  {
    test: /\b(manque|manques|distance|loin|absent|absente)\b/,
    title: "pour lui dire qu'il ou elle te manque 🥺",
    drafts: [
      "Tu me manques 🥺 Les journées ont moins de saveur sans toi. Vivement qu'on se retrouve ❤️",
      "Même loin, tu es dans chacune de mes pensées 💭 J'ai hâte de te serrer dans mes bras 🤗",
      "Je compte les jours avant de te revoir ⏳ En attendant, je t'envoie tout mon amour 💕"
    ]
  },
  {
    test: /\b(remerci|merci pour|gratitude|reconnaissant)/,
    title: "pour le ou la remercier 🙏",
    drafts: [
      "Merci d'être là, simplement 🙏 Ta présence change tout, et je ne te le dis pas assez ❤️",
      "Je voulais te remercier pour ce que tu as fait. Ça m'a vraiment touché(e) 🥰",
      "Merci pour ta patience, ton écoute et ta douceur 🌷 Tu rends ma vie plus belle."
    ]
  },
  {
    test: /./,
    title: "romantiques et sincères 💕",
    drafts: [
      "Je ne te le dis pas assez : les jours ordinaires avec toi sont mes préférés ❤️",
      "Je pensais à toi, sans raison particulière… ou plutôt pour mille raisons 😊💕",
      "Si je devais choisir encore, je te choisirais encore, sans hésiter 🌹"
    ]
  }
];

function writeMessages(question) {
  const q = normalize(question);
  const occasion = MESSAGE_OCCASIONS.find((item) => item.test.test(q));
  const drafts = occasion.drafts.map((draft, index) => `${index + 1}. ${draft}`).join("\n\n");
  return `Voici trois messages ${occasion.title}, prêts à envoyer :\n\n${drafts}\n\n✍️ Pour qu'il sonne vraiment comme toi, ajoute un détail que vous seuls connaissez (un surnom, un souvenir, une blague). Dis-moi son prénom ou le ton voulu (drôle, tendre, court) et je l'adapte 😉`;
}

function writePoem(question) {
  const q = normalize(question);
  if (/\b(triste|rupture|adieu|perdu|quitte)\b/.test(q)) {
    return `Voici un petit poème, doux et un peu mélancolique 🍂\n\nOn s'est aimés comme on respire,\nsans y penser, sans rien prédire.\nAujourd'hui le silence a pris ta place,\nmais ton sourire, rien ne l'efface.\nJe garde de nous le meilleur,\net je laisse le temps soigner mon cœur. 🤍\n\nVeux-tu une version plus courte, avec son prénom, ou plus positive ?`;
  }
  return `Voici un poème rien que pour vous ✨\n\nDans le bruit pressé des jours,\nta voix est mon plus doux détour.\nTes yeux rallument mes matins,\nta main fait taire mes chagrins.\nSi le monde perdait sa lumière,\nje la trouverais dans ta manière\nde rire, d'aimer, d'être là…\nMon plus bel endroit, c'est toi. ❤️\n\nJe peux l'adapter avec son prénom, en faire un acrostiche ou le raccourcir pour un SMS 😉`;
}

// --- Sujets ---------------------------------------------------------------

const DANGER = /\b(il me frappe|elle me frappe|me bat|me battre|violence conjugale|violent avec moi|violente avec moi|peur de lui|peur d'elle|il me menace|elle me menace|m'a frappe|m'a frappee|me force)\b/;

function dangerAnswer() {
  return `Ta sécurité passe avant tout 🫂 Ce que tu décris n'est pas de l'amour : aucune dispute ne justifie des coups, des menaces ou la contrainte.\n\n${bullets([
    "🚨 Si tu es en danger maintenant, appelle les services d'urgence ou la police de ton pays, ou va dans un lieu sûr (voisin, famille, commerce ouvert).",
    "📱 Préviens une personne de confiance et convenez d'un mot code pour demander de l'aide.",
    "🗂️ Garde si possible des preuves (photos, messages, certificats médicaux) dans un endroit qu'il ou elle ne peut pas voir.",
    "🤝 Les associations d'aide aux victimes et les centres de santé peuvent t'accompagner, même si tu n'es pas prêt(e) à partir."
  ])}\n\nTu n'es pas responsable de sa violence. Veux-tu qu'on prépare ensemble un plan de sécurité simple ? 💜`;
}

const TOPICS = [
  {
    id: "capacites",
    test: /\b(qui es[- ]tu|tu es qui|tu fais quoi|que sais[- ]tu faire|que peux[- ]tu faire|tu peux faire quoi|comment tu marches|tes capacites|tu sers a quoi)\b/,
    answer: () => `Je suis Amour AI, l'assistante de L'univers d'amour 💖 Voici ce que je fais le mieux :\n\n${bullets([
      "💬 Analyser une situation de couple, de crush ou de rupture, sans jugement.",
      "✍️ Écrire un message prêt à envoyer : déclaration, excuses, anniversaire, bonne nuit…",
      "🌹 Composer un poème ou une lettre d'amour.",
      "🕯️ Proposer des idées de rendez-vous selon ton budget.",
      "🧭 T'aider à poser tes limites et à mieux communiquer.",
      "🎮 Te guider vers les outils du site : test de compatibilité, jeux à deux, journal de souvenirs."
    ])}\n\nPar quoi veux-tu commencer ? 😊`
  },
  {
    id: "merci",
    short: true,
    test: /^(merci|thanks|thank you|top merci|super merci|ok merci|d'accord merci|parfait merci)\b/,
    answer: (q) => pick([
      "Avec plaisir 🥰 Je reste là si tu as besoin d'autre chose.",
      "Je t'en prie 💕 N'hésite pas à revenir me raconter comment ça s'est passé !",
      "Toujours un plaisir de t'aider ✨ Prends soin de toi et de ton cœur ❤️"
    ], q)
  },
  {
    id: "sentiments",
    test: /(est[- ]ce qu'il m'aime|est[- ]ce qu'elle m'aime|\bil m'aime\b|\belle m'aime\b|m'aime[- ]t[- ]il|m'aime[- ]t[- ]elle|ses sentiments|\bil ressent\b|\belle ressent\b|interesse par moi|interessee par moi|signes? qu'il|signes? qu'elle|il tient a moi|elle tient a moi)/,
    answer: () => `Bonne question 💭 On ne peut jamais lire dans le cœur de quelqu'un, mais certains signes ne trompent pas quand ils se répètent :\n\n${bullets([
      "✅ Il ou elle prend des nouvelles sans que tu relances toujours.",
      "✅ Il ou elle se souvient de ce que tu racontes et s'y intéresse.",
      "✅ Il ou elle te fait une place : du temps, des projets, des rencontres avec ses proches.",
      "✅ Ses paroles et ses actes vont dans le même sens.",
      "⚠️ À l'inverse : messages seulement la nuit, disparitions fréquentes, promesses jamais tenues."
    ])}\n\nLe moyen le plus fiable reste une question simple et sans pression : « J'aime beaucoup ce qu'on partage. Comment tu vois les choses entre nous ? » 💬\n\nRaconte-moi ce qu'il ou elle fait concrètement, et je t'aide à y voir plus clair 🔍`
  },
  {
    id: "ghosting",
    test: /\b(ne repond plus|repond plus|ne me repond pas|ne repond pas|ghost|ghoste|ghosting|ignore mes messages|m'ignore|vu sans repondre|laisse en vu|plus de nouvelles|disparu)\b/,
    answer: () => `C'est déstabilisant, je comprends 😔 Le silence laisse beaucoup de place à l'imagination, souvent pour le pire.\n\n${bullets([
      "⏳ Laisse un peu de temps : fatigue, soucis ou période chargée expliquent parfois un silence.",
      "📩 Envoie un seul message clair, sans reproche : « Je n'ai plus de nouvelles et je me pose des questions. Tout va bien de ton côté ? »",
      "🛑 Évite les relances en série : elles mettent de la pression et te font souffrir davantage.",
      "💡 Si le silence dure malgré ton message, c'est aussi une réponse. Tu mérites quelqu'un qui a envie de te répondre."
    ])}\n\nQue s'était-il passé juste avant ce silence ? Avec ce détail, je peux t'aider à écrire le bon message 🤔`
  },
  {
    id: "rupture",
    test: /\b(rupture|rompu|rompre|quitte|quitter|separation|separes|mon ex|mon ancien|mon ancienne|revenir avec|recuperer mon|recuperer ma|reconquerir|l'oublier|oublier quelqu'un|passer a autre chose)\b/,
    answer: (q) => {
      if (/\b(revenir|recuperer|reconquerir|reconquete)\b/.test(normalize(q))) {
        return `Vouloir revenir ensemble, c'est humain 💔 Avant d'agir, pose-toi trois questions honnêtes :\n\n${bullets([
          "🔍 Pourquoi la relation s'est-elle arrêtée, vraiment ?",
          "🔄 Qu'est-ce qui aurait changé, de ton côté comme du sien ?",
          "❤️ Est-ce la personne qui te manque, ou le fait de ne pas être seul(e) ?"
        ])}\n\nSi tu veux reprendre contact, fais-le calmement, après un temps de recul : un message court, sans supplier ni reprocher. Par exemple : « J'ai beaucoup réfléchi à nous. Sans pression, j'aimerais qu'on se parle un jour, si tu en as envie. » 🕊️\n\nEt si l'autre dit non, respecte sa décision : c'est aussi te respecter toi 💜 Raconte-moi comment ça s'est terminé ?`;
      }
      return `Une rupture fait mal, et c'est normal d'être secoué(e) 💔 Voici ce qui aide vraiment à se relever :\n\n${bullets([
        "🫂 Entoure-toi : parle à une ou deux personnes de confiance, ne reste pas seul(e) avec ta peine.",
        "📵 Prends de la distance : mets en sourdine ses réseaux pour arrêter de guetter sa vie.",
        "📝 Écris ce qui n'allait pas : ça aide à ne pas idéaliser le passé.",
        "🌱 Reprends soin de toi : sommeil, sport, sorties, un projet rien qu'à toi.",
        "⏳ Donne-toi du temps : on ne guérit pas en une semaine, et ce n'est pas un échec."
      ])}\n\nTu veux m'en dire plus ? Je peux t'aider à comprendre ce qui s'est passé ou à écrire un dernier message apaisé 🤍`;
    }
  },
  {
    id: "jalousie",
    test: /\b(jalouse|jaloux|jalousie|infidele|infidelite|trompe|tromper|trompee|cocu|une autre fille|un autre gars|un autre homme|une autre femme)\b/,
    answer: () => `La jalousie est une émotion forte, mais ce n'est pas une preuve 💭 Avant de conclure, fais le tri :\n\n${bullets([
      "📌 Ce que tu sais vraiment : des faits que tu as vus ou lus toi-même.",
      "💭 Ce que tu imagines : des suppositions, des peurs, parfois liées à une ancienne blessure.",
      "🗣️ Parle d'un comportement précis plutôt que d'accuser : « Quand tu as caché ton téléphone hier, je me suis senti(e) mis(e) à l'écart. On peut en parler ? »",
      "🚫 Évite de fouiller son téléphone : même si tu trouves quelque chose, la confiance sera abîmée des deux côtés."
    ])}\n\nSi une infidélité est confirmée, tu as le droit de prendre du recul pour décider sans pression ce que tu veux 💜\n\nQu'est-ce qui a déclenché ce doute ? 🤔`
  },
  {
    id: "limites",
    test: /\b(limite|limites|controle|controler|possessif|possessive|vie privee|fouille mon|me surveille|m'interdit|manipule|manipulation|culpabilise|chantage|gaslight|toxique|toxic)\b/,
    answer: () => `Merci de me parler de ça 💜 Dans une relation saine, chacun garde sa liberté, ses amis et son intimité. Voici quelques repères :\n\n${bullets([
      "🟢 Sain : on se fait confiance, on peut dire non sans peur, les désaccords se règlent par le dialogue.",
      "🔴 Alerte : contrôle du téléphone ou des sorties, isolement de tes proches, culpabilisation répétée, menaces, chantage affectif.",
      "🗣️ Poser une limite sans agressivité : « Ce comportement ne me convient pas. J'ai besoin qu'on trouve une autre façon de faire. »",
      "🛡️ Si tu as peur de sa réaction quand tu poses une limite, c'est un signal important : parle-en à quelqu'un de confiance."
    ])}\n\nTu veux me décrire ce qui se passe ? Je t'aide à faire la part des choses, sans jugement 🫂`
  },
  {
    id: "communication",
    test: /\b(communiquer|communication|dispute|disputes|disputer|conflit|conflits|engueul\w*|on ne se comprend|se comprendre|m'ecoute pas|ecoute jamais|parler a mon|parler a ma|crise de couple|confiance)\b/,
    answer: () => `Bien communiquer, ça s'apprend 💬 Voici une méthode simple qui apaise la plupart des disputes :\n\n${bullets([
      "1️⃣ Choisis le bon moment : pas pendant la colère, ni devant les autres.",
      "2️⃣ Décris un fait précis : « Hier soir, tu as regardé ton téléphone pendant le dîner. »",
      "3️⃣ Exprime ton ressenti avec « je » : « Je me suis senti(e) seul(e). »",
      "4️⃣ Formule une demande concrète : « J'aimerais qu'on pose nos téléphones pendant le repas. »",
      "5️⃣ Écoute vraiment sa réponse, puis reformule-la pour vérifier que tu as compris 👂"
    ])}\n\n🚫 Bannis les « tu fais toujours » et « tu ne fais jamais » : ils transforment une discussion en procès.\n\nRaconte-moi le sujet qui coince, et je t'aide à préparer la conversation 🤝`
  },
  {
    id: "distance",
    test: /\b(a distance|longue distance|on vit loin|pays different|ville differente|ldr)\b/,
    answer: () => `Une relation à distance peut très bien fonctionner ✈️💕 Ce qui fait la différence :\n\n${bullets([
      "📅 Un rythme d'appels qui vous convient à tous les deux, sans obligation de se parler toute la journée.",
      "🎯 Un horizon commun : la date de la prochaine visite, et un projet pour se rapprocher un jour.",
      "🎬 Des moments partagés malgré la distance : film en même temps, repas en appel vidéo, jeu en ligne.",
      "💌 Des attentions surprises : lettre, colis, message vocal au réveil.",
      "🗣️ Des attentes dites clairement : exclusivité, jalousie, disponibilité."
    ])}\n\nQuel est votre plus grand défi en ce moment : le manque, la jalousie ou l'avenir ? 🤔`
  },
  {
    id: "rendez-vous",
    test: /\b(rendez[- ]vous|premier date|un date|sortie a deux|idee de sortie|idees de sortie|ou l'emmener|soiree romantique|surprise|que faire a deux|activite a deux|activites a deux)\b/,
    answer: () => `Voici des idées de rendez-vous pour tous les budgets 🌟\n\n${bullets([
      "💸 Petit budget : pique-nique au coucher du soleil 🌅, balade suivie d'un thé, soirée film faite maison 🍿.",
      "💳 Budget moyen : dîner dans un petit restaurant 🍽️, atelier cuisine ou poterie, concert local 🎶.",
      "💎 Pour marquer le coup : week-end surprise 🧳, dîner aux chandelles chez soi avec un menu préparé ensemble 🕯️, lettre lue à voix haute.",
      "🎲 Pour rire : soirée jeux, quiz « qui me connaît le mieux ? », ou les défis à deux de la page Mon espace."
    ])}\n\n🛡️ Pour un premier rendez-vous, préfère un lieu public et une durée courte : c'est plus détendu pour vous deux.\n\nDis-moi ta ville, ton budget et ce qu'il ou elle aime, et je te propose un plan précis 😉`
  },
  {
    id: "seduction",
    test: /\b(seduire|draguer|aborder|lui plaire|crush|il me plait|elle me plait|j'ai un faible|premier message|engager la conversation|brise[- ]glace|timide)\b/,
    answer: () => `Ah, un crush 😍 Le secret, c'est d'être naturel(le) et curieux(se) plutôt que de jouer un rôle.\n\n${bullets([
      "👀 Commence par un point commun : un cours, un ami, une passion, une photo qu'il ou elle a postée.",
      "❓ Pose des questions ouvertes : « Qu'est-ce qui t'a donné envie de… ? » plutôt que « Ça va ? ».",
      "😄 Un peu d'humour léger met tout le monde à l'aise.",
      "🎯 Propose un moment concret : « Ça te dirait un café jeudi ? » vaut mieux que mille messages.",
      "🙏 Respecte un refus avec élégance : ça en dit beaucoup sur toi."
    ])}\n\n💬 Exemple de premier message : « J'ai vu que tu aimais [sa passion]. Je cherche justement des conseils, tu me recommandes quoi ? »\n\nDis-moi comment vous vous connaissez, je t'écris un message sur mesure ✍️`
  },
  {
    id: "famille",
    test: /\b(mes parents|ses parents|ma famille|sa famille|belle[- ]famille|belle[- ]mere|beau[- ]pere|ne l'acceptent pas|refusent notre|contre notre relation)\b/,
    answer: () => `Quand la famille s'en mêle, c'est souvent délicat 👨‍👩‍👧 Quelques pistes :\n\n${bullets([
      "👂 Comprends d'abord leurs raisons : peur, religion, origine, situation, ou simple méconnaissance ?",
      "🤝 Fais-les rencontrer ton ou ta partenaire dans un cadre détendu : on rejette plus facilement une idée qu'une personne qu'on connaît.",
      "🧓 Passe par un proche respecté (oncle, tante, aîné) qui peut plaider pour vous.",
      "⏳ Montre la solidité de votre projet dans le temps, avec calme et respect.",
      "💬 Restez unis : les décisions de couple se prennent à deux."
    ])}\n\nQui s'oppose, et pour quelle raison ? Je t'aide à préparer la discussion 🕊️`
  },
  {
    id: "mariage",
    test: /\b(mariage|me marier|se marier|demande en mariage|fiancailles|fiance|fiancee|epouser|dot)\b/,
    answer: () => `Quel beau projet 💍✨ Avant le grand pas, quelques sujets valent la peine d'être abordés ensemble :\n\n${bullets([
      "🏡 Où et comment vous voulez vivre, et le partage des tâches.",
      "👶 Votre envie (ou non) d'avoir des enfants, et quand.",
      "💰 L'argent : budget, dépenses, épargne, aide à la famille.",
      "🕌 La place de la religion, des traditions et des deux familles.",
      "🗣️ La façon de gérer vos désaccords."
    ])}\n\n💡 Pour une demande en mariage réussie : choisis un lieu qui a du sens pour vous deux, prépare quelques mots sincères, et pense à ce qu'il ou elle préfère (intime ou devant les proches).\n\nTu veux de l'aide pour préparer la demande ou le discours ? 💌`
  },
  {
    id: "routine",
    test: /\b(routine|on s'ennuie|monotone|flamme|raviver|plus comme avant|on s'eloigne|complicite)\b/,
    answer: () => `La routine arrive dans tous les couples, ce n'est pas une fatalité 🔥 Quelques idées pour raviver la flamme :\n\n${bullets([
      "📅 Un rendez-vous par semaine, rien qu'à vous deux, sans téléphone.",
      "🎁 De petites attentions inattendues : un mot doux, son plat préféré, un message en pleine journée.",
      "🧭 Une nouveauté à deux : un lieu, une activité, un voyage, même court.",
      "💬 Une vraie question chaque soir : « Qu'est-ce qui t'a fait plaisir aujourd'hui ? »",
      "🤗 Plus de tendresse au quotidien : un long câlin, ça compte vraiment."
    ])}\n\n🎮 Les jeux et défis à deux de la page Mon espace sont parfaits pour ça. Tu veux que je te propose un programme sur une semaine ? 😊`
  },
  {
    id: "langages",
    test: /\b(langages? de l'amour|langages amoureux|love language|comment montrer|lui montrer que je l'aime|preuves? d'amour)\b/,
    answer: () => `On n'exprime pas tous l'amour de la même façon 💞 Selon les cinq « langages de l'amour » popularisés par Gary Chapman :\n\n${bullets([
      "🗣️ Les paroles valorisantes : compliments, mots doux, encouragements.",
      "⏰ Les moments de qualité : du temps ensemble, vraiment présent.",
      "🎁 Les cadeaux : petits ou grands, c'est l'intention qui compte.",
      "🛠️ Les services rendus : aider, soulager, faire à sa place.",
      "🤗 Le toucher : câlins, main dans la main, gestes de tendresse."
    ])}\n\n💡 L'astuce : observe comment ton ou ta partenaire montre son amour, c'est souvent le langage qui le ou la touche le plus.\n\nQuel est le tien, à ton avis ? 😊`
  },
  {
    id: "estime",
    test: /\b(je suis moche|pas assez bien|confiance en moi|estime de moi|personne ne m'aime|je plais a personne|toujours seul|toujours seule|celibataire|celibat|pas de copain|pas de copine)\b/,
    answer: () => `Je t'entends 🤍 Être célibataire ou douter de soi n'enlève rien à ta valeur.\n\n${bullets([
      "🌱 Prends soin de ta relation avec toi-même : ce que tu aimes, tes projets, ta santé.",
      "📝 Note trois qualités que tes proches te reconnaissent, et relis-les quand le doute revient.",
      "👥 Multiplie les occasions de rencontres naturelles : associations, sport, sorties entre amis.",
      "🚫 Évite de te comparer aux réseaux sociaux : on n'y voit que les meilleurs moments des autres."
    ])}\n\nL'amour arrive souvent quand on se sent bien dans sa vie 💫 Qu'est-ce qui te fait le plus douter en ce moment ?`
  },
  {
    id: "tristesse",
    test: /\b(triste|tristesse|deprime|deprimee|depression|je pleure|pleurer|je souffre|souffrance|j'ai mal|coeur brise|solitude|je me sens seul|je me sens seule)\b/,
    answer: () => `Je suis désolée que tu traverses ça 🫂 Ce que tu ressens compte, et tu n'as pas à tout porter seul(e).\n\n${bullets([
      "💬 Parle à quelqu'un de confiance aujourd'hui, même brièvement.",
      "🌿 Prends soin des bases : dormir, manger, sortir prendre l'air quelques minutes.",
      "📝 Mets des mots sur ce que tu ressens : écrire aide à y voir plus clair.",
      "⏸️ Évite les décisions importantes tant que l'émotion est très forte."
    ])}\n\nSi la tristesse dure ou devient trop lourde, un médecin ou un psychologue peut vraiment aider. Et si tu as des pensées de te faire du mal, contacte tout de suite les urgences ou une personne proche 🆘\n\nJe suis là pour t'écouter : qu'est-ce qui te pèse le plus ? 💜`
  },
  {
    id: "compliment",
    test: /\b(compliment|compliments|complimenter|qu'elle est belle|qu'il est beau|mots doux|surnom|surnoms|petit nom|petits noms)\b/,
    answer: (q) => `Quelques compliments sincères, à adapter 😊\n\n${bullets([
      "🌸 « J'adore ta façon de rire, elle illumine toute la pièce. »",
      "✨ « Avec toi, je me sens moi-même. C'est rare et précieux. »",
      "💪 « J'admire ta force, surtout dans les moments difficiles. »",
      "😍 « Tu es encore plus beau/belle quand tu parles de ce que tu aimes. »"
    ])}\n\n💕 Petits noms doux : mon cœur, mon trésor, ma lumière, mon soleil, mon ange, habibi/habibti, ma moitié.\n\n💡 Le compliment qui touche le plus vise ce que la personne fait ou est, pas seulement son apparence. ${pick(["Tu veux que j'en écrive un sur mesure ? 😉", "Dis-moi ce que tu aimes chez elle ou lui, je le transforme en message 💌"], q)}`
  }
];

const MESSAGE_REQUEST = /\b(ecris|ecrire|redige|rediger|ecrit|un message|un sms|un texto|un whatsapp|une lettre|un mot doux|quoi lui dire|quoi lui ecrire|que lui dire|que lui ecrire|lui envoyer)\b/;
const POEM_REQUEST = /\b(poeme|poemes|poesie|acrostiche|slam)\b/;

function contextQuestion(messages, question) {
  // Pour une relance courte (« et si elle ne répond pas ? »), on garde le
  // sujet du message précédent de l'utilisateur.
  if (wordCount(question) > 6) return question;
  const users = messages
    .filter((item) => item.role === "user")
    .map((item) => String(item.content || item.text || ""));
  const previous = users.slice(-2, -1)[0] || "";
  return previous ? `${previous} ${question}` : question;
}

function buildKnowledgeAnswer(knowledge, question) {
  const items = knowledge.filter((item) => item?.title && item?.content).slice(0, 3);
  if (!items.length) return "";
  const ordered = [...items].sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0));
  const first = ordered[stableIndex(question, ordered.length)];
  return `💡 ${String(first.content).trim()}\n\nRaconte-moi ce qui s'est passé concrètement, et je t'aide à appliquer ce conseil à ta situation 😊`;
}

function buildFriendlyFallback(question) {
  const q = normalize(question);
  if (/\b(amour|aime|aimer|couple|relation|copain|copine|mari|femme|homme|partenaire|cheri|cherie|coeur)\b/.test(q)) {
    return `Je t'écoute 💕 Pour bien t'aider, j'ai besoin d'un peu plus de contexte :\n\n${bullets([
      "👥 Qui est concerné (ton ou ta partenaire, un crush, un ex) ?",
      "📍 Que s'est-il passé, concrètement ?",
      "🎯 Qu'aimerais-tu obtenir : comprendre, réagir, écrire un message, prendre une décision ?"
    ])}\n\nPlus tu me donnes de détails, plus ma réponse sera précise 🔍`;
  }
  return `Bonne question 🤔 Pour le moment, je réponds surtout sur l'amour, le couple, la communication et l'écriture de messages, et je préfère ne pas t'inventer une réponse.\n\nVoici ce que je peux faire tout de suite :\n\n${bullets([
    "✍️ Écrire un message ou un poème",
    "💬 Analyser une situation amoureuse",
    "🕯️ Proposer des idées de rendez-vous",
    "🧭 T'aider à poser tes limites ou à apaiser une dispute"
  ])}\n\nReformule ta question ou choisis l'une de ces pistes 😊`;
}

function nigerHour() {
  return (new Date().getUTCHours() + 1) % 24;
}

export function composeAmourCoreAnswer({ messages = [], knowledge = [] }) {
  const last = [...messages].reverse().find((item) => item.role === "user");
  const question = String(last?.content || last?.text || "").trim();
  if (!question) throw new Error("EMPTY_USER_MESSAGE");

  const q = normalize(question);

  if (DANGER.test(q)) return { text: dangerAnswer(), model: "amour-core-v5" };

  if (isPureGreeting(question)) {
    const hour = nigerHour();
    const hello = hour >= 18 || hour < 4 ? "Bonsoir" : "Bonjour";
    return {
      text: pick([
        `${hello} 💜 Je suis Amour AI. Je peux t'aider à comprendre une situation, écrire un message ou trouver une idée de rendez-vous. De quoi as-tu envie de parler ?`,
        `${hello} et bienvenue dans L'univers d'amour ❤️ Raconte-moi ce qui se passe, ou demande-moi un message tout prêt ✍️`,
        `${hello} ✨ Ravie de te lire ! Une question de cœur, un message à écrire, une surprise à préparer ? Je t'écoute 😊`
      ], question),
      model: "amour-core-v5"
    };
  }

  if (POEM_REQUEST.test(q)) return { text: writePoem(question), model: "amour-core-v5" };
  if (MESSAGE_REQUEST.test(q)) return { text: writeMessages(question), model: "amour-core-v5" };

  let match = TOPICS.find((topic) => topic.test.test(q));
  if (!match) {
    const withContext = normalize(contextQuestion(messages, question));
    match = TOPICS.find((topic) => !topic.short && topic.test.test(withContext));
  }
  if (match) return { text: match.answer(question), model: "amour-core-v5" };

  const knowledgeAnswer = buildKnowledgeAnswer(knowledge, question);
  if (knowledgeAnswer) return { text: knowledgeAnswer, model: "amour-core-rag-v5" };

  return { text: buildFriendlyFallback(question), model: "amour-core-guide-v5" };
}

export class AmourCoreProvider extends AIProvider {
  get name() {
    return "amour-core";
  }

  async generateText({ messages, knowledge = [] }) {
    const { text, model } = composeAmourCoreAnswer({ messages, knowledge });
    return { text, provider: this.name, model };
  }

  fallbackText() {
    return "Je n'ai pas réussi à formuler une réponse complète cette fois 😕 Peux-tu reformuler ou me donner un peu plus de contexte ? Je suis là pour t'aider 💜";
  }
}
