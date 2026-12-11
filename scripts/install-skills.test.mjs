import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { installMissingSkills } from "../skills/project-planning/scripts/install-skills.mjs";

function skillText(name, body = "Original instructions.") {
  return `---\nname: '${name}' # Installed version\ndescription: >-\n  Installed skill for testing.\n---\n\n${body}\n`;
}

function writeSkill(directory, name, body) {
  const skill = join(directory, name, "SKILL.md");
  mkdirSync(dirname(skill), { recursive: true });
  writeFileSync(skill, skillText(name, body));
  return skill;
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
  writeFileSync(
    lockModule,
    `
    import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
    import { homedir } from "node:os";
    import { dirname, join } from "node:path";
    export function getSkillLockPath() {
      const state = process.env.XDG_STATE_HOME;
      return join(state ? join(state, "skills") : join(homedir(), ".agents"), ".skill-lock.json");
    }
    export function readSkillLock() {
      try {
        return JSON.parse(readFileSync(getSkillLockPath(), "utf8"));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        return { version: 3, skills: {}, dismissed: {} };
      }
    }
    async function updateSkillLock(change) {
      const lock = readSkillLock();
      change(lock);
      if (process.env.XDG_STATE_HOME === ${JSON.stringify(stateHome)} && existsSync(${JSON.stringify(lockFail)})) {
        throw new Error("Fixture lock write failure");
      }
      const path = getSkillLockPath();
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, JSON.stringify(lock));
    }
  `,
  );
  writeFileSync(
    npm,
    `
    import assert from "node:assert/strict";
    import { appendFileSync, copyFileSync, mkdirSync, writeFileSync } from "node:fs";
    import { join } from "node:path";
    const [command, flag, prefix, ...args] = process.argv.slice(2);
    assert.deepEqual([command, flag, prefix], ["install", "--prefix", process.cwd()]);
    assert.ok(args.includes("skills@1.10.1") && args.includes("--ignore-scripts"));
    appendFileSync(${JSON.stringify(npmCalls)}, "install\\n");
    const skills = join(prefix, "node_modules", "skills");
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
    assert.equal(process.env.HOME, home);
    assert.equal(process.env.USERPROFILE, home);
    assert.equal(process.env.CLAUDE_CONFIG_DIR, join(home, ".claude"));
    assert.equal(process.env.CODEX_HOME, join(home, ".codex"));
    assert.equal(process.env.XDG_STATE_HOME, join(home, ".local", "state"));
    const audit = existsSync(${JSON.stringify(audit)});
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
      };
    });
    const output = names.map(name => ({
      name,
      status: "installed",
      security: audit ? { flagged: true, findings: [{ summary: "Fixture audit finding" }] } : null,
    }));
    console.log(JSON.stringify(output));
    if (existsSync(${JSON.stringify(fail)}) && args[1].startsWith("https://github.com/mattpocock/")) {
      console.error("Stage failure");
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
    audit,
    conflict,
    fail,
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
  assert.equal(countNpmCalls(), 1);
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
  assert.equal(countNpmCalls(), 2);
  assert.equal(installMissingSkills(repository), 0);
  assert.equal(countNpmCalls(), 2);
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
    /Stage failure/,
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
  const path = writeSkill(
    skills,
    "grill-me",
    "Use the `grilling` skill instead.",
  );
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
    skillText("grill-me", "Use the `grilling` skill instead."),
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
  assert.equal(
    installMissingSkills({
      ...options,
      agent: "codex",
      selected: ["idea-refine"],
    }),
    0,
  );
  assert.equal(options.countNpmCalls(), 0);
  assert.ok(!existsSync(join(options.home, ".agents")));
});

test("forwarding instructions are distinguished from incidental mentions", (t) => {
  const options = fixture(t);
  const skills = join(options.home, ".agents", "skills");
  const selected = ["grill-me"];
  writeSkill(
    skills,
    "grill-me",
    "Interview me about the redesign. The grilling phase was renamed last year. Use grilling techniques when useful.",
  );
  assert.equal(installMissingSkills({ ...options, selected }), 0);
  writeSkill(skills, "grill-me", "Delegate this interview to `$grilling`.");
  assert.throws(
    () => installMissingSkills({ ...options, selected }),
    /include grilling/,
  );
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
  writeFileSync(globalLock, "{ broken");
  assert.throws(
    () => installMissingSkills({ ...options, selected: ["idea-refine"] }),
    /Could not read the global skills lock/,
  );
  assert.ok(
    !existsSync(join(options.home, ".agents", "skills", "idea-refine")),
  );
  assert.equal(readFileSync(globalLock, "utf8"), "{ broken");

  writeFileSync(globalLock, JSON.stringify(old));
  writeFileSync(audit, "");
  const oldTelemetry = process.env.DISABLE_TELEMETRY;
  const oldTracking = process.env.DO_NOT_TRACK;
  process.env.DISABLE_TELEMETRY = "0";
  delete process.env.DO_NOT_TRACK;
  t.after(() => {
    if (oldTelemetry === undefined) delete process.env.DISABLE_TELEMETRY;
    else process.env.DISABLE_TELEMETRY = oldTelemetry;
    if (oldTracking !== undefined) process.env.DO_NOT_TRACK = oldTracking;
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

test("a failed lock write identifies the new copy and leaves other provenance intact", (t) => {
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
    /Published .*idea-refine.* but could not register.*move the new copy aside.*Fixture lock write failure/,
  );
  assert.ok(existsSync(join(target, "SKILL.md")));
  assert.equal(readFileSync(options.globalLock, "utf8"), original);
  renameSync(target, join(options.home, "saved-copy"));
  rmSync(options.lockFail);
  assert.equal(installMissingSkills({ ...options, selected }), 1);
  assert.equal(
    JSON.parse(readFileSync(options.globalLock, "utf8")).skills["idea-refine"]
      .source,
    "https://github.com/addyosmani/agent-skills",
  );
});
