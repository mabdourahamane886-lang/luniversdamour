export const CLE_CHAT = "luniversdamour.ai.dashboard.v3";
export const CLES_ANCIENNES = ["luniversdamour.ai.dashboard.v1", "luniversdamour.ai.v2"];
export const CLE_PROMPT = "luniversdamour.prompt";
export const MAX_TEXTE = 3000;
const MAX_MESSAGES = 200;
// Le service reçoit les derniers échanges, pas tout l'historique.
const MAX_CONTEXTE = 40;
const SANS_TITRE = "Nouvelle conversation";

const uid = () => `conv_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
export const texteDe = (m) => String(m?.text ?? m?.content ?? "").trim();

export function conversationVide() {
  return { id: uid(), title: SANS_TITRE, updatedAt: Date.now(), messages: [] };
}

function nettoyer(c) {
  if (!c || typeof c !== "object") return null;
  const messages = (Array.isArray(c.messages) ? c.messages : [])
    .filter((m) => m && typeof m === "object")
    .map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: texteDe(m) }))
    .filter((m) => m.text);
  const date = typeof c.updatedAt === "number" ? c.updatedAt : Date.parse(c.updatedAt);
  return { id: String(c.id || uid()), title: String(c.title || SANS_TITRE), updatedAt: date || Date.now(), messages };
}

/** Lit l'état actuel et reprend, une seule fois, les conversations des anciennes versions du site. */
export function lireChat(actuel, anciens = []) {
  const sources = [actuel, ...(actuel?.repris ? [] : anciens)];
  const vues = new Set();
  const conversations = [];
  for (const source of sources) {
    for (const brute of Array.isArray(source?.conversations) ? source.conversations : []) {
      const c = nettoyer(brute);
      if (c && !vues.has(c.id)) {
        vues.add(c.id);
        conversations.push(c);
      }
    }
  }
  if (!conversations.length) conversations.push(conversationVide());
  const activeId = vues.has(actuel?.activeId) ? actuel.activeId : conversations[0].id;
  return { conversations, activeId, memoire: actuel?.memoire === true, repris: true };
}

export function ajouter(etat, id, role, texte) {
  return {
    ...etat,
    conversations: etat.conversations.map((c) => {
      if (c.id !== id) return c;
      const premier = role === "user" && !c.messages.some((m) => m.role === "user");
      return {
        ...c,
        title: premier ? titre(texte) : c.title,
        updatedAt: Date.now(),
        messages: [...c.messages, { role, text: texte }].slice(-MAX_MESSAGES)
      };
    })
  };
}

function titre(texte) {
  const ligne = texte.replace(/\s+/g, " ").trim();
  return ligne.length > 46 ? `${ligne.slice(0, 45).trimEnd()}…` : ligne;
}

export function nouvelle(etat) {
  const vide = etat.conversations.find((c) => !c.messages.length);
  if (vide) return { ...etat, activeId: vide.id };
  const c = conversationVide();
  return { ...etat, conversations: [c, ...etat.conversations], activeId: c.id };
}

export function supprimer(etat, id) {
  const reste = etat.conversations.filter((c) => c.id !== id);
  if (!reste.length) reste.push(conversationVide());
  return { ...etat, conversations: reste, activeId: etat.activeId === id ? reste[0].id : etat.activeId };
}

export function chercher(conversations, q) {
  const mot = q.trim().toLowerCase();
  return conversations
    .filter((c) => c.messages.length)
    .filter((c) => !mot || c.title.toLowerCase().includes(mot) || c.messages.some((m) => m.text.toLowerCase().includes(mot)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export class ErreurService extends Error {}

export async function appeler(chemin, corps, delai = 40000) {
  let reponse;
  try {
    reponse = await fetch(chemin, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps),
      signal: AbortSignal.timeout(delai)
    });
  } catch (e) {
    throw new ErreurService(
      e.name === "TimeoutError"
        ? "La réponse met trop de temps. Réessayez dans un instant."
        : "Connexion impossible. Vérifiez votre réseau, puis réessayez."
    );
  }
  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) {
    throw new ErreurService(donnees?.error?.message || "Le service ne répond pas. Réessayez dans un instant.");
  }
  return donnees?.data ?? {};
}

export async function demander(messages, memoire) {
  const data = await appeler("/api/chat", {
    messages: messages.slice(-MAX_CONTEXTE).map((m) => ({ role: m.role, content: m.text })),
    tool: "advice",
    memoryEnabled: memoire
  });
  const texte = String(data.reply || data.text || "").trim();
  if (!texte) throw new ErreurService("La réponse reçue est vide. Réessayez.");
  return texte;
}

/** Texte préparé sur une autre page. Il remplit le champ, sans être envoyé. */
export function deposerPrompt(texte) {
  try {
    sessionStorage.setItem(CLE_PROMPT, texte);
  } catch {
    // Stockage bloqué : Amour AI s'ouvre avec un champ vide.
  }
}

export function reprendrePrompt() {
  let texte = "";
  try {
    texte = sessionStorage.getItem(CLE_PROMPT) || "";
    sessionStorage.removeItem(CLE_PROMPT);
  } catch {
    // Stockage bloqué.
  }
  const url = new URL(window.location.href);
  if (url.searchParams.has("prompt")) {
    texte ||= url.searchParams.get("prompt");
    url.searchParams.delete("prompt");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }
  return texte.trim().slice(0, MAX_TEXTE);
}
