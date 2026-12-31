import {evolutionStep} from './ascension.js?v=3';

// The gallery, details panel, HUD and Codex share ability names and effects.
export const coreDetails={
  ember:{
    element:'FIRE',icons:['✦','✧'],
    normal:'Fire shots ignite enemies, dealing damage over time.',
    passive:'Against burning targets, gain 25% critical damage plus 1% per level.',
    skillName:'Ring of Fire',
    skill:'A ring follows you for 5.5s, damaging and igniting enemies inside it. Cooldown 14s.',
    ultimateName:'Solar Flare',
    ultimate:'Blast nearby targets and set enemies on fire for 3.1s.'
  },
  frost:{
    element:'FROST',icons:['❄','✧'],
    normal:'Ice arrows apply Chill. At 5 stacks, the target freezes briefly.',
    passive:'Gain 12% critical damage per frozen enemy, up to 72%.',
    skillName:'Crystal Ascendancy',
    skill:'For 12s, fire 65% faster and Chill nearby enemies. Arrows always land critical hits and shatter on impact. Cooldown 16s.',
    ultimateName:'Snowstorm',
    ultimate:'Hit all enemies every second for 8s. Orbiting icicles freeze enemies for 8s. Bosses and the Singularity take an extra opening hit. The final blast freezes survivors and deals 50% more damage to frozen or marked targets. From level 5, recast Q to shatter early.'
  },
  flash:{
    element:'LIGHTNING',icons:['ϟ','✦'],
    normal:'Lightning can jump twice. Each jump deals 58% of the first hit’s damage.',
    passive:'The first bolt deals 45% more damage to isolated bosses. Chain hits make enemies take 25% more ultimate damage for 6s.',
    skillName:'Static Shock',
    skill:'Stun up to 3 nearby enemies for 2.8s. They take 25% more damage. Hit at least one to become invulnerable for 0.45s. Cooldown 11s.',
    ultimateName:'Thunderfield',
    ultimate:'Call down repeated lightning strikes for 10s.'
  },
  nature:{
    element:'NATURE',icons:['❧','✦'],
    normal:'Vines root enemies for 2s. Rooted enemies can still shoot.',
    passive:'Each active drone increases your damage by 4%.',
    skillName:'Symbiotic Deployment',
    skill:'Spend 1 charge to summon a support drone first, then an attack drone. Start with 2 charges and recover 1 every 12s. At full capacity, boost drone damage and healing by 25% for 12s.',
    ultimateName:'Verdant Overdrive',
    ultimate:'Strike nearby enemies. Rooted targets take 65% more damage from this hit. Boost your drones and gain 30% ATK, 25% attack speed and 75% stronger healing for 12s.'
  },
  elemental:{
    element:'SPECTRUM',icons:['◈','✦'],
    normal:'Each cube applies a random Fire, Ice, Lightning or Nature mark for 8s.',
    passive:'Gain 8% critical damage per different mark on your target, up to 32%.',
    skillName:'Elemental Convergence',
    skill:'Empower cubes for 10s. Fire applies 5 Burn stacks, Ice freezes instantly, Lightning chains farther and Nature roots enemies and fires homing seeds. Cooldown 16s.',
    ultimateName:'Prismatic Cataclysm',
    ultimate:'Blast nearby targets and summon a random mini-core for 12s. Mini-cores attack 65% faster. Recasting refreshes them. Ultimate Mastery adds up to 3 more mini-cores and boosts their damage by 50% at rank 5.'
  },
  vengeance:{
    element:'BLOOD',icons:['⟡','✦'],passiveName:'Defiance',
    normal:'Piercing blades inflict Bleed. Every second hit launches a homing blade that also cuts nearby enemies.',
    passive:'For every 1% of Max HP missing, take 0.75% less damage, up to 75% less.',
    skillName:'Crimson Surge',
    skill:'Spend 30% of current HP, leaving at least 1 HP. For 12s, gain a shield worth 39% of Max HP and 25% more basic attack damage. Gain another 0.5% damage for every 1% of Max HP missing. Cooldown 16s.',
    ultimateName:'Sanguine Rampage',
    ultimate:'Gain a shield worth 65% of Max HP, plus 0.65% of Max HP for every 1% missing. It recovers 6.5% of Max HP each second and expires after 14s. Combined Blood Shields cap at 150% of Max HP.'
  },
  remielle:{
    element:'LUMINE',icons:['✦','✧'],
    normal:'Feathers apply Lumine. At 4 stacks, Lumox deals bonus damage and stores 1 Void Burst for Q. Store up to 3.',
    passive:'Kills leave up to 5 Light Crystals. Each boosts Void Burst damage by 12% while on the field, up to 48%. After 3s it flies at the nearest enemy.',
    skillName:'Daybreak Waltz',
    skill:'Enter Prism Flight for 6.5s. Gain a shield worth 25% of Max HP and strike enemies with light. Attack speed, projectile speed and movement speed rise by 25%. Cooldown 13s.',
    ultimateName:'Radiant Finale',
    ultimate:'Blast nearby targets and create 5 damaging Light Crystal fields. Spend stored Void Bursts to deal damage over 8s. Affected enemies take 50% more Lumox damage.'
  },
  nova:{
    element:'AETHER',icons:['◉','✦'],
    normal:'Two piercing beams fire 0.3s apart from random portals and aim independently. Each rank of Side Cannons adds 1 beam, up to 4 beams.',
    passive:'Beams, Event Horizon, Black Sun and Void Weapon singularities apply Aether Rend. Each stack lowers enemy ATK by 5% and increases damage taken by 5%, up to 10 stacks.',
    skillName:'Event Horizon',
    skill:'Trap and damage nearby enemies for 5s, then launch a singularity that collapses after 4s. Recast E to launch early. Cooldown 13s.',
    ultimateName:'Black Sun',
    ultimate:'Detonate your singularities and pull enemies in for 10s. You become invulnerable, but basic attacks and energy gain pause. Each different enemy consumed strengthens the final blast. Bosses and the Singularity take double blast damage. Recast Q to collapse early.'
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
