import {
  constants,
  copyFileSync,
  cpSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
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

function skillEntries(lock) {
  const skills = lock?.skills;
  if (!skills || typeof skills !== "object" || Array.isArray(skills)) {
    throw new Error(`${getSkillLockPath()} must contain a skills object.`);
  }
  return skills;
}

function verifySource(skills, name) {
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

function copyMissingFiles(from, target) {
  try {
    mkdirSync(target);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error(
      `${target} appeared during installation. Review it and retry.`,
      { cause: error },
    );
  }

  const directory = lstatSync(target, { bigint: true });
  if (!directory.isDirectory()) {
    throw new Error(`${target} changed during installation.`);
  }
  for (const entry of readdirSync(from)) {
    if (entry === "SKILL.md") continue;
    cpSync(join(from, entry), join(target, entry), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
  }
  return directory;
}

if (operation === "check") {
  const skills = skillEntries(await readSkillLock());
  for (const name of args) verifySource(skills, name);
} else {
  const [name, from, target] = args;
  const entry = staged[name];
  const created = await updateSkillLock((lock) => async (save) => {
    const skills = skillEntries(lock);
    if (verifySource(skills, name)) return false;
    skills[name] = entry;
    await save();
    return true;
  });

  try {
    // The CLI can reclaim a five-second-old mutex. Copy support files outside it.
    const directory = copyMissingFiles(from, target);
    await updateSkillLock((lock) => () => {
      if (!verifySource(skillEntries(lock), name)) {
        throw new Error(`${getSkillLockPath()} no longer tracks ${name}.`);
      }
      const current = lstatSync(target, { bigint: true });
      if (
        !current.isDirectory() ||
        current.dev !== directory.dev ||
        current.ino !== directory.ino
      ) {
        throw new Error(`${target} changed during installation.`);
      }
      // Publish the manifest last so an interrupted copy cannot load as a skill.
      copyFileSync(
        join(from, "SKILL.md"),
        join(target, "SKILL.md"),
        constants.COPYFILE_EXCL,
      );
    });
  } catch (error) {
    const failure = new Error(
      `Could not finish ${target}. Repair or move this entry before retrying (${error.message}).`,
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
  }
}
