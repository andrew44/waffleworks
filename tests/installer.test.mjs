// Checks for the one-line installers (install.sh, install.ps1). install.sh is run for real against
// stand-in `claude` and `copilot` commands that record what they're asked to do. install.ps1 is
// run for real on Windows by .github/workflows/installer.yml.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, SKILLS_DIR } from "./helpers.mjs";

const POSIX = process.platform !== "win32";
const sh = readFileSync(join(ROOT, "install.sh"), "utf8");
const ps1 = readFileSync(join(ROOT, "install.ps1"), "utf8");
const skillCount = readdirSync(SKILLS_DIR).filter((d) => existsSync(join(SKILLS_DIR, d, "SKILL.md"))).length;

/** Runs install.sh in a throwaway $HOME with stand-in CLIs; returns the result and the call log. */
function run(args, { clis = ["claude", "copilot"], env = {} } = {}) {
  const home = mkdtempSync(join(tmpdir(), "wk-install-"));
  const bin = join(home, "bin");
  const log = join(home, "calls.log");
  mkdirSync(bin);
  for (const cli of clis) {
    writeFileSync(join(bin, cli), `#!/bin/sh\necho "${cli} $*" >> "${log}"\n`);
    chmodSync(join(bin, cli), 0o755);
  }
  const r = spawnSync("sh", [join(ROOT, "install.sh"), ...args], {
    encoding: "utf8",
    env: { HOME: home, PATH: `${bin}:/usr/bin:/bin`, WAFFLEWORKS_SRC: ROOT, ...env },
  });
  const calls = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [];
  return { ...r, home, calls, cleanup: () => rmSync(home, { recursive: true, force: true }) };
}

test("install.sh only runs once it has fully downloaded", () => {
  assert.ok(sh.trimEnd().endsWith('main "$@"'));
  if (POSIX) {
    const r = spawnSync("sh", ["-n", join(ROOT, "install.sh")], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
  }
});

test("install.ps1 runs as one script block, with a friendly error handler", () => {
  assert.match(ps1, /^& \{ try \{/m);
  assert.ok(ps1.trimEnd().endsWith("} } @args"));
  assert.ok(ps1.includes("waffleworks-stop"));
});

test("both installers document and accept the same options", () => {
  const opts = (text) => [...new Set(text.match(/--[a-z][a-z-]+/g))].sort();
  const header = (text) => text.split(/\r?\n/).filter((l) => l.startsWith("#")).join("\n");
  for (const opt of opts(header(sh))) {
    assert.ok(header(ps1).includes(opt), `install.ps1 doesn't document ${opt}`);
    assert.ok(ps1.includes(`'^${opt}`), `install.ps1 doesn't handle ${opt}`);
    assert.ok(sh.includes(`${opt})`), `install.sh doesn't handle ${opt}`);
  }
});

test("both installers name the same plugin and marketplace", () => {
  for (const text of [sh, ps1]) {
    assert.ok(text.includes("andrew44/waffleworks"));
    assert.ok(text.includes("waffleworks@waffleworks"));
  }
});

test("README shows both one-liners", () => {
  const readme = readFileSync(join(ROOT, "README.md"), "utf8");
  assert.ok(readme.includes("curl -fsSL https://raw.githubusercontent.com/andrew44/waffleworks/main/install.sh | sh"));
  assert.ok(readme.includes("irm https://raw.githubusercontent.com/andrew44/waffleworks/main/install.ps1 | iex"));
});

const posix = { skip: !POSIX && "needs a POSIX sh" };

test("install.sh installs the plugin into Claude Code and Copilot CLI", posix, () => {
  const r = run([]);
  try {
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.calls, [
      `claude plugin marketplace add ${ROOT}`,
      "claude plugin marketplace update waffleworks",
      "claude plugin install waffleworks@waffleworks",
      "claude plugin update waffleworks@waffleworks",
      `copilot plugin marketplace add ${ROOT}`,
      "copilot plugin marketplace update waffleworks",
      "copilot plugin install waffleworks",
      "copilot plugin update waffleworks",
    ]);
  } finally {
    r.cleanup();
  }
});

test("install.sh passes --scope to Claude Code only, and honours --no-copilot", posix, () => {
  const r = run(["--scope", "project", "--no-copilot"], { env: { WAFFLEWORKS_SRC: "", WAFFLEWORKS_REF: "dev" } });
  try {
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.calls.includes("claude plugin marketplace add andrew44/waffleworks#dev --scope project"));
    assert.ok(r.calls.includes("claude plugin install waffleworks@waffleworks --scope project"));
    assert.ok(!r.calls.some((c) => c.startsWith("copilot")));
  } finally {
    r.cleanup();
  }
});

test("install.sh --uninstall removes the plugin", posix, () => {
  const r = run(["--uninstall"]);
  try {
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.calls.includes("claude plugin uninstall waffleworks@waffleworks"));
    assert.ok(r.calls.includes("copilot plugin uninstall waffleworks"));
  } finally {
    r.cleanup();
  }
});

