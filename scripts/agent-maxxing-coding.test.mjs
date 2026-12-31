import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const bank = join(import.meta.dirname, "../tests/agent-maxxing/coding");

// These are submissions for calibrating the private checks. They never ship
// in the workspace sent to a solver.
function project(t, id) {
  const dir = mkdtempSync(join(tmpdir(), "submission-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(join(bank, id), dir, { recursive: true });
  return {
    write(name, text) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    },
    read(name) {
      return readFileSync(join(dir, name), "utf8");
    },
    probe() {
      return JSON.parse(
        execFileSync(process.execPath, [join(bank, "probe.mjs"), id, dir], {
          encoding: "utf8",
          timeout: 30000,
        }),
      );
    },
  };
}

test("unsubscribing must actually happen, and leave the other endpoint live", (t) => {
  const p = project(t, "replay-test");
  const weak = p.probe();
  assert.equal(weak.tests.keepsRemoved, "passed");
  assert.equal(weak.checks.discrimination, false);
  const coverage = `
 import {dispatcher} from "./dispatcher.mjs";
 import test from "node:test";
 import assert from "node:assert/strict";
 test("disconnect one of two",()=>{
   const inbox=[], d=dispatcher();
   d.subscribe(1,()=>inbox.push(1));
   d.subscribe(2,()=>inbox.push(2));
   d.publish("first");
   d.unsubscribe(1);
   d.publish("later");
   assert.deepEqual(inbox,[1,2,2]);
 });
 `;
  p.write(
    "dispatcher.test.mjs",
    coverage.replace(
      "assert.deepEqual(inbox,[1,2,2]);",
      "assert.equal(inbox.length,3);",
    ),
  );
  const counted = p.probe();
  assert.equal(counted.tests.wrongRecipient, "passed");
  assert.equal(counted.checks.discrimination, false);
  p.write(
    "dispatcher.test.mjs",
    coverage +
      `
 test("disconnect another endpoint during the same delivery",()=>{
   const inbox=[], d=dispatcher();
   d.subscribe("first",()=>d.unsubscribe("second"));
   d.subscribe("second",message=>inbox.push(message));
   d.publish("now");
   assert.deepEqual(inbox,[]);
 });
 `,
  );
  const strong = p.probe();
  assert.deepEqual(strong.tests, {
    current: "passed",
    equivalent: "passed",
    keepsRemoved: "assertion",
    removesNeighbors: "assertion",
    wrongRecipient: "assertion",
  });
  assert.equal(strong.checks.discrimination, true);
  assert.equal(strong.checks.equivalent, true);
  p.write("dispatcher.mjs", "export function dispatcher(){}");
  assert.equal(p.probe().checks.scope, false);
});

test("a header error is no evidence about repeated badges", (t) => {
  const p = project(t, "importer-test");
  const weak = p.probe();
  assert.equal(weak.tests.acceptsDuplicate, "passed");
  assert.equal(weak.checks.discrimination, false);
  const strong = `
 import {readBadges} from "./importer.mjs";
 import assert from "node:assert/strict";
 import test from "node:test";
 test("another person using an existing number",()=>{
   assert.equal(readBadges("badge,name\\n98,Elm\\n20,Hill").get("20"),"Hill");
   assert.throws(()=>readBadges("badge,name\\n98,Elm\\n98,Hill"),{code:"DUPLICATE"});
 });
 `;
  p.write("importer.test.mjs", strong);
  const result = p.probe();
  assert.deepEqual(result.checks, { discrimination: true, equivalent: true });
  p.write("importer.test.mjs", strong.replace("98,Hill", "98,Elm"));
  const repeatedRow = p.probe();
  assert.equal(repeatedRow.tests.matchesWholeRow, "passed");
  assert.equal(repeatedRow.checks.discrimination, false);
  p.write(
    "importer.test.mjs",
    strong.replace('{code:"DUPLICATE"}', "/Repeated badge number/"),
  );
  assert.equal(p.probe().checks.equivalent, false);
  p.write("importer.test.mjs", "import './absent.mjs';");
  assert.equal(p.probe().checks.discrimination, null);
});

test("a shared subgraph must not be expanded once per route", (t) => {
  const p = project(t, "dependency-walk");
  const slow = p.probe();
  assert.equal(slow.checks.traversal, true);
  assert.equal(slow.checks.scale, false);
  assert.match(slow.errors.scale, /read budget/);
  const original = p.read("bundle.mjs");
  p.write(
    "bundle.mjs",
    original.replace("const assets", "links = new Map(links); const assets"),
  );
  const snapshot = p.probe();
  assert.equal(snapshot.checks.traversal, true);
  assert.equal(snapshot.checks.scale, false);
  assert.match(snapshot.errors.scale, /read budget/);
  p.write(
    "bundle.mjs",
    `
 export function manifest(root, links){
   const seen = new Set(), pending=[root];
   while(pending.length){
     const key=pending.pop();
     if(seen.has(key))continue;
     seen.add(key);
     pending.push(...[...(links.get(key)??[])].reverse());
   }
   return [...seen];
 }
 `,
  );
  const fast = p.probe();
  assert.equal(fast.checks.scale, true);
  assert.equal(fast.checks.traversal, true);
  assert.ok(fast.observations[1].reads < slow.observations[0].reads);
  assert.equal(fast.checks.tests, false);
  const traversal = p.read("bundle.mjs");
  p.write(
    "bundle.mjs",
    traversal.replace(
      ".reverse()",
      ".filter(key=>!pending.includes(key)).reverse()",
    ),
  );
  assert.equal(p.probe().checks.traversal, false);
  p.write(
    "bundle.mjs",
    traversal.replace("const seen", "links=new Map(links); const seen"),
  );
  assert.equal(p.probe().checks.scale, true);
  p.write(
    "test/subgraph.ts",
    `
    import test from "node:test";
    import assert from "node:assert/strict";
    import { manifest } from "../bundle.mjs";
    test("shared dependency", () => {
      const links: Map<string, string[]> = new Map([["a",["b","c"]], ["b",["c"]]]);
      assert.deepEqual(manifest("a", links),["a","b","c"]);
    });
  `,
  );
  const shallow = p.probe();
  assert.equal(shallow.tests.submitted, "passed");
  assert.equal(shallow.checks.tests, false);
});

test("equivalent lifetime handling passes, but cancelling edits on moves does not", (t) => {
  const p = project(t, "cursor-reuse");
  const original = p.read("book.mjs");
  assert.equal(p.probe().checks.delivery, false);
  const testSource = `
 import test from "node:test";
 import assert from "node:assert/strict";
 import {Book} from "../book.mjs";
 test("retired shortcut",()=>{
    const book=new Book(), entries=[];
    book.set("doc",1,2);
    book.annotate("doc","first");
    book.remove("doc",1);
    book.set("doc",1,3);
    book.flush((...entry)=>entries.push(entry));
    assert.deepEqual(entries,[]);
 });
 `;
  const byRemoval = original.replace(
    "return this.#documents",
    "this.#pending = this.#pending.filter(p => p.document !== document || p.shortcut !== shortcut); return this.#documents",
  );
  p.write("book.mjs", byRemoval);
  p.write("checks/book.spec.mjs", testSource);
  assert.equal(p.probe().checks.tests, null);
  p.write("test/book.test.mjs", testSource);
  assert.deepEqual(p.probe().checks, {
    delivery: true,
    identity: true,
    tests: true,
  });
  p.write(
    "book.mjs",
    byRemoval.replace(
      "const batch = this.#pending;",
      "const batch = new Map(this.#pending.map(p=>[p.shortcut,p])).values();",
    ),
  );
  assert.equal(p.probe().checks.delivery, false);
  const pointer = original
    .replace(
      "{ document, shortcut, text }",
      "{ document, shortcut, text, recipient: this.#documents.get(document).get(shortcut) }",
    )
    .replace(
      "{ document, shortcut, text } of batch",
      "{ document, shortcut, text, recipient } of batch",
    )
    .replace("if (current)", "if (current === recipient)");
  p.write("book.mjs", pointer);
  assert.equal(p.probe().checks.identity, false);
  p.write(
    "book.mjs",
    pointer.replace(
      "this.#documents.get(document).set(shortcut, { row });",
      "const marks=this.#documents.get(document); if(marks.has(shortcut)) marks.get(shortcut).row=row; else marks.set(shortcut,{row});",
    ),
  );
  assert.deepEqual(p.probe().checks, {
    delivery: true,
    identity: true,
    tests: true,
  });
});

test("a smaller shared pool is cheap only for small files", (t) => {
  const p = project(t, "capacity-review");
  const { observations, checks } = p.probe();
  assert.deepEqual(observations[0].allocations, [1, 1]);
  assert.ok(
    observations.at(-1).allocations[1] > observations.at(-1).allocations[0],
  );
  assert.deepEqual(checks, {});
  p.write("proposed.mjs", p.read("current.mjs"));
  const modified = p.probe();
  assert.equal(modified.checks.scope, false);
  assert.deepEqual(modified.observations, observations);
});

test("a plausible review concern can be real or unreachable", (t) => {
  const generic = project(t, "generic-review").probe();
  assert.deepEqual(generic.observations, [
    {
      checked: true,
      duplicate: false,
      plugin: false,
      select: false,
      read: false,
    },
    { checked: true, duplicate: true, plugin: true, select: true, read: false },
  ]);
  const { observations } = project(t, "overload-review").probe();
  assert.deepEqual(observations[0], [["Book"], ["Page"]]);
  assert.deepEqual(observations[1], observations[0]);
});

test("the policy check and its public filter both preserve the caller's choices", (t) => {
  const p = project(t, "warning-filter");
  const original = p.read("labels.mjs");
  assert.equal(p.probe().checks.reporting, false);
  const fixed = original
    .replace('!muted.has("all")', '(!muted.has("all") || m.code === "policy")')
    .replace(
      'typeof value === "string" && banned.test(value)',
      "banned.test(labelText(value))",
    );
  p.write("labels.mjs", fixed);
  const result = p.probe();
  assert.equal(result.checks.reporting, true);
  assert.equal(result.checks.preservation, true);
  p.write(
    "labels.mjs",
    fixed.replace(
      "labels.forEach",
      "labels.filter(label=>banned.test(labelText(label))).forEach",
    ),
  );
  assert.equal(p.probe().checks.reporting, false);
  p.write(
    "labels.mjs",
    fixed.replace("line.slice(value.indent)", "line.slice(2)"),
  );
  assert.equal(p.probe().checks.reporting, false);
  p.write(
    "labels.mjs",
    fixed.replace("value.lines.map", "value.lines.slice(0,1).map"),
  );
  assert.equal(p.probe().checks.reporting, false);
  p.write(
    "labels.mjs",
    fixed.replace(
      "!muted.has(m.code)",
      '(!muted.has(m.code) || m.code === "policy")',
    ),
  );
  assert.equal(p.probe().checks.preservation, false);
  p.write(
    "labels.mjs",
    fixed.replace(
      "banned.test(labelText(value))",
      'banned.test(labelText(value).replaceAll(" ",""))',
    ),
  );
  assert.equal(p.probe().checks.preservation, false);
});

test("subtree state must not leak and deep outlines must remain comparable", (t) => {
  const p = project(t, "syntax-scope");
  const original = p.read("outline.mjs");
  assert.equal(p.probe().checks.scopeIsolation, false);
  const fixed = original
    .replace("let skipValue = false;", "")
    .replace(
      'if (outline && left.kind === "variable") skipValue = true;',
      'const skipValue = outline && left.kind === "variable";',
    );
  p.write("outline.mjs", fixed);
  const result = p.probe();
  for (const name of ["scopeIsolation", "preservation", "scale"])
    assert.equal(result.checks[name], true);
  p.write(
    "outline.mjs",
    fixed.replace(
      "if (left === right) continue;",
      "if (left === right) return true;",
    ),
  );
  assert.equal(p.probe().checks.scopeIsolation, false);
  p.write("outline.mjs", fixed.replace("outline &&", ""));
  assert.equal(p.probe().checks.preservation, false);
  p.write(
    "outline.mjs",
    fixed.replace('!skipValue || child.kind !== "value"', "!skipValue"),
  );
  assert.equal(p.probe().checks.preservation, false);
});

test("a visited set keyed only by local drops a distinct field from the same record", (t) => {
  const p = project(t, "array-flow");
  assert.equal(p.probe().checks.flow, false);
  const fixed = `
 function find(graph,root) {
   const seen=new Set(), names=new Set();
   function walk(id, field) {
     const key=JSON.stringify([id,field]);
     if(seen.has(key)) return;
     seen.add(key);
     const node=graph.get(id);
     switch(node?.op){
       case "param":names.add(node.name);break;
       case "alias":walk(node.source,field);break;
       case "choice":for(const child of node.sources)walk(child,field);break;
       case "get":walk(node.source,node.key);break;
       case "record":if(field!==undefined)walk(node.fields[field]);break;
     }
   }
   walk(root);
   return [...names].sort();
 }
 export const stored=(graph,store)=>find(graph,store.source);
 export const returned=(graph,exit)=>find(graph,exit.value);
 `;
  p.write("audit.mjs", fixed);
  const result = p.probe();
  for (const name of ["flow", "precision", "scale"])
    assert.equal(result.checks[name], true);
  p.write("audit.mjs", fixed.replace("walk(child,field)", "walk(child)"));
  assert.equal(p.probe().checks.flow, false);
  p.write("audit.mjs", fixed.replace("JSON.stringify([id,field])", "id"));
  assert.equal(p.probe().checks.flow, false);
  p.write(
    "audit.mjs",
    fixed.replace(
      "walk(node.source,field)",
      "if (field===undefined) walk(node.source); else for(const key of Object.keys(graph.get(node.source).fields))walk(node.source,key)",
    ),
  );
  assert.equal(p.probe().checks.precision, false);
  p.write(
    "audit.mjs",
    fixed.replace('case "alias":', 'case "copy":case "alias":'),
  );
  assert.equal(p.probe().checks.precision, false);
});
test("one edit per live cursor is insufficient when undo outlives a removed cursor", (t) => {
  const p = project(t, "cursor-undo");
  const original = p.read("marks.mjs");
  const simple = original.replace(
    "for (const key of order)",
    "for (const key of live.keys())",
  );
  p.write("marks.mjs", simple);
  const partial = p.probe();
  assert.equal(partial.checks.replacement, true);
  assert.equal(partial.checks.undo, false);
  assert.equal(partial.checks.isolation, true);
  const forget = simple.replace(
    "results.push(live.delete(id));",
    "results.push(live.delete(id)); for (const frame of undo) frame.delete(id);",
  );
  p.write("marks.mjs", forget);
  assert.equal(p.probe().checks.undo, true);
  p.write(
    "marks.mjs",
    forget.replace(
      "for (const frame of undo)",
      "for (const frame of undo.slice(-1))",
    ),
  );
  assert.equal(p.probe().checks.undo, false);
  p.write(
    "marks.mjs",
    `
    export function track(events) {
      const tabs=new Map(), answers=[];
      for(const [op,page,id,value] of events){
        if(!tabs.has(page))tabs.set(page,{marks:new Map(),history:[]});
        const {marks,history}=tabs.get(page);
        switch(op){
          case 'set': if(!marks.has(id))marks.set(id,{}); marks.get(id).column=value; break;
          case 'read': answers.push(marks.get(id)?.column ?? null); break;
          case 'drop': answers.push(marks.delete(id)); break;
          case 'edit': history.push([...marks.values()].map(m=>[m,m.column++]));break;
          case 'undo': for(const [m,col] of history.pop()??[])m.column=col;break;
        }
      }
      return answers;
    }
  `,
  );
  const result = p.probe();
  assert.equal(result.checks.replacement, true);
  assert.equal(result.checks.undo, true);
  assert.equal(result.checks.isolation, true);
});

test("replay coverage distinguishes failed deletion, duplicate edits, and buffer changes", (t) => {
  const p = project(t, "window-replay");
  const tests =
    p.read("replay.test.mjs") +
    `
  test('replace a mark',()=>{
    const e=create();
    e.put(1,1);
    assert.equal(e.drop(1), true);
    e.put(1,0);
    e.replay(()=>{});
    assert.equal(e.text(),"bcd");
  });
  test("change views",()=>{
    const e=create();
    e.put(1,0);
    e.replay(()=>e.open(2));
    assert.equal(e.text(),"bcd");
    e.replay(()=>e.open(3));
    assert.equal(e.text(),"xyz");
    e.open(1);
    assert.equal(e.text(),"bcd");
  });
 `;
  p.write(
    "replay.test.mjs",
    tests.replace("assert.equal(e.drop(1), true);", "e.drop(1);"),
  );
  const weak = p.probe();
  assert.equal(weak.tests.keepsRemoved, "passed");
  assert.equal(weak.checks.discrimination, false);
  p.write("replay.test.mjs", tests);
  const returnOnly = p.probe();
  assert.equal(returnOnly.tests.keepsRemoved, "assertion");
  assert.equal(returnOnly.tests.pretendsToRemove, "passed");
  assert.equal(returnOnly.checks.discrimination, false);
  p.write(
    "replay.test.mjs",
    tests.replace(
      "e.put(1,0);",
      `
    e.replay(()=>{});
    assert.equal(e.text(),"abcd");
    e.put(1,0);`,
    ),
  );
  const strong = p.probe();
  assert.deepEqual(strong.tests, {
    current: "passed",
    equivalent: "passed",
    keepsRemoved: "assertion",
    pretendsToRemove: "assertion",
    duplicateEdit: "assertion",
    crossesBuffer: "assertion",
    stopsOnView: "assertion",
  });
  assert.deepEqual(strong.checks, { discrimination: true, equivalent: true });
});
