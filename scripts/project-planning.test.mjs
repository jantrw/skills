import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const skill = new URL("../skills/project-planning/", import.meta.url);

test("planning links to all three bundled guides", () => {
  const entry = readFileSync(new URL("SKILL.md", skill), "utf8");
  for (const name of ["specification", "planning", "plan-review"]) {
    const path = `references/${name}.md`;
    assert.ok(entry.includes(`](${path})`), path);
    assert.ok(readFileSync(new URL(path, skill), "utf8").trim(), path);
  }
});

test("planning ships the contributors' MIT notices", () => {
  const notice = readFileSync(new URL("NOTICE.md", skill), "utf8");
  const license = readFileSync(new URL("../LICENSE", import.meta.url), "utf8");
  const combined = license.replace(
    "Copyright (c) 2026 Jan Trautwein",
    `Copyright (c) 2026 Jan Trautwein
Copyright (c) 2025 Addy Osmani
Copyright (c) 2026 Matt Pocock`,
  );
  assert.ok(notice.includes(combined));
});
