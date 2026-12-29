// Parcours réels dans un navigateur. Les réponses d'IA sont simulées : aucun appel payant.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const PORT = 4317;
const URL_SITE = `http://localhost:${PORT}`;
const PAGES = ["/", "/messages", "/amour-ai", "/jeux", "/quiz", "/journal", "/mon-espace", "/confidentialite", "/rien"];
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
let serveur, navigateur;

before(async () => {
  serveur = spawn(process.execPath, ["server.js"], { env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, PORT }, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((ok, non) => { serveur.stdout.once("data", ok); serveur.once("exit", non); });
  navigateur = await chromium.launch({ channel: process.env.NAVIGATEUR || (process.platform === "win32" ? "msedge" : "chrome") });
});
after(async () => { await navigateur?.close(); serveur?.kill(); });

async function ouvrir(chemin, { largeur = 1280, stockage, chat } = {}) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 850 }, reducedMotion: "reduce", permissions: ["clipboard-read", "clipboard-write"] });
  if (stockage) await contexte.addInitScript((s) => { if (!sessionStorage.getItem("semé")) { sessionStorage.setItem("semé", "1"); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); } }, stockage);
  const page = await contexte.newPage();
  page.setDefaultTimeout(8000);
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/status of (404|502)/.test(m.text())) erreurs.push(m.text()); });
  await page.route("**/api/**", (r) => (chat ? chat(r) : r.fulfill({ status: 502, json: { error: { message: "Panne simulée." } } })));
  await page.goto(URL_SITE + chemin, { waitUntil: "networkidle" });
  return { page, erreurs, fermer: () => contexte.close() };
}

