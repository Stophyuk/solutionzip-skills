#!/usr/bin/env node
// Regression test for lint.mjs: fixtures/hit.md must raise each kind below, fixtures/pass.md must raise nothing,
// and fixtures/config/sample.md must pick up fixtures/config/copy-lint.json even when run from another folder.
//   node test.mjs
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (f) => {
  try {
    return JSON.parse(execFileSync("node", [path.join(here, "lint.mjs"), "--json", path.join(here, "fixtures", f)], { cwd: here }));
  } catch (e) {
    return JSON.parse(e.stdout); // exit 1 on a fail is expected for the config fixture
  }
};

const want = { coined: 4, meta: 2, middot: 4, stock: 1, hype: 1, leftover: 3, ending: 2 };
const hit = run("hit.md");
const got = {};
for (const h of hit.hits) got[h.kind] = (got[h.kind] || 0) + 1;
const errors = [];
for (const [k, n] of Object.entries(want)) if (got[k] !== n) errors.push(`hit.md ${k}: want ${n}, got ${got[k] || 0}`);
const pass = run("pass.md");
for (const h of pass.hits) errors.push(`pass.md:${h.line} should not hit [${h.kind}] ${h.word}`);
const cfg = run("config/sample.md");
const kinds = cfg.hits.map((h) => h.kind).join(",");
if (kinds !== "banned") errors.push(`config/sample.md: want only one banned hit (copy-lint.json next to the file), got [${kinds}]`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`ok: hit.md ${hit.hits.length}건, pass.md 0건, 설정 파일 시험 통과`);
