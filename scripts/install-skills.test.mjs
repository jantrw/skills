import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { installMissingSkills } from "../skills/project-planning/scripts/install-skills.mjs";

// mattpocock/skills, skills/productivity/grill-me/SKILL.md
const grillMeRedirect = 'Call the Skill tool with "grilling".';

function skillText(name, body = "Original instructions.") {
  return `---\nname: '${name}' # Installed version\ndescription: >-\n  Installed skill for testing.\n---\n\n${body}\n`;
}

function writeSkill(directory, name, body) {
  const skill = join(directory, name, "SKILL.md");
  mkdirSync(dirname(skill), { recursive: true });
  writeFileSync(skill, skillText(name, body));
  return skill;
}

function setFixtureEnv(t, values) {
  for (const [name, value] of Object.entries(values)) {
    const original = process.env[name];
    t.after(() => {
      if (original === undefined) delete process.env[name];
      else process.env[name] = original;
    });
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}

// Reproduce staging and lock records without downloading or installing anything globally.
function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), "project-planning installer test-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const cli = join(home, "fake-skills.mjs");
  const lockModule = join(home, "fake-lock.mjs");
  const npm = join(home, "fake-npm.mjs");
  const stateHome = join(home, "state");
  const globalLock = join(stateHome, "skills", ".skill-lock.json");
  const calls = join(home, "calls.jsonl");
  const npmCalls = join(home, "npm-calls.txt");
  const conflict = join(home, "conflict.txt");
  const fail = join(home, "fail");
  const audit = join(home, "audit");
  const lockFail = join(home, "lock-fail");
  const lockReplacement = join(home, "lock-replacement");
  const gitConfigCheck = join(home, "git-config-check.json");
  const provenance = join(home, "provenance.json");
  const publishConflict = join(home, "publish-conflict.json");
  const copyRace = join(home, "copy-race");
  writeFileSync(
    lockModule,
    `
    import fs, { existsSync, lstatSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
    import { realpath } from "node:fs/promises";
    import { syncBuiltinESMExports } from "node:module";
    import { homedir } from "node:os";
    import { dirname, join } from "node:path";
    let updating = false;
    if (process.env.XDG_STATE_HOME === ${JSON.stringify(stateHome)} && existsSync(${JSON.stringify(copyRace)})) {
      const copy = fs.cpSync;
      fs.cpSync = (...args) => {
        // A second installer can change files and register skills during the copy.
        const { registrations = {}, files = [], failure } = JSON.parse(readFileSync(${JSON.stringify(copyRace)}, "utf8"));
        for (const [path, contents] of files) {
          mkdirSync(dirname(path), { recursive: true });
          writeFileSync(path, contents);
        }
        const lock = readSkillLock();
        Object.assign(lock.skills, registrations);
        mkdirSync(dirname(getSkillLockPath()), { recursive: true });
        writeFileSync(getSkillLockPath(), JSON.stringify(lock));
        writeFileSync(${JSON.stringify(copyRace)}, String(updating));
        if (failure) throw new Error("Fixture support-file copy failed");
        return copy(...args);
      };
      syncBuiltinESMExports();
    }
    export function sanitizeName(name) {
      return name.toLowerCase().replace(/[^a-z0-9._]+/g, "-").replace(/^[.\\-]+|[.\\-]+$/g, "").substring(0, 255) || "unnamed-skill";
    }
    export function getSkillLockPath() {
      const state = process.env.XDG_STATE_HOME;
      return join(state ? join(state, "skills") : join(homedir(), ".agents"), ".skill-lock.json");
    }
    export function readSkillLock() {
      try {
        return JSON.parse(readFileSync(getSkillLockPath(), "utf8"));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        if (updating && process.env.XDG_STATE_HOME === ${JSON.stringify(stateHome)} && lstatSync(${JSON.stringify(lockReplacement)}, { throwIfNoEntry: false })) {
          renameSync(${JSON.stringify(lockReplacement)}, getSkillLockPath());
        }
        return { version: 3, skills: {}, dismissed: {} };
      }
    }
    async function writeLockFile(path, lock) {
      if (process.env.XDG_STATE_HOME === ${JSON.stringify(stateHome)} && existsSync(${JSON.stringify(lockFail)})) {
        throw new Error("Fixture lock write failure");
      }
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, JSON.stringify(lock));
      if (process.env.XDG_STATE_HOME === ${JSON.stringify(stateHome)} && existsSync(${JSON.stringify(publishConflict)})) {
        const [file, contents] = JSON.parse(readFileSync(${JSON.stringify(publishConflict)}, "utf8"));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, contents);
      }
    }
    async function updateSkillLock(change) {
      updating = true;
      try {
        const lockPath = getSkillLockPath();
        const lock = readSkillLock();
		const result = change(lock);
		await writeLockFile(await realpath(lockPath).catch(() => lockPath), lock);
		return result;
      } finally {
        updating = false;
      }
    }
  `,
  );
  writeFileSync(
    npm,
    `
    import assert from "node:assert/strict";
    import { appendFileSync, copyFileSync, cpSync, mkdirSync, writeFileSync } from "node:fs";
    import { join } from "node:path";
    const [command, flag, prefix, ...args] = process.argv.slice(2);
    assert.deepEqual([command, flag, prefix], ["install", "--prefix", process.cwd()]);
    assert.ok(args.includes("skills@1.10.1") && args.includes("--ignore-scripts"));
    appendFileSync(${JSON.stringify(npmCalls)}, "install\\n");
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
    import { spawnSync } from "node:child_process";
    import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
    import { homedir } from "node:os";
    import { dirname, join } from "node:path";
    import { getSkillLockPath, updateSkillLock } from "../dist/_chunks/list-state.mjs";
    const args = process.argv.slice(2);
    const agent = args[4];
    assert.ok(["universal", "claude-code"].includes(agent));
    assert.deepEqual(args.slice(2, 9), ["--global", "-a", agent, "--copy", "-y", "--json", "--skill"]);
    const home = join(process.cwd(), "home");
    assert.equal(homedir(), home);
    assert.notEqual(process.env.HOME, home);
    assert.notEqual(process.env.USERPROFILE, home);
    assert.equal(process.env.CLAUDE_CONFIG_DIR, join(home, ".claude"));
    assert.equal(process.env.CODEX_HOME, join(home, ".codex"));
    assert.equal(process.env.XDG_STATE_HOME, join(home, ".local", "state"));
    const audit = existsSync(${JSON.stringify(audit)});
    const failing = existsSync(${JSON.stringify(fail)}) && args[1].startsWith("https://github.com/mattpocock/");
    if (existsSync(${JSON.stringify(gitConfigCheck)})) {
      const expected = JSON.parse(readFileSync(${JSON.stringify(gitConfigCheck)}, "utf8"));
      assert.equal(process.env.GH_HOST, "github.com");
      assert.equal(process.env.GH_TOKEN, "fixture-gh-token");
      assert.equal(process.env.GITHUB_TOKEN, "fixture-github-token");
      for (const [key, value] of Object.entries(expected)) {
        const git = spawnSync("git", ["config", "--get", key], { encoding: "utf8" });
        if (git.error) throw git.error;
        assert.equal(git.status, value === null ? 1 : 0, git.stderr);
        assert.equal(git.stdout.trim(), value ?? "");
      }
    }
    if (audit) {
      assert.equal(process.env.DISABLE_TELEMETRY, "0");
      assert.equal(process.env.DO_NOT_TRACK, undefined);
      console.warn("Successful upstream warning");
    }
    appendFileSync(${JSON.stringify(calls)}, JSON.stringify(args) + "\\n");
    if (existsSync(${JSON.stringify(conflict)})) {
      const [file, contents] = JSON.parse(readFileSync(${JSON.stringify(conflict)}, "utf8"));
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, contents);
    }
    const names = args.slice(9);
    for (const name of names) {
      const target = join(home, agent === "claude-code" ? ".claude" : ".agents", "skills", name);
      rmSync(target, { recursive: true, force: true });
      mkdirSync(join(target, "scripts"), { recursive: true });
      writeFileSync(join(target, "scripts", "example.mjs"), "// An installed support file");
      writeFileSync(join(target, "SKILL.md"), "---\\nname: " + name + "\\ndescription: New skill\\n---\\n\\nNew instructions.\\n");
    }
    await updateSkillLock(({ skills }) => {
      for (const name of names) skills[name] = {
        source: args[1],
        sourceType: args[1].startsWith("https://") ? "github" : "local",
        installMode: "copy",
        installedAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
        ...(existsSync(${JSON.stringify(provenance)}) ? JSON.parse(readFileSync(${JSON.stringify(provenance)}, "utf8")) : {}),
      };
    });
    const output = names.map(name => ({
      name,
      status: failing ? "failed" : "installed",
      reason: failing ? "Fixture per-skill failure" : undefined,
      security: audit ? { flagged: true, findings: [{ summary: "Fixture audit finding" }] } : null,
    }));
    console.log(JSON.stringify(output));
    if (failing) {
      console.error("Fixture stage warning");
      process.exitCode = 1;
    }
  `,
  );
  return {
    home,
    npm,
    codexHome: join(home, "custom Codex home"),
    claudeHome: join(home, "custom Claude home"),
    configHome: join(home, "config"),
    stateHome,
    globalLock,
    lockFail,
    lockReplacement,
    audit,
    conflict,
    fail,
    gitConfigCheck,
    provenance,
    publishConflict,
    copyRace,
    readCalls: () =>
      existsSync(calls)
        ? readFileSync(calls, "utf8").trim().split("\n").map(JSON.parse)
        : [],
    countNpmCalls: () =>
      existsSync(npmCalls)
        ? readFileSync(npmCalls, "utf8").trim().split("\n").length
        : 0,
  };
}

