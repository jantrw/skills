import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import pkg from "../package.json" with { type: "json" };

for (const path of [
  "plugin.json",
  ".claude-plugin/plugin.json",
  ".codex-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
]) {
  const file = new URL(`../${path}`, import.meta.url);
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  const plugin = manifest.plugins
    ? manifest.plugins.find(({ name }) => name === pkg.name)
    : manifest;
  plugin.version = pkg.version;
  const json = JSON.stringify(manifest, null, 2);
  writeFileSync(file, await format(json, { parser: "json" }));
}
