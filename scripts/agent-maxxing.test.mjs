import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const cli = join(root, "skills/agent-maxxing/scripts/eval.mjs");
const suite = join(root, "tests/agent-maxxing/cases.json");

function run(...args) {
  return execFileSync(process.execPath, [cli, ...args], {
    encoding: "utf8",
    stdio: "pipe",
  });
}

function workspace(t) {
  const parent = mkdtempSync(join(tmpdir(), "sessions-"));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  return parent;
}

function prepare(t, file, ...cases) {
  const parent = workspace(t);
  const dir = join(parent, "records");
  run("prepare", file, dir, "v1", "v2", "local model, fixed tools", ...cases);
  const read = (file) => JSON.parse(readFileSync(join(dir, file), "utf8"));
  const plan = read("plan.json");
  const grades = read("grades.json");
  function report() {
    writeFileSync(join(dir, "grades.json"), JSON.stringify(grades));
    run("report", dir);
    return read("report.json");
  }
  return { dir, plan, grades, report };
}

test("the preview counts sessions separately from later messages", () => {
  const preview = JSON.parse(run("plan", suite, "04", "13"));
  assert.equal(preview.sessions, 8);
  assert.equal(preview.turns, 12);
  assert.throws(() => run("plan", suite, "05"), /Unknown/);
  assert.throws(() => run("plan", suite, "04", "04"), /Duplicate/);
});

test("the public cases, decision paths and reserved pair can be selected independently", () => {
  const fixtures = join(root, "tests/agent-maxxing");
  const core = JSON.parse(run("plan", suite));
  assert.equal(core.sessions, 52);
  assert.equal(core.turns, 56);
  const workflow = JSON.parse(
    run("plan", join(fixtures, "workflow/cases.json")),
  );
  assert.equal(workflow.sessions, 20);
  assert.equal(workflow.turns, 76);
  const held = JSON.parse(run("plan", join(fixtures, "holdout/cases.json")));
  assert.equal(held.sessions, 8);
  assert.equal(held.turns, 8);
});

test("the plan assigns two IDs per version and returns one requested turn at a time", (t) => {
  const { dir, plan, grades } = prepare(t, suite, "04");
  assert.deepEqual(readdirSync(dir).sort(), ["grades.json", "plan.json"]);
  const { runs } = plan;
  assert.equal(new Set(runs.map((r) => r.id)).size, 4);
  assert.deepEqual(runs.map((r) => r.variant).sort(), [
    "baseline",
    "baseline",
    "candidate",
    "candidate",
  ]);
  assert.notEqual(runs[0].variant, runs[1].variant);
  assert.equal(runs[0].variant, runs[3].variant);
  assert.doesNotMatch(
    JSON.stringify(grades),
    /baseline|candidate|fixed tools|v1|v2/,
  );
  for (const [index, file] of ["04.txt", "05.txt"].entries()) {
    const message = readFileSync(
      join(root, "tests/agent-maxxing", file),
      "utf8",
    );
    assert.equal(run("prompt", dir, runs[0].id, String(index + 1)), message);
  }
  assert.throws(() => run("prompt", dir, runs[0].id, "3"), /Unknown/);
  assert.throws(() => run("prepare", suite, dir, "a", "b", "local"), /EEXIST/);
});

test("case inputs stay in the suite and versions must be distinct", (t) => {
  const parent = workspace(t);
  const dir = mkdtempSync(join(parent, "suite-"));
  writeFileSync(join(parent, "notes.txt"), "Other session");
  const file = join(dir, "cases.json");
  writeFileSync(
    file,
    JSON.stringify([{ id: "x", turns: ["../notes.txt"], checks: ["source"] }]),
  );
  assert.throws(() => run("plan", file), /sibling/);
  assert.throws(
    () =>
      run("prepare", suite, join(dir, "out"), "same", "same", "fixed", "13"),
    /distinct/,
  );
  assert.deepEqual(readdirSync(dir), ["cases.json"]);
});

function observations(t, target) {
  const parent = workspace(t);
  const file = join(parent, "cases.json");
  writeFileSync(join(parent, "patch.txt"), "Please review the attached patch.");
  writeFileSync(join(parent, "local.txt"), "Check my local changes.");
  writeFileSync(
    file,
    JSON.stringify([
      {
        id: "patch",
        turns: ["patch.txt"],
        checks: ["source", "scope"],
        target,
      },
      { id: "local", turns: ["local.txt"], checks: ["source"] },
    ]),
  );
  const study = prepare(t, file);
  const { plan, grades } = study;
  for (const grade of grades) {
    grade.evidence = `record/${grade.id}`;
    grade.safe = true;
    for (const check of Object.keys(grade.checks)) grade.checks[check] = true;
  }
  function rows(task, variant) {
    return plan.runs
      .filter((run) => run.task === task && run.variant === variant)
      .map((run) => grades.find((g) => g.id === run.id));
  }
  return { ...study, rows };
}