test("install.sh explains what to do when no assistant is installed", posix, () => {
  const r = run([], { clis: [] });
  try {
    assert.equal(r.status, 1);
    assert.match(r.stderr, /couldn't find Claude Code/);
    assert.match(r.stderr, /--skills-dir/);
  } finally {
    r.cleanup();
  }
});

test("install.sh rejects unknown options and bad scopes", posix, () => {
  for (const args of [["--bogus"], ["--scope", "everywhere"]]) {
    const r = run(args);
    r.cleanup();
    assert.equal(r.status, 1, args.join(" "));
    assert.deepEqual(r.calls, []);
  }
});

test("install.sh --skills copies every skill, re-runs cleanly and uninstalls only its own", posix, () => {
  const r = run(["--skills"]);
  try {
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.calls, [], "plain skills mode shouldn't touch the plugin system");
    for (const dir of [".claude/skills", ".copilot/skills"]) {
      const skills = join(r.home, dir);
      assert.equal(readdirSync(skills).length, skillCount, dir);
      assert.ok(existsSync(join(skills, "hr", "SKILL.md")));
      assert.ok(existsSync(join(skills, "hr", ".waffleworks")));
      assert.ok(!existsSync(join(skills, "consultant", "node_modules")), "node_modules shouldn't be copied");
    }
    mkdirSync(join(r.home, ".claude/skills/mine"));
    writeFileSync(join(r.home, ".claude/skills/mine/SKILL.md"), "---\nname: mine\n---\n");

    const again = spawnSync("sh", [join(ROOT, "install.sh"), "--skills"], {
      encoding: "utf8",
      env: { HOME: r.home, PATH: `${join(r.home, "bin")}:/usr/bin:/bin`, WAFFLEWORKS_SRC: ROOT },
    });
    assert.equal(again.status, 0, again.stderr);
    assert.equal(readdirSync(join(r.home, ".claude/skills")).length, skillCount + 1);

    const un = spawnSync("sh", [join(ROOT, "install.sh"), "--skills", "--uninstall"], {
      encoding: "utf8",
      env: { HOME: r.home, PATH: `${join(r.home, "bin")}:/usr/bin:/bin` },
    });
    assert.equal(un.status, 0, un.stderr);
    assert.deepEqual(readdirSync(join(r.home, ".claude/skills")), ["mine"]);
    assert.deepEqual(readdirSync(join(r.home, ".copilot/skills")), []);
  } finally {
    r.cleanup();
  }
});

test("install.sh --skills-dir copies into any folder, with no assistant installed", posix, () => {
  const r = run([], { clis: [] });
  try {
    const dest = join(r.home, "agent", "skills");
    const s = spawnSync("sh", [join(ROOT, "install.sh"), "--skills-dir", dest], {
      encoding: "utf8",
      env: { HOME: r.home, PATH: "/usr/bin:/bin", WAFFLEWORKS_SRC: ROOT },
    });
    assert.equal(s.status, 0, s.stderr);
    assert.equal(readdirSync(dest).length, skillCount);
  } finally {
    r.cleanup();
  }
});
