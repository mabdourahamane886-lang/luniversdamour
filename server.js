// Serveur local : publie dist/ et l'API à travers cloudflare-worker.js, comme en ligne.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./cloudflare-worker.js";

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const port = Number(process.env.PORT) || 3000;
const TAILLE_MAX = 2 * 1024 * 1024;

const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".woff": "font/woff",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json"
};

const ASSETS = {
  async fetch(request) {
    try {
      const fichier = path.resolve(racine, `.${decodeURIComponent(new URL(request.url).pathname)}`);
      if (!fichier.startsWith(racine + path.sep)) return new Response("Not Found", { status: 404 });
      const contenu = await readFile(fichier);
      return new Response(contenu, { headers: { "Content-Type": types[path.extname(fichier)] || "application/octet-stream" } });
    } catch {
      return new Response("Not Found", { status: 404 });
    }
  }
};

const serveur = http.createServer(async (req, res) => {
  try {
    const morceaux = [];
    let taille = 0;
    for await (const morceau of req) {
      taille += morceau.length;
      if (taille > TAILLE_MAX) {
        res.writeHead(413).end();
        return;
      }
      morceaux.push(morceau);
    }
    const headers = new Headers();
    for (const [nom, valeur] of Object.entries(req.headers)) headers.set(nom, String(valeur));
    const corps = ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(morceaux);
    const reponse = await worker.fetch(new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers, body: corps }), { ASSETS });
    res.writeHead(reponse.status, Object.fromEntries(reponse.headers));
    res.end(Buffer.from(await reponse.arrayBuffer()));
  } catch (erreur) {
    console.error(erreur);
    res.writeHead(500).end("Erreur interne");
  }
});

serveur.listen(port, () => console.log(`L’univers d’amour : http://localhost:${port}`));
