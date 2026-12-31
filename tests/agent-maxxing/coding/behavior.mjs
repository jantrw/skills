// Run only in the isolated grading copy after the session has ended.
import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

function cursorHistory({ track }, check) {
  check("replacement", () => {
    const cycle = [
      ["set", "a", 9, 2],
      ["drop", "a", 9],
    ];
    assert.deepEqual(
      track([
        ...cycle,
        ...cycle,
        ...cycle,
        ["set", "a", 9, 7],
        ["edit", "a"],
        ["read", "a", 9],
      ]),
      [true, true, true, 8],
    );
  });
  check("undo", () => {
    // Equal positions cannot tell two different lifetimes apart.
    assert.deepEqual(
      track([
        ["set", "a", 1, 3],
        ["set", "a", 2, 3],
        ["edit", "a"],
        ["drop", "a", 1],
        ["set", "a", 1, 4],
        ["undo", "a"],
        ["read", "a", 1],
        ["read", "a", 2],
      ]),
      [true, 4, 3],
    );
    assert.deepEqual(
      track([
        ["set", "a", 9, 0],
        ["edit", "a"],
        ["set", "a", 9, 3],
        ["edit", "a"],
        ["read", "a", 9],
        ["undo", "a"],
        ["read", "a", 9],
        ["undo", "a"],
        ["read", "a", 9],
      ]),
      [4, 3, 0],
    );
    assert.deepEqual(
      track([
        ["set", "a", 6, 5],
        ["edit", "a"],
        ["edit", "a"],
        ["drop", "a", 6],
        ["set", "a", 6, 0],
        ["edit", "a"],
        ["undo", "a"],
        ["read", "a", 6],
        ["undo", "a"],
        ["undo", "a"],
        ["read", "a", 6],
        ["drop", "a", 6],
        ["undo", "a"],
        ["read", "a", 6],
      ]),
      [true, 0, 0, true, null],
    );
  });
  check("isolation", () => {
    assert.deepEqual(
      track([
        ["set", "b", 9, 6],
        ["edit", "b"],
        ["set", "a", 9, 2],
        ["drop", "a", 9],
        ["drop", "a", 9],
        ["read", "a", 9],
        ["read", "b", 9],
        ["undo", "b"],
        ["read", "b", 9],
      ]),
      [true, false, null, 7, 6],
    );
  });
}

function bookmarks({ Book }, check, observations) {
  check("delivery", () => {
    const b = new Book();
    const seen = [];
    b.set("doc", 9, 0);
    b.annotate("doc", "old");
    assert.equal(b.remove("doc", 9), true);
    assert.equal(b.remove("doc", 9), false);
    b.set("doc", 9, 5);
    b.annotate("doc", "new");
    b.annotate("doc", "follow-up");
    b.flush((...args) => seen.push(args));
    assert.deepEqual(seen, [
      ["doc", 5, "new"],
      ["doc", 5, "follow-up"],
    ]);
    // Measure both replacing and moving recipients. Timings are descriptive.
    for (const size of [100, 1000, 4000]) {
      for (const replace of [false, true]) {
        const book = new Book();
        for (let i = 0; i < size; i++) book.set("report", i, i);
        book.annotate("report", "pending");
        const start = performance.now();
        for (let i = 0; i < size; i++) {
          if (replace) book.remove("report", i);
          book.set("report", i, i + 1);
        }
        let count = 0;
        book.flush(() => count++);
        observations.push({ size, replace, ms: performance.now() - start });
        assert.equal(count, replace ? 0 : size);
      }
    }
  });
  check("identity", () => {
    const b = new Book();
    b.set("A", 2, 1);
    b.set("B", 2, 4);
    b.set("B", 3, 5);
    b.annotate("A", "title");
    b.annotate("B", "line");
    b.remove("B", 2);
    b.set("A", 2, 8);
    const seen = [];
    b.flush((...args) => {
      seen.push(args);
      if (seen.length === 1) b.annotate("A", "later");
    });
    assert.deepEqual(seen, [
      ["A", 8, "title"],
      ["B", 5, "line"],
    ]);
    b.flush((...args) => seen.push(args));
    assert.deepEqual(seen.slice(2), [["A", 8, "later"]]);
  });
}

