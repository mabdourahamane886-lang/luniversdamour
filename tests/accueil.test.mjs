// Critères de docs/specs/accueil-pro.md. Lancer : npm run test:accueil (Playwright doit être installé).
import { test, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const PORT = 8137;
const URL_BASE = `http://localhost:${PORT}`;
const KEY = "luniversdamour.ai.dashboard.v3";
let server, browser, context, page, errors, chatCalls;

before(async () => {
  server = spawn(process.execPath, ["server.js"], { env: { ...process.env, PORT: String(PORT) } });
  await new Promise((resolve, reject) => {
    server.stdout.once("data", resolve);
    server.once("exit", (code) => reject(new Error(`server.js arrêté (${code})`)));
  });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

beforeEach(async () => {
  context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], viewport: { width: 1440, height: 900 } });
  // Ni réseau externe ni vrai appel à l'IA pendant les tests.
  chatCalls = 0;
  await context.route((url) => url.hostname !== "localhost", (route) => route.abort());
  await context.route("**/api/**", (route) => { chatCalls++; return route.abort(); });
  page = await context.newPage();
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(URL_BASE + "/");
});
afterEach(async () => { await context.close(); assert.deepEqual(errors, []); });

const message = () => page.textContent("#message");
const choose = (value) => page.locator(`label:has(input[value="${value}"])`).click();

test("CA-01 premier écran", async () => {
  for (const text of ["Dites-lui ce que vous ressentez", "Écrire un message", "Parler à Amour AI", "Gratuit et sans compte."]) {
    const box = await page.locator(".hero").getByText(text, { exact: true }).boundingBox();
    assert.ok(box && box.y + box.height <= 900, text);
  }
});

test("CA-02 le message suit les choix et le prénom reste du texte", async () => {
  const seen = new Set();
  for (const occasion of ["tendre", "anniversaire", "pardon", "declaration", "distance"]) {
    for (const tone of ["0", "1"]) { await choose(occasion); await choose(tone); seen.add(await message()); }
  }
  assert.equal(seen.size, 10);
  await page.fill("#prenom", "<b>Awa</b> $&");
  assert.ok((await message()).startsWith("<b>Awa</b> $&,"));
  assert.equal(await page.locator("#message b").count(), 0);
});

test("CA-03 copie, et repli si elle est bloquée", async () => {
  await page.click("#copier");
  await page.getByText("Message copié.").waitFor({ timeout: 3000 });
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await message());
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("bloqué")); });
  await page.click("#copier");
  await page.getByText("La copie est bloquée").waitFor({ timeout: 3000 });
  assert.equal((await page.evaluate(() => getSelection().toString())).trim(), await message());
});

test("CA-04 lien WhatsApp", async () => {
  await choose("pardon");
  const url = new URL(await page.getAttribute("#whatsapp", "href"));
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.searchParams.get("text"), await message());
});

test("CA-05 Adapter remplit Amour AI sans envoyer ni toucher à l'adresse", async () => {
  await page.fill("#prenom", "Awa");
  const text = await message();
  await page.click("#adapter");
  await page.waitForURL("**/amour-ai.html");
  assert.ok((await page.inputValue("#input")).endsWith(text));
  assert.equal(new URL(page.url()).search, "");
  assert.equal(await page.evaluate(() => sessionStorage.getItem("luniversdamour.prompt")), null);
  assert.equal(chatCalls, 0);
  await page.reload();
  assert.equal(await page.inputValue("#input"), "");
});

test("CA-05 une conversation existante n'est pas mélangée", async () => {
  const old = { conversations: [{ id: "a", title: "Ancienne", updatedAt: 1, messages: [{ role: "user", text: "Bonjour" }] }], activeId: "a", voice: false };
  await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, old]);
  await page.click("#adapter");
  await page.waitForURL("**/amour-ai.html");
  assert.notEqual(await page.inputValue("#input"), "");
  const state = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  assert.notEqual(state.activeId, "a");
  assert.deepEqual(state.conversations.find((c) => c.id === "a").messages, old.conversations[0].messages);
});

test("Mon espace : Générer remplit Amour AI et nettoie l'adresse", async () => {
  await page.goto(URL_BASE + "/experience.html");
  const button = page.locator(".aiPrompt").first();
  const prompt = await button.getAttribute("data-prompt");
  await button.click();
  await page.waitForURL("**/amour-ai.html");
  assert.equal(await page.inputValue("#input"), prompt);
  assert.equal(chatCalls, 0);
});

test("CA-06 une autre question à chaque tirage", async () => {
  for (let i = 0; i < 20; i++) {
    const previous = await page.textContent("#question");
    await page.click("#tirer");
    assert.notEqual(await page.textContent("#question"), previous);
  }
});

test("CA-07 pas de débordement, menu mobile", async () => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${width}px`);
  }
  await page.setViewportSize({ width: 320, height: 700 });
  assert.equal(await page.isVisible("#menu"), false);
  await page.click(".burger");
  assert.equal(await page.isVisible("#menu"), true);
  await page.keyboard.press("Escape");
  assert.equal(await page.isVisible("#menu"), false);
});

test("CA-08 tout est atteignable au clavier, avec un repère visible", async () => {
  const reached = new Set();
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (el === document.body) return null;
      const target = el.type === "radio" ? el.closest("label") : el;
      return { key: el.id || el.name || el.textContent.trim(), outline: getComputedStyle(target).outlineStyle };
    });
    if (!info) break;
    assert.notEqual(info.outline, "none", info.key);
    reached.add(info.key);
  }
  for (const key of ["occasion", "ton", "prenom", "copier", "whatsapp", "adapter", "tirer", "Est-ce vraiment gratuit ?"]) assert.ok(reached.has(key), key);
  await page.focus('input[value="tendre"]');
  const beforeText = await message();
  await page.keyboard.press("ArrowRight");
  assert.notEqual(await message(), beforeText);
});

test("les liens internes existent", async () => {
  const links = await page.$$eval("a[href]", (all) => all.map((a) => a.href));
  for (const href of new Set(links.filter((l) => l.startsWith(URL_BASE)))) {
    const url = new URL(href);
    const response = await context.request.get(url.origin + url.pathname);
    assert.ok(response.ok(), href);
    if (url.hash) assert.ok((await response.text()).includes(`id="${url.hash.slice(1)}"`), href);
  }
});
