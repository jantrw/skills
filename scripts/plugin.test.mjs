import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { frontmatterError } from "./check-frontmatter.mjs";
import marketplace from "../.claude-plugin/marketplace.json" with { type: "json" };
import plugin from "../.claude-plugin/plugin.json" with { type: "json" };
import codex from "../.codex-plugin/plugin.json" with { type: "json" };
import pkg from "../package.json" with { type: "json" };
import agentPlugin from "../plugin.json" with { type: "json" };

test("the marketplace points to the repository plugin at the package version", () => {
  assert.equal(marketplace.name, "jantrw");
  assert.equal(marketplace.plugins[0].source, "./");
  for (const manifest of [marketplace.plugins[0], plugin, codex, agentPlugin]) {
    assert.equal(manifest.name, pkg.name);
    assert.equal(manifest.version, pkg.version);
  }
});

test("Claude and Codex share the plugin icon", () => {
  assert.equal(plugin.icon, "./assets/icon.png");
  assert.equal(codex.interface.logo, plugin.icon);
  assert.equal(codex.interface.composerIcon, plugin.icon);
  assert.ok(statSync(new URL(`../${plugin.icon}`, import.meta.url)).isFile());
});

const skills = new URL("../skills/", import.meta.url);

test("the public skill names resolve to installable packages", () => {
  const names = readdirSync(skills, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(names, [
    "agent-maxxing",
    "implement",
    "project-planning",
    "review",
  ]);
  for (const name of names) {
    const entry = readFileSync(new URL(`${name}/SKILL.md`, skills), "utf8");
    assert.equal(frontmatterError(entry, name), undefined);
  }
});

test("standalone skills ship their linked guides", () => {
  for (const [name, guide] of [
    ["agent-maxxing", "eval.md"],
    ["review", "probes.md"],
  ]) {
    const root = new URL(`${name}/`, skills);
    const entry = readFileSync(new URL("SKILL.md", root), "utf8");
    const path = `references/${guide}`;
    assert.ok(entry.includes(`](${path})`), path);
    assert.ok(readFileSync(new URL(path, root), "utf8").trim(), path);
  }
});
