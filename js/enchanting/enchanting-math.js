/**
 * Skyrim enchanting magnitude math aligned with UESP (Skyrim:Enchanting Effects).
 * https://en.uesp.net/wiki/Skyrim:Enchanting_Effects
 */

/**
 * @param {number} s - Value plugged into the skill term (already includes Ahzidal when applicable)
 * @returns {number}
 */
function skillMultiplierFromS(s) {
    return 1 + (s / 100) * ((s / 100) - 0.14) / 3.4;
}

/**
 * @param {object} opts
 * @param {number} opts.baseSkill - Enchanting skill slider (0–100)
 * @param {number} opts.potionMag - Fortify Enchanting potion display value (e.g. 32 for 32%)
 * @param {boolean} opts.hasAhzidal
 * @param {boolean} opts.hasUnofficialPatch
 * @returns {{ skillForMultiplier: number, potionMultiplier: number }}
 */
function resolveSkillAndPotion({ baseSkill, potionMag, hasAhzidal, hasUnofficialPatch }) {
    const potionEffect = potionMag / 100;
    let skillLine = baseSkill + (hasAhzidal ? 10 : 0);

    if (hasUnofficialPatch) {
        return {
            skillForMultiplier: skillLine,
            potionMultiplier: 1 + potionEffect
        };
    }

    return {
        skillForMultiplier: skillLine + potionMag,
        potionMultiplier: 1
    };
}

/**
 * @param {object} p
 * @param {'apparel'|'weapon'} p.itemType
 * @param {number} p.baseMag
 * @param {number} p.soulMult - Apparel only; use 1 for weapon max magnitude
 * @param {number} p.skillMultiplier
 * @param {number} p.potionMultiplier
 * @param {number} p.enchanterMult - 1 + enchanter rank (0–1)
 * @param {number} p.specificMult
 * @param {number} p.seekerMult
 * @param {number} [p.destructionMult=1] - Weapons only
 * @returns {{ net: number, preDestruction: number | null }}
 */
function computeMagnitude(p) {
    const {
        itemType,
        baseMag,
        soulMult,
        skillMultiplier,
        potionMultiplier,
        enchanterMult,
        specificMult,
        seekerMult,
        destructionMult = 1
    } = p;

    const common = baseMag * skillMultiplier * potionMultiplier * enchanterMult * specificMult * seekerMult;

    if (itemType === 'apparel') {
        const net = baseMag * soulMult * skillMultiplier * potionMultiplier * enchanterMult * specificMult * seekerMult;
        return { net: Math.floor(net), preDestruction: null };
    }

    const preDestruction = Math.floor(common);
    const net = Math.floor(preDestruction * destructionMult);
    return { net, preDestruction };
}

if (typeof module !== "undefined") {
    module.exports = { skillMultiplierFromS, resolveSkillAndPotion, computeMagnitude };
}
