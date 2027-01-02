import {lumineColor,spectrumColor} from './elementColors.js?v=2';
/* Perk Codex entries and maximum rank definitions. */
// Single-rank core relics and the shared upgrades introduced in 0.7.3.
// Atlas order is stable. The same metadata drives offers, ranks and Codex.
export const newPerks=[
 {title:'CLOSE QUARTERS',field:'closeQuarters',glyph:'◎',color:'#ffad6d',max:2,desc:'Deal 12% more damage per rank to targets at close range.'},
 {title:'PHASE BATTERY',field:'phaseBattery',glyph:'ϟ',color:'#87eaff',max:2,desc:'Dashing restores 4 energy per rank.'},
 {title:'SECOND WIND',field:'secondWind',glyph:'✚',color:'#83ffc5',max:1,rare:true,desc:'After surviving a hit at 30% HP or lower, heal 15% of Max HP. Recharges in 45s.'},
 {title:'EMBER: BACKDRAFT',field:'emberBackdraft',glyph:'♨',color:'#ff9c65',max:1,desc:'Killing a burning enemy ignites its closest neighbor. Once every 0.65s, this also cuts 0.6s from Ring of Fire’s cooldown.'},
 {title:'FROST: COLD SNAP',field:'frostColdSnap',glyph:'❄',color:'#8cecff',max:1,desc:'Kill a frozen enemy to chill nearby enemies for 1.5s. Chilled enemies freeze for 0.8s.'},
 {title:'FLASH: STATIC RECALL',field:'flashStaticRecall',glyph:'ϟ',color:'#ffe875',max:1,desc:'Critical hits from the first bolt cut 0.8s from Static Shock’s cooldown and arc to another enemy for 55% ATK. Cooldown 0.8s.'},
 {title:'NATURE: THORN WEAVE',field:'natureThornWeave',glyph:'❧',color:'#70e58a',max:1,desc:'Rooted targets take 18% more damage. Once per second, hitting one sprays thorns for 50% ATK in a small radius.'},
 {title:'PRISM: CROSSFADE',field:'prismCrossfade',glyph:'◈',color:spectrumColor,max:1,desc:'Deal 22% more damage at 2+ marks. A new element on a marked foe echoes to another for 55% ATK once per 0.9s.'},
 {title:'CRIMSON: RED TIDE',field:'crimsonRedTide',glyph:'⟡',color:'#ff526b',max:1,desc:'Kill a bleeding enemy to gain 3 Blood Shield and spread Bleed to its closest neighbor.'},
 {title:'AURALIS: FIRST LIGHT',field:'auralisFirstLight',glyph:'✧',color:lumineColor,max:1,desc:'Your first Lumine hit adds an extra stack. The closest nearby foe also gains 1 stack if unmarked.'},
 {title:'AETHER: TIDAL LOCK',field:'aetherTidalLock',glyph:'◉',color:'#fff0a6',max:1,desc:'At 5+ Rend, beams deal 25% more damage. Once per second, spread 1 Rend to nearby enemies and cut 0.5s from Event Horizon’s cooldown.'}
];
export const perkByTitle=new Map(newPerks.map(p=>[p.title,p]));

