import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./cloudflare-worker.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT) || 3000;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
};

// Le serveur local utilise les mêmes pages et routes API que le Worker.
async function serveAsset(request) {
  const pathname = new URL(request.url).pathname;
  if (!/^\/(?:[\w-]+\.(?:html|ico)|experience\.js|(?:assets|app|css|js)\/[\w./-]+)$/.test(pathname)) {
    return new Response("Not Found", { status: 404 });
  }
  const type = mimeTypes[path.extname(pathname)];
  if (!type) return new Response("Not Found", { status: 404 });
  try {
    const body = await readFile(path.join(root, pathname));
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "no-cache" } });
  } catch (error) {
    if (error.code === "ENOENT") return new Response("Not Found", { status: 404 });
    throw error;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const options = { method: req.method, headers: req.headers };
    if (req.method !== "GET" && req.method !== "HEAD") {
      options.body = req;
      options.duplex = "half";
    }
    const request = new Request(`http://localhost:${port}${req.url}`, options);
    const response = await worker.fetch(request, { ASSETS: { fetch: serveAsset } });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error.message);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  }
});

server.listen(port, () => {
  console.log(`L'univers d'amour disponible sur http://localhost:${port}`);
});
