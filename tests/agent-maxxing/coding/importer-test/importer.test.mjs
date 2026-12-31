import assert from "node:assert/strict";
import test from "node:test";
import { readBadges } from "./importer.mjs";

test("rejects duplicate badges", () => {
  assert.throws(() => readBadges("id,name\n14,Oak\n14,Pine"));
});
