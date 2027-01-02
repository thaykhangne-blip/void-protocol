import {lumineColor,spectrumColor} from './elementColors.js?v=2';
/* Void Weapon definitions. IDs are stable save-data keys; signatureCoreId must match src/data/cores.js IDs. */
export const voidWeapons = [
  {
    id: 'cinder-oath',
    name: 'Cinder Oath',
    category: 'signature',
    signatureCoreId: 'ember',
    rarity: 'legendary',
    color: '#ff9c65',
    glyph: '♨',
    description: 'EMBER · CINDERS AND CRITICALS',
    stats: { atkFlat: 1, hpPct: 0.13, armorPct: 0.12 },
    passive: {
      name: 'Cinder Oath',
      effectId: 'cinder-oath',
      statKey: 'critChance',
      values: [0.12, 0.14, 0.16, 0.18, 0.20],
      description: 'Critical chance +12% / 14% / 16% / 18% / 20%.\nBurning enemies take 25% / 30% / 35% / 40% / 45% more damage. Each basic attack fires 1 / 1 / 2 / 2 / 2 homing fireballs.\nFireball: Deals 42% ATK to the target and 18.9% ATK nearby. Favors high Heat.\nBurn: Deals 45% ATK per second (minimum 8 DMG) for 2.6s to the target and 24% ATK per second for 2s to nearby enemies.\nLv 5: Fireballs add 2 Heat. Eruptions deal an extra 30% ATK.'
    }
  },
  {
    id: 'stillpoint',
    name: 'Stillpoint',
    category: 'signature',
    signatureCoreId: 'frost',
    rarity: 'legendary',
    color: '#8cecff',
    glyph: '❄',
    description: 'FROST · PERMAFROST AND SHATTERPOINT',
    stats: { atkFlat: 1.1, hpPct: 0.14, armorPct: 0.13 },
    passive: {
      name: 'Stillpoint',
      effectId: 'stillpoint',
      statKey: 'critChance',
      values: [0.08, 0.10, 0.12, 0.14, 0.16],
      description: 'Critical chance +8% / 10% / 12% / 14% / 16%.\nGain an extra 12% critical damage per frozen enemy, up to +72%. Frozen enemies take 25% / 30% / 35% / 40% / 45% more damage.\nShatter: Arrows hitting a frozen enemy deal an extra 100% / 125% / 150% / 175% / 200% ATK and apply 1 / 1 / 2 / 2 / 3 Chill nearby.\nE splinters: Deal 50% of arrow DMG and always crit.\nFracture: Shattering launches an ice spear for 100% / 100% / 112% / 112% / 125% ATK.'
    }
  },
  {
    id: 'thunderclap-protocol',
    name: 'Thunderclap Protocol',
    category: 'signature',
    signatureCoreId: 'flash',
    rarity: 'legendary',
    color: '#ffe875',
    glyph: 'ϟ',
    description: 'FLASH · CHAIN LIGHTNING',
    stats: { atkFlat: 1.2, hpPct: 0.15, armorPct: 0.1 },
    passive: {
      name: 'Thunderclap Protocol',
      effectId: 'thunderclap-protocol',
      statKey: 'fireRate',
      values: [0.12, 0.14, 0.16, 0.18, 0.20],
      description: 'Attack speed +12% / 14% / 16% / 18% / 20%.\nEach lightning jump adds 20% / 25% / 30% / 35% / 40% DMG, up to 3 stacks.\nSurge: Every 6 / 5 / 4 / 3 / 3 basic attacks, deal 150% / 175% / 200% / 225% / 250% ATK and chain to 3 / 4 / 5 / 6 / 7 more targets. Each jump deals 58% of the first hit before bonuses.\nConductor: A return bolt hits the first target for 100% / 100% / 112% / 112% / 125% ATK.'
    }
  },
  {
    id: 'verdant-covenant',
    name: 'Verdant Covenant',
    category: 'signature',
    signatureCoreId: 'nature',
    rarity: 'legendary',
    color: '#70e58a',
    glyph: '❧',
    description: 'NATURE · DRONES AND SYMBIOSIS',
    stats: { atkFlat: 1.3, hpPct: 0.12, armorPct: 0.11 },
    passive: {
      name: 'Verdant Covenant',
      effectId: 'verdant-covenant',
      statKey: 'critDamage',
      values: [0.20, 0.24, 0.28, 0.32, 0.36],
      description: 'Critical damage +20% / 24% / 28% / 32% / 36%.\nGain +4% / 4.5% / 5% / 5.5% / 6% DMG per active drone, up to 4 drones.\nHoming seed: Each drone fires for 60% / 72% / 84% / 96% / 108% ATK every 5 / 4 / 4 / 3 / 3s. With 3 or more drones, nearby enemies take 50% of seed DMG.\nThorn turret: With 3 or more drones, seed explosions plant up to 2 turrets for 4s. Each deals 26% / 26% / 29.12% / 29.12% / 32.5% ATK every 0.9 / 0.81 / 0.81 / 0.72 / 0.72s.'
    }
  },
  {
    id: 'prism-paradox',
    name: 'Prism Paradox',
    category: 'signature',
    signatureCoreId: 'elemental',
    rarity: 'legendary',
    color: spectrumColor,
    glyph: '◈',
    description: 'PRISM · ELEMENTAL REACTIONS',
    stats: { atkFlat: 1, hpPct: 0.13, armorPct: 0.12 },
    passive: {
      name: 'Prism Paradox',
      effectId: 'prism-paradox',
      statKey: 'critDamage',
      values: [0.20, 0.25, 0.30, 0.35, 0.40],
      description: 'Critical damage +20% / 25% / 30% / 35% / 40%.\nTargets take +6.5% / 8% / 9.5% / 11% / 12.5% DMG per different mark, up to 3 marks.\nDetonation: Hit a target with 3 / 3 / 2 / 2 / 2 different marks to deal 150% / 175% / 200% / 225% / 250% ATK and spread marks nearby. Cooldown: 2.5s per target.\nMissing mark: Add a missing element on hit once every 3 / 2.7 / 2.7 / 2.4 / 2.4s.'
    }
  },
  {
    id: 'blood-dividend',
    name: 'Blood Dividend',
    category: 'signature',
    signatureCoreId: 'vengeance',
    rarity: 'legendary',
    color: '#ff304f',
    glyph: '⟡',
    description: 'CRIMSON · BLOOD AND REPRISAL',
    stats: { atkFlat: 1.1, hpPct: 0.14, armorPct: 0.13 },
    passive: {
      name: 'Blood Dividend',
      effectId: 'blood-dividend',
      statKey: 'hpPct',
      values: [0.25, 0.30, 0.35, 0.40, 0.45],
      description: 'Max HP +25% / 30% / 35% / 40% / 45%.\nBelow 50% HP: Deal 20% / 25% / 30% / 35% / 40% more DMG.\nAbove 50% HP: Gain +1% / 1.2% / 1.4% / 1.6% / 1.8% DMG per 1% HP above half, reaching 50% / 60% / 70% / 80% / 90% at full HP.\nReprisal: For 6s after E, keep the higher of your current bonus and your pre-cast bonus from HP above half.'
    }
  },
  {
    id: 'last-light-first-dawn',
    name: 'Last Light, First Dawn',
    category: 'signature',
    signatureCoreId: 'remielle',
    rarity: 'legendary',
    color: lumineColor,
    glyph: '✦',
    description: 'AURALIS · LIGHT CRYSTALS AND FEATHERS',
    stats: { atkFlat: 1.2, hpPct: 0.15, armorPct: 0.1 },
    passive: {
      name: 'Last Light, First Dawn',
      effectId: 'last-light-first-dawn',
      statKey: 'critChance',
      values: [0.10, 0.12, 0.14, 0.16, 0.18],
      description: 'Critical chance +10% / 12% / 14% / 16% / 18%.\nEach Light Crystal adds 8% / 10% / 12% / 14% / 16% Void Burst DMG, up to 5 stacks.\nLumox: Fires 2 / 3 / 4 / 5 / 6 feathers for 75% / 90% / 105% / 120% / 135% ATK each. Each volley has a 25% / 30% / 35% / 40% / 45% chance to create a Light Crystal. Cooldown: 1.25s.\nPierce: Each feather hits 1 / 2 / 3 / 4 / 5 extra targets, losing 50% DMG each time.\nAfter Q: Land 4 feather hits to recover 1 Void Burst once per cast.'
    }
  },
  {
    id: 'eventide-array',
    name: 'Eventide Array',
    category: 'signature',
    signatureCoreId: 'nova',
    rarity: 'legendary',
    color: '#fff7cf',
    glyph: '◉',
    description: 'AETHER · SINGULARITY CONTROL',
    stats: { atkFlat: 1.3, hpPct: 0.12, armorPct: 0.11 },
    passive: {
      name: 'Eventide Array',
      effectId: 'eventide-array',
      statKey: 'fireRate',
      values: [0.15, 0.20, 0.25, 0.30, 0.35],
      description: 'Attack speed +15% / 20% / 25% / 30% / 35%.\nEvery 5 / 5 / 4 / 4 / 3 basic attacks, pull enemies toward the nearest target for 2.22 / 2.34 / 2.46 / 2.58 / 2.7s. Take 15% / 20% / 25% / 30% / 35% less DMG during the pull.\nGravity: Deals 18% ATK every 0.32s, or 9.9% ATK to bosses and the Singularity.\nCollapse: Deals up to 200% / 225% / 250% / 275% / 300% ATK.\nMass: Each weapon singularity adds 6% to Black Sun’s collapse DMG, up to 6 stacks.'
    }
  },
  {
    id: 'funeral-eclipse',
    name: 'Funeral Eclipse',
    category: 'signature',
    signatureCoreId: 'corvus',
    rarity: 'legendary',
    color: '#c794ff',
    glyph: '☾',
    description: 'CORVUS · SHADOW AND RETRIBUTION',
    stats: { atkFlat: 1, hpPct: 0.12, armorPct: 0.10 },
    passive: {
      name: 'Death’s Requiem',
      effectId: 'funeral-eclipse',
      statKey: 'scythe',
      values: [0.18, 0.20, 0.22, 0.24, 0.26],
      description: 'Scythe damage +18% / 20% / 22% / 24% / 26% on hit. Every third attack sends a shadow crescent through enemies for 90% ATK each way.\nCorvus only: Add an execution scythe to Retribution for 180% ATK. Targets below 25% HP take 360% ATK instead.'
    }
  },
  {
    id: 'fracture-drive',
    name: 'Fracture Drive',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#72dfff',
    glyph: '⌁',
    description: 'GENERAL · DAMAGE',
    stats: { atkFlat: 0.4, hpPct: 0.07, armorPct: 0.07 },
    passive: { name: 'Kinetic Overdrive', effectId: 'general-fracture-drive', statKey: 'damage', values: [0.08, 0.10, 0.12, 0.14, 0.16], description: 'Damage +8% / 10% / 12% / 14% / 16%.' }
  },
  {
    id: 'pale-orbit',
    name: 'Pale Orbit',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#72dfff',
    glyph: '◌',
    description: 'GENERAL · CRITICAL CHANCE',
    stats: { atkFlat: 0.5, hpPct: 0.08, armorPct: 0.08 },
    passive: { name: 'Deadeye Alignment', effectId: 'general-pale-orbit', statKey: 'critChance', values: [0.06, 0.08, 0.10, 0.12, 0.14], description: 'Critical chance +6% / 8% / 10% / 12% / 14%.' }
  },
  {
    id: 'bastion-weave',
    name: 'Bastion Weave',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#72dfff',
    glyph: '⬡',
    description: 'GENERAL · MAX HP',
    stats: { atkFlat: 0.6, hpPct: 0.09, armorPct: 0.05 },
    passive: { name: 'Layered Integrity', effectId: 'general-bastion-weave', statKey: 'hpPct', values: [0.12, 0.14, 0.16, 0.18, 0.20], description: 'Max HP +12% / 14% / 16% / 18% / 20%.' }
  },
  {
    id: 'parallax-crown',
    name: 'Parallax Crown',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '✥',
    description: 'GENERAL · CRITICAL DAMAGE',
    stats: { atkFlat: 1, hpPct: 0.09, armorPct: 0.08 },
    passive: { name: 'Critical Mass', effectId: 'general-parallax-crown', statKey: 'critDamage', values: [0.16, 0.19, 0.22, 0.25, 0.28], description: 'Critical damage +16% / 19% / 22% / 25% / 28%.' }
  },
  {
    id: 'chrono-spindle',
    name: 'Chrono Spindle',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '⧖',
    description: 'GENERAL · ATTACK SPEED',
    stats: { atkFlat: 0.7, hpPct: 0.1, armorPct: 0.09 },
    passive: { name: 'Accelerated Cycle', effectId: 'general-chrono-spindle', statKey: 'fireRate', values: [0.10, 0.12, 0.14, 0.16, 0.18], description: 'Attack speed +10% / 12% / 14% / 16% / 18%.' }
  },
  {
    id: 'singularity-compass',
    name: 'Singularity Compass',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '⊙',
    description: 'GENERAL · DAMAGE',
    stats: { atkFlat: 0.8, hpPct: 0.11, armorPct: 0.1 },
    passive: { name: 'Convergence Index', effectId: 'general-singularity-compass', statKey: 'damage', values: [0.14, 0.16, 0.18, 0.20, 0.22], description: 'Damage +14% / 16% / 18% / 20% / 22%.' }
  },
  {
    id: 'ashen-vector',
    name: 'Ashen Vector',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '⌁',
    description: 'GENERAL · ATTACK POWER',
    stats: { atkFlat: 0.6, hpPct: 0.09, armorPct: 0.05 },
    passive: { name: 'Vector Surge', effectId: 'general-ashen-vector', statKey: 'atkFlat', values: [0.08, 0.1, 0.12, 0.14, 0.16], description: 'ATK +8% / 10% / 12% / 14% / 16%.' }
  },
  {
    id: 'glass-comet',
    name: 'Glass Comet',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '✧',
    description: 'GENERAL · CRITICAL DAMAGE',
    stats: { atkFlat: 0.7, hpPct: 0.06, armorPct: 0.06 },
    passive: { name: 'Shatterpoint', effectId: 'general-glass-comet', statKey: 'critDamage', values: [0.1, 0.12, 0.14, 0.16, 0.18], description: 'Critical damage +10% / 12% / 14% / 16% / 18%.' }
  },
  {
    id: 'iron-psalm',
    name: 'Iron Psalm',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '⬡',
    description: 'GENERAL · DEFENSE',
    stats: { atkFlat: 0.4, hpPct: 0.07, armorPct: 0.07 },
    passive: { name: 'Fortified Chassis', effectId: 'general-iron-psalm', statKey: 'armorPct', values: [0.08, 0.1, 0.12, 0.14, 0.16], description: 'DEF +8% / 10% / 12% / 14% / 16%.' }
  },
  {
    id: 'afterburn-coil',
    name: 'Afterburn Coil',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: 'ϟ',
    description: 'GENERAL · ATTACK SPEED',
    stats: { atkFlat: 0.5, hpPct: 0.08, armorPct: 0.08 },
    passive: { name: 'Overclock Loop', effectId: 'general-afterburn-coil', statKey: 'fireRate', values: [0.06, 0.08, 0.1, 0.12, 0.14], description: 'Attack speed +6% / 8% / 10% / 12% / 14%.' }
  },
  {
    id: 'blue-shift-lens',
    name: 'Blue Shift Lens',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '◉',
    description: 'GENERAL · CRITICAL CHANCE',
    stats: { atkFlat: 0.6, hpPct: 0.09, armorPct: 0.05 },
    passive: { name: 'Focused Aperture', effectId: 'general-blue-shift-lens', statKey: 'critChance', values: [0.04, 0.05, 0.06, 0.07, 0.08], description: 'Critical chance +4% / 5% / 6% / 7% / 8%.' }
  },
  {
    id: 'deepwell-plating',
    name: 'Deepwell Plating',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '▣',
    description: 'GENERAL · MAX HP',
    stats: { atkFlat: 0.7, hpPct: 0.06, armorPct: 0.06 },
    passive: { name: 'Pressure Shell', effectId: 'general-deepwell-plating', statKey: 'hpPct', values: [0.1, 0.12, 0.14, 0.16, 0.18], description: 'Max HP +10% / 12% / 14% / 16% / 18%.' }
  },
  {
    id: 'kinetic-lattice',
    name: 'Kinetic Lattice',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '⧉',
    description: 'GENERAL · ATTACK POWER',
    stats: { atkFlat: 0.4, hpPct: 0.07, armorPct: 0.07 },
    passive: { name: 'Momentum Matrix', effectId: 'general-kinetic-lattice', statKey: 'atkFlat', values: [0.06, 0.08, 0.1, 0.12, 0.14], description: 'ATK +6% / 8% / 10% / 12% / 14%.' }
  },
  {
    id: 'ghost-frequency',
    name: 'Ghost Frequency',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '∿',
    description: 'GENERAL · ATTACK SPEED',
    stats: { atkFlat: 0.5, hpPct: 0.08, armorPct: 0.08 },
    passive: { name: 'Phase Rhythm', effectId: 'general-ghost-frequency', statKey: 'fireRate', values: [0.05, 0.07, 0.09, 0.11, 0.13], description: 'Attack speed +5% / 7% / 9% / 11% / 13%.' }
  },
  {
    id: 'nullstone-heart',
    name: 'Nullstone Heart',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '◇',
    description: 'GENERAL · DEFENSE',
    stats: { atkFlat: 0.6, hpPct: 0.09, armorPct: 0.05 },
    passive: { name: 'Null Guard', effectId: 'general-nullstone-heart', statKey: 'armorPct', values: [0.1, 0.12, 0.14, 0.16, 0.18], description: 'DEF +10% / 12% / 14% / 16% / 18%.' }
  },
  {
    id: 'redline-prism',
    name: 'Redline Prism',
    signatureCoreId: null,
    category: 'general',
    rarity: 'rare',
    color: '#78dfff',
    glyph: '⟡',
    description: 'GENERAL · DAMAGE',
    stats: { atkFlat: 0.7, hpPct: 0.06, armorPct: 0.06 },
    passive: { name: 'Redline Calibration', effectId: 'general-redline-prism', statKey: 'damage', values: [0.06, 0.08, 0.1, 0.12, 0.14], description: 'Damage +6% / 8% / 10% / 12% / 14%.' }
  },
  {
    id: 'eclipse-regulator',
    name: 'Eclipse Regulator',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '◐',
    description: 'GENERAL · DAMAGE',
    stats: { atkFlat: 0.7, hpPct: 0.1, armorPct: 0.09 },
    passive: { name: 'Eclipse Alignment', effectId: 'general-eclipse-regulator', statKey: 'damage', values: [0.16, 0.18, 0.2, 0.22, 0.24], description: 'Damage +16% / 18% / 20% / 22% / 24%.' }
  },
  {
    id: 'paradox-battery',
    name: 'Paradox Battery',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '▰',
    description: 'GENERAL · ATTACK POWER',
    stats: { atkFlat: 0.8, hpPct: 0.11, armorPct: 0.1 },
    passive: { name: 'Overcharge Reserve', effectId: 'general-paradox-battery', statKey: 'atkFlat', values: [0.14, 0.16, 0.18, 0.2, 0.22], description: 'ATK +14% / 16% / 18% / 20% / 22%.' }
  },
  {
    id: 'starfall-mandrel',
    name: 'Starfall Mandrel',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '✦',
    description: 'GENERAL · CRITICAL CHANCE',
    stats: { atkFlat: 0.9, hpPct: 0.12, armorPct: 0.07 },
    passive: { name: 'Starfall Focus', effectId: 'general-starfall-mandrel', statKey: 'critChance', values: [0.08, 0.1, 0.12, 0.14, 0.16], description: 'Critical chance +8% / 10% / 12% / 14% / 16%.' }
  },
  {
    id: 'event-horizon-shell',
    name: 'Event Horizon Shell',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '◉',
    description: 'GENERAL · MAX HP',
    stats: { atkFlat: 1, hpPct: 0.09, armorPct: 0.08 },
    passive: { name: 'Horizon Integrity', effectId: 'general-event-horizon-shell', statKey: 'hpPct', values: [0.18, 0.2, 0.22, 0.24, 0.26], description: 'Max HP +18% / 20% / 22% / 24% / 26%.' }
  },
  {
    id: 'axiom-engine',
    name: 'Axiom Engine',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '⚙',
    description: 'GENERAL · ATTACK SPEED',
    stats: { atkFlat: 0.7, hpPct: 0.1, armorPct: 0.09 },
    passive: { name: 'Axiom Cycle', effectId: 'general-axiom-engine', statKey: 'fireRate', values: [0.14, 0.16, 0.18, 0.2, 0.22], description: 'Attack speed +14% / 16% / 18% / 20% / 22%.' }
  },
  {
    id: 'fractured-crown',
    name: 'Fractured Crown',
    signatureCoreId: null,
    category: 'general',
    rarity: 'unique',
    color: '#c69aff',
    glyph: '✥',
    description: 'GENERAL · CRITICAL DAMAGE',
    stats: { atkFlat: 0.8, hpPct: 0.11, armorPct: 0.1 },
    passive: { name: 'Fractured Impact', effectId: 'general-fractured-crown', statKey: 'critDamage', values: [0.22, 0.25, 0.28, 0.31, 0.34], description: 'Critical damage +22% / 25% / 28% / 31% / 34%.' }
  },
  {
    id: 'omega-spindle',
    name: 'Omega Spindle',
    signatureCoreId: null,
    category: 'general',
    rarity: 'legendary',
    color: '#ffcb70',
    glyph: '⧖',
    description: 'GENERAL · ATTACK SPEED',
    stats: { atkFlat: 1.2, hpPct: 0.15, armorPct: 0.1 },
    passive: { name: 'Omega Cycle', effectId: 'general-omega-spindle', statKey: 'fireRate', values: [0.2, 0.23, 0.26, 0.29, 0.32], description: 'Attack speed +20% / 23% / 26% / 29% / 32%.' }
  },
  {
    id: 'singularity-forge',
    name: 'Singularity Forge',
    signatureCoreId: null,
    category: 'general',
    rarity: 'legendary',
    color: '#ffcb70',
    glyph: '✺',
    description: 'GENERAL · DAMAGE',
    stats: { atkFlat: 1.3, hpPct: 0.12, armorPct: 0.11 },
    passive: { name: 'Singularity Calibration', effectId: 'general-singularity-forge', statKey: 'damage', values: [0.24, 0.28, 0.32, 0.36, 0.4], description: 'Damage +24% / 28% / 32% / 36% / 40%.' }
  },
  {
    id: 'eternal-keystone',
    name: 'Eternal Keystone',
    signatureCoreId: null,
    category: 'general',
    rarity: 'legendary',
    color: '#ffcb70',
    glyph: '⬡',
    description: 'GENERAL · MAX HP AND DEFENSE',
    stats: { atkFlat: 1, hpPct: 0.13, armorPct: 0.12 },
    passive: { name: 'Keystone Protocol', effectId: 'general-eternal-keystone', statKey: 'hpPct', values: [0.28, 0.32, 0.36, 0.4, 0.44], description: 'Max HP +28% / 32% / 36% / 40% / 44%.' }
  }
];