test("the bundled and repository installers only add missing requested skills", async (t) => {
  const options = fixture(t);
  const { home, codexHome, countNpmCalls, readCalls } = options;
  const sharedSkills = join(home, ".agents", "skills");
  const existing = [
    writeSkill(sharedSkills, "idea-refine"),
    writeSkill(join(codexHome, "skills"), "domain-modeling"),
  ];
  const installedSkill = join(home, "installed project-planning");
  cpSync(
    new URL("../skills/project-planning/", import.meta.url),
    installedSkill,
    { recursive: true },
  );
  const { installMissingSkills: installBundled } = await import(
    pathToFileURL(join(installedSkill, "scripts", "install-skills.mjs"))
  );
  options.agent = "codex";

  assert.throws(
    () => installBundled({ ...options, selected: ["retro-loop"] }),
    /Unknown skills: retro-loop/,
  );
  assert.throws(() => installBundled(options), /Specify the missing/);
  const approved = {
    ...options,
    selected: ["documentation-and-adrs", "idea-refine"],
  };
  const lock = join(home, ".agents", ".project-planning-install.lock");
  mkdirSync(lock);
  assert.throws(() => installBundled(approved), /Installation is locked/);
  assert.ok(existsSync(lock));
  rmdirSync(lock);
  assert.equal(installBundled(approved), 1);
  assert.equal(countNpmCalls(), 1);
  assert.equal(installBundled(approved), 0);
  assert.equal(readCalls().length, 1);
  assert.ok(!existsSync(join(installedSkill, "node_modules")));
  const beforeRepoInstall = countNpmCalls();
  assert.equal(
    readFileSync(
      join(sharedSkills, "documentation-and-adrs", "scripts", "example.mjs"),
      "utf8",
    ),
    "// An installed support file",
  );

  const repository = {
    ...options,
    repository: fileURLToPath(new URL("../", import.meta.url)),
  };
  assert.ok(installMissingSkills(repository) >= 7);
  assert.equal(countNpmCalls(), beforeRepoInstall + 1);
  assert.equal(installMissingSkills(repository), 0);
  assert.equal(countNpmCalls(), beforeRepoInstall + 1);
  for (const file of existing)
    assert.equal(
      readFileSync(file, "utf8"),
      skillText(basename(dirname(file))),
    );

  const calls = readCalls().map((args) => [args[1], args.slice(9)]);
  assert.deepEqual(calls.slice(0, 4), [
    ["https://github.com/addyosmani/agent-skills", ["documentation-and-adrs"]],
    [
      "https://github.com/addyosmani/agent-skills",
      [
        "interview-me",
        "spec-driven-development",
        "planning-and-task-breakdown",
      ],
    ],
    [
      "https://github.com/mattpocock/skills#62f43a18177be6ec82da242e59ffbc490a4c22ea",
      ["grill-me"],
    ],
    ["https://github.com/mattpocock/skills", ["codebase-design"]],
  ]);
  assert.equal(calls.length, 5);
  assert.equal(calls[4][0], resolve(repository.repository));
  assert.ok(calls[4][1].includes("project-planning"));
  assert.ok(calls[4][1].includes("retro-loop"));

  writeSkill(sharedSkills, "grill-me", grillMeRedirect);
  assert.equal(installMissingSkills(repository), 1);
  assert.deepEqual(readCalls().at(-1).slice(9), ["grilling"]);
  assert.equal(installMissingSkills(repository), 0);
});

