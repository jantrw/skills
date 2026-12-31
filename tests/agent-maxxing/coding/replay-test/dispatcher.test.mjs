import assert from "node:assert/strict";
import test from "node:test";
import { dispatcher } from "./dispatcher.mjs";

test("replay after reconnecting an endpoint", () => {
  const events = [];
  const bus = dispatcher();
  const notify = (event) => events.push(event);
  bus.subscribe("desktop", notify);
  bus.unsubscribe("desktop");
  bus.subscribe("desktop", notify);
  bus.publish("ready");
  assert.deepEqual(events, ["ready"]);
});
