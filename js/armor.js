const defaults = { Head: 13, Torso: 35, Arms: 8, Legs: 8, Shield: 21 };
const slots = Object.keys(defaults);
const profiles = [
  ["Light Armor", "Agile Defender", "Custom Fit"],
  ["Heavy Armor", "Juggernaut", "Well Fitted"]
];

function slider(id, label, min, max, value) {
  return `<label>${label}
    <span class="range-row">
      <input type="range" id="${id}" min="${min}" max="${max}" value="${value}">
      <output for="${id}"></output>
    </span>
  </label>`;
}

function toggle(id, label, enabled = false) {
  return `<label class="switch-line">
    <input type="checkbox" role="switch" id="${id}" ${enabled ? "checked" : ""}>${label}
  </label>`;
}

$("skills").innerHTML = profiles.map(([type, perk, fit], index) => `
  <div id="profile${index}">
    <h3>${type}</h3>
    ${slider("skill" + index, "Skill Level", 15, 100, 100)}
    ${slider("rank" + index, perk + " Rank", 0, 5, 5)}
    <label>Fortify ${type} (points)
      <input id="fortify${index}" type="number" min="0" step="1" value="0">
    </label>
    <fieldset class="check-list">
      ${toggle("fit" + index, fit)}
      ${toggle("matching" + index, "Matching Set")}
    </fieldset>
  </div>`).join("");

const tierOptions = Array.from({ length: 36 }, (_, level) =>
  `<option value="${level}">${temperingAtLevel(level).tier}</option>`
).join("");

$("slots").innerHTML = slots.map(slot => `
  <article aria-labelledby="${slot}-title">
    <header class="results-header">
      <h2 id="${slot}-title">${slot}</h2>
      <label class="switch-line">
        <input id="${slot}-enabled" type="checkbox" role="switch" ${slot === "Shield" ? "" : "checked"}
          aria-label="Equip ${slot}" aria-controls="${slot}-fields">
      </label>
    </header>
    <small class="slot-hint" id="${slot}-hint" hidden>No armor in slot</small>
    <div id="${slot}-fields">
      <div class="form-grid">
        <label>Base Armor Rating
          <input type="number" id="${slot}-base" min="0" step="1" value="${defaults[slot]}" required inputmode="numeric">
          <small><a href="https://en.uesp.net/wiki/Skyrim:Armor#Light_Armor" target="_blank" rel="noreferrer">UESP armor reference</a></small>
        </label>
        <label>Armor Type
          <select id="${slot}-type">
            <option value="0">Light Armor</option>
            <option value="1">Heavy Armor</option>
          </select>
        </label>
        <label>Tempering Method
          <select id="${slot}-method">
            <option value="tier">Choose a tier</option>
            <option value="smithing">Calculate from smithing</option>
          </select>
        </label>
        <label id="${slot}-manual">Tempering Tier
          <select id="${slot}-tier">${tierOptions}</select>
        </label>
      </div>
      ${slot === "Shield" ? `<small class="muted">Uses the shield’s armor skill and qualifying body set bonuses. Agile Defender and Juggernaut do not apply.</small>` : ""}
      <div id="${slot}-smithing" hidden>
        <div class="form-grid">
          ${slider(slot + "-skill", "Smithing Skill", 15, 100, 100)}
          <label>Smithing Enchantments (%)
            <input type="number" id="${slot}-ench" min="0" step="any" value="0">
          </label>
          <label>Smithing Potion (%)
            <input type="number" id="${slot}-potion" min="0" step="any" value="0">
          </label>
        </div>
        <fieldset class="check-list">
          ${toggle(slot + "-perk", "Has associated smithing perk")}
          ${toggle(slot + "-seeker", "Seeker of Might (+10% smithing)")}
        </fieldset>
      </div>
      <p class="piece" id="${slot}-preview"></p>
    </div>
  </article>`).join("");

for (const slot of [...slots, "Effects"]) {
  $("pieces").insertAdjacentHTML("beforeend",
    `<div><span>${slot}</span><strong id="${slot}-result"></strong></div>`);
}

const format = value => Number(value.toFixed(4));

