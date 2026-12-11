import { spawnSync } from "node:child_process";
import {
  constants,
  copyFileSync,
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  rmdirSync,
  statSync,
} from "node:fs";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const dependencies = [
  [
    "addyosmani/agent-skills",
    [
      "interview-me",
      "idea-refine",
      "spec-driven-development",
      "documentation-and-adrs",
      "planning-and-task-breakdown",
    ],
  ],
  // This revision contains the interview that project-planning uses.
  ["mattpocock/skills#62f43a18177be6ec82da242e59ffbc490a4c22ea", ["grill-me"]],
  ["mattpocock/skills", ["domain-modeling", "codebase-design", "grilling"]],
];

function readSkill(directory, name, getParser) {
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
    /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(markdown);
  if (!frontmatter) throw invalid("missing YAML frontmatter");

  const parse = getParser();
  let metadata;
  try {
    metadata = parse(frontmatter[1]);
  } catch (error) {
    throw invalid(error.message);
  }
  if (metadata?.name !== name) throw invalid(`expected name "${name}"`);
  if (
    typeof metadata.description !== "string" ||
    !metadata.description.trim()
  ) {
    throw invalid("expected a non-empty description");
  }
  return frontmatter[2];
}

function forwardsToGrilling(body = "") {
  return (
    /\bgrilling\b/i.test(body) &&
    (/\b(?:alias|instead|shim|moved|renamed|replaced|redirects?)\b/i.test(
      body,
    ) ||
      /\b(?:use|load|read|invoke|follow)\s+(?:the\s+)?[*\x60[]*grilling\b/i.test(
        body,
      ))
  );
}

function run(script, args, cwd, message) {
  const { error, status, stdout, stderr } = spawnSync(
    process.execPath,
    [script, ...args],
    {
      cwd,
      encoding: "utf8",
      env: { ...process.env, DISABLE_TELEMETRY: "1", DO_NOT_TRACK: "1" },
    },
  );
  if (error) throw error;
  if (status !== 0) {
    throw new Error(
      [message, stderr.trim() || stdout.trim()].filter(Boolean).join("\n"),
    );
  }
}

function copyMissingSkill(directory, stagedSkills, name) {
  const from = join(stagedSkills, name);
  const target = join(directory, name);
  try {
    mkdirSync(target);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error(
      `${target} appeared during installation. Review it and retry.`,
    );
  }

  try {
    for (const entry of readdirSync(from)) {
      if (entry === "SKILL.md") continue;
      cpSync(join(from, entry), join(target, entry), {
        recursive: true,
        force: false,
        errorOnExist: true,
      });
    }
    // Publish the manifest last so an interrupted copy cannot load as a skill.
    copyFileSync(
      join(from, "SKILL.md"),
      join(target, "SKILL.md"),
      constants.COPYFILE_EXCL,
    );
  } catch (error) {
    throw new Error(
      `Could not finish ${target}. Repair or move this entry before retrying (${error.message}).`,
    );
  }
}

export function installMissingSkills({
  home = homedir(),
  codexHome = process.env.CODEX_HOME?.trim() || join(home, ".codex"),
  claudeHome = process.env.CLAUDE_CONFIG_DIR?.trim() || join(home, ".claude"),
  configHome = process.env.XDG_CONFIG_HOME || join(home, ".config"),
  npm = process.env.npm_execpath,
  agent = "universal",
  repository,
  selected = [],
} = {}) {
  if (!repository && selected.length === 0) {
    throw new Error("Specify the missing planning skills to install.");
  }

  const sharedSkills = join(home, ".agents", "skills");
  const claudeSkills = join(claudeHome, "skills");
  const probes = new Map([
    ["universal", [sharedSkills]],
    ["codex", [sharedSkills, join(codexHome, "skills")]],
    ["claude-code", [claudeSkills]],
    ["cursor", [join(home, ".cursor", "skills"), sharedSkills]],
    ["gemini-cli", [join(home, ".gemini", "skills"), sharedSkills]],
    ["github-copilot", [join(home, ".copilot", "skills"), sharedSkills]],
    [
      "opencode",
      [
        join(configHome, "opencode", "skills"),
        sharedSkills,
        join(home, ".claude", "skills"),
      ],
    ],
  ]);
  const directories = probes.get(agent);
  if (!directories) {
    throw new Error(
      `Unknown installer target ${agent}. Choose ${[...probes.keys()].join(", ")}.`,
    );
  }
  // These are the global copy destinations of skills@1.10.1.
  const destination = agent === "claude-code" ? claudeSkills : sharedSkills;
  const agentsDirectory = join(home, ".agents");
  const lock = join(agentsDirectory, ".project-planning-install.lock");
  mkdirSync(agentsDirectory, { recursive: true });
  try {
    mkdirSync(lock);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error(
      `Installation is locked at ${lock}. Wait for the other installer, or remove the empty lock directory after verifying the previous process has stopped.`,
    );
  }

  let temporary;
  let skillsPackage;
  let parseYaml;
  function prepareInstaller() {
    if (parseYaml) return parseYaml;
    temporary = mkdtempSync(join(tmpdir(), "project-planning-install-"));
    run(
      npm,
      [
        "install",
        "--prefix",
        temporary,
        "--prefer-offline",
        "--global=false",
        "--no-save",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "skills@1.10.1",
      ],
      temporary,
      "Could not prepare the skills installer.",
    );
    skillsPackage = join(temporary, "node_modules", "skills");
    parseYaml = createRequire(join(skillsPackage, "package.json"))(
      "yaml",
    ).parse;
    return parseYaml;
  }

  try {
    const installedSkill = (name) =>
      directories
        .map((directory) => readSkill(directory, name, prepareInstaller))
        .find((body) => body !== undefined);
    const packages = [...dependencies];
    if (repository) {
      const repositorySkills = join(repository, "skills");
      const localNames = readdirSync(repositorySkills, { withFileTypes: true })
        .filter(
          (entry) =>
            entry.isDirectory() &&
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name) &&
            lstatSync(join(repositorySkills, entry.name, "SKILL.md"), {
              throwIfNoEntry: false,
            }),
        )
        .map((entry) => entry.name);
      packages.push([resolve(repository), localNames]);
    }
    const known = packages.flatMap(([, names]) => names);
    const unknown = selected.filter((name) => !known.includes(name));
    if (unknown.length)
      throw new Error(`Unknown skills: ${unknown.join(", ")}.`);
    const wanted = new Set(
      selected.length ? selected : known.filter((name) => name !== "grilling"),
    );
    const missing = new Set();
    for (const name of wanted) {
      const installed = installedSkill(name);
      if (installed === undefined) missing.add(name);
      if (
        name === "grill-me" &&
        forwardsToGrilling(installed) &&
        !wanted.has("grilling") &&
        installedSkill("grilling") === undefined
      ) {
        if (selected.length) {
          throw new Error(
            "The installed grill-me forwards to grilling. Explicitly include grilling in the skills to install.",
          );
        }
        missing.add("grilling");
      }
    }
    if (missing.size === 0) return 0;

    prepareInstaller();
    const stagedSkills = join(temporary, ".agents", "skills");
    for (const [source, names] of packages) {
      const pending = names.filter((name) => missing.has(name));
      if (pending.length === 0) continue;
      // The upstream CLI can replace its target. Give it a temporary project.
      run(
        join(skillsPackage, "bin", "cli.mjs"),
        [
          "add",
          source,
          "-a",
          "universal",
          "--copy",
          "-y",
          "--json",
          "--skill",
          ...pending,
        ],
        temporary,
        `Skill installation failed for ${source}.`,
      );
      for (const name of pending) {
        if (readSkill(stagedSkills, name, prepareInstaller) === undefined) {
          throw new Error(`The installer did not stage ${name}.`);
        }
      }
    }

    mkdirSync(destination, { recursive: true });
    let installed = 0;
    for (const name of missing) {
      // A different installer can add a compatible copy during source lookup.
      if (installedSkill(name) !== undefined) continue;
      copyMissingSkill(destination, stagedSkills, name);
      installed++;
    }
    return installed;
  } finally {
    try {
      if (temporary) rmSync(temporary, { recursive: true, force: true });
    } finally {
      rmdirSync(lock);
    }
  }
}

const isEntryPoint =
  import.meta.main ??
  (process.argv[1] &&
    realpathSync(process.argv[1]) ===
      realpathSync(fileURLToPath(import.meta.url)));
if (isEntryPoint) {
  try {
    if (!process.env.npm_execpath)
      throw new Error("Run npm run install:skills.");
    const { values, positionals: selected } = parseArgs({
      allowPositionals: true,
      options: { repo: { type: "boolean" }, agent: { type: "string" } },
    });
    const installed = installMissingSkills({
      repository: values.repo
        ? fileURLToPath(new URL("../../../", import.meta.url))
        : undefined,
      agent: values.agent,
      selected,
    });
    console.log(
      installed
        ? `Installed ${installed} skills.`
        : "All requested skills are already installed.",
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
