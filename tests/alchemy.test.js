const { test } = require("node:test");
const assert = require("node:assert/strict");
const rows = require("../data/alchemy");
const db = require("../js/alchemy/math")(rows);
const { brew, find } = db.brewer();
const get = (mix, effect) => mix.effects.find(item => item.row.effect === effect);

test("each ingredient has four distinct effects and all IDs are preserved", () => {
  assert.equal(db.ingredients.length, 171);
  assert.equal(db.effects.length, 59);
  assert.equal(rows.length, 684);
  assert.equal(new Set(rows.map(r => r.effect_id)).size, 59);
  for (const ingredient of db.ingredients) {
    const items = rows.filter(r => r.ingredient === ingredient);
    assert.equal(new Set(items.map(r => r.effect_id)).size, 4);
    assert.equal(new Set(items.map(r => r.source)).size, 1);
  }
});

test("all 59 reference values at skill 100 with no perks", () => {
  for (const effect of db.effects) {
    const standard = rows.filter(r => r.effect === effect && r.magnitude_multiplier === 1 &&
      r.duration_multiplier === 1 && r.value_multiplier === 1);
    const mix = brew(standard.slice(0, 2).map(r => r.ingredient));
    assert.equal(get(mix, effect).gold, standard[0].value, effect);
  }
});

test("rejects repeated, unknown or incompatible ingredients", () => {
  for (const names of [["Wheat"], ["Wheat","Wheat"], ["Wheat","Blue Mountain Flower","Wheat"],
    ["Wheat","Invalid"], ["Wheat","Salt Pile"]]) assert.equal(brew(names), null);
});

test("two effects, rounded strength and cumulative perks", () => {
  const names = ["Blue Mountain Flower","Wheat"];
  assert.equal(brew(names).gold, 103);
  const mix = db.brewer({ rank:5, physician:true, benefactor:true, gear:100, seeker:true }).brew(names);
  assert.equal(get(mix,"Restore Health").magnitude, 206);
  assert.equal(get(mix,"Fortify Health").magnitude, 132);
  assert.equal(db.brewer({skill:15}).brew(names).effects.find(x => x.row.effect === "Restore Health").magnitude,22);
});

test("priority and the Damage Health duration exception are independent of selection order", () => {
  const names = ["Nirnroot","Crimson Nirnroot","River Betty"];
  const item = get(brew(names), "Damage Health");
  assert.equal(item.row.ingredient, "River Betty");
  assert.equal(item.duration,0);
  assert.equal(item.magnitude,30);
  assert.equal(item.gold,126);
  assert.deepEqual(brew(names).effects, brew([...names].reverse()).effects);
});

test("Salmon Roe scales Waterbreathing duration, not magnitude or gold twice", () => {
  const mix = brew(["Garlic","Nordic Barnacle","Salmon Roe"]);
  const item = get(mix,"Waterbreathing");
  assert.equal(item.duration,360);
  assert.equal(item.gold,1545);
  assert.equal(mix.gold,1899);
});

test("Benefactor and Poisoner respect classification, Purity strips opposite effects", () => {
  const names = ["Blue Butterfly Wing","Blue Mountain Flower"];
  const mix = db.brewer({benefactor:true,poisoner:true}).brew(names);
  assert.equal(mix.potion,false);
  assert.equal(get(mix,"Damage Magicka Regen").duration,38);
  assert.equal(get(mix,"Fortify Conjuration").magnitude,30);
  const pure = db.brewer({purity:true});
  assert.equal(pure.brew(names).gold,265);
  assert.equal(pure.brew(["Ectoplasm","Nightshade"]).effects.length,1);
  assert.equal(pure.find(["Damage Magicka Regen","Fortify Conjuration"],{size:2}).length,0);
});

test("finder returns every pair or triple once, with each requested effect", () => {
  const wanted = ["Fortify Health","Restore Health"];
  const pairs = find(wanted,{size:2,includeCC:false});
  assert.equal(pairs.length,1);
  assert.deepEqual(pairs[0].names,["Blue Mountain Flower","Wheat"]);
  const recipes = find(wanted,{size:3,includeCC:false});
  assert.ok(recipes.length > 0);
  const keys = new Set();
  for (const mix of recipes) {
    assert.equal(new Set(mix.names).size,3);
    assert.ok(mix.names.every(name => db.source(name)!=="CC"));
    assert.ok(wanted.every(effect => get(mix,effect)));
    assert.equal(mix.gold, brew(mix.names).gold);
    keys.add([...mix.names].sort().join("|"));
  }
  assert.equal(keys.size,recipes.length);
  const light = rows.filter(r => r.effect === "Light").length;
  const allTriples = light * (light-1) / 2 * (db.ingredients.length-light) + light*(light-1)*(light-2)/6;
  assert.equal(find(["Light"],{size:3,useful:false}).length,allTriples);
});
