import {evolutionStep} from './ascension.js?v=16';

// The gallery, details panel, HUD and Codex share ability names and effects.
export const coreDetails={
  ember:{
    element:'FIRE',icons:['✦','✧'],
    normal:'Deals 100% ATK to the target and applies Burn.\nBurn: Deals 60% ATK per second for 2.4s, at least 8 DMG per second.',
    passive:'Critical damage against burning targets increases by 25% plus 1% per core level.',
    skillName:'Ring of Fire',
    skill:'For 5.5s, a ring around you pulses every 0.48s, dealing 62% ATK and applying Burn. The Singularity takes 42% ATK per pulse.\nBurn: Deals 8 DMG (≈59.3% of base ATK) per second for 1.5s, or 2.4s on the Singularity.\nCooldown: 14s.',
    ultimateName:'Solar Flare',
    ultimate:'Deals 82.5 DMG (≈611.1% of base ATK) to nearby targets and applies Burn to enemies.\nBurn: Deals 12 DMG (≈88.9% of base ATK) per second for 3.1s.'
  },
  corvus:{
    element:'SHADOW',icons:['☾','✦'],
    normal:'Reaping Crescent hits every enemy in a full circle. The three swings deal 95%, 105% and 165% ATK to your target. The outer fifth of each swing deals 25% more damage. Watch for white diamonds under your target. Land an edge hit on swing three to gain 1 viper. Other enemies take 75% damage, including any edge bonus.\nViper’s Brand: Each swing applies 1 stack to every enemy hit. Each stack lowers DEF by 3 for 6s, up to 3 stacks. New hits refresh the duration. DEF can fall below zero.\nSiphon: The third swing also heals for 8% of damage dealt, up to 2% Max HP, once per second. Phantom Scythes share this cap at 30% siphon efficiency.',
    passiveName:'Rift Brood',
    passive:'Corvus can only heal herself. She gains +20% incoming healing. Solace’s Gentle Light multiplies it by 1.25. Bonuses apply after the listed limits.\nLifesteal: Recover 1% of damage dealt to HP and shields, up to 1% Max HP per second across all enemies. Blood Coil and Black Rain each raise both values by 0.25 percentage points, up to 1.5%.\nGain 1 viper per 5% Max HP lost to enemies. Healing preserves Grudge. At 5 vipers, your next basic attack triggers Retribution. Vipers strike branded enemies within targeting range, starting with the most stacks. Aim breaks ties.\nStrike: Deal 60% ATK plus 10% ATK per stack. Each stack adds 5% ATK splash damage and widens the small blast around the target.\nThe finishing slash deals 220% ATK in a medium radius around the most branded target. Each stack widens the slash and adds 20% ATK. If a target falls, the brood seeks another.',
    skillName:'Serpent’s Veil',
    skill:'Reduce incoming damage by 40% for 1.2s.\nPerfect Counter blocks the first enemy hit within 0.5s, restores 2% Max HP immediately and grants 2 vipers. Deal 200% ATK once to each enemy in swing range, plus the attacker if they’re farther away but still in targeting range.\nPerfect Counter resets Siphon. Your next third swing that hits within 5s heals for 16% of damage dealt, up to 4% Max HP.\nCooldown: 12s.',
    ultimateName:'Nevermore',
    ultimate:'Spend all stored vipers to deal 450% ATK plus 90% ATK per viper in a large radius around you.\nEven with an empty brood, send 5 vipers (7 as Brood Matriarch) to enemies in targeting range, most Brand stacks first. Each deals 60% ATK to its target and 30% ATK to other enemies in a small radius. Each stack widens the blast and adds 10% ATK to the hit and 5% ATK to the splash.\nAnother viper strikes every second, favoring branded enemies that haven’t triggered Retribution.\nThe burst and viper hits trigger Retribution once per branded enemy per cast. Overlapping slashes hit each enemy only once.\nFor 8s (10s with 8 exclusive perks), gain 35% attack speed and 40% range. The edge bonus starts at the usual distance and covers the extra reach. New vipers strike for 100% ATK.\nFinal sweep: Deal 300% ATK.'
  },
  frost:{
    element:'FROST',icons:['❄','✧'],
    normal:'Deals 100% ATK and applies 1 stack of Chill.\nChill: Slows movement by 45% for 1.6s. At 5 stacks, freezes the target for 1.25s.',
    passive:'Gain +12% critical damage per frozen enemy, up to +72%.',
    skillName:'Crystal Ascendancy',
    skill:'For 12s, gain +65% attack speed. Arrows deal 190% ATK and always land critical hits.\nSplinters: Hit nearby enemies for 45% of arrow DMG and always crit.\nChill: Adds 1 stack to nearby enemies every 0.45s, up to 4.\nCooldown: 16s.',
    ultimateName:'Snowstorm',
    ultimate:'Deals 56.1% ATK to all targets every second for 8s. Bosses and the Singularity take one extra hit on cast.\nIcicles: Freeze targets for 8s and mark them.\nFinal blast: Deals 363% ATK, or 544.5% ATK to frozen or marked targets. Freezes surviving enemies for 2.5s. From Lv 5, press Q again to shatter early.'
  },
  flash:{
    element:'LIGHTNING',icons:['ϟ','✦'],
    normal:'Strike the first target for 100% ATK. Jump up to 3 times between enemies within medium range for 72% ATK per jump.\nArc Conductor: From Lv 5, move to charge your next basic attack. The main bolt and each Side Cannon bolt deal 40% more DMG and jump to 2 more enemies.\nDash: Leave a conductor for 6s. It relays your next 2 bolts for 95% ATK each without using a jump.',
    passive:'The first bolt deals +45% DMG to an isolated boss or Singularity.\nChain hits: Enemies take +25% Q DMG for 6s.',
    skillName:'Static Shock',
    skill:'Strikes up to 3 targets for 90% ATK each (112.5% ATK with Stun). Deals 240% ATK to the Singularity. Hitting a target grants 0.45s of invulnerability.\nStun: Stops enemies for 2.8s and increases DMG taken by 25%.\nCooldown: 11s.',
    ultimateName:'Thunderfield',
    ultimate:'Gain 0.35s of invulnerability. Strike a random target for 118.8% ATK every 0.62s for 10s.\nChain lightning: Each strike jumps between nearby targets up to twice for 48% of the initial strike’s DMG per jump.'
  },
  nature:{
    element:'NATURE',icons:['❧','✦'],
    normal:'Deals 100% ATK and applies Root.\nRoot: Stops movement for 2s. Enemies can still shoot.\nVerdant Ray: With at least 2 drones, every third attack also fires a beam for 200% ATK.',
    passive:'Gain +4% DMG per active drone, up to +16%.',
    skillName:'Symbiotic Deployment',
    skill:'Spend 1 charge to summon a drone. Start with 2 charges and recover 1 every 12s.\nSupport drone: Heals you and your drones for 3 HP every 1.5s. Summoned first.\nAttack drone: Fires for 48% ATK every 1.05s.\nAt capacity: Boost drone DMG and healing by 25% for 12s.',
    ultimateName:'Verdant Overdrive',
    ultimate:'Deals 118.8% ATK to nearby targets. Rooted or bound targets take 65% more DMG from this hit.\nOverdrive: Gain +30% ATK, +25% attack speed and +75% drone healing for 12s. Support drones heal 8.75 HP every 1.05s, including the bonus. Attack drones fire every 0.8s.'
  },
  elemental:{
    element:'SPECTRUM',icons:['◈','✦'],
    normal:'Deals 100% ATK to the target and 45% ATK to nearby enemies. Applies a random elemental mark for 8s.\nFire: Burns for 9 DMG (≈86.5% of base ATK) per second for 2.6s.\nIce: Slows by 45% for 1.5s. At 5 stacks, freezes for 1.25s.\nLightning: Chains to 2 targets for 32% ATK each.\nNature: Roots for 1.4s.',
    passive:'Gain +8% critical damage per different mark on the target, up to +32%. Reapplying a mark refreshes its 8s duration.',
    skillName:'Elemental Convergence',
    skill:'For 10s, cubes deal 112% ATK on hit and 50.4% ATK nearby.\nFire: Applies 2 Burn stacks for 3.8s. Each deals 72% ATK per second, at least 9 DMG.\nIce: Freezes for 2.5s.\nLightning: Chains to 4 targets for 67.2% ATK each.\nNature: Roots for 3.5s and fires 3 seeds for 58.24% ATK each.\nCooldown: 16s.',
    ultimateName:'Prismatic Cataclysm',
    ultimate:'Deals 79.2 DMG (≈761.5% of base ATK) to nearby targets and summons a random mini-core for 12s. Recasting refreshes the duration.\nMini-core: Deals 42% ATK per hit and attacks 65% faster. Mastery ranks 1–3 add 1 mini-core each. Rank 5 boosts mini-core DMG by 50%.'
  },
  vengeance:{
    element:'BLOOD',icons:['⟡','✦'],passiveName:'Defiance',
    normal:'Pierces enemies for 100% ATK and applies Bleed. Every second hit launches a homing blade for 75% ATK.\nCleave: Each blade also deals 55% of its damage to nearby enemies and applies Bleed.\nBleed: Deals 26% ATK per second for 3s per stack. Stacks up to 3 times.',
    passive:'For every 1% of Max HP missing, reduce incoming DMG by 0.75%, up to 75%.',
    skillName:'Crimson Surge',
    skill:'Spend 30% of current HP, leaving at least 1 HP. Gain a Blood Shield equal to 39% of Max HP for 12s.\nCrimson Surge: For 12s, blades deal +20% DMG, plus 0.4% per 1% of Max HP missing. Every second hit launches 3 homing blades for 75% ATK each.\nCooldown: 16s.',
    ultimateName:'Sanguine Rampage',
    ultimate:'Gain a Blood Shield equal to 65% of Max HP, plus 0.65% of Max HP per 1% missing.\nBlood Shield: Restores 4% of Max HP as shield each second for 14s. Combined shields cap at 150% of Max HP.\nFrom Lv 5: Spend all Blood Debt to deal 3.5% ATK per point to nearby targets.'
  },
  remielle:{
    element:'LUMINE',icons:['✦','✧'],
    normal:'Deals 100% ATK and applies 1 Lumine stack for 5s. Every third attack adds a light strike for 20% ATK.\nLumox: At 4 stacks, deals 155% ATK plus 12% ATK per stored Void Burst. Stores 1 more Void Burst, up to 3.',
    passive:'Kills leave up to 5 Light Crystals. Each active crystal adds 12% to the opening hit and Void Burst DMG of Q, up to 48%.\nLight Crystal: After 3s, seeks a target, deals 65% ATK and applies 1 Lumine stack.',
    skillName:'Daybreak Waltz',
    skill:'Gain 0.25s of invulnerability and a shield worth 25% of Max HP for 6.5s. Attack speed, projectile speed and move speed rise by 25% for 6.5s.\nPrism Flight: Strikes for 20% ATK every 0.42s and applies 1 Lumine stack.\nCooldown: 13s.',
    ultimateName:'Radiant Finale',
    ultimate:'Deals 151.8% ATK nearby (159.39% ATK to the Singularity) and creates 5 Light Crystals. Targets take +50% Lumox DMG for 8s.\nVoid Burst: Each charge spent deals 36.3% ATK per second for 8s.\nCrystal fields: Deal 14.3% ATK every 0.5s for 3s, then launch the crystals for 65% ATK each.\nWaves: Deal 7.8% ATK on hit and 7.8% ATK per second for 1.5s to enemies.'
  },
  nova:{
    element:'AETHER',icons:['◉','✦'],
    normal:'Fires 2 piercing beams 0.3s apart. Each deals 72% ATK and applies 1 Aether Rend stack.\nBosses and the Singularity: Each beam deals 118.8% ATK.\nSide Cannons: Gain 1 beam per rank, up to 4 beams.',
    passive:'Beams, Event Horizon, Black Sun and weapon singularities apply Aether Rend.\nAether Rend: Each stack reduces enemy ATK by 5% and increases DMG taken by 5%. Stacks up to 10 times.',
    skillName:'Event Horizon',
    skill:'Traps enemies for 5s, then launches a singularity for 4s. Press E again to launch early.\nGravity: Deals 20% ATK every 0.32s. While moving, deals 13% ATK to bosses and the Singularity.\nCollapse: Deals up to 115% ATK, doubled against bosses and the Singularity.\nCooldown: 13s.',
    ultimateName:'Black Sun',
    ultimate:'Detonate wells and pull enemies in for 10s. Gain invulnerability. Basic attacks and energy gain pause.\nGravity: Every 0.32s, deal 22.44% ATK, ≈21.04% to bosses or ≈26.65% to the Singularity.\nCollapse: 462% ATK, +7.5% DMG per capture (max +150%). Doubled vs. bosses (cap 1,200% ATK) and the Singularity (cap 1,600% ATK). Press Q again to collapse early.'
  }
};

export const coreIconInfo={};
for(const [id,guide] of Object.entries(coreDetails)){
  const [basic,passive]=guide.icons;
  coreIconInfo[id]={
    a:[
      [basic,'BASIC ATTACK',guide.normal],
      [passive,guide.passiveName?'PASSIVE · '+guide.passiveName.toUpperCase():'PASSIVE',guide.passive],
      ['E','CORE SKILL · '+guide.skillName.toUpperCase(),guide.skill,'E · SKILL'],
      ['Q','ULTIMATE · '+guide.ultimateName.toUpperCase(),'100 energy · '+guide.ultimate,'Q · ULTIMATE']
    ],
    e:[5,10,15,20].map(lv=>{
      const [name,text]=evolutionStep(id,lv);
      return ['✦',name,text,'LV '+lv];
    })
  };
}
