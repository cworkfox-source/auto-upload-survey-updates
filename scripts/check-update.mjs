#!/usr/bin/env node
// Simulates the update check the private uploader tool performs at startup:
// fetch version.json from a URL and compare its semver `version` against the
// currently installed version.
//
// Usage: node scripts/check-update.mjs --current <version> [--url <url>]
//   --current  the version the client believes it is running (required)
//   --url      where to fetch version.json (default: http://localhost:8080/version.json)

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const current = arg("--current");
const url = arg("--url", "http://localhost:8080/version.json");

if (!current) {
  console.error("error: --current <version> is required");
  process.exit(2);
}

function parse(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v);
  if (!m) throw new Error(`not a semver version: ${v}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function cmp(a, b) {
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

const res = await fetch(url);
if (!res.ok) {
  console.error(`error: failed to fetch ${url} (HTTP ${res.status})`);
  process.exit(1);
}
const remote = await res.json();

console.log(`installed version: ${current}`);
console.log(`remote version:    ${remote.version}`);
console.log(`remote notes:      ${remote.notes}`);

if (cmp(remote.version, current) > 0) {
  console.log(`=> UPDATE AVAILABLE: ${current} -> ${remote.version}`);
} else {
  console.log(`=> up to date (no newer version at ${url})`);
}
