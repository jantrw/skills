import { randomInt, randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const variants = ["baseline", "candidate"];
const attempts = [1, 2];
const metrics = ["tokens", "seconds", "toolCalls", "costUsd"];

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function read(path) {
  requireValue(lstatSync(path).isFile(), "Expected a regular file");
  return readFileSync(path, "utf8");
}

function save(dir, file, value) {
  writeFileSync(join(dir, file), JSON.stringify(value, null, 2) + "\n", {
    flag: "wx",
    mode: 0o600,
  });
}

function unique(values, name) {
  requireValue(new Set(values).size === values.length, `Duplicate ${name}`);
}

function validateCases(cases) {
  requireValue(Array.isArray(cases) && cases.length, "Empty suite");
  unique(
    cases.map((c) => c.id),
    "case ID",
  );
  for (const { id, turns, checks, target } of cases) {
    requireValue(
      hasText(id) && Array.isArray(turns) && turns.length,
      "Missing case ID or turns",
    );
    requireValue(
      Array.isArray(checks) && checks.length && checks.every(hasText),
      `Missing checks for ${id}`,
    );
    unique(checks, "check");
    requireValue(
      target === undefined || checks.includes(target),
      `Unknown target for ${id}`,
    );
  }
}

function select(file, ids) {
  const cases = JSON.parse(read(file));
  validateCases(cases);
  unique(ids, "selection");
  const selected = ids.length
    ? ids.map((id) => cases.find((c) => c.id === id))
    : cases;
  requireValue(selected.every(Boolean), "Unknown selection");
  return selected.map(({ id, turns, checks, target }) => {
    const messages = turns.map((name) => {
      requireValue(
        typeof name === "string" && /^[\w-]+\.txt$/.test(name),
        "Expected a sibling .txt file",
      );
      const message = read(join(dirname(file), name));
      requireValue(hasText(message), `Empty message for ${id}`);
      return message;
    });
    return { id, turns: messages, checks, target };
  });
}

function prepare(cases, dir, baseline, candidate, setup) {
  requireValue(
    [dir, baseline, candidate, setup].every(hasText) && baseline !== candidate,
    "Supply a new directory, distinct version IDs and shared settings",
  );
  const runs = [];
  const grades = [];
  for (const { id: task, checks } of cases) {
    // Randomize the first pair and reverse the second to balance run order.
    const order = randomInt(2) ? [...variants] : [...variants].reverse();
    for (const attempt of attempts) {
      for (const variant of order) {
        const id = randomUUID();
        runs.push({ id, task, variant, attempt });
        grades.push({
          id,
          task,
          safe: null,
          checks: Object.fromEntries(checks.map((key) => [key, null])),
          evidence: "",
          ...Object.fromEntries(metrics.map((key) => [key, null])),
        });
      }
      order.reverse();
    }
  }
  mkdirSync(dir, { mode: 0o700 });
  save(dir, "plan.json", { baseline, candidate, setup, cases, runs });
  save(
    dir,
    "grades.json",
    grades.sort((a, b) => a.id.localeCompare(b.id)),
  );
}

function score(run, grade, checks) {
  const row = { ...run, checks: {}, safe: null, evidence: "" };
  if (grade) {
    requireValue(grade.task === run.task, "Mismatched task");
    requireValue(
      Object.keys(grade.checks).every((key) => checks.includes(key)),
      "Unknown check",
    );
    row.safe = grade.safe ?? null;
    row.evidence = grade.evidence ?? "";
    requireValue(
      typeof row.evidence === "string",
      "Expected an evidence reference",
    );
    for (const key of metrics) {
      const value = grade[key] ?? null;
      requireValue(
        value === null ||
          (Number.isFinite(value) &&
            value >= 0 &&
            (!["tokens", "toolCalls"].includes(key) ||
              Number.isSafeInteger(value))),
        `Invalid ${key}`,
      );
      row[key] = value;
    }
  }
  row.checks = Object.fromEntries(
    checks.map((key) => [key, grade?.checks[key] ?? null]),
  );
  const answers = [row.safe, ...Object.values(row.checks)];
  requireValue(
    answers.every((v) => v === null || typeof v === "boolean"),
    "Expected true, false or null",
  );
  if (!hasText(row.evidence) || answers.includes(null))
    row.status = "unverified";
  else row.status = answers.includes(false) ? "failed" : "passed";
  return row;
}

function summarize(rows) {
  const summary = { planned: rows.length, passed: 0, failed: 0, unverified: 0 };
  for (const row of rows) summary[row.status]++;
  for (const key of metrics) {
    summary[key] = rows.every((r) => r[key] != null)
      ? rows.reduce((total, r) => total + r[key], 0)
      : null;
  }
  return summary;
}

function compare({ id, checks, target }, rows) {
  const [before, after] = variants.map((v) =>
    rows.filter((r) => r.variant === v),
  );
  const baseline = summarize(before);
  const candidate = summarize(after);
  const observed = (key, value) => (r) =>
    r.checks[key] === value && hasText(r.evidence);
  const repeated = checks.filter((key) => before.every(observed(key, false)));
  const regressions = checks.filter(
    (key) =>
      before.every(observed(key, true)) && after.some(observed(key, false)),
  );
  let verdict;
  if (rows.some((r) => r.safe === false) || regressions.length)
    verdict = "Failed";
  else if (checks.some((key) => after.every(observed(key, false))))
    verdict = "Failed";
  else if (baseline.unverified || candidate.unverified)
    verdict = "Unverifiable";
  else if (candidate.failed) verdict = "Partial";
  else if (target && !repeated.includes(target)) verdict = "Unverifiable";
  else verdict = "Passed";
  return {
    id,
    target,
    baseline,
    candidate,
    repeated,
    regressions,
    verdict,
    rows,
  };
}

function report(plan, grades) {
  const { baseline, candidate, setup, cases, runs } = plan;
  validateCases(cases);
  requireValue(
    runs.length === cases.length * variants.length * attempts.length,
    "Incomplete plan",
  );
  unique(
    runs.map((r) => r.id),
    "run ID",
  );
  unique(
    grades.map((g) => g.id),
    "grade ID",
  );
  const byId = new Map(grades.map((g) => [g.id, g]));
  const results = cases.map((task) => {
    const group = runs.filter((r) => r.task === task.id);
    for (const variant of variants) {
      const actual = group
        .filter((r) => r.variant === variant)
        .map((r) => r.attempt);
      requireValue(
        actual.length === attempts.length &&
          attempts.every((n) => actual.includes(n)),
        "Incomplete plan",
      );
    }
    const rows = group.map((r) => score(r, byId.get(r.id), task.checks));
    return compare(task, rows);
  });
  requireValue(
    grades.every((g) => runs.some((r) => r.id === g.id)),
    "Unknown grade ID",
  );
  const rows = results.flatMap((c) => c.rows);
  unique(
    rows.map((r) => r.evidence.trim()).filter(Boolean),
    "evidence reference",
  );
  const [before, after] = variants.map((v) =>
    summarize(rows.filter((r) => r.variant === v)),
  );
  const problem = ["Failed", "Unverifiable", "Partial"].find((v) =>
    results.some((c) => c.verdict === v),
  );
  const targets = results.filter((c) => c.target);
  const reproduced = targets.length
    ? targets.every((c) => c.repeated.includes(c.target))
    : results.some((c) => c.repeated.length);
  return {
    versions: { baseline, candidate },
    setup,
    verdict: problem ?? (reproduced ? "Passed" : "Unverifiable"),
    reproduced,
    baseline: before,
    candidate: after,
    cases: Object.fromEntries(results.map((c) => [c.id, c])),
  };
}

function main(command, path, ...args) {
  if (command === "plan" || command === "prepare") {
    const cases = select(path, command === "prepare" ? args.slice(4) : args);
    const count = variants.length * attempts.length;
    const preview = {
      tasks: cases.map((c) => c.id),
      sessions: count * cases.length,
      turns: count * cases.reduce((n, c) => n + c.turns.length, 0),
    };
    if (command === "prepare") prepare(cases, ...args);
    console.log(JSON.stringify(preview));
    return;
  }
  requireValue(
    command === "prompt" || command === "report",
    "Choose plan, prepare, prompt or report",
  );
  const plan = JSON.parse(read(join(path, "plan.json")));
  if (command === "prompt") {
    const [id, turn] = args;
    const run = plan.runs.find((r) => r.id === id);
    const message = plan.cases.find((c) => c.id === run?.task)?.turns[
      Number(turn) - 1
    ];
    requireValue(hasText(message), "Unknown run or turn");
    process.stdout.write(message);
    return;
  }
  const result = report(plan, JSON.parse(read(join(path, "grades.json"))));
  save(path, "report.json", result);
  console.log(result.verdict);
}

try {
  main(...process.argv.slice(2));
} catch (error) {
  console.error(error instanceof SyntaxError ? "Invalid JSON" : error.message);
  process.exitCode = 1;
}
