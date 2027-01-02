// One source for the gallery, the two path cards and the in-run milestones.
// Each path has an immediate effect and a level 15 payoff.
export const ascensions = {
  ember: {
    awakening: ['Cinderheart','Burn deals 30% more damage. Basic hits add 1 Heat and your Skill adds 2. At 5 Heat, erupt for 92% ATK. Your Ultimate triggers an eruption with +22% ATK per Heat. Nearby enemies take 40% of eruption DMG.'],
    paths: [
      ['Wildfire','Burning enemies explode on death for 45% ATK and spread Burn for 1.8s.','Eruptions leave burning ground for 3s, dealing 25% ATK every 0.5s.'],
      ['Supernova','Eruptions deal an extra 120% ATK to the main target.','The main target erupts twice more over 1s for 72% ATK each time.']
    ],
    final: ['Inferno Crown','For 6s after your Ultimate, deal 58% ATK and apply Burn and 2 Heat to nearby targets every 0.5s.']
  },
  corvus: {
    // The stored path name is also used by active combat checkpoints.
    pathLabels:{'Raven Matriarch':'Brood Matriarch'},
    awakening: ['Obsidian Scales','Retribution leaves a shadow field for 3s. Enemies inside move 30% slower.'],
    paths: [
      ['Dread Reaper','Edge hits deal an extra 45% ATK. An edge hit on the third swing grants 2 vipers instead of 1.','After 0.32s, the third swing repeats at 80% power on the original target and 60% on other enemies.'],
      ['Raven Matriarch','Store up to 7 vipers. Each stored viper reduces incoming damage by 2%. Retribution triggers at 7.','Keep 2 vipers after Retribution. Vipers explode on impact for 30% ATK in a small radius. Each Brand stack widens the blast during Retribution and Nevermore.']
    ],
    final: ['Sovereign of Nevermore','During your Ultimate, two spectral slashes strike nearby targets independently. Each deals 100% ATK every 1.2s.']
  },
  frost: {
    awakening: ['Permafrost','Chill lasts 2.4s. Hits on slowed or frozen enemies add 1 Fracture, or 2 during your Skill. At 5 stacks, deal 45% ATK plus 16% ATK per stack and fire 4 shards for 42% ATK each. Use your Ultimate again to shatter early.'],
    paths: [
      ['Blizzard','Shatters deal 85% ATK to nearby enemies and slow them by 45% for 2s.','Shatters apply 2 Chill stacks to nearby enemies.'],
      ['Executioner','Fracture deals +100% DMG to the main target.','Fracture shatters at 3 stacks.']
    ],
    final: ['Absolute Zero','Snowstorm freezes the battlefield before its final shatter. Detonate early with your Ultimate or keep the storm active for more pulses.']
  },
  flash: {
    awakening: ['Arc Conductor','Move to charge an enhanced basic attack, dealing 40% more DMG and chaining to 2 additional enemies. Dash leaves a conductor for 6s. It relays your next 2 bolts for 95% ATK each without using a jump.'],
    paths: [
      ['Stormrunner','Charge twice as fast. Charged bolts cut 1s off your dash cooldown.','Dash strikes the previous conductor for 140% ATK.'],
      ['Thunderlord','Each relay hits up to 2 enemies for 145% ATK each.','Connect up to three conductors and stun enemies when the first bolt lands a critical hit.']
    ],
    final: ['Thunderfield Overdrive','Each dash during Thunderfield deals 320% ATK where you land.']
  },
  nature: {
    awakening: ['Root Network','You can now deploy 2 attack drones and 1 support drone.'],
    paths: [
      ['Guardian','You can deploy a fourth drone. A tight formation boosts support healing by 25%.','Each drone can block a nearby projectile once every 2s.'],
      ['Predator','You can deploy a fourth drone. A wide formation shoots 20% faster.','Drones focus rooted enemies and deal 40% more damage to them.']
    ],
    final: ['Worldtree Protocol','During your Ultimate, vines linking you and your drones deal 65% ATK every 0.45s. Take 20% less DMG.']
  },
  elemental: {
    awakening: ['Spectrum Calibration','Fire + Ice deals 110% ATK. Ice + Lightning deals 60% ATK and raises DMG taken by 20% for 3s. Fire + Nature deals 55% ATK and applies Burn. Lightning + Nature deals 85% ATK and roots for 1.5s. All 4 marks trigger Cataclysm for 240% ATK on hit and 285% ATK nearby.'],
    paths: [
      ['Harmony','Reactions recharge twice as fast.','Reactions echo to 2 nearby targets for 65% ATK each and spread the triggering mark.'],
      ['Dominance','Individual elemental strikes deal 30% more damage.','Reactions hit a second target and the original again for 65% ATK each.']
    ],
    final: ['Fourfold Cataclysm','3s after your Ultimate, your mini-cores fire a single blast for 200% ATK plus 130% ATK per active mini-core.']
  },
  vengeance: {
    awakening: ['Blood Debt','Gain 1 Debt per 1% of Max HP spent on your Skill and 2 per Bleed tick, up to 100. Your Ultimate spends all Debt to deal 3.5% ATK per point nearby. Crimson perks can evolve your form early.'],
    paths: [
      ['Bloodlust','Below half HP, Bleed builds twice the Debt.','Below half HP, blades spend no Debt and gain 1% damage per 2 stored Debt.'],
      ['Bloodguard','Your Skill adds 50% of the HP spent to your shield.','Each Bleed tick restores 0.8% of Max HP as shield.']
    ],
    final: ['Sanguine Host','Your Ultimate summons 1 spectral blade plus 1 per 20 Debt, up to 6. Each deals 62% ATK per second for 8s.']
  },
  remielle: {
    awakening: ['Prismatic Snare','Lumox launches a seeking feather for 55% ATK.'],
    paths: [
      ['Seraph','Daybreak Waltz lasts 1.5s longer and Lumox releases a second feather.','During your Skill, each Light Crystal fires with Prism Flight for 24% ATK. Cooldown: 0.65s.'],
      ['Radiance','Each stored Void Burst adds 12% to Radiant Finale’s opening hit.','Each Light Crystal adds another 10% to Void Burst damage.']
    ],
    final: ['Luminous Armory','Store up to 4 Void Bursts. Cast your Ultimate at 4 to combine the crystal fields into a final strike for 650% ATK.']
  },
  nova: {
    awakening: ['Instability','At 10 Rend stacks, a beam or gravity pulse triggers a rupture for 84% ATK, or 168% ATK against bosses and the Singularity. Nearby enemies take 12% ATK. Cooldown: 2s.'],
    paths: [
      ['Devourer','Instability feeds mass to Black Sun. Each stack adds 6% collapse damage, up to 6 stacks.','Event Horizon absorbs nearby wells for 1 Mass and 65% of their collapse DMG each, up to 700% ATK.'],
      ['Oblivion','Singularity collapses deal 20% more damage.','Collapses trigger a second implosion for 125% ATK.']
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
    .filter(([name])=>!path||name===path).map(p=>(spec.pathLabels?.[p[0]]??p[0])+' · '+p[index]).join(' / ')];
}
