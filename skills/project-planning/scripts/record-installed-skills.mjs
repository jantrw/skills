import {
  cpSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  getSkillLockPath,
  readSkillLock,
  sanitizeName,
  updateSkillLock,
} from "./node_modules/skills/dist/_chunks/list-state.mjs";

const [operation, stagedLock, ...args] = process.argv.slice(2);
const staged = stagedLock
  ? JSON.parse(readFileSync(stagedLock, "utf8")).skills
  : {};

const provenanceFields = [
  "source",
  "sourceType",
  "sourceUrl",
  "sourceBaseUrl",
  "ref",
  "commit",
  "skillPath",
  "skillName",
  "skillFolderHash",
  "wellKnownDigest",
  "pluginName",
  "installMode",
];

function skillEntries(lock) {
  const skills = lock?.skills;
  if (!skills || typeof skills !== "object" || Array.isArray(skills)) {
    throw new Error(`${getSkillLockPath()} must contain a skills object.`);
  }
  return skills;
}

function verifySource(skills, name) {
  const key = sanitizeName(name);
  const alias = Object.keys(skills).find(
    (registered) => registered !== name && sanitizeName(registered) === key,
  );
  if (alias !== undefined) {
    throw new Error(
      `${getSkillLockPath()} already tracks "${alias}", which uses the same install directory name as "${name}".`,
    );
  }
  if (!Object.hasOwn(skills, name)) return false;
  const current = skills[name];
  const entry = staged[name];
  if (!current || provenanceFields.some((key) => current[key] !== entry[key])) {
    throw new Error(
      `${getSkillLockPath()} already tracks ${name} from another source, revision, or install mode.`,
    );
  }
  return true;
}

function verifyMissingTarget(target) {
  if (lstatSync(target, { throwIfNoEntry: false })) {
    throw new Error(
      `${target} appeared during installation. Review it and retry.`,
    );
  }
}

if (operation === "check") {
  const skills = skillEntries(await readSkillLock());
  for (const name of args) verifySource(skills, name);
} else {
  const [name, from, target] = args;
  const entry = staged[name];
  // Stage on the destination filesystem, with no SKILL.md at a discovery root.
  const staging = mkdtempSync(join(dirname(target), ".project-planning-"));
  const packageDir = join(staging, "package");
  let created = false;

  try {
    // The CLI can reclaim a five-second-old mutex. Keep bulk copies outside it.
    cpSync(from, packageDir, { recursive: true });
    await updateSkillLock((lock) => async (save) => {
      const skills = skillEntries(lock);
      const registered = verifySource(skills, name);
      verifyMissingTarget(target);
      if (!registered) {
        skills[name] = entry;
        await save();
        created = true;
        if (!verifySource(skillEntries(await readSkillLock()), name)) {
          throw new Error(`${getSkillLockPath()} no longer tracks ${name}.`);
        }
        verifyMissingTarget(target);
      }
      // ponytail: POSIX rename can replace an empty directory created after the check.
      renameSync(packageDir, target);
    });
  } catch (error) {
    const failure = new Error(
      `Could not publish ${target} (${error.message}).`,
      { cause: error },
    );
    if (created) {
      try {
        await updateSkillLock((lock) => async (save) => {
          const skills = skillEntries(lock);
          if (
            !Object.hasOwn(skills, name) ||
            !isDeepStrictEqual(skills[name], entry)
          )
            return;
          delete skills[name];
          await save();
        });
      } catch (rollbackError) {
        throw new Error(
          `${failure.message} Could not remove the new ${name} record from ${getSkillLockPath()} (${rollbackError.message}).`,
          { cause: rollbackError },
        );
      }
    }
    throw failure;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}
