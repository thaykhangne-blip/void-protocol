// Playing advice and training setups for the Codex. Ability descriptions,
// evolution paths, perk thresholds and stats come from the regular game data.
export const coreTactics={
  ember:{
    weapon:'Keep firing into the same group. Homing fireballs keep targets burning between shots.',
    style:'Circle a group to keep several enemies burning.',
    basic:'Fire shots',passive:'Burning targets',
    normal:'Ignite an enemy, then switch targets while it burns.',
    trigger:'Hit burning enemies again to make the most of your critical hits.',
    skill:'Move the ring across a group. From level 5, each pulse adds twice as much Heat as a shot.',
    ultimate:'Build Heat with E before casting Q. At level 20, fly through fresh groups while Inferno Crown lasts.',
    dash:'Dash into a burning group to trigger several explosions at once.',
    paths:['Chain explosions through crowded rooms.','Concentrate eruptions on a boss.'],
    eRank:'Each rank adds 1.25s of ring time and raises pulse and burn damage.',
    qRank:'The opening hit and burn grow stronger. Each rank adds 0.35s to the burn.',
    growth:'+1 ATK · +8 Max HP · +2 DEF'
  },
  corvus:{
    weapon:'Line up enemies on the third swing and keep them between you and the returning crescent.',
    style:'“Every wound is remembered.” ★★★★☆ · Sustain DPS / Counterattacker. Keep your target at the scythe’s edge. Watch for white diamonds beneath the enemy. Close in to counter a telegraphed hit.',
    basic:'Reaping Crescent',passive:'Rift Brood',
    normal:'Aim for full damage. Other enemies take 75% and still gain a violet Brand mark. The diamonds count your swings. Swing three adds Siphon.',
    trigger:'Brand a cluster before filling your brood. Retribution strikes the most branded enemy first. Aim to choose between tied targets.',
    skill:'Block just before impact to heal immediately, then land the third swing within 5s for double Siphon.',
    ultimate:'Brand a group before casting. Keep marking new enemies as the brood strikes every second. Each can trigger Retribution once per cast.',
    dash:'The rift marks takeoff. Riftstep damages pursuers along your path. With 3 exclusive perks, dash through an enemy to gain a viper.',
    paths:['Land the third swing at the outer edge for two vipers. During Nevermore both strike immediately.','Hold the brood for protection, then release seven strikes in a cluster.'],
    eRank:'Each rank shortens the cooldown by 1.5s.',
    qRank:'Each rank increases opening and finishing damage by 18%.',
    growth:'+1 ATK · +7 Max HP'
  },
  frost:{
    weapon:'Hit a frozen enemy with another arrow to trigger Glacial Shatter and spread Chill.',
    style:'Freeze a group, then focus your stronger critical hits on its toughest enemy.',
    basic:'Ice arrows',passive:'Frozen targets',
    normal:'Focus fire until the target freezes, then move out of the firing line.',
    trigger:'Freeze smaller enemies, then aim your guaranteed critical hits from E at the boss.',
    skill:'Stay close enough for the frost field to reach the group. Shattering arrows can hit adjacent enemies.',
    ultimate:'Let the storm run for more hits, or shatter early while enemies are still marked.',
    dash:'Dash through chilled targets to freeze them with the enhanced dash.',
    paths:['Spread Chill through dense groups to interrupt several enemies at once.','Build Fracture on a single target for faster, heavier shatters.'],
    eRank:'Each rank slightly widens the chilling field.',
    qRank:'Pulses and the finisher hit harder. Each rank extends the final freeze by 0.25s.',
    growth:'+0.8 ATK · +10 Max HP · +2 DEF'
  },
  flash:{
    weapon:'Keep enemies close together for the sixth attack so the extra surge can travel down the chain.',
    style:'Chain lightning through a group, then strike with Thunderfield.',
    basic:'Chain lightning',passive:'Chain vulnerability',
    normal:'Aim at one end of a group. When the charge bar turns white, your next bolt can jump to 2 more enemies.',
    trigger:'Cast Q within 6s of a chain hit to deal extra damage to those targets.',
    skill:'Stun the front line just before it reaches you. Cross incoming fire during the brief protection.',
    ultimate:'Line enemies up so Thunderfield can jump twice per strike. At level 20, dash during the storm for extra strikes.',
    dash:'From level 5, dash away from a pack to leave a conductor behind. Each lit spark gives one bolt a free relay.',
    paths:['Keep moving to charge more bolts and earn back dashes.','Build a network of conductors to control groups.'],
    eRank:'Each rank adds 0.45s of stun and raises the damage of Static Shock.',
    qRank:'Each rank strengthens every strike.',
    growth:'+0.9 ATK · +7 Max HP'
  },
  nature:{
    weapon:'Summon both drones early. Each fires a homing seed every 5s. A third drone adds splash damage.',
    style:'Root enemies for your drones and protect the healer.',
    basic:'Binding vines',passive:'Living drones',
    normal:'Pin a fast enemy, then move out of its line of fire.',
    trigger:'Two drones give you 8% more damage. Replace lost drones to regain the bonus.',
    skill:'Use both starting charges to field a healer and an attacker. Save the next charge for a replacement or a boost.',
    ultimate:'Root enemies and deploy both drones before you cast.',
    dash:'Land near enemies to hold them in place while your drones attack.',
    paths:['Protect the healer and intercept incoming fire in tight spaces.','Root priority targets to concentrate fire from a wide formation.'],
    eRank:'Mastery leaves drone recharge unchanged. Seedling Reserve recharges drones 20% faster.',
    qRank:'Ranks strengthen the opening hit. The team bonus lasts 12s at every rank.',
    growth:'Drone capacity grows at levels 5 and 10.'
  },
  elemental:{
    weapon:'Keep three different marks on one target. The next hit detonates them and spreads marks to nearby enemies.',
    style:'Stack different marks on one enemy, then spread reactions to the group.',
    basic:'Elemental cubes',passive:'Elemental marks',
    normal:'Check the cube color for its element. Keep firing before the marks expire.',
    trigger:'A repeat hit refreshes the mark. Only a new element adds critical damage.',
    skill:'Fire into a group to get more hits from Lightning chains and Nature seeds.',
    ultimate:'Recast before the 12s timer runs out to keep your mini-cores in play.',
    dash:'Use the enhanced dash to add two different marks before the next cube hits.',
    paths:['Trigger reactions often and spread them through the pack.','Favor stronger individual hits and a second hit on the original target.'],
    eRank:'Each rank speeds up homing seeds.',
    qRank:'Ranks 1–3 each add a distinct mini-core. All five improve the burst. Rank 5 also adds 50% mini-core damage.',
    growth:'+5.5% ATK · +8 Max HP'
  },
  vengeance:{
    weapon:'Cast E at full HP. Blood Dividend keeps your earlier damage bonus for 6s after you spend HP.',
    style:'Trade HP for a shield and stronger blades. Defiance softens hits as HP falls.',
    basic:'Crimson blades',passive:'Defiance',
    normal:'Line up several enemies. The homing blade keeps Bleed on moving targets.',
    trigger:'Keep a shield up at low HP. Even at maximum damage reduction, hits still hurt.',
    skill:'Cast while you have room to retreat. At low HP the cost falls while the shield stays just as strong.',
    ultimate:'Cast before your E shield runs out. Missing HP makes your new shield stronger.',
    dash:'Apply Bleed first, then dash through the group again to gain Blood Shield.',
    paths:['Stay below half HP and bank Debt for stronger blades.','Use E and repeated Bleed ticks to keep the shield up.'],
    eRank:'Cuts the current cooldown to at most 1s. Future casts keep the 16s base cooldown and 30% HP cost.',
    qRank:'Mastery leaves the shield unchanged. Missing HP and Last Rites strengthen it. Sanguine Reservoir boosts recovery.',
    growth:'+1 ATK · +7 Max HP'
  },
  remielle:{
    weapon:'Trigger Lumox in a group so the feathers can find nearby targets. Cast Q before your Light Crystals fly away.',
    style:'Finish weaker enemies for Light Crystals, then spend your Void Bursts on the next group.',
    basic:'Lumine feathers',passive:'Light Crystals',
    normal:'Stay on one target until Lumox triggers and you gain a Void Burst.',
    trigger:'Cast Q within 3s of a kill to use the crystal’s damage bonus.',
    skill:'Fly past a group under cover of the shield while light strikes hit nearby enemies.',
    ultimate:'Keep firing at affected targets for the next 8s to trigger stronger Lumox hits.',
    dash:'Dash near enemies with 2 or 3 Lumine stacks to trigger Lumox with the enhanced dash.',
    paths:['Stay in Prism Flight longer and add more seeking feathers.','Save Void Bursts and Light Crystals for a stronger Radiant Finale.'],
    eRank:'Each rank adds 1.1s of flight and makes repeated light strikes faster and stronger.',
    qRank:'Each rank strengthens the opening hit and damage over time from Void Bursts.',
    growth:'+0.8 ATK · +7 Max HP'
  },
  nova:{
    weapon:'Before your fifth attack, draw the group close to the nearest enemy. You take less damage while the singularity lasts.',
    style:'Weaken priority targets with Rend, then pull enemies together for a stronger collapse.',
    basic:'Twin beams',passive:'Aether Rend',
    normal:'Line up several enemies so each beam can pierce the row.',
    trigger:'At 10 stacks, the target loses half its ATK and takes 50% more damage.',
    skill:'Keep enemies trapped for the full 5s, or launch early to hit a distant group.',
    ultimate:'Pull in as many different enemies as possible. Collapse early if the blast will finish the fight.',
    dash:'Pull enemies into line for a beam. The enhanced dash slows them so they stay together.',
    paths:['Feed smaller wells and Instability into a bigger final collapse.','Deal more damage on collapse and trigger a second implosion.'],
    eRank:'Each rank widens the field slightly and increases pulse and collapse damage.',
    qRank:'Ranks increase both the sustained damage and the final explosion.',
    growth:'+0.8 ATK · +6 Max HP'
  }
};

for(const [id,tips] of Object.entries(coreTactics)){
  if(id!=='vengeance')tips.qRank+=' Ultimate damage multiplier +18% per rank.';
  if(id!=='nature'&&id!=='vengeance')tips.eRank+=' Each rank cuts 1.5s from the base cooldown.';
}
