import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  rmdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { isSkillName } from "./skill-name.mjs";
import { CORE_SCHEMA, load } from "./vendor/js-yaml.mjs";

const skillsVersion = "1.10.1";
const dependencies = [
  [
    "https://github.com/addyosmani/agent-skills",
    [
      "interview-me",
      "idea-refine",
      "spec-driven-development",
      "documentation-and-adrs",
      "planning-and-task-breakdown",
    ],
  ],
  // This revision contains the interview that project-planning uses.
  [
    "https://github.com/mattpocock/skills#62f43a18177be6ec82da242e59ffbc490a4c22ea",
    ["grill-me"],
  ],
  [
    "https://github.com/mattpocock/skills",
    ["domain-modeling", "codebase-design", "grilling"],
  ],
];

function readSkill(directory, name) {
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

  let metadata;
  try {
    metadata = load(frontmatter[1], { schema: CORE_SCHEMA });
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

export function readInstalledSkill(directories, name) {
  return directories
    .map((directory) => readSkill(directory, name))
    .find((body) => body !== undefined);
}

function forwardsToGrilling(body = "") {
  // Matt Pocock's current grill-me is a one-line redirect.
  if (body.trim() === 'Call the Skill tool with "grilling".') return true;

  // ponytail: match forwarding instructions in known shims, not incidental mentions of grilling.
  const directive =
    /(?:^|[.!?][ \t]+)[ \t]*(?:[-*][ \t]+)?\**(?:use|load|read(?: and follow)?|invoke|follow|run|call|delegate\b[^.!?]*?\bto|this skill (?:has )?(?:moved|redirects) to)[ \t]+(?:the[ \t]+)?/gi;
  const target =
    /^\**(?:\x60[/$]?grilling\x60|[/$]grilling(?![\w-])|\[\x60?[/$]?grilling\x60?(?:[ \t]+skill)?\]\(|grilling\**(?=[ \t]+(?:skill|instead)\b|[.!?]|$))/i;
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

function spawnNode(args, cwd, message, env) {
  const { error, status, stdout, stderr } = spawnSync(process.execPath, args, {
    cwd,
    encoding: "utf8",
    env,
  });
  if (error) throw error;
  if (status !== 0) {
    throw new Error(
      [message, stdout.trim(), stderr.trim()].filter(Boolean).join("\n"),
    );
  }
  if (stderr) process.stderr.write(stderr);
  return stdout;
}

function prepareLockUpdater(skillsPackage, cwd, home, stateHome) {
  // Extend the temporary package's guarded writer so registration and
  // publication can run under the same lock used by the CLI.
  const path = join(skillsPackage, "dist", "_chunks", "list-state.mjs");
  const source = readFileSync(path, "utf8");
  const write = [
    "const result = change(lock);",
    "await writeLockFile(await realpath(lockPath).catch(() => lockPath), lock);",
    "return result;",
  ].join("\n\t\t");
  const guardedWrite = [
    "const result = change(lock);",
    "const save = async () => writeLockFile(await realpath(lockPath).catch(() => lockPath), lock);",
    'if (typeof result === "function") return result(save);',
    "await save();",
    "return result;",
  ].join("\n\t\t");
  const { version } = JSON.parse(
    readFileSync(join(skillsPackage, "package.json"), "utf8"),
  );
  if (
    version !== skillsVersion ||
    !source.includes("async function updateSkillLock(change)") ||
    !source.includes(write)
  ) {
    throw new Error(
      `The skills@${skillsVersion} global lock interface has changed.`,
    );
  }
  writeFileSync(
    path,
    source.replace(write, guardedWrite) + "\nexport { updateSkillLock };\n",
  );
  const updater = join(cwd, "record-installed-skills.mjs");
  copyFileSync(
    fileURLToPath(new URL("./record-installed-skills.mjs", import.meta.url)),
    updater,
  );
  return (args, message) =>
    spawnNode([updater, ...args], cwd, message, {
      ...process.env,
      HOME: home,
      USERPROFILE: home,
      XDG_STATE_HOME: stateHome,
    });
}

export function installMissingSkills({
  home = homedir(),
  codexHome = process.env.CODEX_HOME?.trim() || join(home, ".codex"),
  claudeHome = process.env.CLAUDE_CONFIG_DIR?.trim() || join(home, ".claude"),
  configHome = process.env.XDG_CONFIG_HOME || join(home, ".config"),
  stateHome = process.env.XDG_STATE_HOME || "",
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

  const installedSkill = (name) => readInstalledSkill(directories, name);
  const packages = [...dependencies];
  if (repository) {
    const repositorySkills = join(repository, "skills");
    const localNames = readdirSync(repositorySkills, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() &&
          isSkillName(entry.name) &&
          lstatSync(join(repositorySkills, entry.name, "SKILL.md"), {
            throwIfNoEntry: false,
          }),
      )
      .map((entry) => entry.name);
    packages.push([resolve(repository), localNames]);
  }
  const known = new Map();
  for (const [source, names] of packages) {
    for (const name of names) {
      if (!known.has(name)) known.set(name, source);
    }
  }
  const unknown = selected.filter((name) => !known.has(name));
  if (unknown.length) throw new Error(`Unknown skills: ${unknown.join(", ")}.`);
  const wanted = new Set(
    selected.length
      ? selected
      : [...known.keys()].filter((name) => name !== "grilling"),
  );
  const needsGrillingConsent = (body) =>
    !wanted.has("grilling") && needsGrilling(directories, body);
  const findMissing = () => {
    const missing = new Set();
    for (const name of wanted) {
      const installed = installedSkill(name);
      if (installed === undefined) missing.add(name);
      if (name === "grill-me" && needsGrillingConsent(installed)) {
        if (selected.length) requireGrilling();
        missing.add("grilling");
      }
    }
    return missing;
  };
  // These are the global copy destinations of the pinned skills CLI.
  const claude = agent === "claude-code";
  const destination = claude ? claudeSkills : sharedSkills;
  const agentsDirectory = join(home, ".agents");
  const lock = join(agentsDirectory, ".project-planning-install.lock");
  const locked = () =>
    new Error(
      `Installation is locked at ${lock}. Wait for the other installer, or remove the empty lock directory after verifying the previous process has stopped.`,
    );
  if (findMissing().size === 0) {
    if (lstatSync(lock, { throwIfNoEntry: false })) throw locked();
    return 0;
  }
  mkdirSync(agentsDirectory, { recursive: true });
  try {
    mkdirSync(lock);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw locked();
  }

  let temporary;
  try {
    const missing = findMissing();
    if (missing.size === 0) return 0;
    // macOS resolves /var to /private/var in the child process's cwd.
    temporary = mkdtempSync(
      join(realpathSync(tmpdir()), "project-planning-install-"),
    );
    const npmOutput = spawnNode(
      [
        npm,
        "install",
        "--prefix",
        temporary,
        "--prefer-offline",
        "--global=false",
        "--no-save",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        `skills@${skillsVersion}`,
      ],
      temporary,
      "Could not prepare the skills installer.",
    );
    if (npmOutput) process.stdout.write(npmOutput);
    const skillsPackage = join(temporary, "node_modules", "skills");
    const record = prepareLockUpdater(
      skillsPackage,
      temporary,
      resolve(home),
      stateHome && resolve(stateHome),
    );
    record(
      ["check"],
      "Could not read the global skills lock before installation.",
    );

    const stageHome = join(temporary, "home");
    const stageHomeModule = join(temporary, "stage-home.mjs");
    // Redirect the Node CLI's global destinations while retaining the home
    // and config environment that Git and its credential helpers read.
    writeFileSync(
      stageHomeModule,
      `import os from "node:os";
import { syncBuiltinESMExports } from "node:module";
os.homedir = () => ${JSON.stringify(stageHome)};
syncBuiltinESMExports();
`,
    );
    const stageClaude = join(stageHome, ".claude");
    const stageState = join(stageHome, ".local", "state");
    const stageEnv = {
      ...process.env,
      CLAUDE_CONFIG_DIR: stageClaude,
      CODEX_HOME: join(stageHome, ".codex"),
      XDG_STATE_HOME: stageState,
    };
    const stagedSkills = claude
      ? join(stageClaude, "skills")
      : join(stageHome, ".agents", "skills");
    const stageLock = join(stageState, "skills", ".skill-lock.json");
    for (const [source, names] of packages) {
      const pending = names.filter(
        (name) => missing.has(name) && known.get(name) === source,
      );
      if (pending.length === 0) continue;
      const output = spawnNode(
        [
          "--import",
          pathToFileURL(stageHomeModule).href,
          join(skillsPackage, "bin", "cli.mjs"),
          "add",
          source,
          "--global",
          "-a",
          claude ? "claude-code" : "universal",
          "--copy",
          "-y",
          "--json",
          "--skill",
          ...pending,
        ],
        temporary,
        `Skill installation failed for ${source}.`,
        // WARNING: the CLI's provenance lookup uses GH_HOST for retry URLs.
        // Keep credentials for these public sources scoped to github.com.
        source.startsWith("https://github.com/")
          ? { ...stageEnv, GH_HOST: "github.com" }
          : stageEnv,
      );
      for (const result of JSON.parse(output)) {
        if (result.security?.flagged) {
          console.warn(
            `WARNING: The skills CLI flagged ${result.name} in its security audit.\n${JSON.stringify(result.security, null, 2)}`,
          );
        }
      }
      for (const name of pending) {
        if (readSkill(stagedSkills, name) === undefined) {
          throw new Error(`The installer did not stage ${name}.`);
        }
      }
    }
    const stagedEntries = JSON.parse(readFileSync(stageLock, "utf8")).skills;
    for (const name of missing) {
      if (!Object.hasOwn(stagedEntries, name)) {
        throw new Error(
          `The installer did not stage global provenance for ${name}.`,
        );
      }
    }

    // Recheck the approved plan before any global write and again before each copy.
    const stillMissing = findMissing();
    for (const name of stillMissing) {
      if (!missing.has(name)) {
        throw new Error(
          `${name} became required during installation. Run the installer again.`,
        );
      }
    }
    if (stillMissing.size === 0) return 0;
    record(
      ["check", stageLock, ...stillMissing],
      "Could not confirm the staged skills' global provenance.",
    );

    mkdirSync(destination, { recursive: true });
    const checkGrillingConsent =
      wanted.has("grill-me") &&
      !wanted.has("grilling") &&
      !missing.has("grilling");
    const approvedDirectories = directories.map((directory) =>
      resolve(directory),
    );
    let installed = 0;
    for (const name of stillMissing) {
      const current = installedSkill(name);
      if (
        name === "grill-me" &&
        checkGrillingConsent &&
        needsGrillingConsent(current)
      ) {
        requireGrilling();
      }
      if (current !== undefined) continue;
      const result = record(
        [
          "publish",
          stageLock,
          name,
          join(stagedSkills, name),
          resolve(destination, name),
          import.meta.url,
          String(checkGrillingConsent),
          ...approvedDirectories,
        ],
        `Could not publish ${name} with its global provenance.`,
      );
      if (result.trim() === "published") installed++;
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