// Core-specific ranks use the original titles and atlas slots. Keep the
// description shared by the Codex, offers, market and active build.
const coreRelicData=[
 ['CORVUS: FANG', 'pinion', '☾', 'An outer-edge hit restores 2 energy, once per swing.'],
 ['CORVUS: NIGHT WATCH', 'nightWatch', '◷', 'A Perfect Counter refunds 1.5s of Serpent’s Veil cooldown.'],
 ['CORVUS: BLACK TIDE', 'blackTide', '☾', 'Each basic swing nudges nearby enemies toward the scythe’s outer edge.'],
 ['CORVUS: BLOOD COIL', 'carrionCall', '✦', 'Gain +0.25% lifesteal and raise its cap by 0.25% Max HP per second. Every fifth kill grants 1 viper.'],
 ['CORVUS: MOURNING BELL', 'mourningBell', '◈', 'Gain +10% incoming healing. Retribution restores 12 energy, once per Nevermore cast or full brood.'],
 ['CORVUS: VIGIL', 'vigil', '⬡', 'Gain +10% incoming healing while below 50% HP. Serpent’s Veil releases a 120% ATK pulse when it expires.'],
 ['CORVUS: BLACK RAIN', 'blackRain', '✧', 'Gain +0.25% lifesteal and raise its cap by 0.25% Max HP per second. Striking vipers deal another 35% ATK against targets below half HP.'],
 ['CORVUS: PALE MOON', 'paleMoon', '☾', 'Retribution’s finishing slash reaches farther and deals an extra 80% ATK.'],
 ['CORVUS: SUNLESS', 'sunless', '✦', 'Nevermore calls 2 extra vipers on cast, each dealing 100% ATK.'],
 ['CORVUS: SHED SKIN', 'afterflight', '➤', 'Dashing during Nevermore triggers a 100% ATK viper strike.'],
 ['CORVUS: REQUIEM', 'requiem', '✧', 'The final strike of Nevermore leaves you with 2 stored vipers.'],
 ['NATURE: TAPROOT', 'taproot', '❧', 'Support pulses bind the closest enemy within medium range for 1s.'],
 ['NATURE: SAP RETURN', 'sapReturn', '◷', 'Each support pulse takes 0.6s off the next drone charge.'],
 ['NATURE: SPORE BURST', 'sporeBurst', '✹', 'Every fourth drone bolt hit scatters spores, dealing 55% ATK in a small radius.'],
 ['AURALIS: HALO MEND', 'haloMend', '✚', 'Lumox restores 3% of Max HP to a damaged Prism Flight shield once every 2s.'],
 ['AURALIS: MORNING STAR', 'morningStar', '✧', 'Lumox grants 3 Energy, once per second.'],
 ['AURALIS: TAILWIND', 'auralisTailwind', '➤', 'Dash takes 1s off the remaining Prism Flight cooldown.'],
 ['AURALIS: AFTERIMAGE', 'dawnAfterimage', '◇', 'Radiant Finale leaves a Void Burst in reserve after spending your charges.'],
 ['EMBER: KINDLED ENGINE', 'kindledEngine', '♨', 'Every fourth fireball hit on a burning enemy erupts for 50% ATK per rank in a small radius.'],
 ['EMBER: SCORCHING WAKE', 'scorchingWake', '♨', 'Dash through enemies to ignite them for 3s and deal 65% ATK per rank.'],
 ['EMBER: SUNFIRE RESERVOIR', 'sunfireReservoir', '☼', 'Each Ring of Fire pulse that hits an enemy restores 1 energy per rank.'],
 ['EMBER: CROWN OF CINDERS', 'crownOfCinders', '♛', 'Critical fireballs add a second Burn stack to enemies already on fire.'],
 ['EMBER: IGNITION CASCADE', 'ignitionCascade', '☄', 'Every third burning kill ignites up to 3 nearby enemies for 3s.'],
 ['EMBER: LAST SPARK', 'emberLastSpark', '✹', 'Survive a hit at 35% HP or lower to ready Ring of Fire instantly. Recharges in 30s.'],
 ['FROST: RIME PLATING', 'rimePlating', '❄', 'Freezing an enemy with an ice arrow reduces the next hit you take by 15% per rank.'],
 ['FROST: WINTER PULSE', 'winterPulse', '❄', 'When your dash ends, chill nearby enemies and deal 60% ATK per rank. Already chilled enemies freeze for 1s.'],
 ['FROST: STILLWATER FOCUS', 'stillwaterFocus', '◇', 'Ice arrows deal 5% more damage per Chill stack per rank. Frozen targets count as 5 stacks.'],
 ['FROST: BLUE HOUR', 'blueHour', '✧', 'Arrow freezes restore 2 energy per rank, up to once per second.'],
 ['FROST: GLACIER HEART', 'frostGlacierHeart', '⬡', 'Defeating a frozen enemy takes 2s off the emergency ward cooldown.'],
 ['FROST: SHARDSTORM', 'shardstorm', '❄', 'Frozen enemies shatter on defeat, dealing 110% ATK to nearby enemies.'],
 ['FROST: CRYSTAL RESONANCE', 'crystalResonance', '❄', 'Every third ice arrow hit applies 1 extra Chill stack per rank.'],
 ['FLASH: VOLTAGE SPIKE', 'voltageSpike', 'ϟ', 'Every fourth basic attack stuns its target for 0.45s per rank.'],
 ['FLASH: ARC FLASH', 'arcFlash', 'ϟ', 'Each jump from a basic attack restores 1 energy per rank.'],
 ['FLASH: STORM CHASER', 'stormChaser', '➤', 'Hitting an enemy with Static Shock restores one dash charge.'],
 ['FLASH: LIVE WIRE', 'liveWire', 'ϟ', 'After a dash, zap the closest enemy within medium range for 120% ATK and stun it for 0.6s.'],
 ['NATURE: DEEP ROOTS', 'deepRoots', '❧', 'Vine hits cut 0.4s per rank off drone recharge, once per volley.'],
 ['NATURE: POLLEN ARMOR', 'pollenArmor', '❧', 'Each support drone pulse softens the next hit you take by 12% per rank.'],
 ['NATURE: LIVING CANOPY', 'natureCanopy', '❧', 'Dashing repairs each living drone for 20% of its Max HP.'],
 ['PRISM: SPECTRAL FOCUS', 'spectralFocus', '◈', 'Elemental marks linger 0.8s longer per rank, giving you more time to combine elements.'],
 ['PRISM: FOURFOLD RESONANCE', 'fourfoldResonance', '◈', 'Hit a target bearing all four marks to deal 75% ATK per rank in a small radius. Recharges in 1.5s.'],
 ['PRISM: CHROMATIC SHELL', 'chromaticShell', '⬢', 'Elemental Convergence blocks the first hit you take during each cast.'],
 ['PRISM: ELEMENTAL AFTERSHOCK', 'elementalAftershock', '✦', 'Direct cube hits deal an extra 45% ATK when adding a new element to a marked target.'],
 ['CRIMSON: IRON OATH', 'ironOath', '⟡', 'Blade hits at 3 Bleed stacks grant 3 Blood Shield per rank, up to once per second.'],
 ['CRIMSON: REDLINE INSTINCT', 'redlineInstinct', '♥', 'Below half HP, blades apply 2 Bleed stacks instead of 1.'],
 ['CRIMSON: BLOOD MOON', 'bloodMoon', '☠', 'When a bleeding enemy falls, it spreads 2 Bleed stacks to nearby enemies.'],
 ['CRIMSON: CRIMSON MOMENTUM', 'vengeanceCrimsonMomentum', '➤', 'Dash through a bleeding enemy to slash it for 120% ATK and gain 5 Blood Shield per target.'],
 ['CRIMSON: BLOOD FRENZY', 'vengeanceBloodFrenzy', '♥', 'Below half HP, Bleed ticks twice as fast.'],
 ['CRIMSON: RUTHLESS PURSUIT', 'vengeanceRuthlessPursuit', '☠', 'Blades always critically hit bleeding enemies below 30% HP.'],
 ['AURALIS: CORE RESONANCE', 'coreResonance', '☼', 'Lumox echoes to another enemy within medium range for 35% ATK per rank. If isolated, the original target takes the echo.']
];

