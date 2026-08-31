const { describe, it } = require("node:test");
const assert = require("node:assert");

const STAGES = ["development", "staging", "production", "archived"];

function promote(stage, to) {
  if (!STAGES.includes(to)) throw new Error("bad stage");
  return to;
}

describe("model stages", () => {
  it("allows promote to production", () => {
    assert.strictEqual(promote("staging", "production"), "production");
  });
  it("rejects unknown stage", () => {
    assert.throws(() => promote("staging", "nope"));
  });
});
