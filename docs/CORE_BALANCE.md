# Nine-core balance review · v0.8.33

The goal was to narrow single-target damage gaps while keeping a reason to pick a specialist. The unarmed Singularity test went from **18.2–33.9 DPS** to **19.8–26.7 DPS**. It measures an opening rotation with a guaranteed ultimate. The six-ship test rewards area attacks, especially when every ship stands in reach of one swing.

## Corvus swing adjustment in v0.8.38

Reaping Crescent deals 75% damage to secondary targets, including any edge bonus. Dread Reaper repeats the third swing at 80% power on the original target and 60% on other enemies. This preserves full damage against a lone boss and leaves the crow wave and Brand interactions intact.

| Six-seed mean | v0.8.37 | v0.8.38 |
| --- | ---: | ---: |
| Singularity DPS with E and Q | 26.8 | 26.8 |
| Six-ship pack DPS | 136.6 | 115.2 |
| Spread formation DPS | 98.9 | 84.4 |
| Upgraded pack DPS | 324.1 | 282.7 |
| Wave kills | 44.5 | 38.8 |
| Pressure survival (seconds) | 24.0 | 24.0 |

The other eight cores produced the same results in both versions. Lifesteal and Siphon still use damage dealt, so smaller hits can reduce healing before the cap.

## Corvus follow-up in v0.8.37

Raven’s Brand and the Nevermore wave move Corvus to first place against a tightly packed group. Each branded target triggers its own slash, but an enemy inside several slashes takes damage from only one per cast. Healing limits are unchanged.

| Six-seed mean | v0.8.36 | v0.8.37 |
| --- | ---: | ---: |
| Singularity DPS with E and Q | 21.9 | 26.8 |
| Six-ship pack DPS | 113.7 | 136.6 |
| Spread formation DPS | 84.5 | 98.9 |
| Wave kills | 41.5 | 44.5 |
| Pressure survival (seconds) | 24.0 | 24.0 |

The other eight cores produced the same results. The original review follows.

## Decisions

| Core | Change from v0.8.32 | Reason |
| --- | --- | --- |
| Ember | Basic fireballs burn for 60% ATK per second, with an 8 DMG minimum. Expired burns lose their old damage value. | The original fixed 8 damage barely benefited from ATK upgrades. Keep the opening nearly unchanged and reward later investment. |
| Frost | E arrows go from 215% to 190% ATK. Splinters go from 65% to 45% of arrow damage. Stillpoint raises that to 50% instead of replacing it with 55% of ATK. Singularity hits now apply Chill and trigger Stillpoint. | Guaranteed critical hits dominated packs, yet equipping the signature lowered pack damage. With the new values, Stillpoint raises pack DPS from 83.3 to 119.6. |
| Flash | Base ATK 7.2 → 7.8, HP 72 → 76. Each bolt can jump 3 times instead of 2, up to 5 with perks. Each jump reaches 25% farther and damage rises from 58% to 72% ATK. | The most fragile core often missed its first jump. Improve reach while keeping the need to dodge. |
| Nature | Attack drone bolts 38% → 48% ATK. Verdant Ray 160% → 200% ATK. | Reward keeping two drones alive. Healing already lasted through the entire pressure test. |
| Prism | E Fire stacks 90% → 72% ATK per second. Keep the 9 DMG minimum. | Trim upgraded Fire rolls without cutting early damage from other elements. |
| Crimson | Cleave 85% → 55% of blade damage, homing blades 100% → 75% ATK, Bleed 35% → 26% ATK per second per stack. E adds 20% plus 0.4% per 1% missing HP, down from 25% plus 0.5%. Q shield regeneration 6.5% → 4% Max HP per second. | Crimson led both damage tests and lasted through the entire pressure test. Preserve the HP sacrifice, initial shields, Defiance, and low-HP playstyle. |
| Auralis | Lumox 135% → 155% ATK. Passive light strikes and E strikes 14% → 20% ATK. | Improve fights with no kills to supply Light Crystals. Stored Void Burst scaling stays intact. |
| Corvus | Hold. Keep the perk-based lifesteal cap, third-swing Siphon, and counter healing. | Strong when surrounded, but the basic swing has limited reach. The close test loses the edge bonus. Watch high attack speed and fully upgraded crowd healing. |
| Aether | Hold. Keep Rend and Black Sun unchanged. | Good single-target scaling and defense, with basic attacks and energy generation suspended during Black Sun. |

