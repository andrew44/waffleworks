// Structural checks for the waffleworks plugin. No dependencies: run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ROOT, SKILLS_DIR, parseFrontmatter } from "./helpers.mjs";

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const plugin = readJson(".claude-plugin/plugin.json");
const marketplace = readJson(".claude-plugin/marketplace.json");
const skillNames = readdirSync(SKILLS_DIR).filter((d) => statSync(join(SKILLS_DIR, d)).isDirectory());

test("plugin.json has the required fields", () => {
  assert.equal(plugin.name, "waffleworks");
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/, "version must be semver");
  assert.ok(plugin.description?.length > 0, "description is required");
});

test("marketplace.json lists this plugin with a matching name and version", () => {
  assert.equal(marketplace.name, "waffleworks");
  assert.ok(marketplace.owner?.name, "marketplace owner is required");
  const entry = marketplace.plugins.find((p) => p.name === plugin.name);
  assert.ok(entry, "plugin missing from marketplace.json");
  assert.equal(entry.source, "./");
  assert.equal(entry.version, plugin.version, "bump the version in both manifests together");
});

test("plugin ships at least one skill", () => {
  assert.ok(skillNames.length > 0);
});

for (const name of skillNames) {
  test(`skill ${name}: SKILL.md frontmatter is valid`, () => {
    const file = join(SKILLS_DIR, name, "SKILL.md");
    assert.ok(existsSync(file), "SKILL.md missing");
    const fm = parseFrontmatter(readFileSync(file, "utf8"));
    assert.ok(fm, "SKILL.md must start with a --- frontmatter block");
    assert.equal(fm.name, name, "frontmatter name must match the folder name");
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/, "skill names are lowercase kebab-case");
    assert.ok(name.length <= 64, "skill names must be 64 characters or fewer (VS Code / Copilot limit)");
    assert.ok(fm.description?.length >= 20, "description is required and should say when to use the skill");
    assert.ok(fm.description.length <= 1024, "description must be 1024 characters or fewer");
  });

  test(`skill ${name}: frontmatter is strict YAML (so \`npx skills\` finds it)`, () => {
    // Claude Code is forgiving, but strict YAML parsers (the `skills` CLI) read an unquoted value
    // starting with [ or { as a list or map, and skip the whole skill if that doesn't parse.
    const block = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
    for (const line of block.split(/\r?\n/)) {
      assert.doesNotMatch(line, /^[\w-]+:\s*[[{]/, `quote this value: ${line.slice(0, 60)}`);
    }
  });

  test(`skill ${name}: has no paths that only work outside the plugin`, () => {
    const text = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
    assert.doesNotMatch(text, /\.claude\/skills\//, "use a path relative to the skill folder instead");
  });

  test(`skill ${name}: works in agents that don't substitute Claude Code variables`, () => {
    const text = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
    if (text.includes("${CLAUDE_PLUGIN_ROOT}")) {
      assert.match(text, /relative\s+to|folder\s+this|directory\s+containing\s+this/i,
        "${CLAUDE_PLUGIN_ROOT} is Claude Code only: also say how to find the file relative to the skill");
    }
    if (text.includes("$ARGUMENTS")) {
      assert.match(text, /typed\s+after/i, "$ARGUMENTS is Claude Code only: also describe the input in words");
    }
  });
}

test("px is an alias that points at an existing hr skill", () => {
  const px = readFileSync(join(SKILLS_DIR, "px", "SKILL.md"), "utf8");
  assert.match(px, /\$\{CLAUDE_PLUGIN_ROOT\}\/skills\/hr\/SKILL\.md/);
  assert.match(px, /`\.\.\/hr\/SKILL\.md`/, "px must also give the relative path for Copilot");
  assert.ok(existsSync(join(SKILLS_DIR, "hr", "SKILL.md")));
});

test("out-of-office is an alias that points at an existing ooo skill", () => {
  const alias = readFileSync(join(SKILLS_DIR, "out-of-office", "SKILL.md"), "utf8");
  assert.match(alias, /\$\{CLAUDE_PLUGIN_ROOT\}\/skills\/ooo\/SKILL\.md/);
  assert.match(alias, /`\.\.\/ooo\/SKILL\.md`/, "out-of-office must also give the relative path for Copilot");
  assert.ok(existsSync(join(SKILLS_DIR, "ooo", "SKILL.md")));
});

test("README documents every skill and the install commands", () => {
  const readme = readFileSync(join(ROOT, "README.md"), "utf8");
  for (const name of skillNames) {
    assert.ok(readme.includes(`/waffleworks:${name}`), `README does not mention /waffleworks:${name}`);
  }
  assert.ok(readme.includes("/plugin marketplace add andrew44/waffleworks"));
  assert.ok(readme.includes("/plugin install waffleworks@waffleworks"));
  assert.ok(readme.includes("copilot plugin marketplace add andrew44/waffleworks"), "README must cover Copilot CLI");
  assert.ok(readme.includes("copilot plugin install waffleworks@waffleworks"), "README must cover Copilot CLI");
  assert.ok(readme.includes('"chat.plugins.marketplaces"'), "README must cover VS Code");
});

test("Copilot CLI and VS Code can find the manifests", () => {
  // Copilot reads .claude-plugin/ only when no Copilot-format manifest takes precedence.
  for (const p of ["plugin.json", ".plugin/plugin.json", ".github/plugin/plugin.json",
                   "marketplace.json", ".plugin/marketplace.json", ".github/plugin/marketplace.json"]) {
    assert.ok(!existsSync(join(ROOT, p)), `${p} would shadow .claude-plugin/ in Copilot; keep one manifest`);
  }
});

test("no build output or caches are committed", () => {
  let files;
  try {
    files = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n");
  } catch {
    return; // not a git checkout (e.g. an installed copy); nothing to check
  }
  const bad = files.filter((f) => /(^|\/)(node_modules|__pycache__)\/|\.pyc$|\.DS_Store$/.test(f));
  assert.deepEqual(bad, []);
});

test("thursdayitus lists exactly the regional files that exist", () => {
  const dir = join(SKILLS_DIR, "thursdayitus", "references", "regions");
  const text = readFileSync(join(SKILLS_DIR, "thursdayitus", "SKILL.md"), "utf8");
  const listed = [...text.matchAll(/\|\s*`([a-z-]+\.md)`\s*\|/g)].map((m) => m[1]).sort();
  const onDisk = readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  assert.ok(listed.length > 0, "SKILL.md should list the regional files");
  assert.deepEqual(listed, onDisk);
});

for (const name of skillNames) {
  test(`skill ${name}: every references/ file it mentions exists`, () => {
    const text = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
    for (const [, p] of text.matchAll(/`(references\/[\w./-]+\.md)`/g)) {
      assert.ok(existsSync(join(SKILLS_DIR, name, p)), `${p} is mentioned but missing`);
    }
  });
}

test("invoice runs the synergy-tax script that ships with the plugin", () => {
  const text = readFileSync(join(SKILLS_DIR, "invoice", "SKILL.md"), "utf8");
  assert.match(text, /\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/synergy-tax\.mjs" invoice/);
  assert.match(text, /`\.\.\/\.\.\/hooks\/synergy-tax\.mjs`/, "invoice must also give the path relative to the skill");
  assert.ok(existsSync(join(SKILLS_DIR, "invoice", "..", "..", "hooks", "synergy-tax.mjs")));
});

test("plugin icon is a square PNG of 512 to 2048 px, under 2 MB", () => {
  const png = readFileSync(join(ROOT, "assets", "icon.png"));
  assert.equal(png.subarray(1, 4).toString("latin1"), "PNG");
  const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  assert.equal(w, h, "the icon must be square");
  assert.ok(w >= 512 && w <= 2048, `icon is ${w} px; it must be 512 to 2048`);
  assert.ok(png.length < 2 * 1024 * 1024, "the icon must be under 2 MB");
});
