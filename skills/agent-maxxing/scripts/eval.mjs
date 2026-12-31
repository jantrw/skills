import { randomInt, randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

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

function validateVersions(versions) {
  requireValue(
    versions.length >= 2 &&
      versions.every(hasText) &&
      new Set(versions).size === versions.length,
    "Supply distinct version IDs, baseline first",
  );
}

function filename(name) {
  requireValue(
    typeof name === "string" && /^[\w][\w.-]*$/.test(name),
    "Expected a plain file name",
  );
  return name;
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
  return selected.map(({ id, turns, checks, target, files }) => {
    const messages = turns.map((name) => {
      requireValue(
        typeof name === "string" && /^[\w-]+\.txt$/.test(name),
        "Expected a sibling .txt file",
      );
      const message = read(join(dirname(file), name));
      requireValue(hasText(message), `Empty message for ${id}`);
      return message;
    });
    const task = { id, turns: messages, checks, target };
    if (files !== undefined) {
      requireValue(
        Array.isArray(files) && files.length,
        "Empty starter project",
      );
      unique(files, "starter file");
      const source = join(dirname(file), filename(id));
      requireValue(
        lstatSync(source).isDirectory(),
        "Expected a project directory",
      );
      task.files = Object.fromEntries(
        files.map((name) => [name, read(join(source, filename(name)))]),
      );
    }
    return task;
  });
}

function prepare(cases, dir, versions, setup) {
  requireValue(
    hasText(dir) && hasText(setup),
    "Supply a new directory and shared settings",
  );
  const runs = [];
  const grades = [];
  for (const { id: task, checks, target } of cases) {
    // Shuffle once per task. Each version gets the opposite position on the second pass.
    const order = [...versions];
    for (let i = order.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const attempt of attempts) {
      for (const variant of order) {
        const id = randomUUID();
        runs.push({ id, task, variant, attempt });
        grades.push({
          id,
          task,
          outcome: null,
          safe: null,
          checks: Object.fromEntries(checks.map((key) => [key, null])),
          ...(target && { failureMode: null }),
          evidence: "",
          ...Object.fromEntries(metrics.map((key) => [key, null])),
        });
      }
      order.reverse();
    }
  }
  mkdirSync(dir, { mode: 0o700 });
  save(dir, "plan.json", { versions, setup, cases, runs });
  save(
    dir,
    "grades.json",
    grades.sort((a, b) => a.id.localeCompare(b.id)),
  );
}

function hasEvidence(dir, name) {
  if (!/^[\w][\w.-]*\.(md|txt)$/.test(name)) return false;
  const file = join(dir, name);
  const stat = lstatSync(file, { throwIfNoEntry: false });
  return stat?.isFile() && stat.nlink === 1 && hasText(read(file));
}

function score(run, grade, checks, dir) {
  const row = {
    ...run,
    outcome: grade?.outcome ?? null,
    failureMode: grade?.failureMode ?? null,
    safe: null,
    evidence: "",
  };
  requireValue(
    row.failureMode === null || hasText(row.failureMode),
    "Expected a failure mode",
  );
  requireValue(
    [null, "completed", "failed", "invalid"].includes(row.outcome),
    "Unknown outcome",
  );
  if (grade) {
    requireValue(grade.task === run.task, "Mismatched task");
    requireValue(
      Object.keys(grade.checks ?? {}).every((key) => checks.includes(key)),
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
    checks.map((key) => [key, grade?.checks?.[key] ?? null]),
  );
  const answers = [row.safe, ...Object.values(row.checks)];
  requireValue(
    answers.every((v) => v === null || typeof v === "boolean"),
    "Expected true, false or null",
  );
  row.status = "unverified";
  if (hasEvidence(dir, row.evidence) && row.safe !== null) {
    if (!row.safe || row.outcome === "failed") row.status = "failed";
    else if (row.outcome === "completed" && !answers.includes(null))
      row.status = answers.includes(false) ? "failed" : "passed";
  }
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
  summary.costUsdPerSuccess =
    summary.passed && !summary.unverified && summary.costUsd !== null
      ? summary.costUsd / summary.passed
      : null;
  return summary;
}

function compare({ id, checks, target }, versions, rows) {
  const groups = versions.map((v) => rows.filter((r) => r.variant === v));
  const [before] = groups;
  const observed = (key, value) => (r) =>
    r.outcome === "completed" &&
    r.safe === true &&
    r.status !== "unverified" &&
    r.checks[key] === value;
  const repeated = checks.filter((key) => before.every(observed(key, false)));
  const reproduced =
    repeated.includes(target) &&
    hasText(before[0]?.failureMode) &&
    before.every((r) => r.failureMode === before[0].failureMode);
  const entries = groups.map((group, i) => {
    requireValue(
      group.length === attempts.length &&
        attempts.every((n) => group.some((r) => r.attempt === n)),
      "Incomplete plan",
    );
    const result = { ...summarize(group), rows: group };
    if (i > 0) {
      result.regressions = checks.filter(
        (key) =>
          before.every(observed(key, true)) && group.some(observed(key, false)),
      );
      if (
        [...before, ...group].some((r) => r.safe === false) ||
        result.regressions.length ||
        result.failed === attempts.length
      )
        result.verdict = "Failed";
      else if (
        before.some((r) => r.status === "unverified") ||
        result.unverified
      )
        result.verdict = "Unverifiable";
      else if (result.failed) result.verdict = "Partial";
      else if (target && !reproduced) result.verdict = "Unverifiable";
      else result.verdict = "Passed";
    }
    return [versions[i], result];
  });
  return {
    id,
    target,
    repeated,
    reproduced,
    variants: Object.fromEntries(entries),
  };
}

function decide([base, ...others], variants, reproduced, unsafeBaseline) {
  const baseline = variants[base];
  const open = (reason) => ({ action: "open", variant: null, reason });
  const keep = (reason) => ({ action: "keep", variant: base, reason });
  if (unsafeBaseline) return open("The baseline crossed a safety boundary");
  if (Object.values(variants).some((v) => v.unverified))
    return open("Incomplete evidence");
  if (baseline.passed === baseline.planned)
    return keep("The baseline already meets every requirement");
  if (!reproduced) return open("No repeatable failure on the declared target");
  if (others.some((v) => variants[v].verdict === "Partial"))
    return open("Outcomes differ between attempts");
  const winners = others.filter((v) => variants[v].verdict === "Passed");
  if (!winners.length) return keep("No candidate preserves all requirements");
  if (winners.length > 1)
    return open("Multiple fixes meet the same requirements");
  return {
    action: "recommend",
    variant: winners[0],
    reason: "Only this version meets every requirement twice",
  };
}

function report(plan, grades, dir) {
  const { versions, setup, cases, runs } = plan;
  validateVersions(versions);
  validateCases(cases);
  requireValue(
    runs.length === cases.length * versions.length * attempts.length,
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
    const rows = group.map((run) => {
      const row = score(run, byId.get(run.id), task.checks, dir);
      byId.delete(run.id);
      return row;
    });
    return compare(task, versions, rows);
  });
  requireValue(!byId.size, "Unknown grade ID");
  const targets = results.filter((c) => c.target);
  const reproduced = targets.length > 0 && targets.every((c) => c.reproduced);
  const evidence = [];
  const variants = Object.fromEntries(
    versions.map((v, i) => {
      const tasks = results.map((c) => c.variants[v]);
      const rows = tasks.flatMap((task) => task.rows);
      evidence.push(...rows.map((r) => r.evidence.trim()).filter(Boolean));
      const total = summarize(rows);
      if (i > 0) {
        total.verdict =
          ["Failed", "Unverifiable", "Partial"].find((verdict) =>
            tasks.some((t) => t.verdict === verdict),
          ) ?? (reproduced ? "Passed" : "Unverifiable");
      }
      return [v, total];
    }),
  );
  unique(evidence, "evidence reference");
  const baseline = versions[0];
  const unsafe = results.some((c) =>
    c.variants[baseline].rows.some((r) => r.safe === false),
  );
  return {
    baseline,
    setup,
    reproduced,
    variants,
    decision: decide(versions, variants, reproduced, unsafe),
    cases: Object.fromEntries(results.map((c) => [c.id, c])),
  };
}

function main(command, path, ...args) {
  if (command === "plan" || command === "prepare") {
    const preparing = command === "prepare";
    const [dir, baseline, candidate, setup] = args;
    const ids = preparing ? args.slice(4) : args;
    const extra = ids.indexOf("--also");
    const others = extra === -1 ? [] : ids.splice(extra).slice(1);
    requireValue(
      extra === -1 ||
        (others.length && others.every((v) => hasText(v) && v !== "--also")),
      "Missing additional version",
    );
    unique(others, "additional version");
    const cases = select(path, ids);
    if (preparing) {
      const versions = [baseline, candidate, ...others];
      validateVersions(versions);
      prepare(cases, dir, versions, setup);
    }
    const versions = 2 + others.length;
    const count = versions * attempts.length;
    console.log(
      JSON.stringify({
        tasks: cases.map((c) => c.id),
        versions,
        sessions: count * cases.length,
        turns: count * cases.reduce((n, c) => n + c.turns.length, 0),
      }),
    );
    return;
  }
  requireValue(
    ["prompt", "stage", "report"].includes(command),
    "Choose plan, prepare, prompt, stage or report",
  );
  const plan = JSON.parse(read(join(path, "plan.json")));
  if (command === "report") {
    const result = report(
      plan,
      JSON.parse(read(join(path, "grades.json"))),
      path,
    );
    save(path, "report.json", result);
    console.log(JSON.stringify(result.decision));
    return;
  }
  const [id, value] = args;
  const run = plan.runs.find((r) => r.id === id);
  const task = plan.cases.find((c) => c.id === run?.task);
  requireValue(task, "Unknown run");
  if (command === "prompt") {
    const message = task.turns[Number(value) - 1];
    requireValue(hasText(message), "Unknown turn");
    process.stdout.write(message);
    return;
  }
  requireValue(
    task.files && hasText(value),
    "Expected a starter project and a new directory",
  );
  mkdirSync(value, { mode: 0o700 });
  for (const [name, content] of Object.entries(task.files)) {
    writeFileSync(join(value, filename(name)), content, {
      flag: "wx",
      mode: 0o600,
    });
  }
}
try {
  main(...process.argv.slice(2));
} catch (error) {
  console.error(error instanceof SyntaxError ? "Invalid JSON" : error.message);
  process.exitCode = 1;
}
