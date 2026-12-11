import {
  cpSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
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

function resolveSkillLockPath() {
  const path = getSkillLockPath();
  try {
    return realpathSync(path);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(
        `WARNING: The global skills lock at ${path} is a dangling symlink. Restore its target or repair the link before retrying.`,
      );
    }
    return path;
  }
}

function readGlobalLock() {
  resolveSkillLockPath();
  return readSkillLock();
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
  const skills = skillEntries(await readGlobalLock());
  for (const name of args) verifySource(skills, name);
} else {
  const [name, from, target, reader, checkGrillingConsent, ...directories] =
    args;
  const { needsGrilling, readInstalledSkill, requireGrilling } = await import(
    reader
  );
  const isInstalled = () => {
    const current = readInstalledSkill(directories, name);
    if (checkGrillingConsent === "true") {
      const grillMe =
        name === "grill-me"
          ? current
          : readInstalledSkill(directories, "grill-me");
      if (needsGrilling(directories, grillMe)) requireGrilling();
    }
    return current !== undefined;
  };
  const entry = staged[name];
  // Stage on the destination filesystem, with no SKILL.md at a discovery root.
  const staging = mkdtempSync(join(dirname(target), ".project-planning-"));
  const packageDir = join(staging, "package");
  let created = false;
  let published = false;
  let failure;

  try {
    // The CLI can reclaim a five-second-old mutex. Keep bulk copies outside it.
    cpSync(from, packageDir, { recursive: true });
    if (!isInstalled()) {
      await updateSkillLock((lock) => async (save) => {
        if (isInstalled()) return;
        const skills = skillEntries(lock);
        const registered = verifySource(skills, name);
        if (!registered) {
          verifyMissingTarget(target);
          skills[name] = entry;
          await save(resolveSkillLockPath());
          created = true;
          if (!verifySource(skillEntries(await readGlobalLock()), name)) {
            throw new Error(`${getSkillLockPath()} no longer tracks ${name}.`);
          }
          if (isInstalled()) return;
        }
        verifyMissingTarget(target);
        // ponytail: POSIX rename can replace an empty directory created after the check.
        renameSync(packageDir, target);
        published = true;
      });
    }
  } catch (error) {
    failure = new Error(`Could not publish ${target} (${error.message}).`, {
      cause: error,
    });
  }

  try {
    if (created && !published) {
      await updateSkillLock((lock) => async (save) => {
        const skills = skillEntries(lock);
        if (
          !Object.hasOwn(skills, name) ||
          !isDeepStrictEqual(skills[name], entry)
        )
          return;
        delete skills[name];
        await save(resolveSkillLockPath());
      });
    }
  } catch (rollbackError) {
    const reason = failure ? `${failure.message} ` : "";
    throw new Error(
      `${reason}Could not remove the new ${name} record from ${getSkillLockPath()} (${rollbackError.message}).`,
      { cause: rollbackError },
    );
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  if (failure) throw failure;
  if (published) console.log("published");
}
