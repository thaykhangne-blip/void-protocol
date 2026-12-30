const prismAbilities={
  normal:'Each cube randomly carries Fire, Ice, Lightning or Nature. Hits mark targets for 8s.',
  passive:'Critical hits deal 8% more damage per distinct elemental mark on the target, up to 32% with all four.',
  skill:'Elemental Convergence empowers cube attacks for 10s. Fire applies five burn stacks, Ice freezes instantly, Lightning chains farther and Nature binds foes and launches homing seeds.',
  ultimate:'At 100 energy, blast nearby targets and summon a random Fire, Ice, Lightning or Nature mini-core for 12s. Mastery adds one distinct ally per rank up to four. Recasting refreshes them. Rank 5 boosts their damage by 50%.'
};

export const coreIconInfo={
  ember:{
    a:[
      ['✦','NORMAL ATTACK','Fire shots ignite enemies, dealing burn damage over time.'],
      ['✧','PASSIVE','Critical hits against burning enemies deal +25% critical damage, gaining another +1% per player level.'],
      ['E','CORE SKILL','RING OF FIRE · Cooldown 14s. Surround yourself with a damaging orange fire ring that burns nearby enemies.'],
      ['Q','ULTIMATE','SOLAR FLARE · Spend 100 energy to scorch all enemies and ignite them, dealing burst damage followed by burn damage over time.']
    ],
    e:[
      ['♨','LV 5','Burn damage +30% from all sources.'],
      ['✹','LV 10','Burning enemies explode on defeat, damaging and igniting nearby enemies.'],
      ['✦','LV 15','Defeating a burning enemy restores 3 HP.'],
      ['☀','LV 20','Deal 20% more damage to burning enemies.']
    ]
  },
  frost:{
    a:[
      ['❄','NORMAL ATTACK','Ice bolts apply chill. At 5 stacks, enemies freeze briefly.'],
      ['✧','PASSIVE','Each frozen enemy adds 12 percentage points to your critical damage.'],
      ['E','CORE SKILL','CRYSTAL ASCENDANCY · For 12 seconds, fire 65% faster. Empowered arrows shatter on impact and always crit.'],
      ['Q','ULTIMATE','Snowstorm damages all targets once per second for 8s. Orbiting icicles freeze for 8s. The final blast deals 50% more damage to frozen or marked targets.']
    ],
    e:[['❄','LV 5','Ice hits slow enemies for 50% longer.'],['⬡','LV 10','Your emergency ward freezes enemies within 120 px for 2s.'],['✧','LV 15','Deal 15% more damage to slowed enemies.'],['❅','LV 20','Chill/slow duration is set to 3.2 seconds.']]
  },
  nova:{
    a:[
      ['◉','NORMAL ATTACK','Fire two piercing beams 0.3s apart. Each opens a portal at a random position around you, aims independently and applies Rend. Side Cannons add one beam per rank, up to four.'],
      [
        '✦',
        'PASSIVE',
        'Aether beams, Event Horizon, Black Sun, and Void Weapon singularities apply Aether Rend. Each stack reduces enemy ATK by 5% and increases damage taken by 5%, up to 10 stacks. Works on enemies, minibosses, bosses, and the Singularity.'
      ],
      [
        'E',
        'CORE SKILL',
        'EVENT HORIZON · A field follows you for 5 seconds, immobilizing nearby enemies and dealing Aether damage while applying Rend. It then launches a black hole toward the Singularity, a boss, the densest enemy cluster, or a random direction before collapsing.'
      ],
      [
        'Q',
        'ULTIMATE',
        'BLACK SUN · Spend 100 energy to become invulnerable for 10 seconds and draw nearby enemies in. Energy gain pauses during Black Sun. Existing Aether singularities detonate on activation. Primary beam attacks and their Void Weapon triggers pause during the transformation. The final blast grows with each unique enemy consumed; bosses and the Singularity take 100% more explosion damage.'
      ]
    ],
    e:[
      ['◉','LV 5','Event Horizon holds enemies in stasis for an extra 0.6 seconds.'],
      ['ϟ','LV 10','Each enemy caught adds 12% collapse damage, up to 60%.'],
      ['◈','LV 15','Aether pulses slow enemies by 20% for 1.2 seconds.'],
      ['◉','LV 20','Black Sun releases an aftershock for 35% of its collapse damage.']
    ]
  },
  flash:{
    a:[
      ['ϟ','NORMAL ATTACK','Lightning jumps to nearby enemies for 58% of primary-hit damage per hop.'],
      ['✦','PASSIVE','Enemies hit by chain lightning take +25% ultimate damage for 6 seconds.'],
      ['E','CORE SKILL','Stuns nearby enemies and makes them take 25% more damage. Gain 0.45s of invulnerability on hit.'],
      ['Q','ULTIMATE','Calls down lightning strikes for 10 seconds.']
    ],
    e:[
      ['ϟ','LV 5','Chain lightning deals 10% more damage on each jump.'],
      ['⚡','LV 10','Static Shock stuns last 20% longer.'],
      ['✦','LV 15','Critical primary bolts stun each chain target for 0.5s.'],
      ['☼','LV 20','Thunderfield strikes 15% faster and deals 10% more damage.']
    ]
  },
  remielle:{
    a:[
      ['✦','NORMAL ATTACK','Feather shots build Lumine. At 4 stacks, Lumox deals bonus damage and grants a Void Burst.'],
      ['✧','PASSIVE','Enemy defeats generate Light Crystals that attack nearby enemies and boost Void Burst damage.'],
      ['E','CORE SKILL','Enter Prism Flight for 6.5s. Gain 25% attack, projectile and movement speed, a shield worth 25% of Max HP, and repeated light strikes.'],
      ['Q','ULTIMATE','Deals burst damage, creates Light Crystal zones, and applies damage over time.']
    ],
    e:[
      ['❀','LV 5','Lumox burst damage increased by 20%.'],
      ['✧','LV 10','Daybreak Waltz lasts 1.5 seconds longer.'],
      ['◌','LV 15','Enemies carrying Lumine Buildup take 15% more damage.'],
      ['✦','LV 20','Store a fourth Void Burst and gain +25% Lumox damage.']
    ]
  },
  nature:{
    a:[
      ['❧','NORMAL ATTACK','Vines root enemies for 2 seconds, but rooted enemies can still attack.'],
      ['✦','PASSIVE','Each living summoned drone increases damage from all sources by +10%.'],
      ['E','CORE SKILL','Summon drones that orbit, attack nearby enemies, and heal you and allies.'],
      ['Q','ULTIMATE','Boosts active drones, improving healing, damage, attack buffs, and speed.']
    ],
    e:[
      ['❧','LV 5','Deploy a third drone. Your squad now has two attack drones and one support drone.'],
      ['❧','LV 10','Deploy a fourth drone. Your squad now has three attack drones and one support drone.'],
      ['❧','LV 15','Attack drones deal 16% more damage.'],
      ['✦','LV 20','Drone attacks deal 20% more damage.']
    ]
  },
  elemental:{
    a:[['◈','NORMAL ATTACK',prismAbilities.normal],['✦','PASSIVE',prismAbilities.passive],['E','CORE SKILL',prismAbilities.skill],['Q','ULTIMATE · PRISMATIC CATACLYSM',prismAbilities.ultimate]],
    e:[
      ['◈','LV 5','Elemental attacks deal 10% more damage.'],
      ['✺','LV 10','Elemental Convergence cooldown reduced by 2 seconds.'],
      ['✦','LV 15','Elemental damage increased by another 12%.'],
      ['◈','LV 20','Prismatic Cataclysm’s initial burst deals 25% more damage.']
    ]
  },
  vengeance:{
    a:[
      ['⟡','NORMAL ATTACK','Fire piercing crimson crescent blades. Every second hit fires a bonus blade that cleaves nearby enemies and applies stacking Bleed.'],
      ['✦','PASSIVE · DEFIANCE','For each 1% of MAX HP missing, gain +0.75% damage reduction, up to 75%.'],
      ['E','CORE SKILL · CRIMSON SURGE','Sacrifice current HP to gain a shield and stronger attacks for 12 seconds.'],
      ['Q','ULTIMATE · SANGUINE RAMPAGE','Gain a powerful shield that regenerates over 14 seconds, gaining 6.5% MAX HP shield per second.']
    ],
    e:[
      ['⟡','CRIMSON MOMENTUM','Dashing through bleeding enemies slashes them and grants Blood Shield.','MOMENTUM'],
      ['♥','BLOOD FRENZY','Bleed ticks twice as fast below half HP.','FRENZY'],
      ['☠','RUTHLESS PURSUIT','Blades always crit bleeding enemies below 30% HP.','PURSUIT'],
      ['✦','LAST RITES','Each rank adds 0.05% damage reduction per 1% HP missing and 20% more starting shield for Sanguine Rampage.']
    ]
  }
};

