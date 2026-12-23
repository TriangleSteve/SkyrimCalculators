# Skyrim Calculators

Open `index.html` and choose **Weapon Damage**, **Enchanting**, **Armor** or **Alchemy**. All four calculators work offline and on GitHub Pages. Use the link above each title to return home.

## Project layout

- `pages/` contains the four calculator pages.
- `js/shared/` contains input helpers, comparison and CSV controls, and the shared tempering formula.
- `js/weapon.js` and `js/armor.js` control their respective pages. `js/enchanting/` contains enchanting data, math and controls.
- `js/alchemy/` contains the brewing and search logic. See [data notes](data/README.md) for the editable CSV and offline copy.
- `assets/` contains styles and icons, including the GitHub mark from [Simple Icons](https://simpleicons.org/).
- `vendor/` contains Pico CSS. Run `node --test` from the root for the formula tests in `tests/`.

When upgrading from v2, replace the old site files with this folder’s contents. Remove the old root calculator HTML, CSS, SVG and JS files. Keep the repository’s hidden Git files.

## Alchemy

**Mix ingredients** starts with Blue Mountain Flower and Wheat at skill 100 with no perks. Click a field and type part of a name, then select an option or press Enter. Add an optional third ingredient. Every effect shared by at least two distinct ingredients appears unless removed by Purity. The effect cards report strength, duration, gold and the ingredient controlling the effect. Save a mixture under Compare & Export to download its inputs and results.

**Find by effect** requires every selected effect. Remove the default Restore Health tag for an unrelated search. The finder tests pairs and triples once each, and excludes Creation Club ingredients when requested. By default every ingredient must share a resulting effect. Turn off that filter to include otherwise unused third ingredients. Sort by total gold, effect count, or a selected effect’s magnitude or duration. Select **Mix** in a row to inspect and save it. Skills and perks carry over between modes.

### Calculation and data notes

The [Alchemy Effects table](https://en.uesp.net/wiki/Skyrim:Alchemy_Effects) supplies 684 rows covering 171 ingredients and 59 effects. Its row ordering within each effect controls ingredient priority. The highlighted scaling column determines whether strength modifies magnitude or duration. The effect with the highest pre-perk cost determines potion or poison, with alphabetical tie-breaking. Physician applies to the three Restore effects. Benefactor and Poisoner apply only to qualifying effects on the appropriate mixture. Purity excludes opposing effects before summing gold.

Gold estimates use rounded internal magnitude and duration and floor each effect’s value. The listed value multipliers generally describe the change already caused by magnitude or duration. We avoid applying them twice. The implementation accounts for the Damage Health zero-duration exception, estimates hidden Cure and Ravage properties from the source ratios, and follows the [dedicated Slow page](https://en.uesp.net/wiki/Skyrim:Slow) for weaker variants when its details differ from the summary table. Estimated gold may differ from the game for uncommon combinations. No barter modifiers, mods or unofficial patch adjustments are applied.

The [CSV](data/alchemy.csv) and its JavaScript copy adapt data from UESP contributors under [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/). See [data attribution and update instructions](data/README.md).

## Armor

Start with four Elven Gilded pieces (Head 13, Torso 35, Arms 8, Legs 8). Shield starts off with 21 base AR available when enabled. Each base rating field links to the [UESP armor tables](https://en.uesp.net/wiki/Skyrim:Armor#Light_Armor). The default skills are 100 with rank 5 in each basic armor perk. Set perks, tempering and effects start off. This gives 184 displayed armor, 100 hidden armor and 34.08% physical damage reduction.

Turn off empty slots or slots with clothing. Switching a slot off preserves its values. Each equipped piece uses its own armor type, base rating, and either a manual tier through Legendary (30) or its own smithing inputs. Torso receives the full improvement, other slots receive half. Fortify inputs take additional skill points.

### How the calculation works

The player model in `js/armor-math.js` follows the approximate [UESP Armor Rating formula](https://en.uesp.net/wiki/Skyrim:Armor#Armor_Rating) and its worked Dragonscale example. It rounds up after applying skill to base plus tempering, before multiplying by applicable perks. A shield uses its selected armor skill and inherits eligible body set multipliers, even across armor types. It does not receive Agile Defender or Juggernaut. The shield never determines whether the four body slots qualify.

Enable Matching Set only when you have the perk and the four body pieces match. Choose a named bonus only when wearing that complete set. The calculator checks for four light pieces for these named bonuses, but cannot infer item identities from ratings. A named bonus leaves your base ratings untouched.

The sticky number rounds the displayed rating to the nearest integer. The breakdown preserves fractional values. Physical reduction uses the unrounded sum plus 25 hidden points per equipped piece, multiplied by 0.12% and capped at 80%. The [armor cap](https://en.uesp.net/wiki/Skyrim:Armor#Armor_Cap) target is expressed in whole displayed points. This estimate excludes blocking, armor penetration, spell resistance and special equipment keyword exceptions.

### Effect references

- [Alteration](https://en.uesp.net/wiki/Skyrim:Alteration) covers Oakflesh through Ebonyflesh and the Mage Armor multipliers. Only a shield may be equipped for the multiplier in this model.
- [Dragon Aspect](https://en.uesp.net/wiki/Skyrim:Dragon_Aspect) adds 25 with one word or 100 total with two or three. [The Lord Stone](https://en.uesp.net/wiki/Skyrim:The_Lord_Stone) adds 50.
- [Nightingale and Shrouded](https://en.uesp.net/wiki/Skyrim:Powers) add 25 each. [Deathbrand](https://en.uesp.net/wiki/Skyrim:Deathbrand_Helm) adds 100. These flat effects count toward displayed rating, separately from hidden armor.

## Compare & Export

All four calculators keep their own list on the current page. Name and save each build, then download the CSV before navigating away. Clear saved removes all rows on that page. Armor compares displayed AR and physical damage reduction. Its CSV also records the cap, hidden armor, skills, effects, and equipment and tempering details for each slot. Enchanting exports the selected effect, active perks, patch mode, inputs and result.

## Enchanting

Choose apparel or weapon, then an effect. Set skill, Enchanter rank and any applicable perks. The breakdown updates immediately. Apparel uses soul size. Weapons show maximum magnitude and omit charge counts. The Unofficial Skyrim Patch option defaults to off. Vanilla adds potion strength to effective skill. Enabling the patch applies the potion as a multiplier.

The effect data, formulas and tests come from [vedjuk/skyrim-calcs](https://github.com/vedjuk/skyrim-calcs) under the [Unlicense](Enchanting-LICENSE.txt). The UI uses the same dark theme as the weapon page with [Pico CSS](vendor/Pico-LICENSE.md) bundled locally. Run `node --test` for the optional formula tests.

## Weapon damage

The tempering tier uses the same floored quality level as the damage formula. Levels 1–6 are Fine, Superior, Exquisite, Flawless, Epic and Legendary. Higher levels display as Legendary (2), Legendary (3) and so on. The number after the tier with a plus sign is the base damage added before combat multipliers. Export saved builds before leaving the page.

1. Choose the weapon type and enter its base damage. Archery also lets you enter ammunition damage.
2. Set your relevant weapon skill, perk rank, enchantment bonuses, potion bonus, and any optional combat perks or buffs.
3. Turn on **weapon improvement (tempering)** if the weapon has been smithed, then enter the smithing skill and bonuses that applied.
4. The sticky **Displayed Damage** value at the top updates automatically as you change inputs.
5. The **Damage** section shows the underlying calculated damage plus normal, power, sneak, and power-sneak attack totals.
6. Expand **Compare & Export** if you want to save multiple builds during the current session and download them together as a CSV file.

## Run locally

Open `index.html` directly in a browser, or serve the folder with any simple static web server.

## GitHub Pages

1. Push the files in this folder to the repository branch you want to publish.
2. Open the repository on GitHub.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select the branch and the root (`/`) folder.
6. Save.

The app is fully client-side. Saved comparison rows live only on the current calculator page.

## Source and contributions

The source code is available at [github.com/TriangleSteve/SkyrimCalculators](https://github.com/TriangleSteve/SkyrimCalculators/). Forks, stars, issues, and pull requests are welcome.

## AI use disclosure

AI assistance was used to help convert the original Python/Streamlit implementation into this static HTML, CSS, and JavaScript version. The calculator logic and behavior were adapted from the original app and reviewed during the conversion.

## Cloudflare Web Analytics

The homepage and each calculator load `js/shared/analytics.js`. It adds the Cloudflare beacon only on `trianglesteve.github.io` under `/SkyrimCalculators/`. Local files, localhost and other project paths skip the beacon. Update the hostname and path if you move the site.

In Cloudflare Web Analytics, select the hostname and use **Add filter → Path** to inspect individual pages. For example, the armor calculator uses `/SkyrimCalculators/pages/armor.html`. A direct visit to `index.html` may appear separately from the project root. If you install the same token on other projects, unfiltered totals may include those projects too.

For a new calculator under `pages/`, include `<script defer src="../js/shared/analytics.js"></script>` before the closing body tag. No calculator inputs or build names are explicitly sent by this integration.
