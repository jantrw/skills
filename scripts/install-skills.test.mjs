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
import { createRequire } from "node:module";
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

// Reproduce the pinned CLI's replace-on-copy behavior in the temporary project.
function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), "project-planning installer test-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const cli = join(home, "fake-skills.mjs");
  const npm = join(home, "fake-npm.mjs");
  const yaml = createRequire(import.meta.url).resolve("yaml");
  const calls = join(home, "calls.jsonl");
  const conflict = join(home, "conflict.txt");
  const fail = join(home, "fail");
  writeFileSync(
    npm,
    `
    import assert from "node:assert/strict";
    import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
    import { join } from "node:path";
    const [command, flag, prefix, ...args] = process.argv.slice(2);
    assert.deepEqual([command, flag, prefix], ["install", "--prefix", process.cwd()]);
    assert.ok(args.includes("skills@1.10.1") && args.includes("--ignore-scripts"));
    const modules = join(prefix, "node_modules");
    mkdirSync(join(modules, "skills", "bin"), { recursive: true });
    mkdirSync(join(modules, "yaml"));
    copyFileSync(${JSON.stringify(cli)}, join(modules, "skills", "bin", "cli.mjs"));
    writeFileSync(join(modules, "yaml", "index.js"), ${JSON.stringify(
      `module.exports = require(${JSON.stringify(yaml)});`,
    )});
  `,
  );
  writeFileSync(
    cli,
    `
    import assert from "node:assert/strict";
    import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
    import { dirname, join } from "node:path";
    const cwd = process.cwd();
    const args = process.argv.slice(2);
    assert.deepEqual(args.slice(2, 8), ["-a", "universal", "--copy", "-y", "--json", "--skill"]);
    appendFileSync(${JSON.stringify(calls)}, JSON.stringify(args) + "\\n");
    if (existsSync(${JSON.stringify(conflict)})) {
      const file = readFileSync(${JSON.stringify(conflict)}, "utf8");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "Keep files created during the download");
    }
    for (const name of args.slice(8)) {
      const target = join(cwd, ".agents", "skills", name);
      rmSync(target, { recursive: true, force: true });
      mkdirSync(join(target, "scripts"), { recursive: true });
      writeFileSync(join(target, "scripts", "example.mjs"), "// An installed support file");
      writeFileSync(join(target, "SKILL.md"), "---\\nname: " + name + "\\ndescription: New skill\\n---\\n\\nNew instructions.\\n");
    }
    if (existsSync(${JSON.stringify(fail)}) && args[1].startsWith("mattpocock/")) {
      console.error("Stage failure");
      process.exitCode = 1;
    }
  `,
  );
  return {
    home,
    npm,
    conflict,
    fail,
    readCalls: () =>
      existsSync(calls)
        ? readFileSync(calls, "utf8").trim().split("\n").map(JSON.parse)
        : [],
  };
}

test("the bundled and repository installers only add missing requested skills", async (t) => {
  const { home, npm, readCalls } = fixture(t);
  const codexHome = join(home, "custom Codex home");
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
  const options = { home, codexHome, npm, agent: "codex" };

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
  assert.equal(installBundled(approved), 0);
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
  assert.equal(installMissingSkills(repository), 0);
  for (const file of existing)
    assert.equal(
      readFileSync(file, "utf8"),
      skillText(basename(dirname(file))),
    );

  const calls = readCalls().map((args) => [args[1], args.slice(8)]);
  assert.deepEqual(calls.slice(0, 4), [
    ["addyosmani/agent-skills", ["documentation-and-adrs"]],
    [
      "addyosmani/agent-skills",
      [
        "interview-me",
        "spec-driven-development",
        "planning-and-task-breakdown",
      ],
    ],
    [
      "mattpocock/skills#62f43a18177be6ec82da242e59ffbc490a4c22ea",
      ["grill-me"],
    ],
    ["mattpocock/skills", ["codebase-design"]],
  ]);
  assert.equal(calls.length, 5);
  assert.equal(calls[4][0], resolve(repository.repository));
  assert.ok(calls[4][1].includes("project-planning"));
  assert.ok(calls[4][1].includes("retro-loop"));
});

test("global copies use the actual target without replacing compatible copies", (t) => {
  const { home, npm, readCalls } = fixture(t);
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
      agent,
      home: agentHome,
      claudeHome: join(agentHome, "Custom Claude"),
      configHome: join(agentHome, "custom-config"),
      npm,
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
        home,
        npm,
        agent: "unknown",
        selected: ["idea-refine"],
      }),
    /Unknown installer target/,
  );
});

test("invalid or concurrently occupied targets are preserved", (t) => {
  const { home, npm, conflict, fail, readCalls } = fixture(t);
  const shared = join(home, ".agents", "skills");
  const name = "documentation-and-adrs";
  const occupied = join(shared, name);
  const notes = join(occupied, "notes.txt");
  const manifest = join(occupied, "SKILL.md");
  const options = { home, npm, agent: "cursor", selected: [name] };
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
  rmSync(fail);

  writeFileSync(conflict, notes);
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
  const { home, npm, readCalls } = fixture(t);
  const skills = join(home, ".agents", "skills");
  const path = writeSkill(
    skills,
    "grill-me",
    "Use the `grilling` skill instead.",
  );
  const options = { home, npm, selected: ["grill-me"] };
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
    readCalls().map((args) => [args[1], args.slice(8)]),
    [["mattpocock/skills", ["grilling"]]],
  );
});
