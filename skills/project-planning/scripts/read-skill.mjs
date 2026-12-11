import { lstatSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseDocument } from "yaml";

export function readSkill(directory, name) {
  const target = join(directory, name);
  const invalid = (reason) =>
    new Error(
      `Cannot load ${name} at ${target}. Repair or move this entry before retrying (${reason}).`,
    );
  let markdown;
  try {
    if (!lstatSync(target, { throwIfNoEntry: false })) return;
    const file = join(target, "SKILL.md");
    if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
      throw new Error("expected a readable SKILL.md file");
    }
    markdown = readFileSync(file, "utf8");
  } catch (error) {
    throw invalid(error.message);
  }

  const frontmatter =
    /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(
      markdown,
    );
  if (!frontmatter) throw invalid("missing YAML frontmatter");

  const metadata = parseDocument(frontmatter[1]);
  if (metadata.errors.length) throw invalid(metadata.errors[0].message);
  if (metadata.get("name") !== name) throw invalid(`expected name "${name}"`);
  const description = metadata.get("description");
  if (typeof description !== "string" || !description.trim()) {
    throw invalid("expected a non-empty description");
  }
  return frontmatter[2];
}

export function readInstalledSkill(directories, name) {
  return directories
    .map((directory) => readSkill(directory, name))
    .find((body) => body !== undefined);
}

function forwardsToGrilling(body = "") {
  // ponytail: match forwarding instructions in known shims, not incidental mentions of grilling.
  const directive =
    /(?:^|[.!?][ \t]+)[ \t]*(?:[-*][ \t]+)?\**(?:use|load|read(?: and follow)?|invoke|follow|run|call|delegate (?:this|the) interview to|this skill (?:has )?(?:moved|redirects) to)[ \t]+(?:the[ \t]+)?/gi;
  const target =
    /^\**(?:\x60[/$]?grilling\x60|[/$]?grilling|\[\x60?[/$]?grilling\x60?(?:[ \t]+skill)?\]\([^()]+\))\**(?:[ \t]+skill)?(?:[ \t]+instead)?\**(?=[.!?](?:[ \t]|$)|[ \t]*$)/i;
  let fence;
  for (const line of body.split(/\r?\n/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (
        marker?.[1][0] === fence[0] &&
        marker[1].length >= fence.length &&
        !marker[2].trim()
      ) {
        fence = undefined;
      }
      continue;
    }
    if (marker) {
      fence = marker[1];
      continue;
    }
    if (line.trim() === 'Call the Skill tool with "grilling".') return true;
    if (
      [...line.matchAll(directive)].some(({ 0: text, index }) =>
        target.test(line.slice(index + text.length)),
      )
    ) {
      return true;
    }
  }
  return false;
}

export function needsGrilling(directories, body) {
  return (
    forwardsToGrilling(body) &&
    readInstalledSkill(directories, "grilling") === undefined
  );
}

export function requireGrilling() {
  throw new Error(
    "The installed grill-me forwards to grilling. Explicitly include grilling in the skills to install.",
  );
}