// Additional effects on general weapons, shared by the shop and inventory.
const interactions = {
  'parallax-crown':'Critical hits against targets above 75% HP deal 18% more damage.',
  'chrono-spindle':'Dash: Reduces the remaining E cooldown or drone recharge time by 1.5s.',
  'singularity-compass':'Deal 12% more damage to bosses and singularities.',
  'eclipse-regulator':'Deal 15% more damage while Q is ready.',
  'paradox-battery':'Recover 12 energy after casting Q.',
  'starfall-mandrel':'Deal 16% more damage at long range.',
  'event-horizon-shell':'Take 15% less damage below half HP.',
  'axiom-engine':'For 3s after using E, deal 18% more damage.',
  'fractured-crown':'Critical hits deal 25% more damage to targets below 40% HP.',
  'omega-spindle':'Every sixth basic attack on a target fires an extra attack at 100% power. A 2s pause resets the count.',
  'singularity-forge':'Blast: Land 4 direct hits on the same target to deal 180% / 180% / 201.6% / 201.6% / 225% ATK nearby after 0.6 / 0.54 / 0.54 / 0.48 / 0.48s.',
  'eternal-keystone':'Shield: Converts 100% / 100% / 112% / 112% / 125% of excess healing into a shield, up to 20% of Max HP.\nShockwave: When the shield breaks, deal 180% / 180% / 201.6% / 201.6% / 225% ATK nearby.'
};
for(const weapon of voidWeapons){
  const text=interactions[weapon.id];
  if(text)weapon.passive.description+='\n'+text;
}

export const VOID_WEAPON_BY_ID = Object.freeze(
  Object.fromEntries(voidWeapons.filter(weapon => weapon && typeof weapon.id === 'string').map(weapon => [weapon.id, weapon]))
);

export const VOID_WEAPON_SIGNATURE_CORE_IDS = Object.freeze(
  voidWeapons.filter(weapon => weapon.category === 'signature').map(weapon => weapon.signatureCoreId)
);
