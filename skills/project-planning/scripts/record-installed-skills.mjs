import { constants, copyFileSync, readFileSync } from "node:fs";
import {
  getSkillLockPath,
  readSkillLock,
  updateSkillLock,
} from "./node_modules/skills/dist/_chunks/list-state.mjs";

const [operation, stagedLock, ...args] = process.argv.slice(2);
const staged = stagedLock
  ? JSON.parse(readFileSync(stagedLock, "utf8")).skills
  : {};

function verifySource(lock, name) {
  const current = Object.hasOwn(lock.skills, name) ? lock.skills[name] : null;
  const entry = staged[name];
  if (
    current &&
    ["source", "sourceType", "ref", "skillPath", "skillName"].some(
      (key) => current[key] !== entry[key],
    )
  ) {
    throw new Error(
      `${getSkillLockPath()} already tracks ${name} from another source or revision.`,
    );
  }
  return current;
}

if (operation === "check") {
  const lock = await readSkillLock();
  for (const name of args) verifySource(lock, name);
} else {
  const [name, from, target] = args;
  const entry = staged[name];
  let published = false;
  try {
    await updateSkillLock((lock) => {
      const current = verifySource(lock, name);
      copyFileSync(from, target, constants.COPYFILE_EXCL);
      published = true;
      lock.skills[name] = {
        ...current,
        ...entry,
        installedAt: current?.installedAt ?? entry.installedAt,
      };
    });
  } catch (error) {
    if (published) {
      throw new Error(
        `Published ${target}, but could not register it in ${getSkillLockPath()}. Fix the lock write error and move the new copy aside before retrying. ${error.message}`,
        { cause: error },
      );
    }
    throw error;
  }
}