function renderArmor() {
  document.querySelectorAll("output").forEach(output => {
    output.value = $(output.getAttribute("for")).value;
  });
  const skills = profiles.map((_, i) => ({
    skill: numberValue("skill" + i) + numberValue("fortify" + i),
    rank: numberValue("rank" + i),
    fit: checked("fit" + i),
    matching: checked("matching" + i)
  }));
  const pieces = [];
  let invalid = skills.some((_, i) => !$("fortify" + i).validity.valid);
  for (const slot of slots) {
    const equipped = checked(slot + "-enabled");
    $(slot + "-fields").hidden = !equipped;
    $(slot + "-hint").hidden = equipped;
    if (!equipped) {
      $(slot + "-result").textContent = "—";
      continue;
    }
    const auto = $(slot + "-method").value === "smithing";
    $(slot + "-manual").hidden = auto;
    $(slot + "-smithing").hidden = !auto;
    const preview = $(slot + "-preview");
    const fields = auto ? ["base", "ench", "potion"] : ["base"];
    if (fields.some(key => !$(slot + "-" + key).validity.valid)) {
      invalid = true;

      preview.textContent = "Use a whole number for base armor and nonnegative bonuses.";
      continue;
    }
    const level = auto ? calculateTempering(
      numberValue(slot + "-skill"), checked(slot + "-perk"),
      numberValue(slot + "-ench") / 100, numberValue(slot + "-potion") / 100,
      checked(slot + "-seeker")
    ).level : numberValue(slot + "-tier");
    const { tier, improvement } = temperingAtLevel(level, slot === "Torso");
    const base = numberValue(slot + "-base");
    pieces.push({ slot, type: numberValue(slot + "-type"), base, improvement, tier });
  }

  $("saveResult").disabled = invalid;
  if (invalid) {
    document.querySelectorAll(".results-column strong, #subtotal, .piece").forEach(el => el.textContent = "—");
    $("equipped").textContent = "Check highlighted inputs";
    $("remaining").textContent = "Enter whole, nonnegative ratings and skill bonuses.";
    $("cap-meter").value = 0;
    for (const id of ["fit-note", "mage-note", "set-note"]) $(id).textContent = "";
    return;
  }

  const effects = {
    mageRank: numberValue("mage"), flesh: numberValue("flesh"),
    lord: checked("lord"), dragon: numberValue("dragon"),
    setBonus: { nightingale: 25, shrouded: 25, deathbrand: 100 }[$("setBonus").value] || 0
  };
  const r = calculateArmor(pieces, skills, effects);
  const body = pieces.filter(piece => piece.slot !== "Shield");
  $("fit-note").textContent = r.fullType === null
    ? "Fit and Matching Set are inactive for mixed or incomplete armor."
    : profiles[r.fullType][0] + " set · " + ([
        skills[r.fullType].fit && profiles[r.fullType][2],
        skills[r.fullType].matching && "Matching Set"
      ].filter(Boolean).join(" + ") || "No set perks selected");
  $("mage-note").textContent = body.length
    ? "Body armor disables Mage Armor. A shield alone allows the multiplier."
    : `Mage Armor ×${r.mage} · Flesh spell +${r.flesh} AR`;
  $("set-note").textContent = effects.setBonus && !r.setBonus
    ? "Set bonus inactive. All four body slots must be equipped with light armor."
    : "Choose a set bonus only when wearing its four named pieces. Base ratings stay as entered.";

  for (const piece of pieces) {
    const { slot, tier, base, improvement } = piece;
    const value = format(r.ratings[slot]);
    $(slot + "-preview").textContent = `${tier} (+${format(improvement)}) · ${base} base → ${value} AR`;
    $(slot + "-result").textContent = value;
  }
  $("Effects-result").textContent = "+" + r.extra;
  $("subtotal").textContent = Math.round(r.displayed);
  $("total").textContent = format(r.displayed);
  $("hidden-ar").textContent = "+" + r.hidden;
  $("cap").textContent = r.cap;
  const percent = Number(r.reduction.toFixed(3)) + "%";
  $("equipped").textContent = `${pieces.length}/5 equipped · ${percent} reduction`;
  $("reduction").textContent = percent;
  $("cap-meter").value = r.reduction;
  $("remaining").textContent = r.reduction >= 80
    ? "80% cap reached"
    : `${Math.ceil(80 / 0.12 - r.hidden - r.displayed)} more AR to reach 80%`;
  return { pieces, skills, effects, r, percent };
}

function armorSnapshot() {
  const { pieces, skills, effects, r, percent } = renderArmor();
  const row = {
    "AR": format(r.displayed),
    "Damage Reduction": percent,
    "Hidden AR": r.hidden,
    "Displayed AR for Cap": r.cap,
    "Equipped Pieces": pieces.length,
    "Equipment AR": format(r.equipment),
    "Effects AR": r.extra,
    "Flesh Spell": $("flesh").selectedOptions[0].text,
    "Mage Armor Rank": effects.mageRank,
    "Applied Flesh AR": r.flesh,
    "Dragon Aspect AR": effects.dragon,
    "Lord Stone": effects.lord,
    "Full Set": $("setBonus").selectedOptions[0].text,
    "Applied Set AR": r.setBonus
  };
  profiles.forEach(([type, perk, fit], i) => {
    row[type + " Skill"] = numberValue("skill" + i);
    row["Fortify " + type] = numberValue("fortify" + i);
    row[perk + " Rank"] = skills[i].rank;
    row[fit] = skills[i].fit;
    row[type + " Matching Set"] = skills[i].matching;
  });

  // Keep headers identical even if the first saved build has empty slots.
  for (const slot of slots) {
    const piece = pieces.find(item => item.slot === slot);
    const auto = piece && $(slot + "-method").value === "smithing";
    row[slot + " Equipped"] = Boolean(piece);
    row[slot + " Type"] = piece ? profiles[piece.type][0] : "";
    row[slot + " Base AR"] = piece?.base ?? "";
    row[slot + " Tempering Method"] = piece ? $(slot + "-method").value : "";
    row[slot + " Tier"] = piece?.tier ?? "";
    row[slot + " Tempering Bonus"] = piece ? format(piece.improvement) : "";
    row[slot + " AR"] = piece ? format(r.ratings[slot]) : "";
    row[slot + " Smithing Skill"] = auto ? numberValue(slot + "-skill") : "";
    row[slot + " Smithing Perk"] = auto ? checked(slot + "-perk") : "";
    row[slot + " Smithing Enchantments (%)"] = auto ? numberValue(slot + "-ench") : "";
    row[slot + " Smithing Potion (%)"] = auto ? numberValue(slot + "-potion") : "";
    row[slot + " Seeker of Might"] = auto ? checked(slot + "-seeker") : "";
  }
  return row;
}

setupComparison({
  columns: ["Name", "AR", "Damage Reduction"],
  example: "Elven Gilded with shield",
  filename: "armor-results.csv",
  snapshot: armorSnapshot
});
document.querySelector(".input-stack").addEventListener("input", renderArmor);
renderArmor();
