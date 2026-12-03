#!/usr/bin/env node
// Builds a VS Code extension (.vsix) that contributes every skill under skills/
// to GitHub Copilot Chat through the `chatSkills` contribution point.
//
//   node scripts/build-vsix.mjs               stage dist/vsix/ and package dist/waffleworks-<version>.vsix
//   node scripts/build-vsix.mjs --stage-only  stage dist/vsix/ without packaging (used by the tests)
//
// The skills stay the single source of truth: this script copies them into a
// staging folder, writes the extension manifest and a README that VS Code's
// marketplace rules accept, then runs @vscode/vsce.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const STAGE = join(DIST, "vsix");
const VSCE_VERSION = "3.6.0";
// Agent Skills arrived in VS Code's stable release around 1.108; older versions ignore chatSkills.
const VSCODE_ENGINE = "^1.108.0";

const plugin = JSON.parse(readFileSync(join(ROOT, ".claude-plugin/plugin.json"), "utf8"));
const skillsDir = join(ROOT, "skills");
const skills = readdirSync(skillsDir)
  .filter((d) => statSync(join(skillsDir, d)).isDirectory() && existsSync(join(skillsDir, d, "SKILL.md")))
  .sort();

function frontmatter(name) {
  const text = readFileSync(join(skillsDir, name, "SKILL.md"), "utf8");
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const get = (key) => block.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1].trim().replace(/^(["'])(.*)\1$/, "$2") ?? "";
  return { name: get("name"), description: get("description") };
}

rmSync(STAGE, { recursive: true, force: true });
mkdirSync(STAGE, { recursive: true });

// Copy the skills, leaving out installed packages and caches.
const SKIP = new Set(["node_modules", ".cache", ".DS_Store"]);
cpSync(skillsDir, join(STAGE, "skills"), { recursive: true, filter: (src) => !SKIP.has(basename(src)) });
cpSync(join(ROOT, "LICENSE"), join(STAGE, "LICENSE"));
cpSync(join(ROOT, "assets", "icon.png"), join(STAGE, "icon.png"));

const manifest = {
  name: plugin.name,
  displayName: "Waffleworks",
  description: plugin.description,
  version: plugin.version,
  publisher: "andrew44",
  license: "Apache-2.0",
  repository: { type: "git", url: "https://github.com/andrew44/waffleworks.git" },
  homepage: "https://github.com/andrew44/waffleworks#readme",
  bugs: { url: "https://github.com/andrew44/waffleworks/issues" },
  engines: { vscode: VSCODE_ENGINE },
  categories: ["AI", "Chat", "Other"],
  keywords: plugin.keywords?.slice(0, 30) ?? [],
  icon: "icon.png",
  galleryBanner: { color: "#1b1033", theme: "dark" },
  files: ["skills/**", "LICENSE", "README.md", "CHANGELOG.md", "icon.png"],
  contributes: {
    chatSkills: skills.map((name) => ({ path: `./skills/${name}/SKILL.md` })),
  },
};
writeFileSync(join(STAGE, "package.json"), JSON.stringify(manifest, null, 2) + "\n");

// The repo README uses SVG artwork, which vsce rejects, so the extension gets its own.
const firstSentence = (s) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();
const readme = `# Waffleworks

${skills.length} corporate-speak Agent Skills for GitHub Copilot Chat. Say what you mean. Then let us make it mean nothing, beautifully.

## Use

In Copilot Chat (agent mode), type \`/\` to see the skills, e.g. \`/hr this is rubbish\`. Copilot also loads them automatically when you ask for one of these things in plain language.

## Skills

${skills.map((n) => `- **\`${n}\`**: ${firstSentence(frontmatter(n).description)}`).join("\n")}

\`consultant\` and \`bingo\` need Node.js 20 or later to build their files. Everything else needs nothing.

Full documentation: https://github.com/andrew44/waffleworks
`;
writeFileSync(join(STAGE, "README.md"), readme);
writeFileSync(join(STAGE, "CHANGELOG.md"), `# Changelog\n\nSee https://github.com/andrew44/waffleworks/commits/main for changes.\n`);

console.log(`Staged ${skills.length} skills in ${STAGE}`);
if (process.argv.includes("--stage-only")) process.exit(0);

const out = join(DIST, `${plugin.name}-${plugin.version}.vsix`);
execFileSync("npx", ["--yes", `@vscode/vsce@${VSCE_VERSION}`, "package", "--no-dependencies", "--out", out], {
  cwd: STAGE,
  stdio: "inherit",
});
console.log(`Built ${out}`);
