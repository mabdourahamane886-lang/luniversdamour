// Captures de contrôle visuel : node scripts/captures.mjs <dossier> [pages...]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [dossier = "captures", ...choix] = process.argv.slice(2);
const pages = choix.length ? choix : ["/", "/messages", "/amour-ai", "/jeux", "/quiz", "/journal", "/mon-espace", "/confidentialite"];
await mkdir(dossier, { recursive: true });
const navigateur = await chromium.launch({ channel: process.env.NAVIGATEUR || (process.platform === "win32" ? "msedge" : "chrome") });
await Promise.all([390, 1440].map(async (largeur) => {
  const page = await navigateur.newPage({ viewport: { width: largeur, height: largeur === 390 ? 844 : 900 }, reducedMotion: "reduce" });
  for (const chemin of pages) {
    await page.goto(`http://localhost:${process.env.PORT || 3000}${chemin}`, { waitUntil: "networkidle" });
    for (const image of await page.locator("img").all()) await image.scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${dossier}/${chemin.slice(1) || "accueil"}-${largeur}.png`, fullPage: true });
  }
}));
await navigateur.close();
