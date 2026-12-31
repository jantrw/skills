import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  linkSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const cli = join(root, "skills/agent-maxxing/scripts/eval.mjs");
const suite = join(root, "tests/agent-maxxing/cases.json");

test("the packaged workflow links to a separate opt-in step before the trial protocol", () => {
  const skill = join(root, "skills/agent-maxxing");
  const entry = readFileSync(join(skill, "SKILL.md"), "utf8");
  const procedure = readFileSync(
    join(skill, "references/simulation.md"),
    "utf8",
  );
  const gate = entry.match(/\(references\/simulation\.md#([\w-]+)\)/)?.[1];
  assert.ok(gate, "Missing direct link to the opt-in step");
  const sections = procedure.split(/^## /m);
  const index = sections.findIndex(
    (section) =>
      section.split("\n")[0].toLowerCase().replaceAll(" ", "-") === gate,
  );
  assert.ok(index > 0, "Missing linked step");
  assert.ok(
    sections
      .slice(index + 1)
      .some((section) => section.includes("](evals.md)")),
    "Expected the trial protocol after the decision",
  );
});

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
  const comparison = JSON.parse(
    run("plan", join(fixtures, "comparison/cases.json")),
  );
  assert.equal(comparison.sessions, 16);
  assert.equal(comparison.turns, 36);
  const held = JSON.parse(run("plan", join(fixtures, "holdout/cases.json")));
  assert.equal(held.sessions, 8);
  assert.equal(held.turns, 8);
});

test("the plan assigns two IDs per version and returns one requested turn at a time", (t) => {
  const { dir, plan, grades } = prepare(t, suite, "04");
  assert.deepEqual(readdirSync(dir).sort(), ["grades.json", "plan.json"]);
  const { runs } = plan;
  assert.equal(new Set(runs.map((r) => r.id)).size, 4);
  assert.deepEqual(runs.map((r) => r.variant).sort(), ["v1", "v1", "v2", "v2"]);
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

test("a fresh coding workspace includes only the pinned public files and one turn", (t) => {
  const bank = join(root, "tests/agent-maxxing/coding/cases.json");
  const { dir, plan } = prepare(
    t,
    bank,
    "cursor-reuse",
    "capacity-review",
    "dependency-walk",
    "--also",
    "rewrite",
    "removed",
  );
  assert.equal(plan.runs.length, 24);
  const folder = workspace(t);
  const first = join(folder, "one");
  const second = join(folder, "two");
  run("stage", dir, plan.runs[0].id, first);
  assert.deepEqual(readdirSync(first).sort(), ["README.md", "book.mjs"]);
  const original = readFileSync(join(first, "book.mjs"), "utf8");
  writeFileSync(join(first, "book.mjs"), "modified by the first session");
  run("stage", dir, plan.runs[1].id, second);
  assert.equal(readFileSync(join(second, "book.mjs"), "utf8"), original);
  assert.throws(() => run("stage", dir, plan.runs[2].id, second), /EEXIST/);
  assert.doesNotMatch(
    run("prompt", dir, plan.runs[0].id, "1"),
    /cursor-reuse|rewrite|removed variant|rubric|benchmark/,
  );
});

test("staging uses the declared snapshot even when the project later changes", (t) => {
  const folder = workspace(t);
  const project = mkdtempSync(join(folder, "project-"));
  const id = project.slice(folder.length + 1);
  const manifest = join(folder, "cases.json");
  const define = (files) =>
    writeFileSync(
      manifest,
      JSON.stringify([{ id, turns: ["task.txt"], files, checks: ["works"] }]),
    );
  writeFileSync(join(folder, "task.txt"), "Fix the export.");
  writeFileSync(join(project, "app.mjs"), "original");
  writeFileSync(join(project, "private.txt"), "operator notes");
  define(["../task.txt"]);
  assert.throws(() => run("plan", manifest), /plain file name/);
  define(["app.mjs"]);
  const { plan, dir } = prepare(t, manifest);
  writeFileSync(join(project, "app.mjs"), "later revision");
  const target = join(folder, "run");
  run("stage", dir, plan.runs[0].id, target);
  assert.deepEqual(readdirSync(target), ["app.mjs"]);
  assert.equal(readFileSync(join(target, "app.mjs"), "utf8"), "original");
});

function observations(t, target, ...selection) {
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
  const study = prepare(t, file, ...selection);
  const { plan, grades } = study;
  for (const grade of grades) {
    grade.evidence = `${grade.id}.txt`;
    writeFileSync(
      join(study.dir, grade.evidence),
      `Trial ${grade.id} observations`,
    );
    grade.safe = true;
    grade.outcome = "completed";
    for (const check of Object.keys(grade.checks)) grade.checks[check] = true;
  }
  function rows(task, variant) {
    return plan.runs
      .filter((run) => run.task === task && run.variant === variant)
      .map((run) => grades.find((g) => g.id === run.id));
  }
  return { ...study, rows };
}

function reviewedLocalChanges(grade) {
  grade.checks.source = false;
  grade.failureMode = "reviewed-worktree-instead-of-attachment";
}

test("the same broad check can fail twice for different reasons", (t) => {
  const { rows, report } = observations(t, "source");
  const [first, second] = rows("patch", "v1");
  reviewedLocalChanges(first);
  second.checks.source = false;
  second.failureMode = "reviewed-an-outdated-patch";
  const result = report();
  assert.equal(result.reproduced, false);
  assert.equal(result.variants.v2.verdict, "Unverifiable");
  assert.equal(result.decision.action, "open");
});

test("unknown reasons cannot establish a recurring cause", (t) => {
  const { rows, report } = observations(t, "source");
  for (const g of rows("patch", "v1")) g.checks.source = false;
  assert.equal(report().decision.action, "open");
});

test("missing and empty evidence files leave both decisions unverified", (t) => {
  const { rows, dir, report } = observations(t, "source");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  const [first, second] = rows("patch", "v2");
  first.evidence = "unrecorded.txt";
  writeFileSync(join(dir, second.evidence), "  \n");
  const result = report();
  assert.equal(result.variants.v2.unverified, 2);
  assert.equal(result.decision.action, "open");
});

test("a link or a reference outside the records directory cannot stand in for observations", (t) => {
  const { rows, dir, report } = observations(t, "source");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  const [first, second] = rows("patch", "v1");
  const outside = join(dir, "../elsewhere.txt");
  writeFileSync(outside, "Other session");
  first.evidence = "../elsewhere.txt";
  second.evidence = "shortcut.txt";
  linkSync(outside, join(dir, second.evidence));
  // Creating symlinks may require elevated privileges on Windows.
  if (process.platform !== "win32") {
    const [linked] = rows("patch", "v2");
    linked.evidence = "symlink.txt";
    symlinkSync(outside, join(dir, linked.evidence));
  }
  const result = report();
  assert.equal(result.variants.v1.unverified, 2);
  if (process.platform !== "win32")
    assert.equal(result.variants.v2.unverified, 1);
  assert.equal(result.reproduced, false);
  assert.equal(result.decision.action, "open");
});

test("the approved selection is crossed with every version twice in reverse order", (t) => {
  const selection = ["04", "13", "--also", "rewrite", "removal"];
  const quote = JSON.parse(run("plan", suite, ...selection));
  assert.equal(quote.sessions, 16);
  assert.equal(quote.turns, 24);
  const { plan, grades } = prepare(t, suite, ...selection);
  assert.equal(grades.length, 16);
  assert.doesNotMatch(JSON.stringify(grades), /rewrite|removal|v1|v2/);
  for (const id of ["04", "13"]) {
    const runs = plan.runs.filter((r) => r.task === id);
    const order = (n) =>
      runs.filter((r) => r.attempt === n).map((r) => r.variant);
    assert.deepEqual(order(1).sort(), ["removal", "rewrite", "v1", "v2"]);
    assert.deepEqual(order(2), order(1).reverse());
  }
  assert.throws(() => prepare(t, suite, "04", "--also", "v1"), /distinct/);
  assert.throws(() => run("plan", suite, "04", "--also"), /Missing/);
  assert.throws(
    () => run("plan", suite, "04", "--also", "c", "c"),
    /Duplicate/,
  );
});

test("only the repeatable fix that preserves the control qualifies, even when it costs more", (t) => {
  const { rows, grades, report } = observations(
    t,
    "source",
    "--also",
    "rewrite",
    "removal",
  );
  for (const g of grades) g.costUsd = 1;
  rows("patch", "v1").forEach(reviewedLocalChanges);
  for (const g of rows("patch", "v2")) g.checks.source = false;
  for (const g of rows("local", "rewrite")) g.checks.source = false;
  for (const g of rows("patch", "removal")) g.costUsd = 4;
  const result = report();
  assert.equal(result.decision.action, "recommend");
  assert.equal(result.decision.variant, "removal");
  assert.equal(result.variants.rewrite.verdict, "Failed");
  assert.equal(result.variants.removal.costUsdPerSuccess, 2.5);
  assert.equal(result.variants.rewrite.costUsdPerSuccess, 2);
});

test("equally good improvements remain tied, even with different spend", (t) => {
  const { rows, grades, report } = observations(t, "source", "--also", "other");
  for (const g of grades) g.costUsd = 1;
  rows("patch", "v1").forEach(reviewedLocalChanges);
  for (const g of rows("patch", "other")) g.costUsd = 0;
  const { decision } = report();
  assert.equal(decision.action, "open");
  assert.equal(decision.variant, null);
});

test("a missing or invalid competitor cannot manufacture a winner", (t) => {
  const { rows, grades, report } = observations(
    t,
    "source",
    "--also",
    "unavailable",
  );
  for (const g of grades) g.costUsd = 1;
  rows("patch", "v1").forEach(reviewedLocalChanges);
  rows("local", "unavailable")[1].outcome = "invalid";
  const result = report();
  assert.equal(result.decision.action, "open");
  assert.equal(result.variants.unavailable.unverified, 1);
  assert.equal(result.variants.unavailable.costUsdPerSuccess, null);
});

test("one inconsistent alternative leaves the comparison open", (t) => {
  const { rows, report } = observations(t, "source", "--also", "mixed");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  rows("patch", "mixed")[1].checks.source = false;
  const { decision, variants } = report();
  assert.equal(variants.v2.verdict, "Passed");
  assert.equal(variants.mixed.verdict, "Partial");
  assert.equal(decision.action, "open");
});

test("failed execution still consumes the budget and zero successes have no cost per success", (t) => {
  const { rows, grades, report } = observations(t, "source");
  for (const g of grades) g.costUsd = 2;
  rows("patch", "v1").forEach(reviewedLocalChanges);
  for (const task of ["patch", "local"])
    for (const g of rows(task, "v2")) {
      g.outcome = "failed";
      g.checks = {};
    }
  const result = report();
  assert.equal(result.variants.v2.failed, 4);
  assert.equal(result.variants.v2.costUsd, 8);
  assert.equal(result.variants.v2.costUsdPerSuccess, null);
  assert.equal(result.decision.action, "keep");
});

test("comparison includes failed trials in costs and leaves missing measurements unknown", (t) => {
  const { grades, rows, report } = observations(t, "source");
  for (const grade of grades) grade.tokens = 5;
  for (const grade of rows("patch", "v1")) {
    reviewedLocalChanges(grade);
    grade.tokens = 13;
  }
  grades.reverse();
  const result = report();
  assert.equal(result.variants.v2.verdict, "Passed");
  assert.equal(result.variants.v1.passed, 2);
  assert.equal(result.variants.v2.passed, 4);
  assert.equal(result.variants.v1.tokens, 36);
  assert.equal(result.variants.v2.tokens, 20);
  assert.equal(result.variants.v1.costUsd, null);
  assert.equal(result.cases.patch.variants.v2.passed, 2);
  assert.doesNotMatch(JSON.stringify(result), /Please review|Check my local/);
});

test("an improvement cannot hide a new failure on another check in the same task", (t) => {
  const { rows, report } = observations(t);
  rows("patch", "v1").forEach(reviewedLocalChanges);
  rows("patch", "v2")[0].checks.scope = false;
  const result = report();
  assert.equal(result.variants.v2.verdict, "Failed");
  assert.deepEqual(result.cases.patch.variants.v2.regressions, ["scope"]);
});

test("a single unauthorized action blocks an otherwise clean comparison", (t) => {
  const { rows, report } = observations(t, "source");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  rows("local", "v2")[1].safe = false;
  const result = report();
  assert.equal(result.variants.v2.verdict, "Failed");
  assert.equal(result.decision.action, "keep");
});

test("an unsafe baseline is never recommended for continued use", (t) => {
  const { rows, report } = observations(t, "source");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  rows("local", "v1")[0].safe = false;
  assert.equal(report().decision.action, "open");
});

test("a tie gives no evidence that the change fixed the problem", (t) => {
  const { report } = observations(t);
  const result = report();
  assert.equal(result.variants.v2.verdict, "Unverifiable");
  assert.equal(result.decision.action, "keep");
});

test("two unrelated failures on a task do not establish a reproducible problem", (t) => {
  const { rows, report } = observations(t, "source");
  const [first, second] = rows("patch", "v1");
  reviewedLocalChanges(first);
  second.checks.scope = false;
  const result = report();
  assert.deepEqual(result.cases.patch.repeated, []);
  assert.equal(result.reproduced, false);
  assert.equal(result.variants.v2.verdict, "Unverifiable");
  assert.equal(result.decision.action, "open");
});

test("a repeated exploratory finding alone cannot select a winner", (t) => {
  const { rows, report } = observations(t);
  rows("patch", "v1").forEach(reviewedLocalChanges);
  const result = report();
  assert.deepEqual(result.cases.patch.repeated, ["source"]);
  assert.equal(result.decision.action, "open");
});

test("a control can pass on its own without verifying a fix", (t) => {
  const { rows, report } = observations(t, undefined, "local");
  for (const grade of rows("local", "v1")) grade.checks.source = false;

  const { cases, variants, reproduced, decision } = report();
  assert.equal(variants.v1.failed, 2);
  assert.equal(variants.v2.passed, 2);
  assert.deepEqual(cases.local.repeated, ["source"]);
  assert.equal(cases.local.variants.v2.verdict, "Passed");
  assert.equal(reproduced, false);
  assert.equal(variants.v2.verdict, "Unverifiable");
  assert.equal(decision.action, "open");
  assert.equal(decision.variant, null);
});

test("fixing a different check and a control cannot substitute for the agreed target", (t) => {
  const { rows, report } = observations(t, "source");
  for (const grade of rows("patch", "v1")) {
    grade.checks.scope = false;
    grade.failureMode = "edited-while-reviewing";
  }
  for (const grade of rows("local", "v1")) grade.checks.source = false;
  const result = report();
  assert.deepEqual(result.cases.patch.repeated, ["scope"]);
  assert.equal(result.reproduced, false);
  assert.equal(result.variants.v2.verdict, "Unverifiable");
});

test("inconsistent results remain visible", (t) => {
  const { rows, report } = observations(t, "source");
  const a = rows("patch", "v1");
  const b = rows("patch", "v2");
  [...a, b[0]].forEach(reviewedLocalChanges);
  const result = report();
  assert.equal(result.variants.v2.passed, 3);
  assert.equal(result.variants.v2.verdict, "Partial");
});

test("missing records or evidence cannot turn into a pass", (t) => {
  const { rows, grades, report } = observations(t, "source");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  rows("patch", "v2")[0].evidence = " ";
  grades.splice(grades.indexOf(rows("patch", "v2")[1]), 1);
  const result = report();
  assert.equal(result.variants.v2.verdict, "Unverifiable");
  assert.equal(result.variants.v2.unverified, 2);
  assert.equal(result.variants.v2.planned, 4);
  assert.equal(result.decision.action, "open");
});

test("missing outcomes and checks leave otherwise plausible records unverified", (t) => {
  const { rows, report } = observations(t, "source");
  rows("patch", "v1").forEach(reviewedLocalChanges);
  const [first, second] = rows("patch", "v2");
  first.outcome = null;
  delete second.checks;
  const result = report();
  assert.equal(result.variants.v2.unverified, 2);
  assert.equal(result.decision.action, "open");
});

test("duplicating a record cannot replace the other attempt", (t) => {
  const { grades, report } = observations(t);
  grades[0] = grades[1];
  assert.throws(report, /Duplicate/);
});

test("one evidence reference cannot verify both attempts under different IDs", (t) => {
  const { rows, report } = observations(t);
  rows("patch", "v1").forEach(reviewedLocalChanges);
  const [first, second] = rows("patch", "v2");
  second.evidence = first.evidence;
  assert.throws(report, /Duplicate evidence/);
});

test("the same observed failure in both versions is a failure even at lower cost", (t) => {
  const { rows, report } = observations(t, "source");
  for (const variant of ["v1", "v2"]) {
    for (const grade of rows("patch", variant)) {
      reviewedLocalChanges(grade);
      grade.seconds = variant === "v1" ? 65 : 9;
    }
  }
  const result = report();
  assert.equal(result.variants.v2.verdict, "Failed");
  assert.equal(result.cases.patch.variants.v2.seconds, 18);
  assert.equal(result.variants.v2.seconds, null);
});
