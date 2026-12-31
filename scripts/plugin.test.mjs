import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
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

test("the public skill names resolve to installable packages", () => {
  for (const name of [
    "project-planning",
    "implement",
    "review",
    "agent-maxxing",
  ]) {
    const entry = new URL(`../skills/${name}/SKILL.md`, import.meta.url);
    assert.equal(
      frontmatterError(readFileSync(entry, "utf8"), name),
      undefined,
    );
  }
});