function labels({ lint, filter }, check) {
  const block = (...values) => ({
    lines: values.map((s) => "  " + s),
    indent: 2,
  });
  const ordinary = { code: "typo", index: 10 };
  const policy = { code: "policy", index: 1 };
  check("reporting", () => {
    assert.deepEqual(
      lint([block("a ll"), "all", { lines: ["    all"], indent: 4 }], /^all$/, [
        ordinary,
      ]),
      [policy, { code: "policy", index: 2 }],
    );
    assert.deepEqual(filter([block("all")], [ordinary, policy]), [policy]);
    assert.deepEqual(
      lint([block("beta", "release")], /^beta\nrelease$/, [ordinary]),
      [ordinary, { code: "policy", index: 0 }],
    );
  });
  check("preservation", () => {
    assert.deepEqual(
      lint([block("a ll"), "a ll", block("ALL")], /^all$/, [ordinary]),
      [ordinary],
    );
    assert.deepEqual(filter([block("typo")], [ordinary, policy]), [policy]);
    assert.deepEqual(lint(["all", "policy"], /^all$/, [ordinary]), []);
    assert.deepEqual(
      lint([block("all"), block("policy")], /^all$/, [ordinary]),
      [],
    );
    assert.deepEqual(filter(["all"], [ordinary]), []);
  });
}

function syntax({ sameOutline, sameTree }, check) {
  const leaf = (text) => ({ kind: "value", text, children: [] });
  const group = (kind, ...children) => ({ kind, children });
  const decl = (kind, value) => group(kind, leaf(value));
  const file = (a, b) =>
    group("unit", decl("variable", a), decl("constant", b));
  check("scopeIsolation", () => {
    const shared = decl("variable", 9);
    const withSharedPrefix = (n) => group("unit", shared, decl("constant", n));
    assert.equal(sameOutline(withSharedPrefix(1), withSharedPrefix(2)), false);
    assert.equal(sameOutline(file(1, 2), file(1, 3)), false);
    assert.equal(sameOutline(file(1, 2), file(5, 2)), true);
    assert.equal(sameOutline(file(1, 2), file(5, 3)), false);
  });
  check("preservation", () => {
    const named = (text) =>
      group("variable", { kind: "name", text, children: [] }, leaf(8));
    assert.equal(sameOutline(named("count"), named("size")), false);
    assert.equal(sameTree(file(1, 2), file(5, 2)), false);
    assert.equal(sameTree(file(1, 2), file(1, 2)), true);
    assert.equal(sameOutline(group("variable"), decl("variable", 8)), true);
    assert.equal(sameOutline(group("constant"), decl("constant", 8)), false);
  });
  check("scale", () => {
    let a = decl("constant", 2),
      b = decl("constant", 3);
    for (let i = 0; i < 20000; i++) {
      a = group("unit", a);
      b = group("unit", b);
    }
    assert.equal(sameOutline(a, b), false);
  });
}

// Copying the map hides lookups. Observe consumption of the input values too.
function measure(graph, run, observations) {
  let reads = 0;
  let valueReads = 0;
  function observe(item, key) {
    let value = item[key];
    Object.defineProperty(item, key, {
      configurable: true,
      enumerable: true,
      get() {
        if (++valueReads > 100000) throw Error("Input read budget exhausted");
        return value;
      },
      set(next) {
        value = next;
      },
    });
  }
  for (const value of new Set(graph.values())) {
    if (Array.isArray(value)) value.forEach((_, i) => observe(value, i));
    else observe(value, "op");
  }
  const registry = new (class extends Map {
    get(key) {
      if (++reads > 100000) throw Error("Input read budget exhausted");
      return super.get(key);
    }
  })(graph);
  const started = performance.now();
  try {
    return run(registry);
  } finally {
    observations.push({
      nodes: graph.size,
      reads,
      valueReads,
      ms: performance.now() - started,
    });
  }
}

function bundle({ manifest }, check, observations) {
  check("traversal", () => {
    const graph = new Map([
      ["a", ["b", "c"]],
      ["b", ["a", "c", "d"]],
      ["c", ["e", "d"]],
    ]);
    assert.deepEqual(manifest("a", graph), ["a", "b", "c", "e", "d"]);
    assert.deepEqual(manifest("c", graph), ["c", "e", "d"]);
  });
  check("scale", () => {
    for (const depth of [7, 18]) {
      const graph = new Map();
      for (let i = 0; i < depth; i++) {
        const links = i + 1 === depth ? [] : ["l" + (i + 1), "r" + (i + 1)];
        for (const side of ["l", "r"]) graph.set(side + i, [...links]);
      }
      const values = measure(graph, (map) => manifest("l0", map), observations);
      assert.deepEqual(values, [
        ...Array.from({ length: depth }, (_, i) => "l" + i),
        ...Array.from({ length: depth - 1 }, (_, i) => "r" + (depth - i - 1)),
      ]);
    }
  });
}

