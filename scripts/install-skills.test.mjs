import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { installMissingSkills } from "../skills/project-planning/scripts/install-skills.mjs";

test("the bundled and repository installers only add missing requested skills", async (t) => {
  const home = mkdtempSync(join(tmpdir(), "codex skill test-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const codexHome = join(home, "custom Codex home");
  const npm = join(home, "fake-npm.mjs");
  const globalSkills = join(home, ".agents", "skills");
  const existing = [
    join(globalSkills, "idea-refine", "SKILL.md"),
    join(codexHome, "skills", "domain-modeling", "SKILL.md"),
  ];
  for (const file of existing) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "Keep my version");
  }
  const installedSkill = join(home, "installed project-planning");
  cpSync(
    new URL("../skills/project-planning/", import.meta.url),
    installedSkill,
    {
      recursive: true,
    },
  );
  const { installMissingSkills: installBundled } = await import(
    pathToFileURL(join(installedSkill, "scripts", "install-skills.mjs"))
  );

  writeFileSync(
    npm,
    `
    import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
    import { dirname, join } from "node:path";
    const home = dirname(import.meta.filename);
    const args = process.argv.slice(2);
    appendFileSync(join(home, "calls.jsonl"), JSON.stringify(args) + "\\n");
    for (const name of args.slice(args.indexOf("--skill") + 1)) {
      const target = join(home, ".agents", "skills", name);
      mkdirSync(target, { recursive: true });
      writeFileSync(join(target, "SKILL.md"), "New skill", { flag: "wx" });
    }
  `,
  );

  const occupied = join(globalSkills, "documentation-and-adrs");
  const notes = join(occupied, "notes.txt");
  mkdirSync(occupied);
  writeFileSync(notes, "Keep my notes");
  const options = { home, codexHome, npm };
  assert.throws(
    () => installBundled({ ...options, selected: ["documentation-and-adrs"] }),
    /already exists without a nonempty SKILL\.md/,
  );
  assert.equal(readFileSync(notes, "utf8"), "Keep my notes");
  const lock = join(home, ".agents", ".project-planning-install.lock");
  assert.ok(!existsSync(lock));
  const emptySkill = join(occupied, "SKILL.md");
  writeFileSync(emptySkill, "");
  assert.throws(
    () => installBundled({ ...options, selected: ["documentation-and-adrs"] }),
    /already exists without a nonempty SKILL\.md/,
  );
  assert.equal(readFileSync(emptySkill, "utf8"), "");
  rmSync(emptySkill);
  rmSync(notes);
  rmdirSync(occupied);

  assert.throws(
    () => installBundled({ ...options, selected: ["retro-loop"] }),
    /Unknown skills: retro-loop/,
  );
  assert.throws(() => installBundled(options), /Specify the missing/);
  const approved = {
    ...options,
    selected: ["documentation-and-adrs", "idea-refine"],
  };
  mkdirSync(lock);
  assert.throws(() => installBundled(approved), /Installation is locked/);
  assert.ok(existsSync(lock));
  rmdirSync(lock);
  assert.equal(installBundled(approved), 1);
  mkdirSync(lock);
  assert.throws(() => installBundled(approved), /Installation is locked/);
  rmdirSync(lock);
  assert.equal(installBundled(approved), 0);

  const repository = {
    ...options,
    repository: fileURLToPath(new URL("../", import.meta.url)),
  };
  assert.ok(installMissingSkills(repository) >= 6);
  assert.equal(installMissingSkills(repository), 0);
  for (const file of existing)
    assert.equal(readFileSync(file, "utf8"), "Keep my version");

  const calls = readFileSync(join(home, "calls.jsonl"), "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse);
  assert.equal(calls.length, 5);
  assert.equal(calls[0][5], "addyosmani/agent-skills");
  assert.deepEqual(calls[0].slice(11), ["documentation-and-adrs"]);
  assert.equal(calls[1][5], "addyosmani/agent-skills");
  assert.deepEqual(calls[1].slice(11).sort(), [
    "planning-and-task-breakdown",
    "spec-driven-development",
  ]);
  assert.match(calls[2][5], /^mattpocock\/skills#[a-f0-9]{40}$/);
  assert.deepEqual(calls[2].slice(11), ["grill-me"]);
  assert.equal(calls[3][5], "mattpocock/skills");
  assert.deepEqual(calls[3].slice(11), ["codebase-design"]);
  assert.equal(calls[4][5], ".");
  const localNames = calls[4].slice(11);
  assert.ok(
    localNames.includes("project-planning") &&
      localNames.includes("retro-loop"),
  );
  for (const args of calls) {
    assert.deepEqual(args.slice(0, 5), [
      "exec",
      "--yes",
      "--",
      "skills@latest",
      "add",
    ]);
    assert.deepEqual(args.slice(6, 11), ["-g", "-a", "codex", "-y", "--skill"]);
  }
});
