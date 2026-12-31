import { test } from "node:test";
import assert from "node:assert/strict";
import { create } from "./replay.mjs";

test("replay on the first page", () => {
  const editor = create();
  editor.put(1, 0);
  editor.replay(() => {});
  assert.equal(editor.text(), "bcd");
});