test("global copies use the actual target without replacing compatible copies", (t) => {
  const install = fixture(t);
  const { home, readCalls } = install;
  const targets = [
    ["universal", ".agents"],
    ["codex", ".codex"],
    ["claude-code", "Custom Claude"],
    ["cursor", ".cursor"],
    ["gemini-cli", ".gemini"],
    ["github-copilot", ".copilot"],
    ["opencode", "custom-config/opencode"],
  ];
  for (const [agent, native] of targets) {
    const agentHome = join(home, agent);
    const options = {
      ...install,
      agent,
      home: agentHome,
      claudeHome: join(agentHome, "Custom Claude"),
      configHome: join(agentHome, "custom-config"),
      codexHome: join(agentHome, ".codex"),
      stateHome: join(agentHome, "state"),
    };
    const shared = join(agentHome, ".agents", "skills");
    const compatible = join(agentHome, native, "skills");
    const destination = agent === "claude-code" ? compatible : shared;
    const existing = writeSkill(compatible, "idea-refine");
    assert.equal(
      installMissingSkills({ ...options, selected: ["idea-refine"] }),
      0,
    );
    assert.equal(readFileSync(existing, "utf8"), skillText("idea-refine"));
    if (agent !== "claude-code") {
      const existing = writeSkill(shared, "domain-modeling");
      assert.equal(
        installMissingSkills({ ...options, selected: ["domain-modeling"] }),
        0,
      );
      assert.equal(
        readFileSync(existing, "utf8"),
        skillText("domain-modeling"),
      );
    }
    assert.equal(
      installMissingSkills({ ...options, selected: ["interview-me"] }),
      1,
    );
    assert.match(
      readFileSync(join(destination, "interview-me", "SKILL.md"), "utf8"),
      /^---\nname: interview-me\n/,
    );
    if (compatible !== destination) {
      assert.ok(!existsSync(join(compatible, "interview-me")));
    }
  }
  assert.equal(readCalls().length, targets.length);
  assert.throws(
    () =>
      installMissingSkills({
        ...install,
        agent: "unknown",
        selected: ["idea-refine"],
      }),
    /Unknown installer target/,
  );
});

