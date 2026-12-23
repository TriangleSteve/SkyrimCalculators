# Alchemy reference data

[UESP contributors, Skyrim:Alchemy Effects, revision 3536120](https://en.uesp.net/w/index.php?title=Skyrim:Alchemy_Effects&oldid=3536120), adapted under [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/). The data files in this directory retain that license. The table has been split into one record per ingredient and effect, with icons converted to numbers, source markers separated, and priority and scaling recorded. Scalon Fin is consistently marked CC.

Edit alchemy.csv and run `node data/build.js` to refresh the offline browser copy. No build step is needed to use the checked-in site. The CSV contains the reference values, including the standard gold value at skill 100 without perks. Multipliers default to 1 when absent. A smaller priority number wins for a shared effect. Base denotes the original game, DG Dawnguard, DB Dragonborn, HF Hearthfire and CC Creation Club. The FExxx prefix is a placeholder from UESP.

The calculation uses the scaled base properties to derive gold. Most gold multipliers summarize that change, so applying them again would double count it. For exceptional rows the calculator uses known internal duration or magnitude changes, or estimates unmatched gold differences from the listed ratio. Details are in js/alchemy/math.js.
