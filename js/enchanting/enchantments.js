const skyrimEnchantments = {
    weapon: [
        { id: 'fire_damage', name: 'Fire Damage', base: 10, perks: ['perk-fire', 'dest-fire'] },
        { id: 'frost_damage', name: 'Frost Damage', base: 10, perks: ['perk-frost', 'dest-frost'] },
        { id: 'shock_damage', name: 'Shock Damage', base: 10, perks: ['perk-storm', 'dest-shock'] },
        { id: 'chaos_damage', name: 'Chaos Damage', base: 10, perks: ['perk-fire', 'perk-frost', 'perk-storm', 'dest-fire', 'dest-frost', 'dest-shock'] },
        // UESP weapon table base magnitudes (Grand soul, 0 skill, no perks)
        { id: 'absorb_health', name: 'Absorb Health', base: 8, perks: [] },
        { id: 'absorb_magicka', name: 'Absorb Magicka', base: 10, perks: [] },
        { id: 'absorb_stamina', name: 'Absorb Stamina', base: 10, perks: [] },
        { id: 'damage_magicka', name: 'Damage Magicka', base: 15, perks: [] },
        { id: 'damage_stamina', name: 'Damage Stamina', base: 15, perks: [] },
        { id: 'banish', name: 'Banish', base: 10, perks: [] },
        { id: 'fear', name: 'Fear', base: 10, perks: [] },
        { id: 'turn_undead', name: 'Turn Undead', base: 10, perks: [] },
        // Duration scales with enchanting; chance portion is fixed in-game (UESP)
        { id: 'paralyze', name: 'Paralyze (seconds)', base: 2, perks: [] },
        { id: 'soul_trap', name: 'Soul Trap (seconds)', base: 4, perks: [] }
    ],
    apparel: [
        { id: 'fortify_health', name: 'Fortify Health', base: 20, perks: ['perk-corpus'] },
        { id: 'fortify_magicka', name: 'Fortify Magicka', base: 20, perks: ['perk-corpus'] },
        { id: 'fortify_stamina', name: 'Fortify Stamina', base: 20, perks: ['perk-corpus'] },
        // Regenerate * (UESP): not boosted by Corpus Enchanter (that perk is pool-only)
        { id: 'regenerate_health', name: 'Regenerate Health', base: 10, perks: [] },
        { id: 'regenerate_magicka', name: 'Regenerate Magicka', base: 20, perks: [] },
        { id: 'regenerate_stamina', name: 'Regenerate Stamina', base: 10, perks: [] },

        { id: 'fortify_alchemy', name: 'Fortify Alchemy', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_smithing', name: 'Fortify Smithing', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_alteration', name: 'Fortify Alteration', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_conjuration', name: 'Fortify Conjuration', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_destruction', name: 'Fortify Destruction', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_illusion', name: 'Fortify Illusion', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_restoration', name: 'Fortify Restoration', base: 8, perks: ['perk-insightful'] },
        // Robes: −5% school cost + Regenerate Magicka; regen part is fixed magnitude (UESP ref. FixedMagnitude)
        {
            id: 'robe_alteration_regen',
            name: 'Robe: Alteration + Regen Magicka',
            base: 5,
            baseLabel: 'Base (Fortify school line, −5% at 0 skill)',
            perks: ['perk-insightful'],
            fixedSecondary: { label: 'Regenerate Magicka', percent: 10 }
        },
        {
            id: 'robe_conjuration_regen',
            name: 'Robe: Conjuration + Regen Magicka',
            base: 5,
            baseLabel: 'Base (Fortify school line, −5% at 0 skill)',
            perks: ['perk-insightful'],
            fixedSecondary: { label: 'Regenerate Magicka', percent: 10 }
        },
        {
            id: 'robe_destruction_regen',
            name: 'Robe: Destruction + Regen Magicka',
            base: 5,
            baseLabel: 'Base (Fortify school line, −5% at 0 skill)',
            perks: ['perk-insightful'],
            fixedSecondary: { label: 'Regenerate Magicka', percent: 10 }
        },
        {
            id: 'robe_illusion_regen',
            name: 'Robe: Illusion + Regen Magicka',
            base: 5,
            baseLabel: 'Base (Fortify school line, −5% at 0 skill)',
            perks: ['perk-insightful'],
            fixedSecondary: { label: 'Regenerate Magicka', percent: 10 }
        },
        {
            id: 'robe_restoration_regen',
            name: 'Robe: Restoration + Regen Magicka',
            base: 5,
            baseLabel: 'Base (Fortify school line, −5% at 0 skill)',
            perks: ['perk-insightful'],
            fixedSecondary: { label: 'Regenerate Magicka', percent: 10 }
        },
        // Base 13: UESP "Base Magnitude" column (+13% damage / skill effect, etc.)
        { id: 'fortify_archery', name: 'Fortify Archery', base: 13, perks: ['perk-insightful'] },
        { id: 'fortify_one_handed', name: 'Fortify One-Handed', base: 13, perks: ['perk-insightful'] },
        { id: 'fortify_two_handed', name: 'Fortify Two-Handed', base: 13, perks: ['perk-insightful'] },
        { id: 'fortify_block', name: 'Fortify Block', base: 13, perks: ['perk-insightful'] },
        // Base 8: +8 skill (UESP)
        { id: 'fortify_heavy_armor', name: 'Fortify Heavy Armor', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_light_armor', name: 'Fortify Light Armor', base: 8, perks: ['perk-insightful'] },
        { id: 'fortify_sneak', name: 'Fortify Sneak', base: 13, perks: ['perk-insightful'] },
        { id: 'fortify_lockpicking', name: 'Fortify Lockpicking', base: 13, perks: ['perk-insightful'] },
        { id: 'fortify_pickpocket', name: 'Fortify Pickpocket', base: 13, perks: ['perk-insightful'] },
        { id: 'fortify_barter', name: 'Fortify Barter', base: 8, perks: ['perk-insightful'] },

        { id: 'fortify_unarmed', name: 'Fortify Unarmed', base: 5, perks: [] },
        { id: 'fortify_carry_weight', name: 'Fortify Carry Weight', base: 15, perks: [] },
        { id: 'resist_magic', name: 'Resist Magic', base: 8, perks: [] },
        { id: 'resist_fire', name: 'Resist Fire', base: 15, perks: [] },
        { id: 'resist_frost', name: 'Resist Frost', base: 15, perks: [] },
        { id: 'resist_shock', name: 'Resist Shock', base: 15, perks: [] },
        { id: 'resist_disease', name: 'Resist Disease', base: 25, perks: [] },
        { id: 'resist_poison', name: 'Resist Poison', base: 15, perks: [] },
        { id: 'waterbreathing', name: 'Waterbreathing', base: 1, perks: [] },
        { id: 'muffle', name: 'Muffle', base: 0.5, perks: [] }
    ]
};