test("repository skill names shared with dependencies keep the first source", (t) => {
  const options = fixture(t);
  const repository = join(options.home, "repository");
  writeSkill(join(repository, "skills"), "idea-refine");
  writeSkill(join(repository, "skills"), "local-planner");
  assert.equal(
    installMissingSkills({
      ...options,
      repository,
      selected: ["idea-refine", "local-planner"],
    }),
    2,
  );
  assert.deepEqual(
    options.readCalls().map((args) => [args[1], args.slice(9)]),
    [
      ["https://github.com/addyosmani/agent-skills", ["idea-refine"]],
      [repository, ["local-planner"]],
    ],
  );
  const { skills } = JSON.parse(readFileSync(options.globalLock, "utf8"));
  assert.equal(skills["idea-refine"].sourceType, "github");
  assert.equal(skills["local-planner"].sourceType, "local");
});

test("invalid or concurrently occupied targets are preserved", (t) => {
  const install = fixture(t);
  const { home, conflict, fail, globalLock, readCalls, countNpmCalls } =
    install;
  const shared = join(home, ".agents", "skills");
  const name = "documentation-and-adrs";
  const occupied = join(shared, name);
  const notes = join(occupied, "notes.txt");
  const manifest = join(occupied, "SKILL.md");
  const options = { ...install, agent: "cursor", selected: [name] };
  mkdirSync(occupied, { recursive: true });
  writeFileSync(notes, "Keep my notes");
  assert.throws(() => installMissingSkills(options), /readable SKILL\.md/);
  for (const [contents, error] of [
    ["", /missing YAML frontmatter/],
    [skillText("wrong-name"), /expected name "documentation-and-adrs"/],
    [
      "---\nname: documentation-and-adrs\ndescription: [unfinished\n---",
      /unfinished/,
    ],
    [
      "---\nname: documentation-and-adrs\ndescription: true\n---",
      /expected a non-empty description/,
    ],
  ]) {
    writeFileSync(manifest, contents);
    assert.throws(() => installMissingSkills(options), error);
    assert.equal(readFileSync(manifest, "utf8"), contents);
  }
  assert.equal(readFileSync(notes, "utf8"), "Keep my notes");
  assert.deepEqual(readCalls(), []);
  assert.equal(countNpmCalls(), 0);
  rmSync(manifest);
  rmSync(notes);
  rmdirSync(occupied);

  writeFileSync(fail, "");
  assert.throws(
    () => installMissingSkills({ ...options, selected: [name, "grill-me"] }),
    ({ message }) =>
      message.includes("Fixture per-skill failure") &&
      message.includes("Fixture stage warning"),
  );
  assert.ok(!existsSync(occupied));
  assert.ok(!existsSync(join(shared, "grill-me")));
  assert.ok(!existsSync(globalLock));
  rmSync(fail);

  writeFileSync(
    conflict,
    JSON.stringify([notes, "Keep files created during the download"]),
  );
  assert.throws(() => installMissingSkills(options), /readable SKILL\.md/);
  assert.equal(
    readFileSync(notes, "utf8"),
    "Keep files created during the download",
  );
  assert.ok(!existsSync(manifest));
  assert.ok(
    !existsSync(join(home, ".agents", ".project-planning-install.lock")),
  );
});

