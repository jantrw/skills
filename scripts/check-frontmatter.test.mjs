import assert from "node:assert/strict";
import { test } from "node:test";
import { frontmatterError } from "./check-frontmatter.mjs";

test("accepts valid multiline YAML with Windows line endings", () => {
  assert.equal(
    frontmatterError(
      "---\r\nname: example\r\ndescription: >\r\n  A skill: useful.\r\n---\r\n# Example\r\n",
    ),
    undefined,
  );
});

test("rejects malformed YAML, missing fields, and frontmatter below the title", () => {
  const validBlock = "---\nname: example\ndescription: Example skill\n---";
  assert.match(
    frontmatterError(validBlock.replace("skill", "skill: example")),
    /mapping/i,
  );
  assert.match(
    frontmatterError(validBlock.replace("description: Example skill\n", "")),
    /description/,
  );
  assert.match(
    frontmatterError("# Example\n" + validBlock),
    /missing YAML frontmatter/,
  );
});

test("requires the skill name to match its containing directory", () => {
  const block = "---\nname: example\ndescription: Example skill\n---";
  assert.equal(frontmatterError(block, "example"), undefined);
  assert.match(
    frontmatterError(block, "different"),
    /expected name "different"/,
  );
});

test("rejects a matching skill name and directory the installer would skip", () => {
  const block = "---\nname: Release_Notes\ndescription: Example skill\n---";
  assert.match(
    frontmatterError(block, "Release_Notes"),
    /Release_Notes.*lowercase/,
  );
});

test("allows skill names up to 64 characters", () => {
  const block = "---\nname: example\ndescription: Example skill\n---";
  const maximumName = "a".repeat(64);
  const longerName = maximumName + "a";
  assert.equal(
    frontmatterError(block.replace("example", maximumName), maximumName),
    undefined,
  );
  assert.match(
    frontmatterError(block.replace("example", longerName), longerName),
    /at most 64 characters/,
  );
});
