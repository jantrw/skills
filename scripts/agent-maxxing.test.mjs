import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("agent-maxxing ships its linked evaluation playbook", () => {
  const root = new URL("../skills/agent-maxxing/", import.meta.url);
  const entry = readFileSync(new URL("SKILL.md", root), "utf8");
  const path = "references/eval.md";
  assert.ok(entry.includes(`](${path})`), path);
  assert.ok(readFileSync(new URL(path, root), "utf8").trim(), path);
});
