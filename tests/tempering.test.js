const assert = require("node:assert/strict");
const { test } = require("node:test");
const { calculateTempering, temperingAtLevel } = require("../js/shared/tempering.js");

test("manual tier labels include Legendary through Legendary (30)", () => {
  assert.equal(temperingAtLevel(0).improvement, 0);
  assert.equal(temperingAtLevel(6).tier, "Legendary");
  assert.equal(temperingAtLevel(7).tier, "Legendary (2)");
  assert.equal(temperingAtLevel(35).tier, "Legendary (30)");
});

test("smithing and manual tier selection agree", () => {
  const weapon = calculateTempering(100, true, 0, 0, false);
  assert.deepEqual(weapon, temperingAtLevel(6));
  assert.equal(weapon.improvement, 10);
  assert.equal(temperingAtLevel(weapon.level, true).improvement, 20);
  assert.equal(calculateTempering(100, true, 0, 0.25, false).level, 7);
});
