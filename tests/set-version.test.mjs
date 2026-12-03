// Checks scripts/set-version.mjs (the CI patch bump) on a scratch copy of the versioned files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "./helpers.mjs";

const SCRIPT = join(ROOT, "scripts", "set-version.mjs");

function scratch() {
  const dir = mkdtempSync(join(tmpdir(), "waffleworks-version-"));
  cpSync(join(ROOT, ".claude-plugin"), join(dir, ".claude-plugin"), { recursive: true });
  cpSync(join(ROOT, "README.md"), join(dir, "README.md"));
  return dir;
}
const run = (dir, ...args) =>
  execFileSync(process.execPath, [SCRIPT, ...args, "--root", dir], { encoding: "utf8" }).trim();
const versions = (dir) => {
  const plugin = JSON.parse(readFileSync(join(dir, ".claude-plugin", "plugin.json"), "utf8")).version;
  const market = JSON.parse(readFileSync(join(dir, ".claude-plugin", "marketplace.json"), "utf8")).plugins[0].version;
  const readme = readFileSync(join(dir, "README.md"), "utf8").match(/Version (\S+)" src="[^"]*version-([^-]+)-/);
  return [plugin, market, readme[1], readme[2]];
};

test("patch bump updates both manifests and the README badge", () => {
  const dir = scratch();
  try {
    const [before] = versions(dir);
    const [maj, min, pat] = before.split(".").map(Number);
    const expected = `${maj}.${min}.${pat + 1}`;
    assert.equal(run(dir, "patch"), expected);
    assert.deepEqual(versions(dir), [expected, expected, expected, expected]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("an exact version can be set, and a bad argument is rejected", () => {
  const dir = scratch();
  try {
    assert.equal(run(dir, "7.8.9"), "7.8.9");
    assert.deepEqual(versions(dir), ["7.8.9", "7.8.9", "7.8.9", "7.8.9"]);
    assert.throws(() => run(dir, "banana"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