for (const chemin of PAGES) {
  test(`CA-10 ${chemin} : pas de débordement, d’erreur ni de défaut d’accessibilité`, async () => {
    for (const largeur of [320, 390, 768, 1440]) {
      const { page, erreurs, fermer } = await ouvrir(chemin, { largeur });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, true, `déborde à ${largeur}`);
      assert.equal(await page.locator("h1").count(), 1);
      if (largeur === 390 || largeur === 1440) {
        await page.evaluate(axe);
        const r = await page.evaluate(() => window.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }));
        assert.deepEqual(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`), [], `axe à ${largeur}`);
      }
      assert.deepEqual(erreurs, []);
      await fermer();
    }
  });
}

test("CA-01 et CA-02 : composer, copier, WhatsApp, adapter", async () => {
  const { page, erreurs, fermer } = await ouvrir("/");
  const lettre = page.locator(".feuille p");
  const avant = await lettre.innerText();
  await page.getByLabel("Son prénom").fill("<b>Aïcha</b>");
  assert.match(await lettre.innerText(), /^<b>Aïcha<\/b>/);
  await page.getByLabel("Occasion").selectOption("pardon");
  await page.getByLabel("Ton", { exact: true }).selectOption("leger");
  const texte = await lettre.innerText();
  assert.notEqual(texte, avant);
  await page.getByRole("button", { name: "Une autre version" }).click();
  const autre = await lettre.innerText();
  assert.notEqual(autre, texte);
  await page.getByRole("button", { name: "Copier" }).click();
  await page.getByText("Message copié.").waitFor();
  assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, ""), autre);
  const lien = await page.getByRole("link", { name: "WhatsApp" }).getAttribute("href");
  assert.equal(new URL(lien).searchParams.get("text"), autre);
  await page.getByRole("link", { name: "Adapter avec Amour AI" }).click();
  await page.waitForURL("**/amour-ai");
  const champ = page.getByLabel("Votre message");
  await page.waitForFunction((e) => e.value, await champ.elementHandle());
  assert.equal(await champ.inputValue(), `Aide-moi à adapter ce message avec mes mots :\n${autre}`);
  assert.equal(await page.locator(".bulle").count(), 0);
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("CA-03 : favoris gardés après rechargement", async () => {
  const { page, fermer } = await ouvrir("/messages");
  await page.getByRole("radio", { name: "Bonne nuit" }).check();
  await page.getByRole("button", { name: "Garder en favori" }).first().click();
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "Mes favoris (1)" }).check();
  assert.equal(await page.locator(".modele-texte").count(), 1);
  assert.match(await page.locator(".modele-texte").innerText(), /Bonne nuit/);
  await fermer();
});

test("CA-04 : échange, erreur puis réessai, anciennes conversations, suppression", async () => {
  let appels = 0;
  const recus = [];
  const { page, erreurs, fermer } = await ouvrir("/amour-ai?prompt=Aide-moi", {
    stockage: {
      "luniversdamour.ai.dashboard.v3": { activeId: "a", voice: false, conversations: [{ id: "a", title: "Ancienne discussion", updatedAt: 1, messages: [{ role: "user", text: "vieux" }, { role: "assistant", text: "réponse" }] }] },
      "luniversdamour.ai.v2": { conversations: [{ id: "b", title: "Depuis l’appli", updatedAt: 2, messages: [{ role: "user", content: "encore" }] }] }
    },
    chat: (r) => {
      recus.push(r.request().postDataJSON());
      return ++appels === 1
        ? r.fulfill({ status: 502, json: { error: { message: "Panne simulée." } } })
        : r.fulfill({ json: { success: true, data: { reply: "**Bien sûr.** <img src=x onerror=alert(1)>\n- un\n- deux" } } });
    }
  });
  assert.ok(!page.url().includes("prompt"));
  await page.getByRole("button", { name: "Ancienne discussion", exact: true }).waitFor();
  await page.getByRole("button", { name: "Depuis l’appli", exact: true }).waitFor();
  assert.equal(await page.getByLabel("Votre message").inputValue(), "Aide-moi");
  await page.getByLabel("Votre message").press("Enter");
  await page.getByText("Panne simulée.").waitFor();
  await page.getByRole("button", { name: "Réessayer" }).click();
  await page.locator(".bulle strong", { hasText: "Bien sûr." }).waitFor();
  assert.equal(await page.locator(".bulle li").count(), 2);
  assert.equal(await page.locator(".bulle img").count(), 0);
  assert.deepEqual(recus[1].messages, [{ role: "user", content: "Aide-moi" }]);
  assert.equal(recus[1].memoryEnabled, false);
  await page.getByRole("button", { name: "Supprimer la conversation Ancienne discussion" }).click();
  assert.equal(await page.getByRole("button", { name: "Ancienne discussion", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Rétablir" }).click();
  await page.getByRole("button", { name: "Ancienne discussion", exact: true }).waitFor();
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("CA-05 : le quiz donne un vrai score, même sans IA", async () => {
  const { page, fermer } = await ouvrir("/quiz");
  await page.getByRole("button", { name: /Commencer le quiz Confiance/ }).click();
  for (const f of await page.locator("fieldset.question").all()) await f.locator("label").last().click();
  await page.getByRole("button", { name: "Voir mon résultat" }).click();
  assert.match(await page.locator(".score").innerText(), /^100/);
  await page.getByRole("button", { name: /Demander deux pistes/ }).click();
  await page.getByText("Panne simulée.").waitFor();
  await page.getByRole("button", { name: "Tous les quiz" }).click();
  await page.getByText(/Dernier score : 100 sur 100/).waitFor();
  await fermer();
});

test("CA-06 : journal, anciens souvenirs, ajout, modification, suppression annulable", async () => {
  const { page, fermer } = await ouvrir("/journal", { stockage: { "luniversdamour.experience.v1": { memories: [{ date: "2026-01-02", title: "Ancien", text: "gardé" }] } } });
  await page.getByRole("heading", { name: "Ancien" }).waitFor();
  await page.getByLabel("Titre").fill("Marché");
  await page.getByLabel("Date").fill("2026-05-04");
  await page.getByLabel("Ce qui s’est passé").fill("Des mangues");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.getByRole("button", { name: "Modifier Ancien" }).click();
  await page.getByLabel("Titre").fill("Ancien corrigé");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.reload({ waitUntil: "networkidle" });
  assert.deepEqual(await page.locator(".souvenirs h3").allInnerTexts(), ["Marché", "Ancien corrigé"]);
  await page.getByRole("button", { name: "Supprimer Marché" }).click();
  assert.equal(await page.locator(".souvenirs h3").count(), 1);
  await page.getByRole("button", { name: "Rétablir" }).click();
  assert.equal(await page.locator(".souvenirs h3").count(), 2);
  await fermer();
});

test("CA-07 et CA-08 : défis réels, téléchargement et effacement", async () => {
  const { page, erreurs, fermer } = await ouvrir("/mon-espace", { stockage: { "luniversdamour.experience.v1": { done: 34, days: 12, profile: { nickname: "Sami" } } } });
  await page.getByRole("heading", { name: "Bonjour Sami" }).waitFor();
  await page.getByText("0 défi en tout").waitFor();
  await page.locator(".defis label").first().click();
  await page.getByText(/1 jour de suite\. 1 défi en tout/).waitFor();
  const [fichier] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Télécharger mes données" }).click()]);
  assert.match(readFileSync(await fichier.path(), "utf8"), /Sami/);
  await page.getByRole("button", { name: "Tout effacer" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Tout effacer" }).click();
  await page.getByRole("heading", { name: "Votre espace" }).waitFor();
  assert.equal(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("luniversdamour")).length), 0);
  assert.equal(await page.getByLabel("Pseudo").inputValue(), "");
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("CA-09 et CA-10 : ancienne ancre et menu mobile au clavier", async () => {
  const { page, fermer } = await ouvrir("/experience.html#journal", { largeur: 390 });
  await page.waitForURL("**/journal");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("link", { name: "Quiz" }).count(), 0);
  await page.keyboard.press("Enter");
  await page.getByRole("link", { name: "Quiz" }).click();
  await page.waitForURL("**/quiz");
  assert.equal(await page.title(), "Quiz de couple | L’univers d’amour");
  await fermer();
});
