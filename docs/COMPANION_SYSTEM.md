# Companion System

Choose one Legendary companion in Core Loadout. The same collection feeds the Codex, Mystery Deliveries and Chart Course. The runtime lives in `src/runtime/combat/companions.js` and `src/runtime/combat/siren.js`.

## Design decisions

- The Companion System unlocks after clearing room 10 of World 1.
- Campaign world IDs are zero-based, so World 1 is represented by `worldId: 0`.
- One Companion can be equipped at a time for the initial release.
- Companions are five-star Legendary rewards.
- The first five copies count toward your collection. Extra copies each convert to 50 Nexus Fragments.
- Companions cannot be attacked or permanently lost during a run.
- Companion definitions live in `src/data/companions.js`.
- Save normalization, collection and equip helpers live in `src/systems/companions.js`.

## Current roster

| ID | Name | Role | Primary mechanic |
| --- | --- | --- | --- |
| `solace` | Solace | Healing | Radiant Pulse, +25% incoming healing and Sanctuary. Corvus receives the passive only. |
| `ruin` | Ruin | Single-target damage | Homing shots, Death Mark and execution against low-HP regular enemies |
| `bastion` | Bastion | Defense | Seismic Strike, +45% DEF and a Bulwark barrier |
| `echo` | ECHO | Offensive support | Sonic marks and a burst every ten basic attacks |
| `siren` | Siren | Manipulation and displacement | False Orders, Paranoia and paired cyan rifts |

### Siren

- False Orders selects an enemy every 2.5 seconds, favoring ranged enemies and elites. The enemy turns on its allies for 4 seconds and deals 150% damage. Elite control durations are halved. False Orders can affect up to three enemies at a time.
- Each friendly-fire hit inflicts Paranoia for 5 seconds. Each stack reduces ATK by 5%. Three stacks can turn an enemy for 3 seconds if a slot is free, with a 10-second lockout per victim.
- When three enemies close in on the pilot, Misplaced Reality moves up to eight through paired rifts toward a distant cluster. The exit favors distant packs and falls back to the edge of the arena. These enemies fight their allies for 3 seconds outside the normal limit. Siren waits through Corvus’s Perfect Counter window.
- Bosses and Singularities resist displacement and conversion. False Orders lowers their ATK by 12%. Without regular enemies present, the rift returns up to eight incoming ordinary shots to their sources. Both rift modes share a 16-second cooldown.

## Mystery-box odds

The standard odds before pity, guarantees or Chart Course are as follows.

- 2.5%: five-star Legendary Void Weapon.
- 2.5%: five-star Legendary Companion.
- 12%: Unique Void Weapon.
- 33%: Rare Void Weapon.
- 50%: Nexus Fragments.

The Void Weapon milestone reward resolver records both weapon and Companion rewards in the existing pending reward queue. Existing milestone-claim protection remains shared, so a given milestone cannot be rerolled to fish for another reward.

## Save fields

```js
{
  companionInventory: {},       // { [companionId]: ownedCopyCount }
  equippedCompanionId: null,    // one active equipment slot
  companionSystemUnlocked: false
}
```

Old saves normalize to an empty inventory, no equipped Companion and a locked system.

## Runtime and UI

- The unified Codex has a **COMPANIONS** tab with ownership, descriptions, equipped state and a locked entry for each unrecruited companion.
- Companion equipment persists in the existing save data. Only one Companion can be equipped.
- The Companion System unlocks after clearing World 1, Room 10, and displays a one-time announcement.
- A dedicated runtime manager handles companion orbit visuals, attack cooldowns, homing projectiles, Seismic Strike, healing, Death Mark, Sanctuary, Bulwark and shield absorption.
- Runtime projectiles are cleared on room transitions; combat cooldowns and collection ownership are not saved into the persistent inventory.
- The player HUD includes Companion shield and barrier values.

## Combat data

Use the values and player-facing descriptions in `src/data/companions.js` for each basic attack, passive and signature. Siren’s timed effects use the simulation clock. The same enemy status data powers the Orbital Build descriptions and boss icons.

## Alpha-test telemetry

The Room Stats panel tracks Companion damage dealt, healing restored, shield/barrier absorption, damage prevented by Companion defensive effects, successful executions, and barrier durability granted. These values reset at each room transition and are not saved as progression data. Use them to compare all five companions across similar room types and builds.

## Verification

- `npm run build` regenerates the game bundle.
- `npm run check` checks generated files and module links, then runs the full test suite.
- `npm run test:companions` covers the collection and combat rules, including Siren’s targeting, conversion limits, rift visuals, boss returns, Survival saves, banner and Codex entry.

## Future work

- More than one equipment slot.
- Companion refinement and dedicated pity mechanics.
- Dedicated Companion balance telemetry and full browser-level combat regression tests.