// Shared by the Codex, level-up cards, Void Market and Orbital Build.
export const perkDescriptions={
 magnetarField:'Each rank draws in XP from farther away.',
 pulseReactor:'Every 2.25s, hit nearby enemies for 38% ATK. Each rank increases range and damage.',
 infernalConflux:'Each rank widens Ring of Fire and adds 22% ring damage and 4 Burn damage per second.',
 absoluteAegis:'Each rank extends Crystal Ascendancy by 0.7s and widens its frost field.'
};

export const PERKCODEXDATA=[
 ...coreRelicData.map(([title,,glyph,desc])=>[title,glyph,desc]),
...newPerks.map(p=>[p.title,p.glyph,p.desc]),
['PRISM: SPECTRUM CALIBRATION','◈','Level 5 · Elemental attacks deal 10% more damage.'],
['PRISM: CHROMATIC TEMPEST','✺','Level 10 · Elemental Convergence recharges 2s faster.'],
['PRISM: CONVERGENCE','✦','Level 15 · Elemental attacks deal another 12% damage.'],
['PRISM: FOURFOLD CATACLYSM','◈','Level 20 · Prismatic Cataclysm’s initial burst deals 25% more damage.'],
['DENSE PHOTONS','✦','Gain 3 ATK as a room reward or 2 ATK at the Void Market.'],
['REINFORCED SHELL','⬡','Room reward · +10 Max HP and restore 35 HP. Market · +20 Max HP and restore 20 HP.'],
['OVERCHARGED PHOTONS','✦','ATK +2.2.'],['HOMING GUIDANCE','◎','Basic attacks and side cannon shots home in on enemies. Corvus redirects Phantom Scythes toward nearby targets.'],['PREDICTIVE TARGETING','◎','Critical chance +5%, up to 75%.'],['REACTIVE PLATING','⬡','Max HP +18 and restore 18 HP.'],['ACCELERATED CYCLE','»','Attack speed +15%.'],['KINETIC DRIVE','➤','Movement speed +10% and attack speed +8%.'],['ULTIMATE MASTERY','✹','Ultimate damage multiplier +18% per rank. Crimson’s shield stays the same.'],['PIERCING PHOTONS','↠','Shots pierce 1 extra enemy per rank.'],['VOID SIPHON','♥','Kills restore 2 HP per rank, at most once every 0.5s.'],['RICOCHET CIRCUIT','↗','Attacks bounce for 65% damage. Each rank adds a bounce.'],['CHAIN LIGHTNING','ϟ','Hits chain for 55% damage. Each rank adds a target.'],['CRITICAL PAYLOAD','✹','Critical damage +25%.'],['SALVAGE PROTOCOL','⬡','Gain 1 extra Void Shard per kill.'],['CAPACITOR KILLCHAIN','ϟ','Gain 2 more energy per kill per rank. In Survival, each rank also raises sustained kill energy by 1 per second.'],['MAGNETAR FIELD','◎',perkDescriptions.magnetarField],['PULSE REACTOR','✺',perkDescriptions.pulseReactor],
['PHASE RESERVE','◇','Gain 1 extra dash charge. Recover charges one at a time.'],
['AFTERGLOW CAPACITOR','✹','Recover 8 energy per rank after casting Q.'],
['SALVAGE DIVIDEND','⬡','Collect 10% more Void Shards per rank.'],
['LAST STAND','♥','Deal 15% more damage per rank at 35% HP or less.'],
['PHASE MOMENTUM','➤','After dashing, deal 10% more damage per rank for 2.5s.'],
['REPAIR MATRIX','✚','Restore 8 HP per rank after each room or Survival wave.'],
['CRITICAL BATTERY','ϟ','Critical hits grant 2 energy per rank, at most once every 0.4s.'],
['SINGULARITY HUNTER','◉','Deal 12% more damage per rank to singularities and bosses.'],
['AEGIS CIRCUIT','⬢','Take 8% less damage per rank after DEF.'],
['OVERCLOCK RELAY','»','Gain up to 8% attack speed per rank as you build energy.'],['LIGHT FIELD','☼','A light field damages nearby enemies every 0.3s. Each rank increases its range and damage.'],['CORE SKILL MASTERY','❖','Most cores gain a 1.5s shorter cooldown per rank. Check Cores → Upgrades for your core’s effect.'],['PRISM: SPECTRUM MASTERY','◈','Elemental damage +15%. Prismatic Cataclysm burst damage +10%.'],['PRISM: CUBIC OVERLOAD','⬢','Cube damage +10% and cube size +6% per rank (max 3).'],['PRISM: CHAIN REACTION','ϟ','Lightning chains hit one more enemy and deal +15% chain damage per rank (max 2).'],['PRISM: FROST LATTICE','❄','Each rank adds 1 Chill stack per Ice hit and lowers the freeze threshold by 1.'],['PRISM: VERDANT SWARM','❧','During E, Nature cubes fire 3 homing seeds. Each rank adds 1 seed and 5% seed damage. Seeds have 40% critical chance.'],['PRISM: BURNING CONSTELLATION','♨','Burn damage +20% per rank (max 2).'],['EMBER: INFERNAL CONFLUX','♨',perkDescriptions.infernalConflux],['FROST: ABSOLUTE AEGIS','❄',perkDescriptions.absoluteAegis],['AETHER: BLACK SUN CATALYST','◉','Black Sun lasts 0.4s longer and deals 8% more periodic damage per rank.'],['AURALIS: DAYBREAK CHORUS','✧','Each rank adds 22% Prism Flight damage and 0.7s of flight.'],['FLASH: STORM CIRCUIT','ϟ','+1 chain jump and +15% chain damage per rank (max 2).'],['FLASH: STATIC OVERLOAD','ϟ','Stunned enemies take 10% more damage. Static Shock heals 3 HP per enemy hit.'],['FLASH: CAPACITOR CASCADE','ϟ','When the first bolt lands a critical hit, each rank adds 15% chain damage and 1 jump.'],['FLASH: THUNDER GOD','ϟ','Thunderfield strikes 30% faster and deals 20% more damage.'],['ARC CONDUCTOR','ϟ','Flash evolution · Move to charge a basic attack for +40% DMG and 2 extra jumps. Dash leaves a conductor for 6s that relays your next 2 bolts for free.'],['STATIC CHARGE','ϟ','Flash evolution · Static Shock stuns last 20% longer.'],['CAPACITOR SURGE','ϟ','Flash evolution · Critical primary bolts stun each chain target for 0.5s.'],['THUNDERFIELD OVERDRIVE','ϟ','Flash evolution · Thunderfield strikes 15% faster and deal 10% more damage.'],['FLASH: NERVOUS SYSTEM','ϟ','Static Shock stuns last 25% longer. Stunned enemies take 10% more damage.'],['NATURE: ROOT NETWORK','❧','Level 5 · Deploy two attack drones and one support drone.'],['NATURE: SYMBIOSIS','❧','Level 10 · Deploy three attack drones and one support drone.'],['NATURE: PREDATOR BLOOM','❧','Level 15 · Attack drones deal 16% more damage.'],['NATURE: WORLDTREE PROTOCOL','❧','Verdant Overdrive lasts 3s longer and attack drones deal 20% more damage per rank.'],['NATURE: SEEDLING RESERVE','❧','Drones recharge 20% faster. New drones gain 6 Max HP.'],['NATURE: EVERGREEN COVENANT','✧','Each living drone adds 6% damage and 4% damage reduction.'],['EMBER: PYRE CASCADE','♨','Burn damage +15% per rank (max 3).'],['EMBER: CINDER MARK','♨','Ember attacks deal 18% more damage to burning enemies.'],['FROST: SHATTER PROTOCOL','❄','Deal 25% more damage to frozen enemies and 10% more to chilled enemies.'],['AETHER: GRAVITATIONAL LENS','✦','Singularities pull regular enemies 18% harder per rank.'],
['AETHER: EVENT HORIZON','◉','Event Horizon stasis lasts 0.6s longer before the singularity begins moving.'],
['AETHER: SINGULARITY AMPLIFIER','✦','Collapse damage gains +12% per additional enemy caught, up to +60%.'],
['AETHER: GRAVITATIONAL RESONANCE','◎','Enemies hit by Aether field pulses are slowed by 20% for 1.2s.'],
['AETHER: BLACK SUN AFTERSHOCK','◉','Black Sun collapse releases a secondary shockwave dealing 35% of collapse damage.'],['AETHER: ORBITAL RESONANCE','✦','Enemies inside Aether singularities take 15% more damage. Field pulses apply an extra Rend stack.'],['GLASS CANNON','⚔','Deal 35% more damage, but lose 12 Max HP.'],
['CRIMSON: SANGUINE RESERVOIR','⬡','Gain 20% more Blood Shield from damage and Sanguine Rampage.'],['CRIMSON: BLOOD CONVERSION','♥','All healing becomes Blood Shield. It can exceed your missing HP.'],['CRIMSON: RED HARVEST','⟡','Each rank adds 18% blade damage and grants 2% of blade damage dealt as Blood Shield.'],['CRIMSON: LAST RITES','☠','Each rank adds 0.05% damage reduction per 1% HP missing (75% cap) and 20% more starting shield for Sanguine Rampage.'],['ARMOR MATRIX','▦','Gain 8 DEF, up to 70.'],['PHASE DRIVE','➤','Move 12% faster per rank. Base dash cooldown drops by 0.55s per rank.'],['TEMPORAL COMPRESSION','◷','E, dash, and missile cooldowns -10% per rank (max 30%).'],['RAPID PULSAR','»','Attack speed +25% as a room reward or +18% at the Void Market.'],['ULTIMATE AMPLIFIER','✹','Ultimate mastery and damage increase.'],['SIDE CANNONS','⊣','Add 2 side cannons per rank. Flash’s side bolts share the charged attack’s +40% DMG and 2 extra jumps. Aether gains 1 beam per rank. Auralis fires light lances. Corvus gains 2 Phantom Scythes per rank. Each mirrors 25% of a swing and siphons at 30% efficiency within its healing cap. During Nevermore they orbit instead.'],['MISSILE SALVO','➤','Launch homing missiles automatically. Higher ranks shorten the interval.'],['CINDERHEART','♨','Burn damage +30%.'],['ASHFALL','☄','Burning enemies explode when defeated.'],['PHOENIX FURNACE','♥','Killing a burning enemy restores HP.'],['INFERNO CROWN','♛','Burning enemies take more damage.'],['PERMAFROST','❄','Chill lasts longer.'],['GLACIAL BASTION','⬡','When your emergency ward activates, freeze nearby enemies for 2s.'],['SHATTERGLASS','◇','Deal 15% more damage to slowed enemies.'],['ABSOLUTE ZERO','❄','Slow lasts 3.2s.'],['AURALIS CORE · LUMINE','✧','Build Lumine with attacks. At 4 stacks, Lumox triggers and grants a Void Burst. E starts Prism Flight. Q spends stored Void Bursts.'],['PRISMATIC SNARE','✧','Lumox burst damage +20%.'],['PRISM FLIGHT','✧','Daybreak Waltz lasts 1.5s longer. Every third attack fires a Prism Flight strike.'],['PRISM FLIGHT: SWIFT CURRENT','✧','Prism Flight strikes 12% faster per rank.'],['PRISM FLIGHT: LASTING RADIANCE','✧','Prism Flight lasts 0.8s longer per rank.'],['PRISM FLIGHT: PRISM ECHO','✧','Prism Flight strikes and every third attack deal 18% more damage per rank.'],['PRISM FLIGHT: MULTIPLICITY','✧','Each Prism Flight pulse fires one extra strike per rank (max 3 extra).'],['PRISMATIC','✧','Marked enemies take +15% damage.'],['LUMINOUS WINGS','✧','Luminous Armory lets you store a fourth Void Burst and boosts Lumox damage by 25%.'],

["EMBER: ASHEN APPETITE","♥","Restore 2 HP when you defeat a burning enemy."],

["FROST: ZERO-POINT FRACTURE","✦","Rare · Frozen enemies take 15% more damage."],
["AETHER: COLLAPSING STAR","✹","Rare · Black Sun deals 20% more collapse damage to bosses and singularity cores."],
["AETHER: GRAVITY WELL","◉","Rare · Event Horizon travels 0.8s longer per rank, up to 2.4s longer."],
["AETHER: LUMINAL OVERDRIVE","✦","Rare · Black Sun pulls from 12% farther away per rank."],

["FLASH: OVERLOAD WINDOW","ϟ","Rare · Lightning chains deal 15% more damage."],

["NATURE: HUNTER BLOOM","✿","Rare · Attack drones deal 16% more damage."],

];

