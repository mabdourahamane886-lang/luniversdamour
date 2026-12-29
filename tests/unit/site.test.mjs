import assert from "node:assert/strict";
import { test } from "node:test";
import { MODELES, OCCASIONS, TONS, composer, lienWhatsApp, modelesPour } from "../../web/lib/messages.js";
import { PAQUETS, tirer } from "../../web/lib/jeux.js";
import { basculerDefi, defisDuJour, jour, lireEspace, serie, totalDefis } from "../../web/lib/espace.js";
import { ajouter, chercher, lireChat, nouvelle, supprimer } from "../../web/lib/chat.js";
import { scoreQuiz, QUIZZES } from "../../src/ai/quizzes.js";

test("chaque occasion et chaque ton ont au moins deux modèles, aux identifiants uniques", () => {
  for (const o of OCCASIONS) for (const t of TONS) assert.ok(modelesPour(o.id, t.id).length >= 2, `${o.id} ${t.id}`);
  assert.equal(new Set(MODELES.map((m) => m.id)).size, MODELES.length);
  for (const m of MODELES) assert.equal(m.texte.split("{n}").length, 2, m.id);
});

test("composer : prénom, mot par défaut et caractères spéciaux", () => {
  const m = MODELES[0];
  assert.match(composer(m, "  Aïcha "), /^Aïcha,/);
  assert.match(composer(m, "   "), /^Mon amour,/);
  assert.match(composer(m, "$&<b>"), /^\$&<b>,/);
  assert.equal(new URL(lienWhatsApp("a & b\né")).searchParams.get("text"), "a & b\né");
});

test("tirer : aucune répétition avant la fin du paquet, ni deux fois de suite", () => {
  for (const p of PAQUETS) {
    let vues = [];
    const sorties = [];
    for (let i = 0; i < p.cartes.length * 2; i++) {
      const r = tirer(p.cartes.length, vues);
      vues = r.vues;
      sorties.push(r.carte);
    }
    assert.equal(new Set(sorties.slice(0, p.cartes.length)).size, p.cartes.length);
    sorties.forEach((c, i) => assert.notEqual(c, sorties[i - 1]));
  }
});

test("série : jours réels, tolère qu’aujourd’hui ne soit pas encore fait", () => {
  const d = { "2026-02-27": ["a"], "2026-02-28": ["a"], "2026-03-01": ["b"] };
  assert.equal(serie(d, "2026-03-01"), 3);
  assert.equal(serie(d, "2026-03-02"), 3);
  assert.equal(serie(d, "2026-03-03"), 0);
  assert.equal(serie({ "2026-03-01": [] }, "2026-03-01"), 0);
  assert.equal(jour(new Date(2026, 0, 5)), "2026-01-05");
});

test("total : les 34 défis fictifs de l’ancien site ne comptent pas", () => {
  assert.equal(totalDefis(lireEspace({ done: 36 })), 2);
  assert.equal(totalDefis(lireEspace(null)), 0);
  let e = basculerDefi(lireEspace({ done: 34 }), "2026-03-01", "aide");
  assert.equal(totalDefis(e), 1);
  e = basculerDefi(e, "2026-03-01", "aide");
  assert.equal(totalDefis(e), 0);
});

test("défis du jour : trois défis différents, stables dans la journée", () => {
  const a = defisDuJour("2026-12-29");
  assert.equal(new Set(a.map((d) => d.id)).size, 3);
  assert.deepEqual(a, defisDuJour("2026-12-29"));
  assert.notDeepEqual(a, defisDuJour("2026-12-30"));
});

test("espace : conserve l’existant et supporte des données abîmées", () => {
  const s = lireEspace({ memories: [{ title: "x" }, null], profile: { nickname: "A" }, days: 12 });
  assert.equal(s.memories.length, 1);
  assert.equal(s.days, 12);
  assert.deepEqual(lireEspace([]).memories, []);
  assert.deepEqual(lireEspace({ defis: { a: 3 }, favoris: "x" }).defis, {});
});

test("chat : reprend toutes les anciennes conversations, une seule fois", () => {
  const v3 = { activeId: "a", conversations: [{ id: "a", title: "A", updatedAt: 5, messages: [{ role: "user", text: "bonjour" }] }] };
  const v2 = { conversations: [{ id: "b", title: "B", updatedAt: "2026-01-01T00:00:00Z", messages: [{ role: "model", content: "salut" }] }] };
  const e = lireChat(v3, [null, v2]);
  assert.deepEqual(e.conversations.map((c) => c.id), ["a", "b"]);
  assert.deepEqual(e.conversations[1].messages, [{ role: "assistant", text: "salut" }]);
  assert.equal(e.activeId, "a");
  assert.equal(e.memoire, false);
  assert.equal(lireChat(supprimer(e, "b"), [v2]).conversations.length, 1);
  assert.equal(lireChat("abîmé").conversations.length, 1);
});

test("chat : titre, recherche, nouvelle et suppression", () => {
  let e = lireChat(null);
  e = ajouter(e, e.activeId, "user", "Comment lui dire pardon sans que ça reparte en dispute ce soir ?");
  assert.ok(e.conversations[0].title.length <= 46);
  assert.equal(chercher(e.conversations, "PARDON").length, 1);
  assert.equal(chercher(e.conversations, "zzz").length, 0);
  const n = nouvelle(e);
  assert.equal(n.conversations.length, 2);
  assert.equal(nouvelle(n).conversations.length, 2);
  const seul = supprimer(supprimer(n, n.conversations[0].id), n.conversations[1].id);
  assert.equal(seul.conversations.length, 1);
  assert.equal(seul.activeId, seul.conversations[0].id);
});

test("quiz : score de 0 à 100 selon les réponses", () => {
  for (const q of QUIZZES) {
    const tout = (i) => Object.fromEntries(q.questions.map((x) => [x.id, x.options[i]]));
    assert.equal(scoreQuiz(q, tout(0)), 0);
    assert.equal(scoreQuiz(q, tout(3)), 100);
  }
});
