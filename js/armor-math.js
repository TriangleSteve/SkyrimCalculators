// Player formulas and rounding order from https://en.uesp.net/wiki/Skyrim:Armor#Armor_Rating
// Each piece has its own armor class (0 light, 1 heavy). The shield never decides set eligibility.
function calculateArmor(pieces, profiles, effects) {
  const worn = pieces.filter(piece => piece.slot !== "Shield");
  const fullType = worn.length === 4 && worn.every(p => p.type === worn[0].type)
    ? worn[0].type : null;
  const suit = profiles[fullType];
  const fit = suit?.fit ? 1.25 : 1;
  const matching = suit?.matching ? 1.25 : 1;
  const ratings = {};
  for (const piece of pieces) {
    const profile = profiles[piece.type];
    // Tempering is in tenths. Avoid rounding an exact integer up due to floating-point noise.
    const tenths = Math.round((piece.base + piece.improvement) * 10);
    const scaled = Math.ceil(tenths * (250 + profile.skill) / 2500);
    const rank = piece.slot === "Shield" ? 0 : profile.rank;
    ratings[piece.slot] = scaled * fit * matching * (5 + rank) / 5;
  }
  const equipment = Object.values(ratings).reduce((sum, value) => sum + value, 0);
  const mage = worn.length ? 1 : [1, 2, 2.5, 3][effects.mageRank];
  const flesh = effects.flesh * mage;
  const setBonus = fullType === 0 ? effects.setBonus : 0;
  const extra = flesh + effects.dragon + (effects.lord ? 50 : 0) + setBonus;
  const displayed = equipment + extra;
  const hidden = 25 * pieces.length;
  const cap = 667 - hidden;
  const reduction = Math.min(80, (displayed + hidden) * 0.12);
  return { ratings, equipment, fullType, mage, flesh, setBonus, extra, displayed, hidden, cap, reduction };
}

if (typeof module !== "undefined") module.exports = { calculateArmor };
