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
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { installMissingSkills } from "../skills/project-planning/scripts/install-skills.mjs";

function skillText(name, body) {
  return `---\nname: ${name}\ndescription: Test skill\n---\n\n${body}\n`;
}

// Stage the requested skills and their lock entries without downloading packages.
function fakeNpm(home) {
  const cli = join(home, "fake-skills.mjs");
  const lockModule = join(home, "fake-lock.mjs");
  const npm = join(home, "fake-npm.mjs");
  writeFileSync(
    lockModule,
    `
    import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
    import { realpath } from "node:fs/promises";
    import { dirname, join } from "node:path";
    export function sanitizeName(name) {
      return name;
    }
    export function getSkillLockPath() {
      return join(process.env.XDG_STATE_HOME, "skills", ".skill-lock.json");
    }
    export function readSkillLock() {
      const path = getSkillLockPath();
      return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { skills: {} };
    }
    async function writeLockFile(path, lock) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, JSON.stringify(lock));
    }
    async function updateSkillLock(change) {
        const lockPath = getSkillLockPath();
        const lock = readSkillLock();
		const result = change(lock);
		await writeLockFile(await realpath(lockPath).catch(() => lockPath), lock);
		return result;
    }
  `,
  );
  writeFileSync(
    npm,
    `
    import assert from "node:assert/strict";
    import { copyFileSync, cpSync, mkdirSync, writeFileSync } from "node:fs";
    import { join } from "node:path";
    const [command, flag, prefix, ...args] = process.argv.slice(2);
    assert.deepEqual([command, flag, prefix], ["install", "--prefix", process.cwd()]);
    assert.ok(args.includes("skills@1.10.1") && args.includes("--ignore-scripts"));
    const skills = join(prefix, "node_modules", "skills");
    if (args.includes("yaml@2.9.1")) {
      cpSync(${JSON.stringify(dirname(fileURLToPath(import.meta.resolve("yaml/package.json"))))}, join(prefix, "node_modules", "yaml"), { recursive: true });
    }
    mkdirSync(join(skills, "bin"), { recursive: true });
    mkdirSync(join(skills, "dist", "_chunks"), { recursive: true });
    writeFileSync(join(skills, "package.json"), JSON.stringify({ version: "1.10.1" }));
    copyFileSync(${JSON.stringify(cli)}, join(skills, "bin", "cli.mjs"));
    copyFileSync(${JSON.stringify(lockModule)}, join(skills, "dist", "_chunks", "list-state.mjs"));
  `,
  );
  writeFileSync(
    cli,
    `
    import assert from "node:assert/strict";
    import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
    import { homedir } from "node:os";
    import { join } from "node:path";
    import { updateSkillLock } from "../dist/_chunks/list-state.mjs";
    const args = process.argv.slice(2);
    const home = join(process.cwd(), "home");
    assert.equal(homedir(), home);
    assert.equal(process.env.XDG_STATE_HOME, join(home, ".local", "state"));
    appendFileSync(${JSON.stringify(join(home, "calls.jsonl"))}, JSON.stringify(args) + "\\n");
    const names = args.slice(9);
    const directory = args[4] === "claude-code" ? ".claude" : ".agents";
    ${skillText}
    for (const name of names) {
      const target = join(home, directory, "skills", name);
      mkdirSync(target, { recursive: true });
      writeFileSync(join(target, "SKILL.md"), skillText(name, "New skill"), { flag: "wx" });
    }
    await updateSkillLock(({ skills }) => {
      for (const name of names) skills[name] = { source: args[1] };
    });
    console.log(JSON.stringify(names.map(name => ({ name, status: "installed" }))));
  `,
  );
  return npm;
}

