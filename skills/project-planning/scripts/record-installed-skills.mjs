import {
  constants,
  copyFileSync,
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";
import {
  getSkillLockPath,
  readSkillLock,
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

function verifySource(lock, name) {
  if (!Object.hasOwn(lock.skills, name)) return false;
  const current = lock.skills[name];
  const entry = staged[name];
  if (!current || provenanceFields.some((key) => current[key] !== entry[key])) {
    throw new Error(
      `${getSkillLockPath()} already tracks ${name} from another source, revision, or install mode.`,
    );
  }
  return true;
}

function copyMissingSkill(from, target) {
  try {
    mkdirSync(target);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error(
      `${target} appeared during installation. Review it and retry.`,
      { cause: error },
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
      { cause: error },
    );
  }
}

if (operation === "check") {
  const lock = await readSkillLock();
  for (const name of args) verifySource(lock, name);
} else {
  const [name, from, target] = args;
  await updateSkillLock((lock) => async (save) => {
    const tracked = verifySource(lock, name);
    if (!tracked) {
      lock.skills[name] = staged[name];
      await save();
    }

    try {
      copyMissingSkill(from, target);
    } catch (error) {
      if (!tracked) {
        delete lock.skills[name];
        try {
          await save();
        } catch (rollbackError) {
          throw new Error(
            `${error.message} Could not remove the new ${name} record from ${getSkillLockPath()} (${rollbackError.message}).`,
            { cause: rollbackError },
          );
        }
      }
      throw error;
    }
  });
}