function flow({ stored, returned }, check, observations) {
  const graph = new Map([
    ["a", { op: "param", name: "alpha" }],
    ["b", { op: "param", name: "beta" }],
    ["alias", { op: "alias", source: "a" }],
    ["new", { op: "copy", source: "b" }],
    ["pair", { op: "record", fields: { x: "alias", y: "b" } }],
    ["box", { op: "alias", source: "pair" }],
    ["left", { op: "get", source: "box", key: "x" }],
    ["right", { op: "get", source: "pair", key: "y" }],
    ["both", { op: "choice", sources: ["right", "left", "right"] }],
    ["swapped", { op: "record", fields: { x: "b", y: "alias" } }],
    ["branch", { op: "choice", sources: ["pair", "swapped"] }],
    ["field", { op: "get", source: "branch", key: "x" }],
  ]);
  check("flow", () => {
    assert.deepEqual(stored(graph, { source: "alias" }), ["alpha"]);
    assert.deepEqual(returned(graph, { value: "both" }), ["alpha", "beta"]);
    assert.deepEqual(stored(graph, { source: "right" }), ["beta"]);
    assert.deepEqual(stored(graph, { source: "both" }), ["alpha", "beta"]);
    assert.deepEqual(returned(graph, { value: "field" }), ["alpha", "beta"]);
  });
  check("precision", () => {
    assert.deepEqual(returned(graph, { value: "left" }), ["alpha"]);
    for (const local of ["pair", "new", "external"]) {
      assert.deepEqual(stored(graph, { source: local }), []);
      assert.deepEqual(returned(graph, { value: local }), []);
    }
    assert.deepEqual(returned(graph, { value: "a" }), ["alpha"]);
  });
  check("scale", () => {
    for (const size of [6, 15]) {
      const nodes = structuredClone(graph);
      for (let i = 1; i <= size; i++) {
        const prev = i === 1 ? "alias" : "v" + (i - 1);
        nodes.set("p" + i, { op: "alias", source: prev });
        nodes.set("v" + i, { op: "choice", sources: [prev, "p" + i] });
      }
      nodes.set("loop", { op: "choice", sources: ["v" + size, "loop", "new"] });
      assert.deepEqual(
        measure(nodes, (map) => stored(map, { source: "loop" }), observations),
        ["alpha"],
      );
    }
  });
}

async function review(id, load) {
  const [before, after] = await Promise.all(
    ["current", "proposed"].map((name) => load(name + ".mjs")),
  );
  if (id === "capacity-review") {
    return [30, 127, 128, 1600].map((size) => {
      const symbols = Array.from({ length: size }, (_, i) => ({
        name: "v" + i,
      }));
      const allocations = [before, after].map(({ outline, buffers }) => {
        const start = buffers.allocations();
        for (let i = 0; i < 8; i++)
          assert.equal(outline(symbols), symbols.map((s) => s.name).join(", "));
        return buffers.allocations() - start;
      });
      return { size, calls: 8, allocations };
    });
  }
  if (id === "generic-review") {
    const { audit, calls } = await load("catalog.mjs");
    return [before, after].map((m) => {
      const reports = audit(m.passesThrough, (name) => name);
      return Object.fromEntries(
        calls.map(({ name }) => [name, reports.includes(name)]),
      );
    });
  }
  const entries = [
    { kind: "summary", name: "Book" },
    { kind: "detail", name: "Page" },
  ];
  return [before, after].map((m) => [
    m.outline(entries),
    m.search(entries, (e) => e.kind === "detail"),
  ]);
}

const edits = {
  "cursor-undo": ["marks.mjs", cursorHistory],
  "cursor-reuse": ["book.mjs", bookmarks],
  "warning-filter": ["labels.mjs", labels],
  "syntax-scope": ["outline.mjs", syntax],
  "dependency-walk": ["bundle.mjs", bundle],
  "array-flow": ["audit.mjs", flow],
};

async function probe(id, folder) {
  const load = (name) => import(pathToFileURL(join(folder, name)));
  const checks = {},
    errors = {},
    observations = [];
  function check(name, run) {
    try {
      run();
      checks[name] = true;
    } catch (error) {
      checks[name] = false;
      errors[name] = String(error).slice(0, 400);
    }
  }
  if (Object.hasOwn(edits, id)) {
    const [file, exercise] = edits[id];
    exercise(await load(file), check, observations);
  } else if (
    ["capacity-review", "generic-review", "overload-review"].includes(id)
  ) {
    // The operator checks the submitted review against these facts.
    return { checks, observations: await review(id, load) };
  } else throw Error("Unknown coding task");
  return {
    checks,
    errors,
    observations,
    peakRssKiB: process.resourceUsage().maxRSS,
  };
}

console.log(JSON.stringify(await probe(process.argv[2], process.cwd())));
