// One source for the gallery, the two path cards and the in-run milestones.
// Each path has an immediate effect and a level 15 payoff.
export const ascensions = {
  ember: {
    awakening: ['Cinderheart','Burn deals 30% more damage. Fire hits add 1 Heat and Ring of Fire adds 2. Targets erupt at 5 Heat. Solar Flare ignites stored Heat.'],
    paths: [
      ['Wildfire','Burning enemies explode on death and spread fire.','Eruptions leave burning ground for 3s.'],
      ['Supernova','Eruptions deal an extra 120% ATK to the main target.','The main target erupts twice more over 1s.']
    ],
    final: ['Inferno Crown','Solar Flare turns you into a moving sun for 6s, igniting nearby foes and building Heat every half second.']
  },
  frost: {
    awakening: ['Permafrost','Slows last longer. Hit slowed or frozen enemies to build Fracture, twice as fast during E. At 5 stacks, piercing shards break free. Recast Q to shatter early.'],
    paths: [
      ['Blizzard','Shatters damage and slow nearby enemies.','Shatters apply 2 Chill stacks to nearby enemies.'],
      ['Executioner','Fracture deals double damage to the main target.','Fracture shatters at 3 stacks.']
    ],
    final: ['Absolute Zero','Snowstorm freezes the battlefield before its final shatter. Detonate early with Q or keep the storm active for more pulses.']
  },
  flash: {
    awakening: ['Arc Conductor','Move to charge lightning. Dash leaves a conductor for 4s. Your next bolt arcs back through it.'],
    paths: [
      ['Stormrunner','Charge twice as fast. A full discharge cuts 1s off your dash cooldown.','Dashing redirects lightning through the previous conductor.'],
      ['Thunderlord','Each conductor can relay to two enemies.','Connect up to three conductors and stun enemies when the first bolt lands a critical hit.']
    ],
    final: ['Thunderfield Overdrive','Every dash during Thunderfield calls a lightning strike at your destination.']
  },
  nature: {
    awakening: ['Root Network','You can now deploy 2 attack drones and 1 support drone.'],
    paths: [
      ['Guardian','You can deploy a fourth drone. A tight formation boosts support healing by 25%.','Each drone can block a nearby projectile once every 2s.'],
      ['Predator','You can deploy a fourth drone. A wide formation shoots 20% faster.','Drones focus rooted enemies and deal 40% more damage to them.']
    ],
    final: ['Worldtree Protocol','During Verdant Overdrive, damaging vines link your drones and the moving sanctuary reduces incoming damage by 20%.']
  },
  elemental: {
    awakening: ['Spectrum Calibration','Combine Fire and Ice to explode, Ice and Lightning to weaken armor, Fire and Nature to spread flames, or Lightning and Nature to electrify roots. All four trigger Cataclysm.'],
    paths: [
      ['Harmony','Reactions recharge twice as fast.','Reactions echo to two nearby targets and spread the triggering mark.'],
      ['Dominance','Individual elemental strikes deal 30% more damage.','Reactions jump to a second target and hit the original again.']
    ],
    final: ['Fourfold Cataclysm','Three seconds after Q, all active mini-cores focus their elements into one blast. Each ally adds power.']
  },
  vengeance: {
    awakening: ['Blood Debt','Spend HP with E and inflict Bleed to bank up to 100 Debt. Q consumes Debt to strike nearby foes. Crimson perks can evolve your form early.'],
    paths: [
      ['Bloodlust','Below half HP, Bleed builds twice the Debt.','Below half HP, blades spend no Debt and gain 1% damage per 2 stored Debt.'],
      ['Bloodguard','E grants an extra shield worth half the HP sacrificed.','Bleed ticks replenish your shield.']
    ],
    final: ['Sanguine Host','Sanguine Rampage summons up to six spectral blades based on Debt. Each hunts a target every second for 8s.']
  },
  remielle: {
    awakening: ['Prismatic Snare','Lumox sends seeking light feathers after surviving enemies.'],
    paths: [
      ['Seraph','Daybreak Waltz lasts 1.5s longer and Lumox releases a second feather.','Light Crystals fire with Prism Flight during E.'],
      ['Radiance','Each stored Void Burst adds 12% to Radiant Finale’s opening hit.','Each Light Crystal adds another 10% to Void Burst damage.']
    ],
    final: ['Luminous Armory','Store four Void Bursts. Cast Q at four to converge all five crystal fields into a final celestial strike.']
  },
  nova: {
    awakening: ['Instability','At 10 Rend stacks, your next beam or field pulse triggers a rupture.'],
    paths: [
      ['Devourer','Instability feeds mass to Black Sun. Each stack adds 6% collapse damage, up to 6 stacks.','Event Horizon absorbs nearby smaller wells for mass and a stronger collapse.'],
      ['Oblivion','Singularity collapses deal 20% more damage.','Collapses trigger a second implosion nearby.']
    ],
    final: ['Dark Horizon','Black Sun leaves a 4s event horizon that curves hostile shots inward and absorbs them.']
  }
};

export function evolutionStep(id,level,path){
  const spec=ascensions[id];
  if(level===5)return spec.awakening;
  if(level===20)return spec.final;
  const index=level===10?1:2;
  return [level===10?'Specialization':'Ascension',spec.paths
    .filter(([name])=>!path||name===path).map(p=>p[0]+' · '+p[index]).join(' / ')];
}
