// Écrit une page HTML complète par adresse dans dist/ : lisible avant le chargement de React, et par les moteurs.
import { readFile, rm, writeFile } from "node:fs/promises";
import { INTROUVABLE, PAGES, SITE, rendre, titrePage } from "../.ssr/entry-server.js";

const modele = await readFile("dist/index.html", "utf8");
const proteger = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

function page(chemin, description, indexer = true) {
  const titre = proteger(titrePage(chemin));
  const texte = proteger(description);
  const adresse = SITE + chemin;
  const tete = [
    `<title>${titre}</title>`,
    `<meta name="description" content="${texte}">`,
    ...(indexer
      ? [
          `<link rel="canonical" href="${adresse}">`,
          `<meta property="og:type" content="website">`,
          `<meta property="og:locale" content="fr_FR">`,
          `<meta property="og:url" content="${adresse}">`,
          `<meta property="og:title" content="${titre}">`,
          `<meta property="og:description" content="${texte}">`,
          `<meta property="og:image" content="${SITE}/images/partage.jpg">`,
          `<meta name="twitter:card" content="summary_large_image">`
        ]
      : [`<meta name="robots" content="noindex">`])
  ].join("\n");
  // Fonctions de remplacement : un « $ » dans le contenu reste un simple caractère.
  return modele.replace("<!--tete-->", () => tete).replace("<!--page-->", () => rendre(chemin));
}

for (const [chemin, [, description]] of Object.entries(PAGES)) {
  await writeFile(`dist${chemin === "/" ? "/index" : chemin}.html`, page(chemin, description));
}
await writeFile("dist/404.html", page("/404", INTROUVABLE[1], false));
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(PAGES).map((c) => `<url><loc>${SITE}${c}</loc></url>`).join("\n")}\n</urlset>\n`
);
await rm(".ssr", { recursive: true, force: true });
console.log(`${Object.keys(PAGES).length + 1} pages préparées.`);