export const coreDetails={
  ember:{
    element:'FIRE',
    accent:'#ff9c65',
    base:'ATK ×1.35 · Move Speed ×0.96 · ATK Speed ×0.96 · Max HP 100 · Orb radius 11',
    passive:"EMBER PASSIVE — Critical hits against burning enemies deal +25% critical damage, gaining another +1% per player level.",
    normal:'Fire shots ignite enemies, dealing burn damage over time.',
    skill:'E · RING OF FIRE — Cooldown 14s. Surrounds you with a damaging ring that burns enemies. Skill upgrades increase its damage, size, and duration.',
    ultimate:'Q · SOLAR FLARE — At 100 energy, damages all enemies and sets them on fire. Mastery increases damage and burn duration.',
    visual:'Fire ring, ember bursts, and burn effects. Evolutions add explosions and healing.',
    evolutions:'LV5 Cinderheart: burn damage +30%. LV10 Ashfall: burning enemies explode on defeat. LV15 Phoenix Furnace: restore 3 HP when a burning enemy dies. LV20 Inferno Crown: +20% damage to burning enemies.',
    exclusive:'Rare relic: stronger Ring of Fire. Other perks improve burn damage; evolutions add explosions, healing, and bonus damage.'
  },
  frost:{
    element:'FROST',
    accent:'#8cecff',
    base:'ATK ×0.80 · Move Speed ×1.00 · ATK Speed ×1.00 · Max HP 82 · DEF 18 · Crit Chance 28% · 1 Ice Bolt',
    passive:"FROST PASSIVE — Each frozen enemy adds 12 percentage points to critical damage.",
    normal:'Ice bolts apply chill. At 5 stacks, enemies freeze briefly.',
    skill:'E · CRYSTAL ASCENDANCY — Fire 65% faster for 12s. Empowered arrows shatter on impact and a frost field chills nearby enemies.',
    ultimate:'Q · SNOWSTORM — At 100 energy, Snowstorm damages all targets every second for 8s, then blasts and freezes survivors. Bosses and the Singularity take an extra opening hit.',
    visual:'Ice bolts, frost bursts, and a visible shield. Evolutions improve freeze effects.',
    evolutions:'LV5 Permafrost: slow lasts 50% longer. LV10 Glacial Bastion: Your emergency ward freezes enemies within 120 px for 2s. LV15 Shatterglass: +15% damage to slowed enemies. LV20 Absolute Zero: chill/slow duration is set to 3.2s.',
    exclusive:'Absolute Aegis increases frost field range and skill duration; Crystal Resonance adds Chill on every third ice arrow hit; Shatter Protocol boosts damage against frozen and chilled enemies.'
  },
  nova:{
    element:'AETHER (BLACK SUN)',
    accent:'#fff7cf',
    base:'ATK ×0.90 · Move Speed ×1.28 · ATK Speed ×1.00 · Max HP 78 · Twin piercing beams',
    passive:"AETHER PASSIVE — Aether beams, Event Horizon, Black Sun, and Void Weapon singularities apply Aether Rend: each stack reduces enemy ATK by 5% and increases damage taken by 5%, up to 10 stacks. Applies to regular enemies, singularity cores, minibosses, and bosses.",
    normal:'Fire two piercing beams 0.3s apart. Each opens a portal at a random position around you, aims independently and applies Rend. Side Cannons add one beam per rank, up to four.',
    skill:'E · EVENT HORIZON — 10-second sequence: immobilizes enemies in range for 5 seconds while dealing Aether damage and applying Rend, then launches a moving singularity for 4 seconds before a final collapse.',
    ultimate:'Q · BLACK SUN — Requires 100 energy. Transform into a Black Sun for 10 seconds, becoming invulnerable while continuously pulling nearby enemies into the core. Energy gain pauses during Black Sun. The final explosion gains damage for every unique enemy consumed. Bosses and the Singularity take 100% additional explosion damage.',
    visual:'Pale-gold piercing beams are Aether’s primary attack. Event Horizon forms a stasis well before releasing a moving singularity, while Black Sun becomes a dense dark orb wrapped in collapsing photon rings.',
    evolutions:'LV5 adds 0.6s of stasis. LV10 adds 12% collapse damage per capture, up to 60%. LV15 slows enemies by 20% for 1.2s on a field pulse. LV20 adds a 35% aftershock.',
    exclusive:'Aether upgrades improve singularity radius, collapse damage, and Black Sun duration and damage.'
  },
  remielle:{
    element:'LUMINE',
    accent:'#ff9ed8',
    base:'ATK ×0.96 · Move Speed ×1.12 · ATK Speed ×1.12 · Max HP 88 · Crit Chance 15% · Stores up to 3 Void Burst charges (4 after Luminous Armory)',
    passive:"Each enemy slain generates 1 Light Crystal on the field. After 3 seconds, Light Crystals launch toward the nearest enemy. Up to 5 Light Crystals can be generated from slain enemies. Additionally, each Light Crystal on the field increases Void Burst damage by 12%, up to 48%.",
    normal:'Feather shots build Lumine. At 4 stacks, Lumox deals bonus damage and grants a Void Burst. Q uses stored Void Burst.',
    skill:'E · DAYBREAK WALTZ / PRISM FLIGHT — Cooldown 13s. Enter Prism Flight for 6.5s, gaining 25% attack, projectile and movement speed, a shield worth 25% of Max HP, and repeated light strikes. Upgrades extend its duration.',
    ultimate:'Q · RADIANT FINALE — Requires 100 energy. Deals burst damage to nearby enemies and the singularity core, then creates 5 Light Crystal zones that damage enemies nearby. Applies 8 seconds of damage over time, scaled by stored Void Burst. Affected enemies take 50% more Lumox damage.',
    visual:'Pink feather shots, Lumox bursts, and bright Prism Flight strikes.',
    evolutions:'LV5 Prismatic Snare: Lumox burst damage +20%. LV10 Prism Flight: Daybreak Waltz lasts 1.5s longer. LV15 Prismatic: marked enemies take +15% damage. LV20 Luminous Armory: store a fourth Void Burst and gain +25% Lumox damage.',
    exclusive:'Exclusive perks can strengthen Prism Flight strikes, extend its duration, add extra strikes, and improve Lumox. Evolution names and effects are listed separately above.'
  },
  nature:{
    element:'NATURE',
    accent:'#70e58a',
    base:'ATK ×0.92 · Move Speed ×1.05 · ATK Speed ×1.00 · Max HP 90 · Support-and-summon specialist',
    passive:"NATURE PASSIVE — Each living summoned drone increases damage from all sources by +10%.",
    normal:'Vines root hit enemies for 2 seconds, but they can still attack.',
    skill:'E · SYMBIOTIC DEPLOYMENT — Summon drones that orbit, attack nearby enemies, and heal you and allies. Evolves at LV5 to command 3 DPS drones, then at LV10 to command 3 DPS drones + 1 support drone (4 total).' ,
    ultimate:'Q · VERDANT OVERDRIVE — Boosts all active drones for 12 seconds, improving healing, damage, attack buffs, and speed.',
    visual:'Green vines and support and attack drones. Verdant Overdrive boosts them with a bright green glow.',
    evolutions:'LV5 Root Network: immediately deploys 2 DPS drones and 1 support drone, raising the active limit to 3. LV10 Symbiosis: immediately deploys 3 DPS drones and 1 support drone, raising the active limit to 4. LV15 Predator Bloom: DPS drones deal 16% more damage. LV20 Worldtree Protocol: DPS drone attacks deal 20% more damage.',
    exclusive:'Root Network improves vine bind duration; Symbiosis improves support-drone healing and attack buffs; Predator Bloom improves DPS drones; Worldtree Protocol extends and strengthens Verdant Overdrive. Rare perks can improve drone durability and damage reduction.'
  },
  flash:{
    element:'LIGHTNING',
    accent:'#ffe875',
    base:'ATK ×0.72 · Move Speed ×1.42 · ATK Speed ×1.38 · Max HP 72 · DEF 0 · Crit Chance 38% · 2 chain hops at 58% damage each',
    passive:"FLASH PASSIVE — Enemies hit by chain lightning take +25% damage from ultimate abilities for 6 seconds.",
    normal:'Lightning jumps to up to two nearby enemies for 58% of primary-hit damage per hop. Flash is fast with a high critical chance, but very little hull.',
    skill:'E · STATIC SHOCK — Stuns up to 3 nearby enemies and makes them take 25% more damage. Landing a hit grants 0.45s of invulnerability. Stun duration can grow through mastery and perks.',
    ultimate:'Q · THUNDERFIELD — At 100 energy, calls down lightning strikes for 10 seconds. Strike frequency and damage scale with Overdrive upgrades.',
    visual:'A gold-white lightning shard with branching arcs and bright impact flashes.',
    evolutions:'LV5 Arc Conductor: chain damage +10%. LV10 Static Charge: Static Shock stuns last 20% longer. LV15 Capacitor Surge: Critical primary bolts stun each chain target for 0.5s. LV20 Thunderfield Overdrive: strikes 15% faster and deal 10% more damage.',
    exclusive:'Storm Circuit adds chain jumps and damage; Static Overload increases damage taken by stunned enemies; Capacitor Cascade empowers chains after a critical primary hit; Thunder God strengthens Thunderfield.'
  },
  'elemental':{
    element:'SPECTRUM',
    accent:'#ff71cd',
    base:'ATK ×1.04 · Move Speed ×1.08 · ATK Speed ×1.05 · Max HP 86 · Crit Chance 18%',
    passive:prismAbilities.passive,
    normal:prismAbilities.normal,
    skill:'E · '+prismAbilities.skill+' Base cooldown 16s.',
    ultimate:'Q · PRISMATIC CATACLYSM — '+prismAbilities.ultimate+' Mini-cores orbit you and attack at +65% speed. Each mastery rank increases burst damage.',
    visual:'Fire, Ice, Lightning and Nature cubes mark enemies. Empower them with E and call orbiting mini-cores with Q.',
    evolutions:'LV5 Spectrum Calibration: +10% elemental damage. LV10 Chromatic Tempest: Elemental Convergence cooldown reduced by 2 seconds. LV15 Convergence: +12% elemental damage. LV20 Fourfold Cataclysm increases burst damage by 25%.',
    exclusive:'Spectrum Mastery boosts all four elemental damage types; Cubic Overload strengthens cube damage and size; Chain Reaction improves lightning chains; Frost Lattice accelerates chill and lowers the freeze threshold; Verdant Swarm adds homing seed missiles during Elemental Convergence; Burning Constellation increases burn damage.'
  },
  vengeance:{
    element:'BLOOD',
    accent:'#ff304f',
    base:'ATK ×0.78 · Move Speed ×1.02 · ATK Speed ×0.58 · Max HP 96 · DEF 30 · Crit Chance 14% · Piercing crimson blades',
    passive:"VENGEANCE PASSIVE · DEFIANCE — For each 1% of Max HP missing, gain +0.75% damage reduction, up to 75% damage reduction.",
    normal:'Fire piercing crimson crescents that cleave nearby enemies and stack Bleed. Every second hit fires a homing bonus blade.',
    skill:'E · CRIMSON SURGE — Cooldown 16s. Sacrifice 30% of current HP, gain a shield equal to 39% max HP for 12 seconds, and increase auto-attack damage by 25% plus 0.5% per percentage point of missing HP for 12 seconds. The shield expires when the effect ends.',
    ultimate:'Q · SANGUINE RAMPAGE — At 100 energy, gain a shield equal to 65% max HP plus 0.65% per percentage point of missing HP. For 14 seconds, generate another 6.5% max HP as shield every second. All shield from this effect expires after 14 seconds.',
    visual:'Crimson crescent blades, red energy arcs, a crimson core avatar, and a persistent shield bar.',
    evolutions:'Crimson Momentum slashes bleeding enemies on dash. Blood Frenzy doubles Bleed frequency below half HP. Ruthless Pursuit guarantees blade crits against bleeding enemies below 30% HP. Last Rites adds 0.05% damage reduction per 1% HP missing and 20% more starting shield for Sanguine Rampage per rank.',
    exclusive:'Crimson Momentum rewards dashing through bleeding foes. Blood Frenzy and Ruthless Pursuit strengthen Bleed and finishers. Sanguine Reservoir increases Blood Shield gain; Blood Conversion converts healing into Blood Shield; Red Harvest boosts crimson-blade damage and grants Blood Shield from damage dealt; Last Rites improves missing-HP damage reduction and Sanguine Rampage shield capacity.'
  }
};
