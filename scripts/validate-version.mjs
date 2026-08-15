#!/usr/bin/env node
// Validates version.json, the single artifact this repository ships.
// The private "地籍測繪成果自動上傳工具" reads this file at startup to
// decide whether an update is available, so it must always be valid JSON
// with a semver `version` and a human-readable `notes` string.

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const versionPath = join(repoRoot, "version.json");

// Matches semver core (major.minor.patch) with optional pre-release/build.
const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/;

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const raw = await readFile(versionPath, "utf8").catch(() => {
  fail(`Unable to read ${versionPath}`);
});

let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  fail(`version.json is not valid JSON: ${err.message}`);
}

if (typeof data.version !== "string" || !SEMVER.test(data.version)) {
  fail(`"version" must be a semver string, got: ${JSON.stringify(data.version)}`);
}

if (typeof data.notes !== "string" || data.notes.trim() === "") {
  fail(`"notes" must be a non-empty string`);
}

console.log(`✓ version.json is valid — version ${data.version}`);
