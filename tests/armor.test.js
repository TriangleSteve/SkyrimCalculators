const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateArmor } = require("../js/armor-math.js");

const gear = (bases, legendary = false) => bases.map((base, i) => ({
  slot: ["Head", "Torso", "Arms", "Legs", "Shield"][i],
  type: 0, base, improvement: legendary ? (i === 1 ? 20 : 10) : 0
}));
const skills = [
  { skill: 100, rank: 5, fit: true, matching: true },
  { skill: 50, rank: 1, fit: false, matching: false }
];
const effects = { mageRank: 0, flesh: 0, lord: false, dragon: 0, setBonus: 0 };
test("UESP Dragonscale worked example, including the shield", () => {
  const result = calculateArmor(gear([17,41,12,12,29], true), skills, effects);
  assert.deepEqual(result.ratings, {
    Head: 118.75, Torso: 268.75, Arms: 96.875, Legs: 96.875, Shield: 85.9375
  });
  assert.equal(result.displayed, 667.1875);
  assert.equal(result.reduction, 80);
});
test("opposite shield retains body bonuses but uses its own skill and no rank", () => {
  const pieces = gear([13,35,8,8,21]);
  pieces[4].type = 1;
  const r = calculateArmor(pieces, skills, effects);
  assert.equal(r.ratings.Shield, 26 * 1.5625);
  assert.equal(r.cap, 542);
  assert.equal(r.hidden, 125);
  assert.equal(calculateArmor(pieces.slice(0,4), skills, effects).cap, 567);
});
test("mixed armor disables both body multipliers and named light sets", () => {
  const pieces = gear([13,35,8,8,21]);
  pieces[0].type = 1;
  const r = calculateArmor(pieces, skills, {...effects, setBonus: 100});
  assert.equal(r.ratings.Head, 19.2);
  assert.equal(r.ratings.Torso, 98);
  assert.equal(r.setBonus, 0);
  assert.equal(r.fullType, null);
});
test("Mage Armor permits a shield and bonuses stack separately", () => {
  const pieces = gear([13,35,8,8,21]);
  const buffs = {...effects, mageRank: 3, flesh: 100, dragon: 100, lord: true, setBonus: 25};
  assert.equal(calculateArmor(pieces.slice(4), skills, buffs).extra, 450);
  assert.equal(calculateArmor(pieces, skills, buffs).extra, 275);
  assert.equal(calculateArmor([], skills, buffs).cap, 667);
  assert.equal(calculateArmor([], skills, buffs).reduction, 54);
});