## Matched results

Each cell shows v0.8.32 → v0.8.33. Damage is total DPS across the targets. The wave column counts kills in 30 seconds. Survival is time alive in seconds, capped at 30.

| Core | Singularity | Six packed | Six spread | Signature vs. packed | Upgraded vs. Singularity | Wave kills | Survival |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ember | 19.7 → 19.8 | 43.9 → 43.8 | 44.8 → 43.2 | 113.2 → 113.3 | 49.6 → 51.4 | 14.0 | 18.0 |
| Frost | 27.2 → 24.7 | 116.4 → 83.3 | 38.1 → 35.3 | 95.1 → 119.6 | 53.0 → 54.1 | 18.0 → 17.5 | 22.0 |
| Flash | 19.2 → 20.8 | 33.3 → 45.1 | 18.9 → 26.6 | 51.6 → 72.6 | 49.0 → 51.8 | 8.5 → 13.0 | 12.0 → 14.0 |
| Nature | 18.2 → 20.7 | 32.7 → 38.1 | 24.9 → 28.3 | 44.0 → 50.8 | 37.7 → 41.8 | 11.5 → 12.8 | 30.0 |
| Prism | 23.5 → 23.3 | 67.3 → 67.0 | 36.9 → 36.7 | 123.7 → 122.8 | 71.8 → 69.7 | 14.2 → 14.0 | 16.0 |
| Crimson | 33.9 → 26.7 | 185.1 → 116.0 | 67.1 → 53.1 | 260.5 → 163.1 | 68.6 → 54.5 | 52.7 → 41.3 | 30.0 |
| Auralis | 19.3 → 20.9 | 51.8 → 54.3 | 45.2 → 47.6 | 74.4 → 77.5 | 48.5 → 52.4 | 19.0 → 19.8 | 22.0 |
| Corvus | 21.9 | 113.7 | 84.5 | 170.2 | 54.1 | 41.5 | 24.0 |
| Aether | 22.4 | 57.8 | 48.7 | 92.9 | 65.0 | 21.8 | 30.0 |

## Reproducing the comparison

Run `node scripts/coreBalance.js 6` in the repository. For the original results, run the same script against v0.8.32 (commit `2b8a06c`). The script uses the game’s combat modules with six repeatable random seeds, 30 simulation ticks per second and 30 seconds per trial. An unchanged result appears once.

- The standard rotation uses E when ready and one fully charged Q at 5 seconds. The first two columns of the script isolate basic attacks and then basics with E. The benchmark skips the cinematic pause. The benchmark places the Singularity 174 arena units away, at the scythe’s edge, or 72 arena units away for the close test.
- Pack and spread tests use six stationary targets. Wave mode replaces each defeated 45 HP ship in the spread layout, allowing on-kill effects. Pressure mode hits the pilot for 12 damage every 2 seconds before Rend, shields, invulnerability and mitigation.
- Signature tests equip one copy of each core’s own weapon. Upgraded tests add four ATK ranks, four critical chance ranks, five attack speed ranks and rank 2 E and Q. Other tests use starting stats. All runs omit companions and random perks.
- These simulations isolate combat mechanics. They do not measure campaign clear rates, player movement, dodging, enemy AI, energy economy or every evolution and perk combination. Packed targets favor melee and splash damage. A full 30 seconds of survival only means that the test ended while the core was still alive.