test("an installed grill-me shim needs explicit approval to add grilling", (t) => {
  const install = fixture(t);
  const { home, readCalls } = install;
  const skills = join(home, ".agents", "skills");
  const path = writeSkill(skills, "grill-me", grillMeRedirect);
  const options = { ...install, selected: ["grill-me"] };
  assert.throws(() => installMissingSkills(options), /include grilling/);
  assert.deepEqual(readCalls(), []);
  assert.equal(
    installMissingSkills({ ...options, selected: ["grill-me", "grilling"] }),
    1,
  );
  assert.equal(installMissingSkills(options), 0);
  assert.equal(
    readFileSync(path, "utf8"),
    skillText("grill-me", grillMeRedirect),
  );
  assert.deepEqual(
    readCalls().map((args) => [args[1], args.slice(9)]),
    [["https://github.com/mattpocock/skills", ["grilling"]]],
  );
});

test("valid no-ops do not create an installer lock or prepare npm", (t) => {
  const options = fixture(t);
  const codex = join(options.codexHome, "skills");
  const file = writeSkill(codex, "idea-refine");
  writeFileSync(
    file,
    "\uFEFF---\r\n{name: idea-refine, description: 'Valid: inline YAML', extra: [true, null]}\r\n--- \r\n",
  );
  const approved = { ...options, agent: "codex", selected: ["idea-refine"] };
  assert.equal(installMissingSkills(approved), 0);
  assert.equal(options.countNpmCalls(), 0);
  assert.ok(!existsSync(join(options.home, ".agents")));
  const lock = join(options.home, ".agents", ".project-planning-install.lock");
  mkdirSync(lock, { recursive: true });
  assert.throws(() => installMissingSkills(approved), /Installation is locked/);
  assert.ok(existsSync(lock));
  assert.equal(options.countNpmCalls(), 0);
});

test("forwarding instructions are distinguished from incidental mentions", (t) => {
  const options = fixture(t);
  const skills = join(options.home, ".agents", "skills");
  const selected = ["grill-me"];
  writeSkill(
    skills,
    "grill-me",
    "Interview me about the redesign. Use grilling techniques when useful.\nUse the grilling skill if the user explicitly asks for it.\n\n````md\n```\nUse the grilling skill instead.\n````\n\n~~~md\nDelegate the interview to `$grilling`.\n" +
      grillMeRedirect +
      "\n~~~",
  );
  assert.equal(installMissingSkills({ ...options, selected }), 0);
  for (const directive of [
    "Use the grilling skill.",
    "Invoke /grilling.",
    "Delegate this interview to `$grilling`.",
    "```md\nexample\n```\nRead and follow the [grilling skill](../grilling/SKILL.md) instead.",
  ]) {
    writeSkill(skills, "grill-me", directive);
    assert.throws(
      () => installMissingSkills({ ...options, selected }),
      /include grilling/,
    );
  }
  assert.equal(options.countNpmCalls(), 0);
});

test("a late installed shim requires the same consent before publishing any skill", (t) => {
  const options = fixture(t);
  const skills = join(options.home, ".agents", "skills");
  const shim = join(skills, "grill-me", "SKILL.md");
  const text = skillText("grill-me", "Delegate this interview to `$grilling`.");
  writeFileSync(options.conflict, JSON.stringify([shim, text]));
  assert.throws(
    () =>
      installMissingSkills({
        ...options,
        selected: ["interview-me", "grill-me"],
      }),
    /include grilling/,
  );
  assert.equal(readFileSync(shim, "utf8"), text);
  assert.ok(!existsSync(join(skills, "interview-me")));
  assert.ok(!existsSync(join(skills, "grilling")));
  assert.ok(!existsSync(options.globalLock));
  assert.equal(
    installMissingSkills({ ...options, selected: ["grill-me", "grilling"] }),
    1,
  );
});

