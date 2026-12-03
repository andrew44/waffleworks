#!/usr/bin/env node
// Sets the plugin version everywhere it is written down: both .claude-plugin
// manifests and the version badge at the top of the README.
//
//   node scripts/set-version.mjs patch          1.0.0 -> 1.0.1 (also: minor, major)
//   node scripts/set-version.mjs 2.3.4          set an exact version
//   node scripts/set-version.mjs patch --root <dir>   operate on another checkout (used by the tests)
//
// Prints the new version on stdout. CI runs `patch` after every merge into main.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const rootFlag = args.indexOf("--root");
const ROOT = rootFlag >= 0 ? args.splice(rootFlag, 2)[1] : join(dirname(fileURLToPath(import.meta.url)), "..");
const [bump] = args;

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
const PLUGIN = join(ROOT, ".claude-plugin", "plugin.json");
const MARKETPLACE = join(ROOT, ".claude-plugin", "marketplace.json");
const README = join(ROOT, "README.md");

const current = JSON.parse(readFileSync(PLUGIN, "utf8")).version;
const m = current.match(SEMVER);
if (!m) throw new Error(`plugin.json version "${current}" is not x.y.z`);
const [major, minor, patch] = m.slice(1).map(Number);

const next =
  bump === "patch" ? `${major}.${minor}.${patch + 1}` :
  bump === "minor" ? `${major}.${minor + 1}.0` :
  bump === "major" ? `${major + 1}.0.0` :
  SEMVER.test(bump ?? "") ? bump :
  null;
if (!next) {
  console.error("usage: node scripts/set-version.mjs <patch|minor|major|x.y.z> [--root <dir>]");
  process.exit(2);
}

// Edit the text rather than re-serialising, so the manifests keep their formatting.
const esc = current.replace(/\./g, "\\.");
function replace(file, pattern, replacement) {
  const text = readFileSync(file, "utf8");
  const out = text.replace(pattern, replacement);
  if (out === text) throw new Error(`no version ${current} found in ${file}`);
  writeFileSync(file, out);
}
replace(PLUGIN, new RegExp(`("version":\\s*")${esc}"`), `$1${next}"`);
replace(MARKETPLACE, new RegExp(`("version":\\s*")${esc}"`, "g"), `$1${next}"`);
replace(README, new RegExp(`Version ${esc}(".*?version-)${esc}-`), `Version ${next}$1${next}-`);

console.log(next);
