<div align="center">

# Void Protocol

**A little light, a lot of things trying to kill it, and a company that would rather cut the budget than admit it was wrong.**

[![Beta](https://img.shields.io/badge/status-beta-orange?style=for-the-badge)](https://github.com/thaykhangne-blip/void-protocol)
[![Version](https://img.shields.io/badge/version-v0.8.60-blue?style=for-the-badge)](https://github.com/thaykhangne-blip/void-protocol/commits/main)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-yellow?style=for-the-badge&logo=javascript&logoColor=111111)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5](https://img.shields.io/badge/HTML5-e34f26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572b6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

[Source code](https://github.com/thaykhangne-blip/void-protocol) · [Report a bug](https://github.com/thaykhangne-blip/void-protocol/issues) · [Recent changes](https://github.com/thaykhangne-blip/void-protocol/commits/main)

</div>

---

## So, what is Void Protocol?

Your manager sends “hey, got a sec?” You react with a thumbs-up. Six hours later you’re in orbit, cleaning up after V-Corp’s power test. Your ship’s AI just found a tooth in the air intake.

Void Protocol is a browser-based action roguelike. Board a living elemental Core, fight through branching rooms and pick upgrades as the Core evolves. You’re the only person aboard. Somebody else keeps clocking in with your badge.

The game is still in beta. Things will break, balance will change, and some ideas will turn out to be less clever once they meet actual gameplay. That’s part of making a game.

> **Current version:** Beta v0.8.60. Development is ongoing.

## Recent changes

Open **Patch Notes** beside **Codex** in the main menu to read recent updates. A gold dot marks a new entry. Expand any earlier update to see its details.

### v0.8.60 — Smoother Deployment

- Your selected core now prepares its animation and combat effects while the sector loads. New forms can appear one pose at a time during a fight.
- Finished titan encounters release their graphics, keeping less in memory during long Survival runs.
- Large displays use a smaller drawing buffer while keeping the same field of view. On touchscreens, pulling down at the top of a menu no longer requests a page refresh in supported browsers.

### v0.8.59 — Beacon Control

- Hold each beacon for 3 seconds in Beacon Control, down from 9. Keep enemies away while you capture it.

### v0.8.58 — Blue Lightning

- Flash’s enhanced basic attacks now use the same bolt, trail and impact animation as normal attacks, recolored light blue.
- A full charge now boosts the entire basic attack, including Side Cannons and ricochets. Each side bolt also gets 2 extra jumps.
- Thunderfield strikes and jumps are light blue. The main bolt is 25% wider, with no change to damage or reach.

### v0.8.57 — Charged Bolt

- Move to charge Flash’s next basic attack. At full charge, the bolt and its jumps deal 40% more damage. It can jump to 2 extra enemies, even with all chain upgrades.
- Watch for the white bar and two gold sparks. A blue strand follows the charged bolt as it jumps. Dash conductors still give two free relays each.

### v0.8.56 — Chain Lightning

- From level 5, Flash leaves a conductor at the start of each dash for 6s. Each of its two lights gives a bolt a free relay. Bolts can cross a gap and keep their remaining jumps, or relay once they reach the jump limit.
- Each Thunderfield strike jumps from target to target up to twice. Each jump deals 48% of the first hit’s damage.
- The Singularity warns you to stay outside its danger ring.

### v0.8.55 — Crescent Moon

Two violet arcs draw in as Corvus charges **Nevermore**. A small crescent stays above the ship until the final sweep. Watch the diamonds under your target turn white to line up an edge hit, even while Nevermore extends your reach.

### v0.8.55 — Split Amethyst

Corvus’s split amethyst shines between two crescent blades. Watch for scale patterns along their edges and a curling shadow as **Nevermore** opens. All five forms and six Codex demos use the new artwork.

### v0.8.54 — Rift Serpent

Corvus coils around a split amethyst. Watch the two vipers close around **Serpent’s Veil** to time a Perfect Counter. **Nevermore** calls a crowned serpent through a rift. The Codex shows all five forms and six updated combat demos.

### v0.8.53 — Field Guide

- Patrols and bosses now show their attack patterns, counters, locations and base defense together. Enemy icons stay in the roster, and attack previews are gone.
- Long names have more room, and the roster uses the Codex scrollbar.

### v0.8.53 — Read the Volley

- Each titan has a distinct charge and projectile. Watch venom gather at the Basilisk’s fangs, feathers ignite across the Seraph’s wings and ice form along the Monarch’s firing line.
- Patrols show new attack cues, from a rammer’s rush to the Mimic’s pounce. Sector wells fire hollow cores, and the Hollow Sun’s jets carry ripples inside the beam.
- The Codex Field Guide demonstrates all 13 patrol roles and 21 boss entries, including the Pale Terminus variants. Only the selected entry animates. Reduced motion shows a still pose.
- Damage, firing intervals, shot speeds and hitboxes are unchanged.

### v0.8.52 — Eyes in the Dark

- All 35 sector enemies and five specialist patrols have new pixel art. Watch for moving fangs, tracking eyes and armor shaped by each sector.
- Champions, guards, titans and the first four sector singularities have sharper armor and animated details. Attack timings, warning cues and hitboxes are unchanged.
- Lumine shines pearl-white with rose and gold highlights. Spectrum uses blue-violet glass and rainbow facets. Their labels, status icons and combat effects follow the new colors.
- Flight loads each patrol animation the first time it appears and reuses it for the rest of the flight.

### v0.8.51 — Siren’s Signal

- Enemies under Siren’s Delusion glow cyan. A pink eye and a countdown replace the enemy name until control ends. The timer turns gold in the final second.
- When a rift pulls enemies together, the timers spread out above them. Thin lines point back to each enemy. Reduced motion keeps the glow steady.

### v0.8.50 — Open Channel

- Follow the Cleaner’s trail from Dock Nine through all five sectors. The pilot’s calls now explain the job, the return gate and what V-Corp left out of the launch report. Replay the revised conversations in the Story Archive.
- Siren’s Delusion protects normal enemies and elites from your damage while they fight their fleet. It lasts 4s from False Orders or 3s from a rift or Mass Hysteria, with half duration for elites. Your shots pass through them.
- Bosses, minibosses and Singularities resist Delusion. False Orders makes them take 12% more damage for 4s. Paranoia still lowers their ATK.

### v0.8.49 — The False Signal

- Recruit Siren, a Legendary Aether companion, through Mystery Deliveries. You can chart a course for her and read her file in Codex → Companions.
- False Orders turns enemies against their fleet. Their attacks spread Paranoia, lowering ATK and drawing more enemies into the fight.
- Misplaced Reality sends nearby packs through paired cyan rifts. Bosses and Singularities resist control, so Siren weakens them and sends incoming shots back instead.

### v0.8.48 — Night Shift

- Leeches drain energy, Mimics pose as first aid, Stalkers cloak, Collectors steal XP and Parasites revive fallen enemies. Warden pulses now grant nearby allies +8 DEF for three seconds.
- Watch for flashes on ordinary enemies. Only bosses project attack lines. Expect faster volleys, shifting lanes and follow-up attacks at low health.
- Pick up two random transmissions per Campaign sector. Your reply can earn supplies, start a hunt for a rare perk or bring trouble to a later room.
- Open Codex → Enemies for animated portraits, counters, boss patterns and a log of your replies. You can replay a call there without changing your run.

### v0.8.47 — Just the liability

- Revisit the Cleaner’s first shift at Dock Nine and find out how a routine bay inspection landed you a five-sector cleanup job.
- Replay Clocking In, Meeting Recap and The Rift Colossus in Codex → Story. Existing unlocks and recovered files carry over.

### v0.8.46 — Open mic

- The Explorer and I.G.P.A. trade 56 short exchanges during Campaign and Survival. Their animated portraits stay on the HUD while you fly.
- Listen for reactions to low HP, repairs, boss kills, new perks, your first kill, kill streaks, Core evolution and a fully charged ultimate.
- Survival boss defeats now play over the action. To mute banter, open Settings → Combat HUD and turn off In-run banter. Story scenes stay enabled.

### v0.8.45 — Got a sec?

- A thumbs-up puts you on a solo shift in space. V-Corp keeps editing the job description. I.G.P.A. keeps the screenshots.
- Find new dialogue across all five sectors, from the first bite out of your hull to the last message from Dispatch. Your Core changes what you remember. The records you recover change what you can prove.
- Replay unlocked calls and recovered files in Codex → Story. Existing progress carries over.

### v0.8.44 — Mandatory smiling

- V-Corp has authorized six facial expressions. Watch the Explorer’s visor, the dispatch mask and I.G.P.A.’s face react as each line comes in. Reduced motion keeps each expression still.
- All nine Cores and every enemy now have base DEF. Each point reduces incoming damage by 1%, up to 70% for Cores and 30% for enemies.
- Boss bars show current DEF, including Raven’s Brand. Open Orbital Build while paused to compare your base and total DEF with the enemies in the room.

### v0.8.43 — Other duties

- V-Corp sends you out alone to close the Singularities left by its power test. Your ship’s AI, I.G.P.A., has a few questions about the bite marks.
- The Explorer, V-Corp and I.G.P.A. each have a portrait beside their lines. Your equipped Core stays in the header.
- Replay the revised campaign in Codex → Story. All 60 transmission unlocks, ten records and saved Core evolutions carry over.

### v0.8.42 — Funeral Eclipse

- Corvus’s Funeral Eclipse now uses a violet crystal shard with the same faceted style as the other signatures. See it in the shop, loadout, Codex and optional combat orbit.
- Free Mystery Deliveries in Developer Mode now save rewards, pity and Chart Course progress to your regular profile before the reveal. Other dev unlocks and run progress stay temporary.

### v0.8.41 — Last ship out

- Corvus now sends one additional crow every second during Nevermore. These dives deal 60% ATK plus 30% splash before Brand bonuses. They can trigger Retribution on new targets. Each enemy still takes one Retribution slash per cast.
- Take a solo clearance contract for V Corp. Hunt monsters, destroy Singularities and escort twelve rescue launches through five sectors. The distress band just picked up a thirteenth.
- Revisit five animated flashbacks, ten recovered records and 60 transmissions in the Story Archive. Existing unlocks carry over.

### v0.8.40 — Chart Course

- Choose one of 12 Legendary Void Weapons or four companions in Mystery Deliveries. Each Legendary has a 50% chance to be your pick. After a miss, the gold ring lights up and your next Legendary is guaranteed.
- Getting your pick returns the odds to 50%. Changing targets keeps the guarantee. Clearing a charged course asks for confirmation.
- Each pull in a ten-pull updates the course immediately. The overall Legendary rate and 60-pull limit are unchanged.

### v0.8.39 — Area Occupied

- You’re the only cleaner aboard an Astral Reliquary. Board one of nine elemental Cores and follow a familiar knock through five worlds. The Explorer has a few choice words for V Corp.
- Watch five flashbacks, boss arrivals and aftermaths, and ten evidence recoveries. Skip a scene with Esc or the on-screen button. Reduced motion shows a still frame.
- Revisit 60 transmissions and ten records in the Story Archive. Existing unlocks carry over. Open Internal memos to replay an object’s recovery.
- Survival bosses get entrance and defeat cutscenes too. Combat waits for you to return.

### v0.8.38 — Corvus swing damage

Reaping Crescent deals full damage to the primary target and 75% to other enemies in the circle. Dread Reaper’s delayed slash repeats at 80% power on the original target and 60% on the others. Every enemy hit by the basic swing still gains Raven’s Brand.

### v0.8.37 — Raven’s Brand and Nevermore

Corvus’s basic swings lower enemy DEF. Violet feathers show up to three stacks of **Raven’s Brand**. Retribution sends crows to the most heavily branded enemies first. More stacks mean stronger hits and wider blasts. **Nevermore** releases a wave of crows even with an empty flock and triggers a Retribution slash on every branded enemy caught in the burst or wave.

### v0.8.36 — Boss buff icons

Mint-edged icons below a boss’s health bar show its active buffs. Orange edges mark debuffs. Pause and open **Orbital Build → Boss buffs** to see which boss has each effect, what it does and how long it lasts. Guard and Rage show what keeps them active. The Hollow Sun has separate countdowns for charging and firing its jets.

### v0.8.35 — Boss and Singularity debuffs

Each boss and Singularity now shows its own debuff icons below its health bar. Gold numbers show stacks and white numbers show seconds remaining. Effects that last until triggered, such as Heat, show only the stack count. Pause and open **Orbital Build** for the icon descriptions.

### v0.8.34 — Combat status icons

All nine cores now show buffs, debuffs and resources during combat. Pause and open **Orbital Build** in Campaign, Survival or Flight School to see what each icon means. The panel separates effects on your core from effects on enemies and shows remaining time, stack counts and affected targets. Expand **Core effect guide** to look up inactive effects.

### v0.8.33 — Nine-core balance review

Flash chains farther, Nature rewards keeping both drones alive, and Auralis deals more damage without relying on kills. Ember’s basic Burn now scales with ATK. Frost’s signature improves splinters, while Crimson and upgraded Prism Fire deal less damage. Corvus and Aether retain their current kits.

See the [balance decisions and test results](docs/CORE_BALANCE.md) for all nine cores.

### v0.8.32 — Corvus lifesteal perks

Carrion Call and Black Rain now raise both the percentage of damage Corvus recovers and the amount she can recover each second. The shared limit starts at 1% Max HP per second, rises to 1.25% with either perk and reaches 1.5% with both. Current Build shows the limit after incoming healing bonuses.

### v0.8.31 — Corvus lifesteal and Perfect Counter

Corvus recovers 1% of damage dealt to enemy HP and shields. Carrion Call and Black Rain raise that to 1.5% together. All targets share a lifesteal limit of 1% Max HP per second. A Perfect Counter immediately restores another 2% Max HP and doubles Siphon on the next third swing that connects within 5 seconds.

Corvus gains +20% incoming healing, plus 10% from Mourning Bell and another 10% below half HP with Vigil. Solace’s Gentle Light multiplies the total by 1.25. These bonuses apply after the base limits. Direct heals and repairs remain blocked. Open Current Build to see the active rates and limits.

### v0.8.30 — Corvus and the third swing

Corvus can only heal through the third swing of Reaping Crescent. Time Raven’s Veil just before a hit to ready Siphon and double the next heal. Keep enemies at the outer edge to earn crows. Dread Reaper earns two at once.

Solace sits out Corvus runs. Max HP upgrades increase capacity without repairing damage. Campaign repair gates offer shards or energy, and Survival markets replace repairs with another perk when available.

### v0.8.29 — Ultimates in motion

Your Q effects follow your core through movement and dashes. Auralis keeps a smaller pair of wings while Finale crystals remain in play. Crimson carries a winged eye for the duration of Sanguine Rampage.

Companions now share element symbols with their matching cores. Ruin uses Shadow, Solace uses Lumine, Bastion uses Nature, Echo uses Spectrum and Siren uses Aether.

### v0.8.28 — Rift dash

Corvus leaves a single four-point rift at takeoff. Featherstep still damages enemies that cross the dash path for 1.2 seconds.

### v0.8.27 — Wings of the rift

Corvus has sweeping raven wings and a bright amethyst heart. Each dash opens a four-point violet rift where you took off. With Featherstep, the remaining trail marks where enemies can take damage.

### v0.8.26 — Corvus in flight

The Codex opens without the screen glitch and animates only the visible core. Corvus spreads silver-tipped wings around an amethyst heart. A feathered wake follows each dash, while a bright seam marks the path where Featherstep can hit enemies.

### v0.8.25 — The wings of Corvus

Watch Raven’s Veil fold around Corvus, then spread on a perfect counter. Follow the inward sparks while siphoning is empowered. Nevermore calls a crowned raven against an eclipse. The Codex shows all six updated combat demos in Event Horizon.

### v0.8.24 — Corvus slashes and element symbols

Corvus sweeps a violet crescent around the core. The third swing leaves a second trail. Every enemy in range takes damage as the swing begins. Each core and companion element now has its own symbol beside its name.

Enable **Developer Mode** in Settings to try every world, Hard Mode, core, companion, Void Weapon and story record. Upgrades and Mystery Deliveries are free. Use **Max All** for max-rank upgrades and weapons. Free pulls grant weapons, companions and Nexus Fragments to your regular save. Duplicate conversions use your regular collection. Each pull saves your current Chart Course, guarantees and pity count before the reveal. Other changes last until you exit Developer Mode or reload.

### v0.8.23 — Corvus at close range

Each swing hits every enemy around Corvus in a brief violet flash. The outer fifth of your swing deals bonus damage. Nevermore extends that zone outward by 40% of your normal reach.

### v0.8.22 — Corvus counters and Funeral Eclipse

Watch for three white marks under your target to time a full sweep at the scythe’s edge. Nevermore keeps the bonus at your usual distance, Raven’s Veil can punish distant shooters, and Retribution follows a new target when its first one falls. Funeral Eclipse now orbits Corvus as a violet crystal shard.

### v0.8.21 — Corvus combat demos

All six Corvus demos in the Codex now take place in Event Horizon. Watch the incoming shot from a Null Acolyte to see when to activate Raven’s Veil.

### v0.8.20 — Corvus in flight

Corvus has a new faceted amethyst, layered raven wings and five distinct evolution forms. Reaping Crescent leaves a tapered trail, Raven’s Veil shows the counter window and Nevermore calls a winged silhouette over the arena.

### v0.8.19 — Corvus

Clear World 4 to fly Corvus. Catch a hit with Raven’s Veil, build a flock with well-placed sweeps and spend it on Retribution or Nevermore. Side Cannons give Corvus Phantom Scythes. Aether now unlocks after World 5.

### v0.8.18 — Basic and Core Training

Flight School opens on Basic Training. Switch to Core Training to practice an unlocked core’s attacks and abilities, then put them together in its combo drill. Each course saves its own progress.

### v0.8.17 — Flight School

Choose an unlocked core and practice its attacks, skill and ultimate in separate chapters. Each core has its own progress, and existing Training clears count toward Ember. In the Codex, Overview animates the base core and Evolutions lets you compare its forms.

### v0.8.16 — Collections and loadouts

Search **Perks** by name or effect and filter for rare perks. Select a portrait in **Weapons** or **Companions** to inspect a discovery. In **Story**, switch between sector reports, transmissions and internal memos. Replaying a transmission returns you to the same entry.

The campaign map tracks cleared rooms beneath the difficulty switch. On the loadout screens, select a portrait above the preview to change your core or gear.

### v0.8.15 — Core Codex

**Codex** opens on **Cores**. Pick a portrait to see the core’s playstyle, base stats and signature weapon. Select a level below the artwork to preview a form, then switch portraits to compare cores at that level. Open **Abilities** for combat demos, **Evolutions** for path choices or **Upgrades** for perks and mastery.

### v0.8.14 — Custom combat HUD

Landscape phones now use the circular controls from portrait mode. Open **Settings → Combat HUD** to adjust the radar, control opacity or simplified display. On touchscreens, mirror the layout, resize the joystick or tap two actions in the preview to swap their positions. Choose **Apply** to save. **Reset** previews the defaults.

Artillery sights count down to the shot. Pink arrows show a rammer’s path. Damage numbers spread out when several hits land together.

### v0.8.13 — Desktop combat HUD

On PC, check HP, shields, XP and shards in the bottom left. The rings on the right show **Dash** (Space), **Skill** (E) and **Ultimate** (Q). Press **M** to expand the radar or **T** for live stats. Click either control to do the same. **Esc** closes an open panel before pausing.

### v0.8.12 — Portrait combat controls

On a phone in portrait mode, steer with your left thumb and tap **Dash**, **Skill** or **Ultimate** with your right. The bottom bar shows HP, shields, XP and shards. Tap **Stats** for live totals or tap the radar to enlarge it and see what the markers mean.

### v0.8.11 — On-demand graphics

Leaving a menu or ending a run releases its graphics. Returning builds them again. If a sector takes a moment to load, a short loading screen appears. Pausing keeps the current arena ready to resume.

### v0.8.10 — Ability and Void Weapon values

Core Loadout and **Codex → Cores** now show base ability values for all eight cores. Named effects such as Burn and Bleed have separate lines with their damage and duration. Void Weapons show rank-specific values. Blood Dividend’s original shard artwork returns in menus, combat and the Codex.

### v0.8.9 — Faster Codex navigation

Hover over **Codex** or focus it with the keyboard to prepare the Perks page while the browser is idle. The page is reused when you return. Choose a core to jump straight to its perks, or press **Perks** again to return to the top.

### v0.8.8 — Controls and ability descriptions

- Choose **Auto** or **Manual** under **Settings → Controls → Basic Attack**. Both work with touch or a mouse.
- Check **Codex → Cores** for ability effects, mastery bonuses and evolution paths. Open **Pause → Current Build** to see your stats and perks during a run.
- Spend **Void Shards** during a run at the Void Market or Void Forge. Save **Nexus Fragments** for permanent upgrades and Mystery Deliveries in the Void Shop.

### v0.8.7 — Core Codex and weapon demos

Open **Codex → Cores** and choose any core, including a locked one. The guide keeps the current ability or page selected when you switch cores.

- **Abilities** has 40 on-demand GIFs. Choose Basic, Passive, E, Q or Dash and press Play. Only one GIF runs at a time. Stop it with a second tap or let it play once. The demonstrations use staged targets and may show upgraded attack speed or guaranteed critical hits to make triggers visible. Each dash clip compares one and three distinct exclusive perks.
- **Void Weapon** shows the signature effect at Rank 0 and how to trigger it. Visit **Codex → Weapons** to play Rank 0 demos for any of the 33 weapons you have discovered. The cards show your own refinement values.
- **Evolutions** shows the base form and four milestones. Compare both level 10 paths and their level 15 effects before choosing a build.
- **Upgrades** shows mastery effects, the 11 exclusive perks for each core, the thresholds for upgraded abilities and your shared permanent ranks.

### v0.8.5 — Mobile flight controls

In portrait or landscape, drag the joystick on the left and tap Dash, E or Q with your other thumb. Push farther to fly faster. Release to stop. The stick also steers through portals and stations.

### v0.8.4 — The crimson eye

A ruby eye watches from the heart of Crimson. Each evolution opens more eyes along its crown and wings. Crimson Surge gathers the wings into a shield, while Sanguine Rampage unfolds a giant eye. Blood Dividend leaves a split trail and shatters its mark on impact.

### v0.8.3 — Ember's evolving flame

Ember's twin fire rings frame a living flame that changes with every evolution. It grows taller at level 5, splits at 10, curls into a spiral at 15 and blooms into white-gold fire at 20.

### v0.8.1 — Exclusive ability upgrades

In Campaign and Survival, each core has eleven exclusive perks. The first rank of each counts toward **Dash at 1/3**, **E at 4/7**, and **Q at 8/11**. Upgrading the same perk adds no extra milestone progress. Exchanging away its last rank removes its contribution.

| Core | E upgrade | Q upgrade |
| --- | --- | --- |
| Ember | Firestarter seeds Heat, then detonates it. | Afterburn adds a delayed solar wave, then reignites survivors. |
| Frost | Ice Lance freezes targets, then shatters them. | Whiteout spreads Fracture, then freezes and shatters. |
| Flash | Live Current charges lightning, then adds a conductor. | Thunderhead calls three strikes, then six with stun. |
| Nature | Seedbed binds enemies, then commands an immediate volley and heal. | Wild Garden plants a turret, then a second and repairs drones. |
| Prism | Twin Prism fills missing marks, then completes the set. | Refraction spreads Fire and Ice, then all four marks. |
| Crimson | Blood Price slashes and bleeds, then cuts again and banks Debt. | Reaping Moon calls two blades, then four with Bleed. |
| Auralis | First Rays applies Lumine, then sends feathers. | Starfall doubles its feather volley and adds Lumine. |
| Aether | Tidal Surge stacks Rend, then strikes the nearest foe. | Eclipse applies Rend, then maximizes it and hits again. |

### v0.8.0 — Core Ascension

- At level 5 each core gains a new mechanic. At 10, choose one of two paths for this run. Both cards preview their level 15 upgrade. At 20, your final form fully charges Q. Crimson perks can unlock its artwork early.
- Tap Aether E or Q again to launch or collapse early. Frost can recast Q from level 5. Watch the ability labels for LAUNCH, COLLAPSE or SHATTER.
- A campaign clear tops up one level if you are behind the next room. At level 15, minibosses and the final boss gain 8% HP. At 20, the final boss bonus reaches 15%. In Survival, extra HP after level 15 starts on wave 5, capped at 8% for the fleet and 16% for bosses.
- Every weapon starts with its full mechanic. R1 improves the passive stat. With an active passive, R2 reduces skill recharge time by 4%, R3 adds 5 points of critical damage and R4 adds 0.2 energy per targeted attack. R5 completes the stat curve and adds a gold orbit.
- Open **Pause → Current Build** for current synergies and the damage breakdown. Direct hits are attributed to their source. Passive increases stay with the attacks they amplify.

### v0.7.3 — Combat and core builds

Gold brackets mark hostile shots on course to hit you within a quarter second. Dash through shots to clear them and earn 4 energy once per dash. This stacks with Phase Battery. A shot hits only the first body it reaches. Rapid damage ticks on one target share a number, with shield and HP damage shown separately.

Your first exclusive perk unlocks a special dash. Three **different** exclusives enhance it. Extra ranks still improve the original perk. Level-ups, markets and Relic Labs favor a new exclusive until the enhanced Q unlocks. Check the upgrade screen, Current Build or the Perk Codex for details.

| Core | First exclusive | Three different exclusives |
| --- | --- | --- |
| Ember | Firebrand ignites up to three targets. | Burning targets erupt. |
| Frost | Icebound applies two Chill stacks. | Chilled foes freeze and can prime Rime Plating. |
| Flash | Arc Step chains through two targets. | The chain stuns and hits up to four targets. |
| Nature | Briar Gate binds the nearest two foes. | Roots both and heals living drones. |
| Prism | Split Spectrum strikes with a missing element when possible. | Strikes again with another element. |
| Crimson | Bloodletting cuts nearby enemies and applies Bleed. | Harvest Blood Shield from already bleeding targets. |
| Auralis | Dawn Chorus gives two targets a Lumine stack each. | Up to three targets gain two stacks each. |
| Aether | Periapsis pulls nearby enemies inward and applies Rend. | A second Rend stack and a 1.5s slow. |

### v0.7.3 — Perks and combat balance

- Level-ups and Relic Labs offer both a shared perk and a matching core exclusive whenever both pools have stock. One choice grants one rank. A full rank or an incompatible weapon removes the option from future rolls.
- **Close Quarters** rewards fighting at close range. **Phase Battery** gives energy on dash. **Second Wind** heals after a nonlethal hit leaves you at 30% HP or less, once every 45 seconds.
- Ember moves and shoots faster. Flash gains HP, attack power and brief protection when Static Shock connects. Prism and Auralis hit harder. Attracted XP follows fast cores.
- Frost can refresh Crystal Ascendancy without stacking its speed multiplier. Permanent attack speed upgrades survive the end of a skill. Black Sun pauses energy gains until it ends. Critical Battery and Void Siphon have 0.4s and 0.5s cooldowns.
- In Survival, kill energy draws from a 30-point reserve. It refills at 6 points per second, plus 1 per Capacitor Killchain rank. Other energy sources work independently. After level 20, XP per enemy and automatic DEF gains stop increasing. Level-ups still grant perks, HP and ATK.

| Core | Exclusive | Effect |
| --- | --- | --- |
| Ember | Backdraft | Killing a burning enemy ignites its closest neighbor. Once every 0.65s, this also cuts 0.6s from Ring of Fire’s cooldown. |
| Frost | Cold Snap | Frozen kills chill nearby foes for 1.5s. Already chilled foes freeze for 0.8s. |
| Flash | Static Recall | Primary crits cut 0.8s from Static Shock and arc to another foe for 55% ATK once per 0.8s. |
| Nature | Thorn Weave | Bound targets take 18% more damage. Once per second, hitting one sprays thorns for 50% ATK in a small radius. |
| Prism | Crossfade | Deal 22% more damage at 2+ marks. A new element on a marked foe echoes to another for 55% ATK once per 0.9s. |
| Crimson | Red Tide | Killing a bleeding foe grants 3 Blood Shield and passes Bleed to its closest neighbor. |
| Auralis | First Light | Your first Lumine hit adds an extra stack. The closest nearby foe also gains 1 stack if unmarked. |
| Aether | Tidal Lock | At 5+ Rend, beams deal 25% more damage. Once per second, spread 1 Rend to nearby enemies and cut 0.5s from Event Horizon’s cooldown. |

## v0.6 — Void Weapon balance and combat update

- Reworked Cinder Oath to fire fewer, smaller homing fireballs at higher refinement ranks.
- Changed Verdant Covenant's signature stat to Critical Damage.
- Reworked Blood Dividend to grant Max HP, increase damage below 50% HP, and scale final damage with health above that threshold.
- Updated Void Weapon data and refinement tests to match the revised passives.

## v0.6 — Campaign and interface update

- Added three linear story interludes between Sectors 1–3 and a final evidence-reconciliation epilogue after Sector 4.
- Expanded the Story Archive to include new campaign transmissions and replay support.
- Refined narrative presentation with speaker-specific colors, subtle transitions, and reduced-motion support.
- Removed the legacy toast notification system.
- Fixed gameplay edge controls: the floating back button is hidden during active runs, and the combat-statistics toggle is anchored to the right edge.
- Continued combat, core, room-objective, and progression tuning across the beta.

## What you can do

- **Practice in Training.** From the main menu or the campaign map, learn the controls in Basic Training with Ember or choose any unlocked core in Core Training. Retry a chapter or switch chapters from Pause. Training leaves your campaign checkpoint untouched.
- **Explore five sectors.** Each one has its own look, threats, and slice of V-Corp’s increasingly indefensible decisions.
- **Choose your core.** Start with Ember, Frost or Flash. Clear Sector 1 for Nature, Sector 2 for Prism, Sector 3 for Crimson and Auralis, Sector 4 for Corvus and Sector 5 for Aether.
- **Customize your core.** Enable **Settings → Signature Void Weapon** to see your equipped signature Void Weapon orbit its matching core. This is off by default. Stats and passives work either way.
- **Explore the sector.** Fly beyond the initial view in open encounters. The top-right radar follows your core. Gold arrows point to distant objectives, red dots show hostiles and purple dots warn of debris and comets. The tutorial and key maze keep their boundaries.
- **Watch the perimeter.** Moving brings in patrols faster. Each encounter allows up to 24 hostiles including bosses and reinforcements, with smaller waves in earlier rooms.
- **Build as you go.** Collect perks, combine upgrades, and evolve your core as the run gets harder.
- **Do more than survive a wave.** Rooms can ask you to destroy a Singularity, defend a ship, deliver cargo, escort an evacuation, capture zones, hunt for keys in a maze, survive escalating attacks, or take on a high-risk challenge.
- **Read the armor.** Direct hits push light enemies back along the shot direction. Tanks and wardens resist the push. Bosses hold their ground. Critical hits kick harder.
- **Fight the titans.** In rooms 10 and 15, aim for the armored center inside the broken ring. Coils, wings, and tentacles can pass over you safely. Watch for the glowing points where shots will start.
- **Watch Aether’s disk.** The marks around E count down stasis before the well launches. During Q, the dark center grows with captured enemies. The outer ring shows the actual pull radius.
- **Follow the story.** The Story Archive lets you revisit transmissions and internal memos as the bigger picture comes together.

## Choosing the next encounter

After a Campaign room, portals gather light and open in sequence. Each ring becomes active when fully open. Fly closer or hover to inspect a route. Steer into the glowing ring to commit. Clicking or tapping a portal sets a course, and WASD lets you change direction mid-flight. Your choice changes the encounters at the next fork. A saved run keeps its current fork and any station purchases.

- **Direct** starts the listed objective and pays a small Void Shard bonus on clear.
- **Stop** visits a station before the listed objective. Spend Void Shards in the Void Market or Void Forge, restore 40% of Max HP, trade a perk at the Perk Exchange, choose a perk at the Relic Lab, or collect energy or Void Shards from an Anomaly.
- **Surge** increases the reinforcement rate by 25% and pays a larger clear bonus.

Inside a station, fly near a terminal to see its offer. Press **E** or **Enter** to use it. With a mouse or touch, select a terminal to approach, then select it again to interact. Trading a perk requires a second confirmation. Each Void Market visit rolls up to six random offers. Press **Q** or **R** or use the center terminal to reroll for free when other items are available. Purchases stay sold until the next visit. Resuming a save keeps the same offers. In the Forge and Perk Exchange, the same controls browse additional pages. Fly through the top exit whenever you are ready, even if you skip the service.

Campaign starts with simpler jobs. Later routes introduce two-sided ambushes, shrinking containment rings, falling debris, escorts, beacon captures, key mazes and shielded elites. Delivery counts and hold times increase with the threat tier. Before rooms 5, 10, 15 and 20, choose the Market or Repair Gate. Both lead to the named boss.

The first time you clear each of those milestones in a sector, a Mystery Delivery opens on the map. The reward goes straight to your inventory or fragment balance. The on-screen notice also shows any duplicate conversion.

In **Void Shop → Mystery Deliveries**, you can preview legendary equipment and companions, check your next pull's odds and spend 500 Nexus Fragments on one pull or 4,500 on ten. Shop pulls have their own legendary guarantee. Campaign drops leave it unchanged.

**Chart course** lets you pick a Legendary weapon or companion. Normally each pull has a 5% chance of a Legendary. Half that chance goes to your selection. If a different Legendary arrives, the next one is yours, even on pull 60. Every hit resets the course to 50% with the same item selected. A previously earned signature guarantee stays available until a signature actually drops.

## Enemy patrols and signals

Open **Codex → Enemies** for **Patrols**, **Bosses** and **Signals**. Rammers and artillery flash before they strike. Only bosses draw attack lines.

| Threat | How to fight it |
| --- | --- |
| Wire Leech | Dash to shake it off and stun it before it drains your energy. |
| First Aid Mimic | Check the light. Pink means teeth. A mint light marks a real kit that repairs 6% of max HP. Corvus gets no kit drops. |
| Phase Stalker | A direct lock makes it cloak and circle around you. Catch it with an area attack or fire when it reappears. |
| XP Collector | Chase it down to recover the XP it stole. |
| Husk Parasite | Destroy it while it incubates. After 1.25 seconds it becomes the fallen enemy at 55% HP. |
| Warden | Take it out first to stop nearby allies gaining shields and +8 DEF. |

Two different calls from a pool of five interrupt the quiet between rooms each Campaign sector. A hunt marks two targets in gold. Defeat both to earn a rare perk, or 100 Void Shards if no eligible rare perk remains. Other replies can bring an ambush later. If you ignore **The Thirteenth Ship**, it may call back.

## Campaign titans

| Sector | Room 10 | Room 15 |
| --- | --- | --- |
| Ashen Reach | Steel Basilisk | Cinder Seraph |
| Cryo Archive | Siege Crab | Rime Monarch |
| Verdant Ruin | Iron Wyrm | Steel Basilisk |
| Event Horizon | Cinder Seraph | Abyss Oracle |
| Pale Terminus | Dust Regent | Last Observer |

Pale Terminus is an uninhabitable debris field beyond Event Horizon. The Gilt Warden guards room 5. In room 20, destroy the planet-sized Hollow Sun. Fly outside its dashed gravity ring and watch the yellow sectors before the twin jets sweep. The pull strengthens at two-thirds and one-third health.

- **Steel Basilisk** winds its mechanical spine around a pair of glowing fangs. Wait for the second venom burst before crossing the marked lanes.
- **Cinder Seraph** locks all six burning wings onto your position. Move away from the crossing point before the feathers converge.
- **Rime Monarch** summons a wall of parallel ice lances. Slip between the marked lines.
- **Abyss Oracle** opens its eye and fires three shots per cluster. Look for the wide gaps between clusters.
- **Iron Wyrm** breathes three successive bursts down the same lanes.
- **Siege Crab** fires from both claws, then adds a central cannon at half HP.

## Defense

| Core | Base DEF | Core | Base DEF | Core | Base DEF |
| --- | ---: | --- | ---: | --- | ---: |
| Ember | 10 | Frost | 18 | Flash | 4 |
| Nature | 12 | Prism | 8 | Crimson | 30 |
| Auralis | 6 | Corvus | 14 | Aether | 5 |

DEF reduces damage before shields absorb the hit. A runner starts at 1 DEF and a tank at 12. A 100 damage hit deals 99 to the runner and 88 to the tank. Corvus can strip 3 DEF per stack of Viper’s Brand, even below zero. At three stacks the same runner takes 108 damage.

## Survival

Choose **Survival** below Campaign to start an endless run with your unlocked cores and equipment. Waves last 30 seconds. Elite enemies join on wave 2. Packs close in faster, cut across your path and refill faster as you clear them. Starting in wave 2, enemies spawn with faster-growing HP and ATK. Each new wave raises ATK and DEF for surviving enemies without restoring HP. At three minutes, enemies have gained roughly half the distance between their starting DEF and the 30 DEF cap. Repair Matrix triggers between waves.

The Steel Basilisk arrives at **0:45**. Every other boss slot advances through the six titans, with the Cinder Seraph next at **2:45** if the previous bosses are cleared on time. The remaining slots rotate through the three other bosses. The gap between bosses starts at 60 seconds, drops to 45 seconds at 2:45 and reaches 30 seconds at 5:00. From 3:30, two bosses can fight together. The Dread Warden fires a fan, the Solar Tyrant fires a full circle and the Rift Reaper fires two angled volleys. Move out of the marked lanes before the shots launch. At half health, bosses fire faster and add more shots.

Earn 10 points per second and chain kills within four seconds for up to double points. The first Void Market opens at **0:22**. A shuffled rotation of timed events follows, with another market after every two or three objectives. Combat continues as the wave changes. Enemies, projectiles and active events carry over, and you earn 12 shards per wave cleared. Timed objectives get tougher every three waves through wave 13. Completed objectives and hazard events pay extra points as the difficulty rises.

| Event | What to do |
| --- | --- |
| Void Market | Enter the gold ring within 14–18 seconds. Tap an offer or press **1–3** to buy perks or restore HP. Tap **↻** or press **R** to reroll unsold perks for free. |
| Rescue Beacon | Hold the beacon for 4–6 seconds to recover HP, energy and Void Shards. |
| Salvage Drop | Reach the cache before it expires in 8–14 seconds to pull in loose XP. |
| Frenzy | Chain kills for double points while faster packs rush in. |
| Signal Run | Fly through 3–5 beacons in order. Follow the arrow to the next one. |
| Bounty | Destroy 8–20 enemies before time runs out. |
| Meteor Hunt | Meet the kill quota while dodging Starfall impacts. Joins new rotations from wave 7. |
| Starfall | Dodge the marked impact circles. Later barrages cover multiple escape routes. |
| Containment | Get inside the contracting ring before each damage pulse. |

Survival uses a slower XP curve. Level 2 takes 44 XP, and each level after 20 costs 60 XP more than the last. Evolution milestones stay at levels 5, 10, 15 and 20.

Earn permanent **Nexus Fragments** alongside your run's Void Shards. Each cleared wave pays 1, each secured objective pays 2 and each boss defeated pays 5. Fragments go straight to your shared balance at checkpoints and run end. Saving and resuming keeps your earnings. Check Pause or the results screen for your total.

Survival keeps a separate browser checkpoint, high score, longest time and five recent results. Pause and choose **Save & Leave** to switch modes. Death closes only the active Survival run.

## Sound

Click, tap or press a key to start audio. Each sector has its own synth theme. The music thins out between encounters and adds percussion and an extra pulse during boss fights. Listen for the rising chime when your ultimate is ready.

Open **Settings** from the main menu or pause menu to adjust music and sound effects separately. Both levels and mute switches are saved in this browser. Switching tabs silences the game.

## Controls

Move with **WASD** or the on-screen joystick. In Auto mode, dragging on the arena also steers your core. Each core builds speed and carries momentum around corners. With WASD, Flash reaches 95% speed in 0.30 seconds and stops after a short glide. Aether takes 0.50 seconds and coasts twice as far. The other cores fall between them. A dash immediately follows your current or last input direction.

On touchscreens in portrait mode, tap **Skill** for E and **Ultimate** for Q. The circle around each action shows recharge progress. Filled diamonds beside an icon show available charges. Tap the radar or the arena to close the enlarged map. **Stats** opens and closes the live combat report. Combat continues while either panel is open.

In **Settings → Controls → Basic Attack**, choose **Auto** to fire at targets in range or **Manual** to aim. In Manual, left-click or tap to fire once. Hold and drag to keep shooting. You can change this while paused. Your browser saves the setting.

| Key | Action |
| --- | --- |
| Left mouse button | In Manual mode, the target ring shows which enemy you are aiming at. Click for one attack or hold to fire at your current attack speed. |
| E | Use the core skill |
| Q | Cast the ultimate at 100 energy |
| Space | Dash in the current or last movement direction |
| WASD, joystick, click, tap or drag | Fly into an open portal after a Campaign room |
| Esc or P | Pause or resume |
| M or tap the radar | Expand or collapse the radar |
| T | Toggle combat stats |
| 1–3 | Pick a perk or buy an offer inside a Survival market |
| R | Reroll unsold perks inside a Survival market |
| Esc | Go back or cancel a confirmation |

## The mess V-Corp made

You spent nine years cleaning Dock Nine. Before a power test, your last job was to check the bay for people and loose tools. Only the launch director could authorise ignition. Six months after the dock disappeared, V-Corp has put your name on the cleanup order for all five sectors.

You play the Explorer, the only person aboard an **Astral Reliquary**. You talk to Dispatch at V-Corp and **I.G.P.A.** (Intergalactic Personal Assistant), the AI that runs your ship. Each ship is a dormant elemental Core. Boarding wakes it. Exposure to each world draws out its true power. Corvus flies as *Ebon Requiem* and Aether as *Astral Meridian*.

| Sector | Clearance order |
| --- | --- |
| **Ashen Reach** | Close the wells around Dock Nine. Find out what bit the ship. |
| **Cryo Archive** | Follow a duplicate time card into a frozen laboratory. |
| **Verdant Ruin** | Find out why the flowers sound like you. |
| **Event Horizon** | Compare your warning with the launch recap and find out who signed off. |
| **Pale Terminus** | Destroy the Hollow Sun before it reaches the inhabited belt. Be careful what you bring home. |

The Explorer and I.G.P.A. also react to combat in real time. These short calls never pause the game, require input or count towards archive progress. Toggle **In-run banter** in **Settings → Combat HUD**. With reduced motion, the portraits keep their expressions and stay still.

The Story Archive holds 60 transmissions and ten internal records. Each world has a flashback and a memory that changes with your Core. Recover a log in Room 10 to hear more in Room 18. Clear the sector for a second exhibit. Replay the cutscenes in **Transmissions** and **Internal memos**.

The story mixes corporate satire, cosmic horror and dark comedy. The Explorer swears. Dispatch would like to remind you that this call is recorded. I.G.P.A. recommends keeping your own copy.

## Running the game

You’ll need a browser and a local web server. The game uses JavaScript modules, which some browsers won’t run properly if you simply open `index.html` from your file manager. Computers enjoy making simple things complicated.

Clone the repository:

```bash
git clone https://github.com/thaykhangne-blip/void-protocol.git
cd void-protocol
```

Start a local server. If Python is installed, this works:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Under the hood

Void Protocol is made with standard web technologies:

- **HTML5** for the page and interface structure
- **CSS3** for layouts, styling, and effects
- **JavaScript ES modules** for gameplay and game systems

The code is split into separate files rather than packed into one enormous HTML document, so systems can be worked on without turning every change into open-heart surgery.

## Where development stands

The current beta is **v0.8.48**. Combat, enemy behaviour, room objectives, core balance, visuals, progression, and story are all still being worked on. Expect rough edges. If something is broken, unfair, confusing, or unexpectedly hilarious, a clear bug report with steps to reproduce it is useful.

- [Report a bug or suggest a feature](https://github.com/thaykhangne-blip/void-protocol/issues)
- [Browse the source](https://github.com/thaykhangne-blip/void-protocol)
- [See recent changes](https://github.com/thaykhangne-blip/void-protocol/commits/main)
- [GitHub releases](https://github.com/thaykhangne-blip/void-protocol/releases) · [Tags](https://github.com/thaykhangne-blip/void-protocol/tags)

---

<div align="center">

*The universe is collapsing. Please submit your incident report before end of day.*

</div>


## Game source layout

Start with the feature you want to change. The game runs directly from a static server, with no package installation required.

| Area | Where to edit |
| --- | --- |
| Boot and input | `src/game-bootstrap.js`, `src/runtime/startup.js`, `src/runtime/viewport.js` and `src/runtime/ui/input.js` |
| Frame order | `src/runtime/loop/update.js` runs the simulation. `src/runtime/render/scene.js` orders the drawing passes. |
| Movement | `src/systems/controls.js` tracks input. `src/systems/flight.js` integrates velocity and resolves movement against walls. |
| Combat and upgrades | `src/runtime/combat/` handles attacks, skills and damage. `src/runtime/progression/` handles perks, builds and leveling. |
| Runs | `src/runtime/campaign/`, `src/runtime/survival/` and `src/runtime/training/` manage active runs. Reusable mode rules live in `src/modes/`. |
| Game rules and data | `src/systems/`, `src/abilities/` and `src/data/` contain independent modules. Save normalization lives in `src/systems/profile.js`. |
| Art and audio | `src/render/` groups cores, effects, entities and world art. `src/audio/` owns the mixer, effects and soundtrack. |
| Menus and HUD | `src/runtime/ui/` reads game state. `src/ui/` holds standalone widgets, icons and directly loaded stylesheets. `src/styles/` holds the shared styles. |

### Making changes

Use ES imports for standalone modules. Files in `src/runtime/` share the bootstrap closure so they can access the current run without exposing global state. Register new runtime files and shared stylesheet parts once in [scripts/layout.js](scripts/layout.js). Its order controls initialization and the CSS cascade. Write shared CSS URLs relative to `src/styles.css`.

1. Use Node.js 22 or newer. Run `npm run build` to regenerate `src/game.js` and `src/styles.css` and commit changed outputs with their sources.
2. Run `npm run check` to catch missing or duplicate sources, stale outputs, syntax errors and broken browser imports, then run the test suite. The check leaves files untouched.
3. Run `npm run serve` and open [localhost:8000](http://localhost:8000). When changing a versioned browser resource, update the matching import or HTML query string so returning players get the new version.

### Updating the in-game patch notes

Prepend a dated section to [CHANGELOG.md](CHANGELOG.md) using the format `## vX.Y.Z — YYYY-MM-DD — Update title` and one plain-text bullet per change. Use the current beta version and the UTC date. Give each update a distinct title when several ship on the same day.

Run `npm run build` and include the regenerated `src/game.js` with the changelog. The menu bundles the ten most recent dated entries and works without a separate network request.