// Single source of truth for rarity. Add rarity:'rare' here when defining a rare perk;
// upgrade cards and every Codex section read this map automatically.
export const PERK_RARITY={
 'CORVUS: PALE MOON':'rare','CORVUS: REQUIEM':'rare','CORVUS: NIGHT WATCH':'rare','CORVUS: BLOOD COIL':'rare',
 ...Object.fromEntries(newPerks.filter(p=>p.rare).map(p=>[p.title,'rare'])),
 'PRISM: SPECTRUM MASTERY':'rare','PRISM: VERDANT SWARM':'rare','PRISM: BURNING CONSTELLATION':'rare',
 'EMBER: INFERNAL CONFLUX':'rare','FROST: ABSOLUTE AEGIS':'rare','AETHER: BLACK SUN CATALYST':'rare',
 'AURALIS: DAYBREAK CHORUS':'rare','FLASH: STORM CIRCUIT':'rare','FLASH: THUNDER GOD':'rare',
 'EMBER: CROWN OF CINDERS':'rare','EMBER: IGNITION CASCADE':'rare','FROST: SHARDSTORM':'rare',
 'FROST: ZERO-POINT FRACTURE':'rare','AETHER: GRAVITY WELL':'rare','FLASH: STORM CHASER':'rare',
 'FLASH: OVERLOAD WINDOW':'rare','NATURE: LIVING CANOPY':'rare','PRISM: CHROMATIC SHELL':'rare',
 'PRISM: ELEMENTAL AFTERSHOCK':'rare','NATURE: WORLDTREE PROTOCOL':'rare','NATURE: EVERGREEN COVENANT':'rare',
 'EMBER: PYRE CASCADE':'rare','FROST: CRYSTAL RESONANCE':'rare','AETHER: GRAVITATIONAL LENS':'rare',
 'AETHER: COLLAPSING STAR':'rare','AETHER: LUMINAL OVERDRIVE':'rare','PRISM FLIGHT: MULTIPLICITY':'rare',
 'CRIMSON: BLOOD CONVERSION':'rare','CRIMSON: RED HARVEST':'rare','EMBER: LAST SPARK':'rare',
 'FROST: GLACIER HEART':'rare','CRIMSON: REDLINE INSTINCT':'rare','CRIMSON: BLOOD MOON':'rare',
 'NATURE: HUNTER BLOOM':'rare','PRISM FLIGHT: PRISM ECHO':'rare','PRISM FLIGHT: SWIFT CURRENT':'rare'
};

