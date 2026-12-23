// UESP Skyrim:Alchemy Effects, Strength Equations and Multiple-Effect Potions.
function createAlchemy(rows) {
  const byIngredient = new Map(), byEffect = new Map();
  for (const row of rows) {
    if (!byIngredient.has(row.ingredient)) byIngredient.set(row.ingredient, []);
    if (!byEffect.has(row.effect)) byEffect.set(row.effect, []);
    byIngredient.get(row.ingredient).push(row);
    byEffect.get(row.effect).push(row.ingredient);
  }
  const ingredients = [...byIngredient.keys()].sort();
  const effects = [...byEffect.keys()].sort();
  const source = name => byIngredient.get(name)[0].source;
  const round = n => Math.round(n + 1e-9);

  function properties(row) {
    const { effect, ingredient, magnitude_multiplier: mag, duration_multiplier: dur, value_multiplier: val } = row;
    let m = row.base_mag * mag, d = round(row.base_dur * dur), adjustment = 1;
    // UESP's gold ratios normally describe the result of the formula, not an additional multiplier.
    if (effect === "Damage Health" && ["Nirnroot", "River Betty", "Emperor Parasol Moss"].includes(ingredient)) {
      d = 0;
    } else if (effect === "Cure Disease" && val !== 1) {
      m = 2;
    } else if (effect === "Cure Poison" && val !== 1) {
      m = 3;
    } else if (effect === "Slow" && ["Large Antlers", "Green Butterfly Wing", "Rot Scale"].includes(ingredient)) {
      // The dedicated Slow page gives the internal magnitude of these weak variants.
      m = 5;
    } else if (effect === "Ravage Stamina" && ingredient === "Deathbell") {
      d = 20;
    } else if (effect.startsWith("Ravage ") && val === 3.34) {
      d = 20;
    } else if (val !== 1 && Math.abs((mag * dur) ** 1.1 - val) > 0.08 && dur > 0) {
      adjustment = val / (mag * dur) ** 1.1;
    }
    return { m, d, adjustment };
  }
  const bases = new Map(rows.map(row => [row, properties(row)]));
  function measure(row, power) {
    const { m, d, adjustment } = bases.get(row);
    const magnitude = round(m * (row.scales === "magnitude" ? power : 1));
    const duration = round(d * (row.scales === "duration" ? power : 1));
    const factor = (magnitude || 1) * (duration ? duration / 10 : 1);
    const gold = Math.floor(row.base_cost * factor ** 1.1 * adjustment);
    return { row, magnitude, duration, gold };
  }

  function brewer(settings = {}) {
    const { skill = 100, gear = 0, rank = 0, seeker, physician, poisoner, benefactor, purity } = settings;
    const base = 4 * (1 + skill / 200) * (1 + gear / 100);
    const power = base * (1 + rank / 5) * (seeker ? 1.1 : 1);
    const scores = new Map(), cache = [new Map(), new Map()];
    function score(row) {
      if (!scores.has(row)) scores.set(row, measure(row, base).gold);
      return scores.get(row);
    }
    function evaluate(row, potion) {
      const memo = cache[Number(potion)];
      if (!memo.has(row)) {
        const restore = physician && /^Restore (Health|Magicka|Stamina)$/.test(row.effect);
        const bonus = row.positive === potion && (potion ? benefactor : poisoner);
        memo.set(row, measure(row, power * (restore ? 1.25 : 1) * (bonus ? 1.25 : 1)));
      }
      return memo.get(row);
    }

    function brew(names) {
      if (names.length < 2 || names.length > 3 || new Set(names).size !== names.length ||
          names.some(name => !byIngredient.has(name))) return null;
      const seen = new Map(), shared = new Map();
      for (const name of names) {
        for (const row of byIngredient.get(name)) {
          const first = seen.get(row.effect);
          if (!first || row.priority < first.priority) seen.set(row.effect, row);
          if (first) shared.set(row.effect, seen.get(row.effect));
        }
      }
      if (!shared.size) return null;
      // Classification precedes perk boosts. Break equal-cost ties consistently across input orders.
      const ordered = [...shared.values()].sort((a,b) => score(b) - score(a) || a.effect.localeCompare(b.effect));
      const potion = ordered[0].positive;
      const results = ordered.filter(row => !purity || row.positive === potion).map(row => evaluate(row, potion));
      return { names, potion, effects: results, gold: results.reduce((sum, item) => sum + item.gold, 0) };
    }

    function find(wanted, { size = 0, useful = true, includeCC = true } = {}) {
      if (!wanted.length || wanted.some(e => !byEffect.has(e))) return [];
      const allowed = name => includeCC || source(name) !== "CC";
      // Every match must contain a pair sharing the rarest requested effect.
      const seed = wanted.map(e => byEffect.get(e).filter(allowed)).sort((a,b) => a.length - b.length)[0];
      const available = ingredients.filter(allowed);
      const matches = [];
      function consider(names) {
        const result = brew(names);
        if (!result || !wanted.every(e => result.effects.some(item => item.row.effect === e))) return;
        if (useful && names.length === 3 && !names.every(name =>
          byIngredient.get(name).some(r => result.effects.some(item => item.row.effect === r.effect)))) return;
        matches.push(result);
      }
      for (let i = 0; i < seed.length; i++) {
        for (let j = i + 1; j < seed.length; j++) {
          const a = seed[i], b = seed[j];
          if (size !== 3) consider([a,b]);
          if (size === 2) continue;
          for (const c of available) {
            const k = seed.indexOf(c);
            if (k !== -1 && k <= j) continue;
            consider([a,b,c]);
          }
        }
      }
      return matches;
    }
    return { brew, find };
  }
  return { ingredients, effects, source, brewer };
}

if (typeof module !== "undefined") module.exports = createAlchemy;
