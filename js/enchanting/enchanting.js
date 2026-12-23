const type = $("calc-type");
const effect = $("enchantment-select");

function populateEffects() {
  effect.replaceChildren(...skyrimEnchantments[type.value].map(enchantment =>
    new Option(enchantment.name, enchantment.id)
  ));
}

function render() {
  const itemType = type.value;
  const weapon = itemType === "weapon";
  const enchantment = skyrimEnchantments[itemType].find(e => e.id === effect.value);
  const { base: baseMag, perks, fixedSecondary } = enchantment;
  $("soul-field").hidden = weapon;
  $("charge-note").hidden = !weapon;
  $("perks").hidden = !perks.length;
  for (const input of $("perks").querySelectorAll("input")) {
    input.closest("label").hidden = !perks.includes(input.id);
  }

  const active = perks.filter(id => $(id).checked);
  const specificMult = 1 + 0.25 * active.filter(id => id.startsWith("perk-")).length;
  const destructionMult = 1 + 0.5 * active.filter(id => id.startsWith("dest-")).length;
  const baseSkill = Number($("enchanting-skill").value);
  const rank = Number($("enchanter-rank").value);
  $("skill-display").value = baseSkill;
  $("rank-display").value = rank;
  const enchanterMult = 1 + rank / 5;
  const soulMult = weapon ? 1 : Number($("soul-gem").value);
  const seekerMult = $("effect-seeker").checked ? 1.1 : 1;
  const hasUnofficialPatch = $("unofficial-patch").checked;
  $("patch-note").textContent = hasUnofficialPatch
    ? "The potion multiplies enchantment strength."
    : "In vanilla Skyrim, the potion adds its value to your effective skill.";
  const { skillForMultiplier, potionMultiplier } = resolveSkillAndPotion({
    baseSkill, potionMag: Math.max(0, Number($("potion-magnitude").value)),
    hasAhzidal: $("effect-ahzidal").checked, hasUnofficialPatch
  });
  const skillMultiplier = skillMultiplierFromS(skillForMultiplier);
  const { net, preDestruction } = computeMagnitude({
    itemType, baseMag, soulMult, skillMultiplier, potionMultiplier,
    enchanterMult, specificMult, seekerMult, destructionMult
  });

  const label = weapon ? "Maximum Magnitude" : fixedSecondary ? "Spell Cost Reduction" : "Net Magnitude";
  const value = fixedSecondary ? net + "%" : net;
  $("magnitude-label").textContent = label;
  $("effect-name").textContent = enchantment.name;
  $("net-magnitude").textContent = value;

  const rows = document.createDocumentFragment();
  function add(name, amount) {
    const row = document.createElement("div");
    const title = document.createElement("span");
    const result = document.createElement("strong");
    title.textContent = name;
    result.textContent = amount;
    row.append(title, result);
    rows.append(row);
  }
  add(label, value);
  if (fixedSecondary) add(fixedSecondary.label + " (fixed)", "+" + fixedSecondary.percent + "%");
  add("Base Magnitude", baseMag);
  if (!weapon) add("Soul Size", "×" + soulMult);
  add("Effective Skill", skillForMultiplier);
  add("Skill Multiplier", "×" + skillMultiplier.toFixed(4));
  if (potionMultiplier !== 1) add("Potion", "×" + Number(potionMultiplier.toFixed(4)));
  add("Enchanter", "×" + enchanterMult);
  if (specificMult > 1) add("Effect Perks", "×" + specificMult);
  if (seekerMult > 1) add("Seeker of Sorcery", "×" + seekerMult);
  if (destructionMult > 1) {
    add("Before Destruction", preDestruction);
    add("Destruction Perks", "×" + destructionMult);
  }
  $("breakdown").replaceChildren(rows);

  return {
    "Item Type": type.selectedOptions[0].text,
    Effect: enchantment.name,
    Magnitude: net,
    "Fixed Effect": fixedSecondary ? fixedSecondary.label + " +" + fixedSecondary.percent + "%" : "",
    "Base Magnitude": baseMag,
    "Soul Size": weapon ? "" : $("soul-gem").selectedOptions[0].text,
    "Enchanting Skill": baseSkill,
    "Enchanter Rank": rank,
    "Active Perks": active.map(id => $(id).closest("label").textContent.trim()).join(", "),
    "Potion (%)": Math.max(0, numberValue("potion-magnitude")),
    "Ahzidal’s Genius": checked("effect-ahzidal"),
    "Seeker of Sorcery": checked("effect-seeker"),
    "Unofficial Patch": hasUnofficialPatch,
    "Effective Skill": skillForMultiplier,
    "Skill Multiplier": skillMultiplier,
    "Potion Multiplier": potionMultiplier,
    "Pre-Destruction": preDestruction
  };
}

type.addEventListener("input", populateEffects);
document.querySelector(".input-stack").addEventListener("input", render);
populateEffects();
render();

setupComparison({
  columns: ["Name", "Effect", "Magnitude"],
  example: "Fire Damage, grand soul",
  filename: "enchanting-results.csv",
  snapshot: render
});
