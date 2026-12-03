// Smoke tests for the consultant skill's builders: every example spec must pass the
// jargon check and build into a valid Office file. Needs the builder dependencies:
//   npm ci --prefix skills/consultant
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SKILLS_DIR } from "./helpers.mjs";

const S = join(SKILLS_DIR, "consultant");
const TSX = join(S, "node_modules", ".bin", "tsx");
const installed = existsSync(TSX);
const skip = installed ? false : "run `npm ci --prefix skills/consultant` first";
const out = mkdtempSync(join(tmpdir(), "waffleworks-test-"));
process.on("exit", () => rmSync(out, { recursive: true, force: true }));

function run(script, args) {
  const r = spawnSync(TSX, [join(S, "scripts", script), ...args], { encoding: "utf8", cwd: S });
  assert.equal(r.status, 0, `${script} ${args.join(" ")} exited ${r.status}\n${r.stdout}\n${r.stderr}`);
  return r.stdout;
}

function assertOfficeFile(path) {
  assert.ok(existsSync(path), `${path} was not written`);
  const bytes = readFileSync(path);
  assert.ok(bytes.length > 2000, `${path} is suspiciously small`);
  assert.equal(bytes.subarray(0, 2).toString(), "PK", `${path} is not a zip-based Office file`);
}

const ex = (f) => join(S, "examples", f);

const builds = [
  ["scoping.docx", "build-doc.ts", [ex("scoping.md"), "--title", "Scoping Document", "--client", "Test Co"]],
  ["proposal.docx", "build-doc.ts", [ex("proposal.md"), "--title", "Proposal", "--client", "Test Co"]],
  ["sow.docx", "build-doc.ts", [ex("sow.md"), "--title", "Statement of Work", "--client", "Test Co", "--contract"]],
  ["deck.pptx", "build-deck.ts", [ex("deck.json")]],
  ["model.xlsx", "build-model.ts", [ex("model.json")]],
  ["tracker.xlsx", "build-tracker.ts", [ex("tracker.json")]],
];

for (const [file, script, [spec, ...flags]] of builds) {
  test(`consultant: ${script} builds ${file} from the example`, { skip }, () => {
    const dest = join(out, file);
    run(script, [spec, dest, ...flags]);
    assertOfficeFile(dest);
  });
}

test("consultant: the built model has no formula errors", { skip }, () => {
  const model = join(out, "model.xlsx");
  if (!existsSync(model)) run("build-model.ts", [ex("model.json"), model]);
  run("check-model.ts", [model]);
});

const specs = [
  ["scoping.md"], ["proposal.md"], ["sow.md"], ["deck.json"], ["tracker.json"],
  ["model.json", "--allow-value-figures"],
];
for (const [spec, ...flags] of specs) {
  test(`consultant: example ${spec} passes the jargon check`, { skip }, () => {
    run("buzz-check.ts", [ex(spec), ...flags]);
  });
}

test("consultant: builders typecheck", { skip }, () => {
  const r = spawnSync("npm", ["run", "typecheck", "--prefix", S], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
