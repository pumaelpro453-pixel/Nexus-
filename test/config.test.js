import test from "node:test";
import assert from "node:assert/strict";
import { CHANNEL_NAMES } from "../src/config.js";

test("requested channel names are Discord-compatible", () => {
  assert.deepEqual(CHANNEL_NAMES, ["nuke-nexus", "nexus-on-top", "top-nexus"]);
  for (const name of CHANNEL_NAMES) {
    assert.match(name, /^[a-z0-9-]+$/);
  }
});