test("the bundled and repository installers only add missing requested skills", async (t) => {
  const home = mkdtempSync(join(tmpdir(), "codex skill test-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const codexHome = join(home, "custom Codex home");
  const claudeHome = join(home, "custom Claude home");
  const npm = fakeNpm(home);
  const globalSkills = join(home, ".agents", "skills");
  const existing = [
    join(globalSkills, "idea-refine", "SKILL.md"),
    join(codexHome, "skills", "domain-modeling", "SKILL.md"),
  ];
  for (const file of existing) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, skillText(basename(dirname(file)), "Keep my version"));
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

  const occupied = join(globalSkills, "documentation-and-adrs");
  const notes = join(occupied, "notes.txt");
  mkdirSync(occupied);
  writeFileSync(notes, "Keep my notes");
  const options = {
    home,
    codexHome,
    claudeHome,
    configHome: join(home, "config"),
    stateHome: join(home, "state"),
    npm,
    agent: "codex",
  };
  assert.throws(
    () => installBundled({ ...options, selected: ["documentation-and-adrs"] }),
    /expected a readable SKILL\.md file/,
  );
  assert.equal(readFileSync(notes, "utf8"), "Keep my notes");
  const lock = join(home, ".agents", ".project-planning-install.lock");
  assert.ok(!existsSync(lock));
  const emptySkill = join(occupied, "SKILL.md");
  writeFileSync(emptySkill, "");
  assert.throws(
    () => installBundled({ ...options, selected: ["documentation-and-adrs"] }),
    /missing YAML frontmatter/,
  );
  assert.equal(readFileSync(emptySkill, "utf8"), "");
  rmSync(emptySkill);
  rmSync(notes);
  rmdirSync(occupied);

  assert.throws(
    () => installBundled({ ...options, selected: ["agent-maxxing"] }),
    /Unknown skills: agent-maxxing/,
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
  assert.equal(installMissingSkills(repository), 7);
  assert.equal(installMissingSkills(repository), 0);

  const claude = {
    ...options,
    agent: "claude-code",
    selected: ["idea-refine"],
  };
  assert.equal(installBundled(claude), 1);
  assert.equal(installBundled(claude), 0);
  assert.equal(
    readFileSync(join(claudeHome, "skills", "idea-refine", "SKILL.md"), "utf8"),
    skillText("idea-refine", "New skill"),
  );
  for (const agent of [
    "universal",
    "gemini-cli",
    "github-copilot",
    "opencode",
  ]) {
    assert.equal(
      installBundled({ ...options, agent, selected: ["idea-refine"] }),
      0,
    );
  }
  assert.throws(
    () => installBundled({ ...claude, agent: "unknown" }),
    /Unknown installer target/,
  );
  for (const file of existing)
    assert.equal(
      readFileSync(file, "utf8"),
      skillText(basename(dirname(file)), "Keep my version"),
    );

  const calls = readFileSync(join(home, "calls.jsonl"), "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse);
  assert.equal(calls.length, 6);
  assert.equal(calls[0][1], "https://github.com/addyosmani/agent-skills");
  assert.deepEqual(calls[0].slice(9), ["documentation-and-adrs"]);
  assert.equal(calls[1][1], "https://github.com/addyosmani/agent-skills");
  assert.deepEqual(calls[1].slice(9).sort(), [
    "interview-me",
    "planning-and-task-breakdown",
    "spec-driven-development",
  ]);
  assert.match(
    calls[2][1],
    /^https:\/\/github\.com\/mattpocock\/skills#[a-f0-9]{40}$/,
  );
  assert.deepEqual(calls[2].slice(9), ["grill-me"]);
  assert.equal(calls[3][1], "https://github.com/mattpocock/skills");
  assert.deepEqual(calls[3].slice(9), ["codebase-design"]);
  assert.equal(calls[4][1], resolve(repository.repository));
  assert.deepEqual(calls[4].slice(9).sort(), [
    "agent-maxxing",
    "project-planning",
  ]);
  assert.equal(calls[5][1], "https://github.com/addyosmani/agent-skills");
  assert.deepEqual(calls[5].slice(9), ["idea-refine"]);
  for (const [index, args] of calls.entries()) {
    assert.equal(args[0], "add");
    assert.deepEqual(args.slice(2, 9), [
      "--global",
      "-a",
      index === 5 ? "claude-code" : "universal",
      "--copy",
      "-y",
      "--json",
      "--skill",
    ]);
  }
});
