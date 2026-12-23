const assert = require('node:assert/strict');
const { describe, it } = require('node:test');
const { skillMultiplierFromS, resolveSkillAndPotion, computeMagnitude } = require('../js/enchanting/enchanting-math.js');

describe('skillMultiplierFromS', () => {
    it('matches UESP curve at 100 skill', () => {
        const m = skillMultiplierFromS(100);
        assert.ok(m > 1.25 && m < 1.26);
    });
});

describe('resolveSkillAndPotion', () => {
    it('USKP: potion is separate multiplier, not in skill term', () => {
        const r = resolveSkillAndPotion({
            baseSkill: 100,
            potionMag: 32,
            hasAhzidal: false,
            hasUnofficialPatch: true
        });
        assert.equal(r.skillForMultiplier, 100);
        assert.equal(r.potionMultiplier, 1.32);
    });

    it('vanilla: potion adds flat to effective skill, no extra potion mult', () => {
        const r = resolveSkillAndPotion({
            baseSkill: 100,
            potionMag: 32,
            hasAhzidal: false,
            hasUnofficialPatch: false
        });
        assert.equal(r.skillForMultiplier, 132);
        assert.equal(r.potionMultiplier, 1);
    });

    it('includes Ahzidal before applying vanilla potion add', () => {
        const r = resolveSkillAndPotion({
            baseSkill: 100,
            potionMag: 25,
            hasAhzidal: true,
            hasUnofficialPatch: false
        });
        assert.equal(r.skillForMultiplier, 135);
    });
});

describe('computeMagnitude', () => {
    it('Fortify One-Handed style: UESP +13 base, 100 skill, 5/5, insightful, grand ≈ 40%', () => {
        const { skillForMultiplier, potionMultiplier } = resolveSkillAndPotion({
            baseSkill: 100,
            potionMag: 0,
            hasAhzidal: false,
            hasUnofficialPatch: true
        });
        const sm = skillMultiplierFromS(skillForMultiplier);
        const r = computeMagnitude({
            itemType: 'apparel',
            baseMag: 13,
            soulMult: 1,
            skillMultiplier: sm,
            potionMultiplier,
            enchanterMult: 2,
            specificMult: 1.25,
            seekerMult: 1
        });
        assert.equal(r.net, 40);
    });

    it('weapon max magnitude ignores soul gem', () => {
        const { skillForMultiplier, potionMultiplier } = resolveSkillAndPotion({
            baseSkill: 100,
            potionMag: 0,
            hasAhzidal: false,
            hasUnofficialPatch: true
        });
        const sm = skillMultiplierFromS(skillForMultiplier);
        const withSoul = computeMagnitude({
            itemType: 'apparel',
            baseMag: 10,
            soulMult: 0.5,
            skillMultiplier: sm,
            potionMultiplier,
            enchanterMult: 2,
            specificMult: 1,
            seekerMult: 1
        });
        const weapon = computeMagnitude({
            itemType: 'weapon',
            baseMag: 10,
            soulMult: 0.5,
            skillMultiplier: sm,
            potionMultiplier,
            enchanterMult: 2,
            specificMult: 1,
            seekerMult: 1,
            destructionMult: 1
        });
        assert.equal(weapon.net, Math.floor(10 * sm * potionMultiplier * 2));
        assert.ok(withSoul.net < weapon.net || withSoul.net === weapon.net);
        assert.ok(withSoul.net <= Math.floor(10 * sm * potionMultiplier * 2));
    });
});
