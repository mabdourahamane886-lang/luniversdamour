import { promises as fs } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);
const roots = ["api", "src", "js", "app"];
const extensions = new Set([".js", ".mjs"]);

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (extensions.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

const files = ["server.js", "cloudflare-worker.js"];
for (const root of roots) {
  try {
    files.push(...(await walk(root)));
  } catch (error) {
    console.error(`Build verification failed: missing ${root}`, error.message);
    process.exit(1);
  }
}

for (const file of files.sort()) {
  try {
    await execFileAsync(process.execPath, ["--check", file]);
  } catch (error) {
    console.error(`Syntax error: ${file}`);
    console.error(error.stderr || error.message);
    process.exit(1);
  }
}

// Les pages sont déployées telles quelles, sans bundler pour valider les liens.
const origin = "https://local.invalid";
const pages = ["index.html", "experience.html", "amour-ai.html", "amour-ai-dashboard.html", "app/index.html"];
for (const page of pages) {
  const markup = await fs.readFile(page, "utf8");
  for (const [, ref] of markup.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = new URL(ref, origin + "/" + page);
    if (target.origin !== origin) continue;
    const file = target.pathname.slice(1) || "index.html";
    await fs.access(file);
    if (target.hash) {
      const source = await fs.readFile(file, "utf8");
      if (!source.includes(`id="${target.hash.slice(1)}"`)) {
        throw new Error(`Lien absent dans ${page} : ${ref}`);
      }
    }
  }
}
await fs.access("vercel.json");
console.log(`Production verification passed: ${files.length} JavaScript files checked.`);
