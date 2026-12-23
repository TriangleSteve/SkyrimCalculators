const SEEKER_OF_MIGHT_MULTIPLIER = 1.10;

function calculateTempering(smithingLevel, hasPerk, enchantmentBonus, potionBonus, seekerOfMight) {
  const effectiveSkill =
    (smithingLevel - 13.29) *
      (1 + (hasPerk ? 1 : 0)) *
      (1 + enchantmentBonus) *
      (1 + potionBonus) *
      (seekerOfMight ? SEEKER_OF_MIGHT_MULTIPLIER : 1.0) +
    13.29;

  const level = Math.floor((effectiveSkill + 38) * 3 / 103);
  return temperingAtLevel(level);
}

function temperingAtLevel(level, torso = false) {
  if (!level) return { tier: "Untempered", improvement: 0 };
  const tiers = ["", "Fine", "Superior", "Exquisite", "Flawless", "Epic", "Legendary"];
  return {
    level,
    tier: level > 6 ? `Legendary (${level - 5})` : tiers[level],
    improvement: (3.6 * level - 1.6) * (torso ? 1 : 0.5)
  };
}

if (typeof module !== "undefined") {
  module.exports = { calculateTempering, temperingAtLevel };
}
