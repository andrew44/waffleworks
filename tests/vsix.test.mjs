// Checks the staged VS Code extension without packaging it (no network needed).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ROOT, SKILLS_DIR, parseFrontmatter } from "./helpers.mjs";

const STAGE = join(ROOT, "dist", "vsix");
execFileSync(process.execPath, [join(ROOT, "scripts", "build-vsix.mjs"), "--stage-only"], { stdio: "pipe" });
const manifest = JSON.parse(readFileSync(join(STAGE, "package.json"), "utf8"));
const plugin = JSON.parse(readFileSync(join(ROOT, ".claude-plugin", "plugin.json"), "utf8"));
const skillNames = readdirSync(SKILLS_DIR).filter((d) => statSync(join(SKILLS_DIR, d)).isDirectory());

test("vsix manifest matches the plugin", () => {
  assert.equal(manifest.name, plugin.name);
  assert.equal(manifest.version, plugin.version, "the extension version comes from plugin.json");
  assert.ok(manifest.publisher, "vsce requires a publisher");
  assert.match(manifest.engines?.vscode ?? "", /^\^1\.\d+\.\d+$/);
});

test("vsix contributes every skill, with names matching their folders", () => {
  const paths = manifest.contributes.chatSkills.map((s) => s.path);
  assert.deepEqual(paths.sort(), skillNames.map((n) => `./skills/${n}/SKILL.md`).sort());
  for (const p of paths) {
    const file = join(STAGE, p);
    assert.ok(existsSync(file), `${p} missing from the staged extension`);
    assert.equal(parseFrontmatter(readFileSync(file, "utf8")).name, p.split("/")[2]);
  }
});

test("vsix leaves out node_modules and keeps cross-skill references working", () => {
  assert.ok(!existsSync(join(STAGE, "skills", "consultant", "node_modules")));
  assert.ok(existsSync(join(STAGE, "skills", "hr", "SKILL.md")), "px reads ../hr/SKILL.md");
  assert.ok(existsSync(join(STAGE, "skills", "ooo", "SKILL.md")), "out-of-office reads ../ooo/SKILL.md");
});

test("vsix README has no SVG images (vsce rejects them)", () => {
  assert.doesNotMatch(readFileSync(join(STAGE, "README.md"), "utf8"), /\.svg/i);
});

test("vsix has the plugin icon (a PNG, as vsce requires)", () => {
  assert.equal(manifest.icon, "icon.png");
  assert.ok(manifest.files.includes("icon.png"));
  const png = readFileSync(join(STAGE, "icon.png"));
  assert.deepEqual([...png.subarray(1, 4)].map((c) => String.fromCharCode(c)).join(""), "PNG");
});
