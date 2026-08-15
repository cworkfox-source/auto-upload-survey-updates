#!/usr/bin/env node
// Lightweight static server for local development. Serves version.json (and
// the rest of the repo) so a client can be pointed at
// http://localhost:<port>/version.json, mirroring how the update-checker reads
// the raw file in production. Usage: node scripts/serve.mjs [port]

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, normalize } from "node:path";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.argv[2] ?? process.env.PORT ?? 8080);

const TYPES = { ".json": "application/json", ".md": "text/markdown; charset=utf-8" };

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  const rel = normalize(urlPath === "/" ? "/version.json" : urlPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(repoRoot, rel);
  try {
    const body = await readFile(filePath);
    const ext = rel.slice(rel.lastIndexOf("."));
    res.writeHead(200, { "content-type": TYPES[ext] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not Found");
  }
});

server.listen(port, () => {
  console.log(`Serving ${repoRoot} at http://localhost:${port}/ (try /version.json)`);
});
