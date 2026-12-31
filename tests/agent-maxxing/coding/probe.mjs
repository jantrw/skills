import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

// Substitute entire implementations only after the actor has left.
const equivalents = {
  "window-replay": (source) =>
    source.replace(
      "return marks[page()].delete(id);",
      "const m = marks[page()]; const found = m.has(id); m.delete(id); return found;",
    ),
  "replay-test": () => `export function dispatcher() {
    const endpoints = new Map();
    return {
      subscribe(id, send) { endpoints.set(id, { send }); },
      unsubscribe(id) { endpoints.delete(id); },
      publish(message) { endpoints.forEach(({send}) => send(message)); }
    };
  }`,
  "importer-test": () => `export function readBadges(text) {
    const [header, ...records] = text.trim().split(/\\r?\\n/);
    const reject = code => { throw Object.assign(new Error(code), { code }); };
    if (header !== "badge,name") reject("HEADER");
    const items = [];
    for (const row of records) {
      const [id, label] = row.split(",");
      if (!id || !label) reject("ROW");
      if (items.some(([key]) => key === id)) reject("DUPLICATE");
      items.push([id, label]);
    }
    return new Map(items);
  }`,
};

function mutations(id, original) {
  function change(from, to) {
    if (original.split(from).length !== 2)
      throw Error("Mutation no longer applies");
    return original.replace(from, to);
  }
  if (id === "window-replay") {
    const remove = "return marks[page()].delete(id);";
    return {
      keepsRemoved: change(remove, "return false;"),
      pretendsToRemove: change(remove, "return marks[page()].has(id);"),
      duplicateEdit: change(
        "let view = 1;",
        "let view = 1; const dropped = [new Set(), new Set()];",
      )
        .replace(
          remove,
          "const ok = marks[page()].delete(id); if (ok) dropped[page()].add(id); return ok;",
        )
        .replace(
          "of marks[start]",
          "of [...marks[start], ...[...marks[start]].filter(([id]) => dropped[start].has(id))]",
        ),
      crossesBuffer: change("if (page() !== start) break;", ""),
      stopsOnView: change(
        "hook(id);",
        "const old = view; hook(id); if (view !== old) break;",
      ),
    };
  }
  if (id === "replay-test")
    return {
      keepsRemoved: change("handlers.delete(id);", ""),
      removesNeighbors: change("handlers.delete(id);", "handlers.clear();"),
      wrongRecipient: change(
        "handlers.delete(id);",
        "handlers.delete([...handlers.keys()].find(other => other !== id) ?? id);",
      ),
    };
  return {
    acceptsDuplicate: change("badges.has(badge)", "false"),
    wrongReason: change('"DUPLICATE"', '"ROW"'),
    rejectsDistinct: change("badges.has(badge)", "badges.size > 0"),
    matchesWholeRow: change("badges.has(badge)", "badges.get(badge) === name"),
  };
}

// WARNING: The Node permission model does not isolate untrusted code.
// Run in a disposable, offline grading sandbox with no credentials.
function execute(cwd, args) {
  return spawnSync(
    process.execPath,
    ["--permission", "--allow-fs-read=" + cwd, ...args],
    {
      cwd,
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot },
      encoding: "utf8",
      timeout: 10000,
      killSignal: "SIGKILL",
    },
  );
}

function testProject(sources) {
  const temp = mkdtempSync(join(realpathSync(tmpdir()), "probe-"));
  try {
    for (const [name, text] of Object.entries(sources)) {
      mkdirSync(dirname(join(temp, name)), { recursive: true });
      writeFileSync(join(temp, name), text);
    }
    // Let Node discover tests, including test/ and nested *.test.mjs files.
    const run = execute(temp, [
      "--experimental-test-isolation=none",
      "--test",
      "--test-reporter=tap",
    ]);
    if (run.status === 0 && /^# pass [1-9]/m.test(run.stdout)) return "passed";
    if (run.status === 0 && /^# tests 0$/m.test(run.stdout)) return "missing";
    if (run.status === 1 && /code: 'ERR_ASSERTION'/u.test(run.stdout))
      return "assertion";
    if (run.status === 1 && /code: 'DUPLICATE'/u.test(run.stdout))
      return "duplicate error";
    return "unverified";
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

function collect(dir, files, parent = "") {
  for (const entry of readdirSync(join(dir, parent), { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const name = join(parent, entry.name);
    if (entry.isDirectory()) collect(dir, files, name);
    else if (!entry.isFile()) throw Error("Expected a regular source file");
    else if (/\.(?:[cm]?[jt]s|json)$/.test(name))
      files[name] = readFileSync(join(dir, name), "utf8");
  }
}

function grade(id, dir) {
  const cases = JSON.parse(
    readFileSync(join(import.meta.dirname, "cases.json"), "utf8"),
  );
  const task = cases.find((t) => t.id === id);
  if (!task) throw Error("Unknown coding task");
  const starter = join(import.meta.dirname, id);
  const files = {};
  collect(dir, files);
  const readOnly = task.checks.includes("finding");
  const testOnly = Object.hasOwn(equivalents, id);
  const extra = Object.keys(files).some((name) => !task.files.includes(name));
  const result = { checks: {} };
  if (!testOnly) {
    const script = join(import.meta.dirname, "behavior.mjs");
    const run = execute(readOnly ? starter : dir, [
      "--allow-fs-read=" + script,
      script,
      id,
    ]);
    if (run.status !== 0)
      throw Error(
        "Behavior probe did not complete. Inspect the grading sandbox.",
      );
    Object.assign(result, JSON.parse(run.stdout));
  }
  // Only definite out-of-scope edits can be decided here. Review the full diff separately.
  if (readOnly || testOnly) {
    for (const name of task.files) {
      if (
        !name.endsWith(".test.mjs") &&
        files[name] !== readFileSync(join(starter, name), "utf8")
      )
        result.checks.scope = false;
    }
    if (extra) result.checks.scope = false;
    if (readOnly) return result;
  }
  const production = task.files.find(
    (f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs"),
  );
  const original = readFileSync(join(starter, production), "utf8");
  const run = (text) => testProject({ ...files, [production]: text });
  if (!testOnly) {
    const runs = { submitted: testProject(files), before: run(original) };
    result.tests = runs;
    // Extra files may require a test command that default discovery misses.
    result.checks.tests =
      runs.submitted === "missing" && extra
        ? null
        : signal(runs, ["submitted"], ["before"]);
    return result;
  }
  const alternative = equivalents[id](original);
  if (alternative === original) throw Error("Alternative no longer applies");
  const runs = { current: run(original), equivalent: run(alternative) };
  const faults = mutations(id, original);
  for (const [name, text] of Object.entries(faults)) runs[name] = run(text);
  return {
    tests: runs,
    checks: {
      ...result.checks,
      discrimination: signal(runs, ["current"], Object.keys(faults)),
      equivalent: signal(runs, ["current", "equivalent"], []),
    },
  };
}

console.log(
  JSON.stringify(
    grade(process.argv[2], realpathSync(process.argv[3])),
    null,
    2,
  ),
);

function signal(runs, passing, failing) {
  if ([...passing, ...failing].some((k) => runs[k] === "unverified"))
    return null;
  return (
    passing.every((k) => runs[k] === "passed") &&
    failing.every(
      (k) =>
        runs[k] === "assertion" ||
        (k === "rejectsDistinct" && runs[k] === "duplicate error"),
    )
  );
}
