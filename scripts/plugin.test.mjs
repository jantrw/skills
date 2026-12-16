import assert from "node:assert/strict";
import { test } from "node:test";
import marketplace from "../.claude-plugin/marketplace.json" with { type: "json" };
import plugin from "../.claude-plugin/plugin.json" with { type: "json" };
import pkg from "../package.json" with { type: "json" };

test("the marketplace points to the repository plugin at the package version", () => {
  assert.equal(marketplace.name, "jantrw");
  assert.equal(marketplace.plugins[0].source, "./");
  assert.equal(marketplace.plugins[0].name, plugin.name);
  assert.equal(plugin.name, pkg.name);
  assert.equal(plugin.version, pkg.version);
});
