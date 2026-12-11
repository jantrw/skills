import { globSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";
import {
  isSkillName,
  maxSkillNameLength,
} from "../skills/project-planning/scripts/skill-name.mjs";

export function frontmatterError(markdown, directoryName) {
  const block = /^---\r?\n([\s\S]*?)^---[ \t]*\r?$/m.exec(markdown);
  if (block?.index !== 0) return "missing YAML frontmatter";

  const document = parseDocument(block[1]);
  if (document.errors.length) return document.errors[0].message;

  for (const key of ["name", "description"]) {
    const value = document.get(key);
    if (typeof value !== "string" || value.trim() === "") {
      return `expected a non-empty string for ${key}`;
    }
  }
  const name = document.get("name");
  if (!isSkillName(name)) {
    return `invalid skill name ${JSON.stringify(name)}. Use lowercase letters and digits, with single hyphens between segments (for example, release-notes). Use at most ${maxSkillNameLength} characters.`;
  }
  if (directoryName !== undefined && name !== directoryName) {
    return `expected name "${directoryName}" to match the containing directory`;
  }
}

if (import.meta.main) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const files = globSync("**/SKILL.md", {
    cwd: root,
    exclude: [".git", "node_modules"],
  });

  if (files.length === 0) {
    console.error("No SKILL.md files found.");
    process.exitCode = 1;
  } else {
    for (const file of files) {
      const path = join(root, file);
      const error = frontmatterError(
        readFileSync(path, "utf8"),
        basename(dirname(path)),
      );
      if (error) {
        console.error(`${file}: ${error}`);
        process.exitCode = 1;
      }
    }
    if (!process.exitCode) console.log("All SKILL.md frontmatter is valid.");
  }
}
