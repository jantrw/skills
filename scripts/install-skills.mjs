import { spawnSync } from "node:child_process";
import { lstatSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

function hasSkill(directory, name) {
  return statSync(join(directory, name, "SKILL.md"), {
    throwIfNoEntry: false,
  })?.isFile();
}

export function installMissingSkills({
  home = homedir(),
  codexHome = process.env.CODEX_HOME || join(home, ".codex"),
  npm = process.env.npm_execpath,
} = {}) {
  const globalSkills = join(home, ".agents", "skills");
  const legacySkills = join(codexHome, "skills");
  const repositorySkills = join(root, "skills");
  const localNames = readdirSync(repositorySkills, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && hasSkill(repositorySkills, entry.name),
    )
    .map((entry) => entry.name);
  const packages = [
    [
      "addyosmani/agent-skills",
      [
        "idea-refine",
        "spec-driven-development",
        "documentation-and-adrs",
        "planning-and-task-breakdown",
      ],
    ],
    // This revision contains the interview that project-planning uses.
    [
      "mattpocock/skills#62f43a18177be6ec82da242e59ffbc490a4c22ea",
      ["grill-me"],
    ],
    ["mattpocock/skills", ["domain-modeling", "codebase-design"]],
    [".", localNames],
  ];

  let installed = 0;
  for (const [source, names] of packages) {
    const missing = names.filter(
      (name) => !hasSkill(globalSkills, name) && !hasSkill(legacySkills, name),
    );
    if (missing.length === 0) continue;

    for (const name of missing) {
      const target = join(globalSkills, name);
      if (lstatSync(target, { throwIfNoEntry: false })) {
        throw new Error(
          `Cannot install ${name} because ${target} already exists without a SKILL.md.`,
        );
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
        "codex",
        "-y",
        "--skill",
        ...missing,
      ],
      { cwd: root, stdio: "inherit" },
    );
    if (error) throw error;
    if (status !== 0)
      throw new Error(`Skill installation failed for ${source}.`);

    const uninstalled = missing.filter((name) => !hasSkill(globalSkills, name));
    if (uninstalled.length) {
      throw new Error(
        `The installer did not install ${uninstalled.join(", ")}.`,
      );
    }
    installed += missing.length;
  }
  return installed;
}

if (import.meta.main) {
  try {
    if (!process.env.npm_execpath)
      throw new Error("Run npm run install:skills.");
    const installed = installMissingSkills();
    console.log(
      installed
        ? `Installed ${installed} Codex skills.`
        : "All Codex skills are already installed.",
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