export const PERK_MAX_RANK={
 ...Object.fromEntries(coreRelicData.filter(([title])=>title.startsWith('CORVUS:')).map(([title])=>[title,1])),
 ...Object.fromEntries(newPerks.map(p=>[p.title,p.max])),
 'OVERCHARGED PHOTONS':5,'HOMING GUIDANCE':1,'DENSE PHOTONS':5,
 'PREDICTIVE TARGETING':10,'REACTIVE PLATING':5,'REINFORCED SHELL':5,
 'ACCELERATED CYCLE':5,'RAPID PULSAR':5,'KINETIC DRIVE':5,
 'ULTIMATE MASTERY':5,'PIERCING PHOTONS':4,'VOID SIPHON':5,
 'RICOCHET CIRCUIT':3,'CHAIN LIGHTNING':3,'CRITICAL PAYLOAD':7,
 'SALVAGE PROTOCOL':5,'CAPACITOR KILLCHAIN':5,'MAGNETAR FIELD':5,
 'PULSE REACTOR':8,'PHASE RESERVE':1,'AFTERGLOW CAPACITOR':3,
 'SALVAGE DIVIDEND':3,'LAST STAND':2,'PHASE MOMENTUM':2,
 'REPAIR MATRIX':3,'CRITICAL BATTERY':3,'SINGULARITY HUNTER':3,
 'AEGIS CIRCUIT':3,'OVERCLOCK RELAY':2,'LIGHT FIELD':3,
 'PRISM FLIGHT: SWIFT CURRENT':3,'PRISM FLIGHT: LASTING RADIANCE':3,'PRISM FLIGHT: PRISM ECHO':3,
 'PRISM FLIGHT: MULTIPLICITY':3,'CORE SKILL MASTERY':3,'GLASS CANNON':3,
 'CORE RESONANCE':5,'AURALIS: CORE RESONANCE':5,'ARMOR MATRIX':8,
 'PHASE DRIVE':3,'TEMPORAL COMPRESSION':3,'SIDE CANNONS':2,
 'MISSILE SALVO':3,'FLASH: STATIC OVERLOAD':1,'FLASH: CAPACITOR CASCADE':2,
 'FLASH: NERVOUS SYSTEM':1,'FLASH: LIVE WIRE':1,'EMBER: INFERNAL CONFLUX':3,
 'FROST: ABSOLUTE AEGIS':3,'AETHER: BLACK SUN CATALYST':3,'AURALIS: DAYBREAK CHORUS':3,
 'EMBER: PYRE CASCADE':3,'FROST: CRYSTAL RESONANCE':3,'AETHER: GRAVITATIONAL LENS':3,
 'AETHER: EVENT HORIZON':3,'AETHER: SINGULARITY AMPLIFIER':5,'AETHER: GRAVITATIONAL RESONANCE':1,
 'AETHER: BLACK SUN AFTERSHOCK':1,'EMBER: CINDER MARK':1,'FROST: SHATTER PROTOCOL':1,
 'AETHER: ORBITAL RESONANCE':1,'PRISM: SPECTRUM MASTERY':1,'PRISM: CUBIC OVERLOAD':3,
 'PRISM: CHAIN REACTION':2,'PRISM: FROST LATTICE':2,'PRISM: VERDANT SWARM':2,
 'PRISM: BURNING CONSTELLATION':2,'FLASH: STORM CIRCUIT':2,'NATURE: WORLDTREE PROTOCOL':3,
 'NATURE: EVERGREEN COVENANT':1,'CRIMSON: CRIMSON MOMENTUM':1,'CRIMSON: BLOOD FRENZY':1,
 'CRIMSON: RUTHLESS PURSUIT':1,'CRIMSON: SANGUINE RESERVOIR':1,'CRIMSON: BLOOD CONVERSION':1,
 'CRIMSON: RED HARVEST':3,'CRIMSON: LAST RITES':3,'EMBER: CROWN OF CINDERS':1,
 'EMBER: IGNITION CASCADE':1,'EMBER: LAST SPARK':1,'FROST: GLACIER HEART':1,
 'FROST: SHARDSTORM':1,'FROST: ZERO-POINT FRACTURE':1,'AETHER: COLLAPSING STAR':1,
 'AETHER: GRAVITY WELL':3,'AETHER: LUMINAL OVERDRIVE':3,'FLASH: STORM CHASER':1,
 'FLASH: OVERLOAD WINDOW':1,'NATURE: HUNTER BLOOM':1,'NATURE: LIVING CANOPY':1,
 'PRISM: CHROMATIC SHELL':1,'PRISM: ELEMENTAL AFTERSHOCK':1,'CRIMSON: REDLINE INSTINCT':1,
 'CRIMSON: BLOOD MOON':1,'EMBER: KINDLED ENGINE':3,'EMBER: SCORCHING WAKE':3,
 'EMBER: SUNFIRE RESERVOIR':3,'FROST: RIME PLATING':3,'FROST: WINTER PULSE':3,
 'FROST: STILLWATER FOCUS':3,'FROST: BLUE HOUR':3,'FLASH: VOLTAGE SPIKE':3,
 'FLASH: ARC FLASH':3,'NATURE: DEEP ROOTS':3,'NATURE: POLLEN ARMOR':3,
 'PRISM: SPECTRAL FOCUS':3,'PRISM: FOURFOLD RESONANCE':3,'CRIMSON: IRON OATH':3,
 'EMBER: ASHEN APPETITE':1,'FLASH: THUNDER GOD':1,'NATURE: SEEDLING RESERVE':1,
 'NATURE: TAPROOT':1,'NATURE: SAP RETURN':1,'NATURE: SPORE BURST':1,
 'AURALIS: HALO MEND':1,'AURALIS: MORNING STAR':1,'AURALIS: TAILWIND':1,'AURALIS: AFTERIMAGE':1
};

