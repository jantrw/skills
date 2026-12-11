import { spawnSync } from "node:child_process";
import {
  lstatSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  rmdirSync,
  statSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const skillDirectory = fileURLToPath(new URL("../", import.meta.url));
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
  ["mattpocock/skills", ["domain-modeling", "codebase-design"]],
];

function hasSkill(directory, name) {
  const file = statSync(join(directory, name, "SKILL.md"), {
    throwIfNoEntry: false,
  });
  return file?.isFile() && file.size > 0;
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
  const destinations = new Map([
    ["universal", [sharedSkills]],
    ["codex", [sharedSkills, join(codexHome, "skills")]],
    ["claude-code", [claudeSkills]],
    ["cursor", [join(home, ".cursor", "skills")]],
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
  const directories = destinations.get(agent);
  if (!directories) {
    throw new Error(
      `Unknown installer target ${agent}. Choose ${[...destinations.keys()].join(", ")}.`,
    );
  }
  const [globalSkills, ...compatibleSkills] = directories;
  const packages = [...dependencies];
  if (repository) {
    const repositorySkills = join(repository, "skills");
    const localNames = readdirSync(repositorySkills, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() && hasSkill(repositorySkills, entry.name),
      )
      .map((entry) => entry.name);
    packages.push([".", localNames]);
  }
  const known = packages.flatMap(([, names]) => names);
  const unknown = selected.filter((name) => !known.includes(name));
  if (unknown.length) throw new Error(`Unknown skills: ${unknown.join(", ")}.`);
  const wanted = selected.length ? selected : known;
  const isMissing = (name) =>
    !directories.some((directory) => hasSkill(directory, name));
  const agentsDirectory = join(home, ".agents");
  const lock = join(agentsDirectory, ".project-planning-install.lock");
  if (!wanted.some(isMissing) && !lstatSync(lock, { throwIfNoEntry: false })) {
    return 0;
  }
  mkdirSync(agentsDirectory, { recursive: true });
  try {
    mkdirSync(lock);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error(
      `Installation is locked at ${lock}. Wait for the other installer, or remove the empty lock directory after verifying the previous process has stopped.`,
    );
  }

  try {
    let installed = 0;
    for (const [source, names] of packages) {
      const missing = names.filter(
        (name) => wanted.includes(name) && isMissing(name),
      );
      if (missing.length === 0) continue;

      for (const name of missing) {
        const target = join(globalSkills, name);
        if (lstatSync(target, { throwIfNoEntry: false })) {
          throw new Error(
            `Repair or move ${target} before retrying. It already exists without a nonempty SKILL.md.`,
          );
        }
        const conflictingFile = compatibleSkills
          .map((directory) => join(directory, name, "SKILL.md"))
          .find((file) => lstatSync(file, { throwIfNoEntry: false }));
        if (conflictingFile) {
          throw new Error(`Repair or move ${conflictingFile} before retrying.`);
        }
      }

      const { error, status } = spawnSync(
        process.execPath,
        [
          npm,
          "exec",
          "--yes",
          "--",
          "skills@latest",
          "add",
          source,
          "-g",
          "-a",
          agent,
          // Copy directly into this agent's directory to preserve the shared copy.
          "--copy",
          "-y",
          "--skill",
          ...missing,
        ],
        { cwd: repository ?? skillDirectory, stdio: "inherit" },
      );
      if (error) throw error;
      if (status !== 0)
        throw new Error(`Skill installation failed for ${source}.`);

      const uninstalled = missing.filter(
        (name) => !hasSkill(globalSkills, name),
      );
      if (uninstalled.length) {
        throw new Error(
          `The installer did not install ${uninstalled.join(", ")}.`,
        );
      }
      installed += missing.length;
    }
    return installed;
  } finally {
    rmdirSync(lock);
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