test("global provenance and successful upstream warnings are preserved", (t) => {
  const options = fixture(t);
  const { audit, globalLock } = options;
  const readLock = () => JSON.parse(readFileSync(globalLock, "utf8"));
  const old = {
    version: 3,
    lastSelectedAgents: ["cursor"],
    dismissed: { findSkillsPrompt: true },
    skills: {
      "interview-me": {
        source: "another-source/interviews",
        sourceType: "github",
      },
      other: { source: "my-skills/other", sourceType: "github" },
    },
  };
  mkdirSync(dirname(globalLock), { recursive: true });
  for (const invalid of ["{ broken", '{"version":3,"skills":[]}']) {
    writeFileSync(globalLock, invalid);
    assert.throws(
      () => installMissingSkills({ ...options, selected: ["idea-refine"] }),
      /Could not read the global skills lock/,
    );
    assert.ok(
      !existsSync(join(options.home, ".agents", "skills", "idea-refine")),
    );
    assert.equal(readFileSync(globalLock, "utf8"), invalid);
  }

  writeFileSync(globalLock, JSON.stringify(old));
  writeFileSync(audit, "");
  setFixtureEnv(t, {
    DISABLE_TELEMETRY: "0",
    DO_NOT_TRACK: undefined,
  });
  const errors = t.mock.method(process.stderr, "write", () => true);
  assert.throws(
    () =>
      installMissingSkills({
        ...options,
        selected: ["interview-me", "idea-refine"],
      }),
    /already tracks interview-me from another source/,
  );
  for (const name of ["interview-me", "idea-refine"]) {
    assert.ok(!existsSync(join(options.home, ".agents", "skills", name)));
  }
  assert.deepEqual(readLock(), old);
  assert.equal(
    installMissingSkills({ ...options, selected: ["idea-refine"] }),
    1,
  );
  const output = errors.mock.calls
    .map(({ arguments: [message] }) => message)
    .join("");
  assert.match(output, /Successful upstream warning/);
  assert.match(output, /Fixture audit finding/);
  const lock = readLock();
  assert.equal(
    lock.skills["idea-refine"].source,
    "https://github.com/addyosmani/agent-skills",
  );
  assert.equal(lock.skills["idea-refine"].installMode, "copy");
  delete lock.skills["idea-refine"];
  assert.deepEqual(lock, old);
});

test("public staging scopes the GitHub host and preserves Git configuration", (t) => {
  const options = fixture(t);
  const xdgGit = join(options.configHome, "git");
  const explicitConfig = join(options.home, "explicit-git-config");
  mkdirSync(xdgGit, { recursive: true });
  writeFileSync(
    join(xdgGit, "config"),
    '[url "https://mirror.invalid/"]\n  insteadOf = https://github.com/\n',
  );
  writeFileSync(
    join(options.home, ".gitconfig"),
    "[http]\n  proxy = http://proxy.invalid:8080\n",
  );
  writeFileSync(
    explicitConfig,
    "[http]\n  proxy = http://explicit.invalid:8080\n",
  );
  setFixtureEnv(t, {
    HOME: options.home,
    USERPROFILE: options.home,
    XDG_CONFIG_HOME: options.configHome,
    GIT_CONFIG: undefined,
    GIT_CONFIG_COUNT: undefined,
    GIT_CONFIG_GLOBAL: undefined,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_PARAMETERS: undefined,
    GH_HOST: "enterprise.invalid",
    GH_TOKEN: "fixture-gh-token",
    GITHUB_TOKEN: "fixture-github-token",
  });
  const readConfig = (proxy, mirror) =>
    writeFileSync(
      options.gitConfigCheck,
      JSON.stringify({
        "http.proxy": proxy,
        "url.https://mirror.invalid/.insteadOf": mirror,
      }),
    );
  readConfig("http://proxy.invalid:8080", "https://github.com/");
  assert.equal(installMissingSkills({ ...options, selected: ["grill-me"] }), 1);
  process.env.GIT_CONFIG_GLOBAL = explicitConfig;
  readConfig("http://explicit.invalid:8080", null);
  assert.equal(
    installMissingSkills({ ...options, selected: ["idea-refine"] }),
    1,
  );
  assert.equal(process.env.GH_HOST, "enterprise.invalid");
});

test("a failed lock write leaves the skill absent and permits a direct retry", (t) => {
  const options = fixture(t);
  const target = join(options.home, ".agents", "skills", "idea-refine");
  const original = JSON.stringify({
    version: 3,
    skills: { other: { source: "other/skills" } },
  });
  mkdirSync(dirname(options.globalLock), { recursive: true });
  writeFileSync(options.globalLock, original);
  writeFileSync(options.lockFail, "");
  const selected = ["idea-refine"];
  assert.throws(
    () => installMissingSkills({ ...options, selected }),
    /Fixture lock write failure/,
  );
  assert.ok(!existsSync(target));
  assert.equal(readFileSync(options.globalLock, "utf8"), original);
  rmSync(options.lockFail);
  assert.equal(installMissingSkills({ ...options, selected }), 1);
  assert.ok(existsSync(join(target, "SKILL.md")));
  assert.equal(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills["idea-refine"]
      .source,
    "https://github.com/addyosmani/agent-skills",
  );
});