// Shared stat cards retain their own caps. Core effects can still be
// offered to a pilot who has already reached a generic stat cap.
export const coreRelics=coreRelicData.map(([title,field,glyph,desc])=>({
 title,field,glyph,desc,max:PERK_MAX_RANK[title],rare:PERK_RARITY[title]==='rare'
}));
export const relicByTitle=new Map(coreRelics.map(p=>[p.title,p]));

export function normalizeRelicLabel(label){
 const key=String(label).trim().toUpperCase().replace(/^MARKET:\s*/,'').replace(/\s+\d+$/,'');
 // Preserve ranks and exclusive counts from pre-serpent runs.
 if(key==='CORVUS: PINION')return 'CORVUS: FANG';
 if(key==='CORVUS: CARRION CALL')return 'CORVUS: BLOOD COIL';
 if(key==='CORVUS: AFTERFLIGHT')return 'CORVUS: SHED SKIN';
 return key==='LIGHT RESONANCE'||key==='CORE RESONANCE'?'AURALIS: CORE RESONANCE':key;
}

const rankedExclusives=[...coreRelics,...newPerks.filter(p=>p.title.includes(':'))];

// Old checkpoints logged these upgrades under their build labels. Derive
// ranks without reapplying stat changes already baked into a saved player.
export function syncCoreRelics(player,build=[]){
 const ranks=new Map();
 // Old evolution checkpoints already include their permanent core growth.
 for(const evo of player.evolutions||[]){
  if(evo.name==='GLACIAL BASTION')player.glacialBastion=true;
  if(evo.name==='CAPACITOR SURGE')player.capacitorSurge=true;
 }
 for(const label of build){
  const key=normalizeRelicLabel(label);
  const perk=relicByTitle.get(key)||perkByTitle.get(key);
  if(perk)ranks.set(perk.field,Math.min(perk.max,1+(ranks.get(perk.field)||0)));
 }
 for(const {field} of rankedExclusives)player[field]=ranks.get(field)||0;
}
