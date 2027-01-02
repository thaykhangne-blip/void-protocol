import {auralisRose} from './elementColors.js?v=2';

/**
 * Companion definitions.
 *
 * Stable save IDs and balance values. Combat behavior lives in src/runtime/combat.
 */
export const companions = [
  {
    id: 'solace',
    name: 'Solace',
    epithet: 'The Celestial Guardian',
    rarity: 'legendary',
    stars: 5,
    element: 'lumine',
    role: ['healing', 'protection'],
    color: '#ffd978',
    glyph: '✦',
    visual: 'Golden orb with three rotating luminous rings.',
    stats: {
      attack: 4,
      attackInterval: 2.0,
      followDistance: 48,
      targetingRange: 180
    },
    basicAttack: {
      id: 'radiant-pulse',
      name: 'Radiant Pulse',
      canDamageEnemies: false,
      interval: 2.0,
      healingMaxHpRatio: 0.04,
      healingAttackRatio: 1.2,
      description: 'Every 2s, restore HP equal to 4% of your Max HP plus 120% of Solace’s ATK.'
    },
    passive: {
      id: 'gentle-light',
      name: 'Gentle Light',
      incomingHealingMultiplier: 1.25,
      incomingDamageMultiplier: 1,
      description: 'You receive 25% more healing.'
    },
    signature: {
      id: 'sanctuary',
      name: 'Sanctuary',
      triggerHpRatio: 0.35,
      damageReductionRatio: 0,
      duration: 3,
      healingMaxHpRatio: 0.10,
      cooldown: 30,
      description: 'Below 35% HP, recover 10% of Max HP over 3s. Cooldown 30s.'
    }
  },
  {
    id: 'ruin',
    name: 'Ruin',
    epithet: 'The Executioner',
    rarity: 'legendary',
    stars: 5,
    element: 'shadow',
    role: ['single-target-dps', 'offensive-support'],
    color: '#a884ff',
    glyph: '◈',
    visual: 'Dark violet orb with a fractured shell and a rotating red targeting ring.',
    stats: {
      attack: 8,
      attackInterval: 1.5,
      projectileCount: 2,
      projectileHoming: true,
      followDistance: 56,
      targetingRange: 360
    },
    basicAttack: {
      id: 'rupture',
      name: 'Rupture',
      projectileCount: 2,
      homing: true,
      targetPriority: ['lowest-hp-ratio', 'death-marked', 'nearest-valid-enemy-or-black-hole'],
      description: 'Fire two homing shots.'
    },
    passive: {
      id: 'death-mark',
      name: 'Death Mark',
      damageAmplificationRatio: 0.25,
      duration: 4,
      maxStacks: 1,
      reapplication: 'refresh-duration',
      affectsBosses: true,
      respectsGlobalDamageAmplificationCap: true,
      description: 'Marked enemies take 25% more damage for 4s. Each new mark refreshes the timer.'
    },
    signature: {
      id: 'final-judgment',
      name: 'Final Judgment',
      triggerHpRatio: 0.25,
      baseExecutionChance: 0.25,
      markedExecutionChance: 0.35,
      canExecuteBosses: false,
      canExecuteSingularityCores: false,
      fallbackDamage: 40,
      missingHpBonusRatio: 0.20,
      cooldown: 12,
      description: 'At 25% HP or less, regular enemies have a 25% chance to die when Ruin hits them, or 35% with Death Mark. If they survive, deal 40 extra damage plus 20% of their missing HP. Cooldown 12s.'
    }
  },
  {
    id: 'bastion',
    name: 'Bastion',
    epithet: 'The Unbreakable Wall',
    rarity: 'legendary',
    stars: 5,
    element: 'nature',
    role: ['defense', 'damage-mitigation', 'crowd-control'],
    color: '#f0ad58',
    glyph: '⬡',
    visual: 'Amber orb surrounded by three rotating stone-like armor plates.',
    stats: {
      attack: 4,
      attackInterval: 1.5,
      followDistance: 40,
      targetingRange: 180
    },
    basicAttack: {
      id: 'seismic-strike',
      name: 'Seismic Strike',
      damage: 4,
      interval: 1.5,
      radius: 145,
      knockbackStrength: 100,
      canDisplaceBosses: false,
      canDisplaceSingularityCores: false,
      description: 'Send out a shockwave that damages nearby enemies, pushes them back and stuns them for 1s.'
    },
    passive: {
      id: 'fortification',
      name: 'Fortification',
      defBonusRatio: 0.45,
      stacks: false,
      description: 'Gain 45% more DEF, with a minimum bonus of 8 DEF.'
    },
    signature: {
      id: 'bulwark',
      name: 'Bulwark',
      triggerDamageMaxHpRatio: 0.15,
      barrierMaxHpRatio: 0.20,
      duration: 10,
      cooldown: 12,
      cannotRecursivelyTrigger: true,
      description: 'If a single hit would deal at least 15% of your Max HP, gain a barrier worth 20% of Max HP for up to 10s. Cooldown 12s.'
    }
  },
  {
    id: 'echo',
    name: 'ECHO',
    epithet: 'The Resonance Engine',
    rarity: 'legendary',
    stars: 5,
    element: 'prism',
    role: ['offensive-support', 'damage-amplification'],
    color: auralisRose,
    glyph: '◎',
    visual: 'A light pink sonic core surrounded by rotating resonance rings and pulsing sound-wave arcs.',
    stats: { attack: 7, attackInterval: 3.0, followDistance: 50, targetingRange: 220 },
    basicAttack: {
      id: 'sonic-pulse', name: 'Sonic Pulse', damage: 5, interval: 3.0, radius: 145,
      markDuration: 4, markDamageTakenRatio: 0.10,
      description: 'Every 3s, a pulse damages nearby enemies and marks them for 4s. Your core deals 10% more damage to marked enemies.'
    },
    passive: {
      id: 'harmonic-feedback', name: 'Harmonic Feedback', attackThreshold: 10,
      burstDamageRatio: 2.0, burstRadius: 145,
      description: 'Every 10 basic attacks, Harmonic Burst hits nearby enemies for 200% of your ATK.'
    },
    signature: {
      id: 'perfect-resonance', name: 'Perfect Resonance', duration: 4, damageBonusRatio: 0.15,
      description: 'After Harmonic Burst, your core deals 15% more damage for 4s. Another burst refreshes the timer.'
    }
  },
  {
    id: 'siren',
    name: 'Siren',
    epithet: 'The False Signal',
    archiveNote: 'V Corp marked the recall as complete. The recall order came from Siren.',
    rarity: 'legendary',
    stars: 5,
    element: 'aether',
    role: ['manipulation', 'displacement'],
    color: '#57edff',
    glyph: '◉',
    visual: 'A mechanical jellyfish with a magenta lens under a cyan glass bell. Four optical cables trail behind her.',
    stats: { attack: 0, attackInterval: 2.5, followDistance: 52, targetingRange: 420 },
    basicAttack: {
      id: 'false-orders', name: 'False Orders',
      duration: 4, maxTargets: 3, damageRatio: 1.5, bossVulnerability: .12,
      description: 'Every 2.5s, Delude a foe for 4s (2s for elites). Up to 3 attack allies for 150% damage. You and Deluded foes can’t hurt each other. Bosses and Singularities take 12% more damage for 4s instead.'
    },
    passive: {
      id: 'mass-hysteria', name: 'Mass Hysteria',
      duration: 5, maxStacks: 3, reduction: .05, conversion: 3, lockout: 10,
      description: 'Hits from Deluded enemies inflict Paranoia for 5s. Each stack cuts ATK by 5%. At 3 stacks, Delude the victim for 3s, once per target every 10s. Bosses and Singularities resist conversion.'
    },
    signature: {
      id: 'misplaced-reality', name: 'Misplaced Reality',
      trigger: 3, radius: 140, capacity: 8, distance: 320, duration: 3, cooldown: 16,
      description: 'When 3 hostiles close within 140 px, send up to 8 through a rift to a distant pack. Delude them for 3s outside the usual cap. Against a lone boss or Singularity, return up to 8 incoming shots instead. Cooldown 16s.'
    }
  },
];

export const COMPANION_BY_ID = Object.freeze(
  Object.fromEntries(companions.map(companion => [companion.id, companion]))
);

export const COMPANION_IDS = Object.freeze(companions.map(companion => companion.id));
export const COMPANION_RARITY = 'legendary';
export const COMPANION_STAR_RATING = 5;
export const MAX_EQUIPPED_COMPANIONS = 1;
export const COMPANION_UNLOCK_WORLD_ID = 0; // World 1, using zero-based campaign IDs.
export const COMPANION_UNLOCK_ROOM = 10;