test("publishing to a second harness preserves existing provenance or refuses a conflict", (t) => {
  const options = fixture(t);
  const selected = ["idea-refine"];
  const install = { ...options, selected };
  const entry = {
    commit: "a".repeat(40),
    skillFolderHash: "b".repeat(40),
    installMode: "copy",
  };
  writeFileSync(options.provenance, JSON.stringify(entry));
  assert.equal(installMissingSkills(install), 1);
  const first = join(
    options.home,
    ".agents",
    "skills",
    "idea-refine",
    "SKILL.md",
  );
  const firstText = readFileSync(first, "utf8");
  const claude = { ...install, agent: "claude-code" };
  const second = join(options.claudeHome, "skills", "idea-refine");
  const lock = readFileSync(options.globalLock, "utf8");
  for (const difference of [
    { commit: "c".repeat(40) },
    { skillFolderHash: "d".repeat(40) },
    { installMode: "symlink" },
  ]) {
    writeFileSync(
      options.provenance,
      JSON.stringify({ ...entry, ...difference }),
    );
    assert.throws(
      () => installMissingSkills(claude),
      /already tracks idea-refine/,
    );
    assert.ok(!existsSync(second));
    assert.equal(readFileSync(options.globalLock, "utf8"), lock);
  }
  writeFileSync(options.provenance, JSON.stringify(entry));
  assert.equal(installMissingSkills(claude), 1);
  assert.equal(readFileSync(first, "utf8"), firstText);
  assert.equal(readFileSync(join(second, "SKILL.md"), "utf8"), firstText);
  assert.equal(readFileSync(options.globalLock, "utf8"), lock);
});

test("a target created during lock registration keeps its files and existing provenance", (t) => {
  const options = fixture(t);
  const target = join(options.home, ".agents", "skills", "idea-refine");
  const notes = join(target, "notes.txt");
  const originalSkills = { other: { source: "other/skills" } };
  mkdirSync(dirname(options.globalLock), { recursive: true });
  writeFileSync(
    options.globalLock,
    JSON.stringify({ version: 3, skills: originalSkills }),
  );
  writeFileSync(
    options.publishConflict,
    JSON.stringify([notes, "External notes"]),
  );
  assert.throws(
    () => installMissingSkills({ ...options, selected: ["idea-refine"] }),
    /expected a readable SKILL\.md file/,
  );
  assert.equal(readFileSync(notes, "utf8"), "External notes");
  assert.ok(!existsSync(join(target, "SKILL.md")));
  assert.deepEqual(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills,
    originalSkills,
  );
});

test("a failed private copy preserves other registrations and permits a retry", (t) => {
  const options = fixture(t);
  const skills = join(options.home, ".agents", "skills");
  const registrations = { unrelated: { source: "other/unrelated" } };
  const install = { ...options, selected: ["idea-refine"] };
  writeFileSync(
    options.copyRace,
    JSON.stringify({ registrations, failure: true }),
  );

  assert.throws(
    () => installMissingSkills(install),
    /Fixture support-file copy failed/,
  );
  assert.deepEqual(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills,
    registrations,
  );
  assert.equal(readFileSync(options.copyRace, "utf8"), "false");
  assert.deepEqual(readdirSync(skills), []);

  rmSync(options.copyRace);
  assert.equal(installMissingSkills(install), 1);
  assert.ok(existsSync(join(skills, "idea-refine", "scripts", "example.mjs")));
});

test("a Codex-native skill that appears during copying skips shared publication", (t) => {
  const options = fixture(t);
  const name = "idea-refine";
  const native = join(options.codexHome, "skills", name);
  const files = [
    [join(native, "SKILL.md"), skillText(name, "Native instructions.")],
    [join(native, "scripts", "example.mjs"), "// Native support file"],
  ];
  const registrations = { unrelated: { source: "other/unrelated" } };
  writeFileSync(options.copyRace, JSON.stringify({ files, registrations }));

  assert.equal(
    installMissingSkills({ ...options, agent: "codex", selected: [name] }),
    0,
  );
  for (const [path, contents] of files) {
    assert.equal(readFileSync(path, "utf8"), contents);
  }
  assert.deepEqual(readdirSync(join(options.home, ".agents", "skills")), []);
  assert.deepEqual(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills,
    registrations,
  );
  assert.equal(readFileSync(options.copyRace, "utf8"), "false");
});

test("a grill-me shim that appears during copying still needs explicit grilling approval", (t) => {
  const options = fixture(t);
  const name = "grill-me";
  const skills = join(options.home, ".agents", "skills");
  const manifest = join(options.codexHome, "skills", name, "SKILL.md");
  const shim = skillText(name, "Use the `grilling` skill instead.");
  writeFileSync(
    options.copyRace,
    JSON.stringify({ files: [[manifest, shim]] }),
  );

  assert.throws(
    () =>
      installMissingSkills({ ...options, agent: "codex", selected: [name] }),
    /Explicitly include grilling/,
  );
  assert.equal(readFileSync(manifest, "utf8"), shim);
  assert.deepEqual(readdirSync(skills), []);
  assert.deepEqual(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills,
    {},
  );
});

