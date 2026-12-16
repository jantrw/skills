import { writeFileSync } from "node:fs";
import plugin from "../.claude-plugin/plugin.json" with { type: "json" };
import pkg from "../package.json" with { type: "json" };

plugin.version = pkg.version;
writeFileSync(
  new URL("../.claude-plugin/plugin.json", import.meta.url),
  JSON.stringify(plugin, null, 2) + "\n",
);