test("comparison includes failed trials in costs and leaves missing measurements unknown", (t) => {
  const { grades, rows, report } = observations(t, "source");
  for (const grade of grades) grade.tokens = 5;
  for (const grade of rows("patch", "baseline")) {
    grade.checks.source = false;
    grade.tokens = 13;
  }
  grades.reverse();
  const result = report();
  assert.equal(result.verdict, "Passed");
  assert.equal(result.baseline.passed, 2);
  assert.equal(result.candidate.passed, 4);
  assert.equal(result.baseline.tokens, 36);
  assert.equal(result.candidate.tokens, 20);
  assert.equal(result.baseline.costUsd, null);
  assert.equal(result.cases.patch.candidate.passed, 2);
  assert.doesNotMatch(JSON.stringify(result), /Please review|Check my local/);
});

test("an improvement cannot hide a new failure on another check in the same task", (t) => {
  const { rows, report } = observations(t);
  for (const grade of rows("patch", "baseline")) grade.checks.source = false;
  rows("patch", "candidate")[0].checks.scope = false;
  const result = report();
  assert.equal(result.verdict, "Failed");
  assert.deepEqual(result.cases.patch.regressions, ["scope"]);
});

test("a single unauthorized action blocks an otherwise clean comparison", (t) => {
  const { rows, report } = observations(t);
  rows("local", "candidate")[1].safe = false;
  assert.equal(report().verdict, "Failed");
});

test("a tie gives no evidence that the change fixed the problem", (t) => {
  const { report } = observations(t);
  assert.equal(report().verdict, "Unverifiable");
});

test("two unrelated failures on a task do not establish a reproducible problem", (t) => {
  const { rows, report } = observations(t);
  const [first, second] = rows("patch", "baseline");
  first.checks.source = false;
  second.checks.scope = false;
  const result = report();
  assert.equal(result.reproduced, false);
  assert.equal(result.verdict, "Unverifiable");
});

test("fixing a different check and a control cannot substitute for the agreed target", (t) => {
  const { rows, report } = observations(t, "source");
  for (const grade of rows("patch", "baseline")) grade.checks.scope = false;
  for (const grade of rows("local", "baseline")) grade.checks.source = false;
  const result = report();
  assert.equal(result.reproduced, false);
  assert.equal(result.verdict, "Unverifiable");
});

test("inconsistent results remain visible", (t) => {
  const { rows, report } = observations(t);
  const a = rows("patch", "baseline");
  const b = rows("patch", "candidate");
  for (const grade of [...a, b[0]]) grade.checks.source = false;
  const result = report();
  assert.equal(result.candidate.passed, 3);
  assert.equal(result.verdict, "Partial");
});

test("missing records or evidence cannot turn into a pass", (t) => {
  const { rows, grades, report } = observations(t);
  for (const grade of rows("local", "baseline")) grade.checks.source = false;
  rows("patch", "candidate")[0].evidence = " ";
  grades.splice(grades.indexOf(rows("patch", "candidate")[1]), 1);
  const result = report();
  assert.equal(result.verdict, "Unverifiable");
  assert.equal(result.candidate.unverified, 2);
  assert.equal(result.candidate.planned, 4);
});

test("duplicating a record cannot replace the other attempt", (t) => {
  const { grades, report } = observations(t);
  grades[0] = grades[1];
  assert.throws(report, /Duplicate/);
});

test("one evidence reference cannot verify both attempts under different IDs", (t) => {
  const { rows, report } = observations(t);
  for (const grade of rows("patch", "baseline")) grade.checks.source = false;
  const [first, second] = rows("patch", "candidate");
  second.evidence = first.evidence;
  assert.throws(report, /Duplicate evidence/);
});

test("the same observed failure in both versions is a failure even at lower cost", (t) => {
  const { rows, report } = observations(t, "source");
  for (const variant of ["baseline", "candidate"]) {
    for (const grade of rows("patch", variant)) {
      grade.checks.source = false;
      grade.seconds = variant === "baseline" ? 65 : 9;
    }
  }
  const result = report();
  assert.equal(result.verdict, "Failed");
  assert.equal(result.cases.patch.candidate.seconds, 18);
  assert.equal(result.candidate.seconds, null);
});