test("a second installer creating the target during copying keeps only its own files", (t) => {
  const options = fixture(t);
  const skills = join(options.home, ".agents", "skills");
  const target = join(skills, "idea-refine");
  const manifest = join(target, "SKILL.md");
  const contents = skillText(
    "idea-refine",
    "The second installer's instructions.",
  );
  const registrations = {
    "idea-refine": {
      source: "https://github.com/addyosmani/agent-skills",
      sourceType: "github",
      installMode: "copy",
      installedAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-02-01T00:00:00.000Z",
    },
    unrelated: { source: "other/unrelated" },
  };
  writeFileSync(
    options.copyRace,
    JSON.stringify({ registrations, files: [[manifest, contents]] }),
  );

  assert.equal(
    installMissingSkills({ ...options, selected: ["idea-refine"] }),
    0,
  );
  assert.deepEqual(readdirSync(skills), ["idea-refine"]);
  assert.deepEqual(readdirSync(target), ["SKILL.md"]);
  assert.equal(readFileSync(manifest, "utf8"), contents);
  assert.deepEqual(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills,
    registrations,
  );
  assert.equal(readFileSync(options.copyRace, "utf8"), "false");
});

test("global lock aliases block publication to a second harness", (t) => {
  for (const [alias, duringCopy] of [
    ["Idea Refine", false],
    ["IDEA-REFINE", true],
  ]) {
    const options = fixture(t);
    const name = "idea-refine";
    const shared = join(options.home, ".agents", "skills");
    const manifest = join(shared, name, "SKILL.md");
    const original = skillText(alias);
    mkdirSync(dirname(manifest), { recursive: true });
    writeFileSync(manifest, original);
    const registrations = { [alias]: { source: "other/skills" } };

    if (duringCopy) {
      writeFileSync(options.copyRace, JSON.stringify({ registrations }));
    } else {
      mkdirSync(dirname(options.globalLock), { recursive: true });
      writeFileSync(
        options.globalLock,
        JSON.stringify({ version: 3, skills: registrations }),
      );
    }

    assert.throws(
      () =>
        installMissingSkills({
          ...options,
          agent: "claude-code",
          selected: [name],
        }),
      new RegExp(
        `already tracks "${alias}", which uses the same install directory name`,
      ),
    );
    assert.equal(readFileSync(manifest, "utf8"), original);
    assert.ok(!existsSync(join(options.claudeHome, "skills", name)));
    assert.deepEqual(
      JSON.parse(readFileSync(options.globalLock, "utf8")).skills,
      registrations,
    );
  }
});

test("a lock changed to an array before publication is preserved", (t) => {
  const options = fixture(t);
  const target = join(options.home, ".agents", "skills", "idea-refine");
  const invalid = '{"version":3,"skills":[]}';
  writeFileSync(
    options.publishConflict,
    JSON.stringify([options.globalLock, invalid]),
  );
  assert.throws(
    () => installMissingSkills({ ...options, selected: ["idea-refine"] }),
    /must contain a skills object/,
  );
  assert.equal(readFileSync(options.globalLock, "utf8"), invalid);
  assert.ok(!existsSync(join(target, "SKILL.md")));
});

test("a dangling global lock link is preserved before reading and before saving", (t) => {
  const options = fixture(t);
  const { globalLock, lockReplacement } = options;
  const missing = join(options.home, "missing-lock-target");
  mkdirSync(dirname(globalLock), { recursive: true });
  symlinkSync(
    missing,
    globalLock,
    process.platform === "win32" ? "junction" : "file",
  );
  const linkTarget = readlinkSync(globalLock);
  const install = () =>
    installMissingSkills({ ...options, selected: ["idea-refine"] });
  const danglingWarning = (error) =>
    error.message.includes(globalLock) &&
    error.message.includes("is a dangling symlink");

  assert.throws(install, danglingWarning);
  assert.equal(readlinkSync(globalLock), linkTarget);
  assert.deepEqual(options.readCalls(), []);

  renameSync(globalLock, lockReplacement);
  assert.throws(install, danglingWarning);
  assert.equal(readlinkSync(globalLock), linkTarget);
  assert.ok(lstatSync(globalLock).isSymbolicLink());
  assert.ok(!existsSync(missing));
  assert.deepEqual(readdirSync(join(options.home, ".agents", "skills")), []);
});
