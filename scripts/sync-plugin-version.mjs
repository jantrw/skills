import { readFileSync, writeFileSync } from "node:fs";
import pkg from "../package.json" with { type: "json" };

for (const path of [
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
  writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
}
