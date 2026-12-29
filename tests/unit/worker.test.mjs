import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import worker from "../../cloudflare-worker.js";

const fichiers = new Set(["/index.html", "/messages.html", "/404.html", "/assets/a.js"]);
const env = { ASSETS: { fetch: async (r) => {
  const p = new URL(r.url).pathname;
  return fichiers.has(p) ? new Response(p) : new Response("", { status: 404 });
} } };
const aller = (chemin, options) => worker.fetch(new Request(`https://site.test${chemin}`, options), env);

test("les pages répondent sans redirection, avec les en-têtes de sécurité", async () => {
  for (const [chemin, fichier] of [["/", "/index.html"], ["/messages", "/messages.html"], ["/assets/a.js", "/assets/a.js"]]) {
    const r = await aller(chemin);
    assert.equal(r.status, 200, chemin);
    assert.equal(await r.text(), fichier);
    assert.match(r.headers.get("Content-Security-Policy"), /default-src 'self'/);
  }
});

test("les anciennes adresses mènent aux nouvelles, sans boucle ni sortie du site", async () => {
  const attendu = {
    "/experience.html": "/mon-espace", "/experience": "/mon-espace", "/amour-ai.html?prompt=a": "/amour-ai?prompt=a",
    "/amour-ai/": "/amour-ai", "/app/": "/amour-ai", "/index.html": "/", "/messages/": "/messages", "//exemple.com/": "/exemple.com"
  };
  for (const [de, vers] of Object.entries(attendu)) {
    const r = await aller(de);
    assert.equal(r.status, 308, de);
    assert.equal(r.headers.get("Location"), vers);
    const suite = await aller(vers);
    assert.notEqual(suite.status, 308, vers);
  }
});

test("adresse inconnue : page 404, y compris sous /api", async () => {
  for (const c of ["/rien", "/.env", "/api/inconnu", "/src/ai/prompts.js"]) {
    const r = await aller(c);
    assert.equal(r.status, 404, c);
    assert.equal(await r.text(), "/404.html");
  }
});

test("quiz : refuse des réponses invalides", async () => {
  const r = await aller("/api/quiz", { method: "POST", body: JSON.stringify({ slug: "confiance", answers: "x" }) });
  assert.equal(r.status, 400);
});

test("vercel.json et le Worker appliquent les mêmes règles", async () => {
  const v = JSON.parse(await readFile("vercel.json", "utf8"));
  const r = await aller("/");
  for (const { key, value } of v.headers[0].headers) assert.equal(r.headers.get(key), value, key);
  for (const { source, destination } of v.redirects) assert.equal((await aller(source)).headers.get("Location"), destination);
});
