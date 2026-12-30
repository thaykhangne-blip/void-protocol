function perkRank(title){
  const t=String(title||'').toUpperCase();
  const definition=perkByTitle.get(t)||relicByTitle.get(t);
  if(definition)return player?.[definition.field]||0;
  switch(t){
  case 'OVERCHARGED PHOTONS':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');
  case 'DENSE PHOTONS':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');
  case 'ACCELERATED CYCLE':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');
  case 'RAPID PULSAR':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');
  case 'REACTIVE PLATING':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');
  case 'REINFORCED SHELL':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');
  case 'PREDICTIVE TARGETING':return Math.max(0,Math.min(10,Number(player?.predictiveTargetingRank)||0));
  case 'ULTIMATE MASTERY':return ultLevel||0;
  case 'EMBER: INFERNAL CONFLUX':return player?.emberSkillRelic||0;
  case 'FROST: ABSOLUTE AEGIS':return player?.frostSkillRelic||0;
  case 'AETHER: BLACK SUN CATALYST':return player?.novaSkillRelic||0;
  case 'AURALIS: DAYBREAK CHORUS':return player?.remielleSkillRelic||0;
  case 'EMBER: PYRE CASCADE':return player?.pyreCascade||0;
  case 'AETHER: GRAVITATIONAL LENS':return Math.round((player?.aetherPullStrengthBonus||0)/.18);
  case 'AETHER: EVENT HORIZON':
  case 'EVENT HORIZON':return Math.round((player?.aetherStasisBonus||0)/.6);
  case 'AETHER: SINGULARITY AMPLIFIER':
  case 'SINGULARITY AMPLIFIER':return Math.round((player?.aetherCollapsePerCaptureBonus||0)/.12);
  case 'AETHER: COLLAPSING STAR':return Math.round((player?.aetherBossCollapseBonus||0)/.20);
  case 'AETHER: GRAVITY WELL':return Math.round((player?.aetherWellDurationBonus||0)/.8);
  case 'AETHER: LUMINAL OVERDRIVE':return Math.round((player?.aetherBlackSunRadiusBonus||0)/.12);
  case 'AETHER: ORBITAL RESONANCE':return player?.aetherRendPulseBonus?1:0;
  case 'AETHER: BLACK SUN AFTERSHOCK':
  case 'BLACK SUN AFTERSHOCK':return player?.aetherAftershockRank||0;
  case 'AETHER: GRAVITATIONAL RESONANCE':
  case 'GRAVITATIONAL RESONANCE':return player?.aetherSlowFieldRank||0;
  case 'PRISM: CUBIC OVERLOAD':return player?.elementalCubeOverload||0;
  case 'PRISM: CHAIN REACTION':return player?.elementalChainReaction||0;
  case 'PRISM: FROST LATTICE':return player?.elementalFrostLattice||0;
  case 'PRISM: VERDANT SWARM':return player?.elementalVerdantSwarm||0;
  case 'PRISM: BURNING CONSTELLATION':return player?.elementalBurningConstellation||0;
  case 'PIERCING PHOTONS':return player?.pierce||0;
  case 'VOID SIPHON':return Math.floor((player?.lifeSiphon||0)/2);

  case 'SIDE CANNONS':return player?.sideCannons||0;
  case 'HOMING GUIDANCE':return player?.homingProjectiles||0;
  case 'MISSILE SALVO':return player?.autoMissiles||0;
  case 'RICOCHET CIRCUIT':return player?.ricochet||0;
  case 'CHAIN LIGHTNING':return player?.chainLightning||0;
  case 'CRITICAL PAYLOAD':return buildCount(t);
  case 'SALVAGE PROTOCOL':return player?.shardBonus||0;
  case 'CAPACITOR KILLCHAIN':return Math.floor((player?.energyOnKill||0)/2);
  case 'MAGNETAR FIELD':return Math.max(0,Math.round(((player?.magnet||55)-55)/45));
  case 'PULSE REACTOR':return Math.ceil((player?.pulseAura||0)/24);
  case 'LIGHT FIELD':return player?.lightField||0;
  case 'PHASE RESERVE':return player?.extraDashChargeRank||0;
  case 'AFTERGLOW CAPACITOR':return player?.afterglowCapacitor||0;
  case 'SALVAGE DIVIDEND':return player?.salvageDividend||0;
  case 'LAST STAND':return player?.lastStand||0;
  case 'PHASE MOMENTUM':return player?.phaseMomentumRank||0;
  case 'REPAIR MATRIX':return player?.repairMatrix||0;
  case 'CRITICAL BATTERY':return player?.criticalBattery||0;
  case 'SINGULARITY HUNTER':return player?.singularityHunter||0;
  case 'AEGIS CIRCUIT':return player?.aegisCircuit||0;
  case 'OVERCLOCK RELAY':return player?.overclockRelay||0;
  case 'PRISM FLIGHT: SWIFT CURRENT':return player?.phaseFlowCadence||0;
  case 'PRISM FLIGHT: LASTING RADIANCE':return player?.phaseFlowDuration||0;
  case 'PRISM FLIGHT: PRISM ECHO':return player?.phaseFlowPower||0;
  case 'PRISM FLIGHT: MULTIPLICITY':return player?.phaseFlowExtraStrikes||0;
  case 'CORE SKILL MASTERY':return player?.skillLevel||0;
  case 'GLASS CANNON':return buildCount('GLASS CANNON');
  case 'CORE RESONANCE':return player?.coreResonance||0;
  case 'ARMOR MATRIX':return buildCount(t);
  case 'NATURE: WORLDTREE PROTOCOL':return Math.min(3,Math.round((player?.natureOverdriveBonus||0)/3));
  case 'NATURE: SEEDLING RESERVE':return Number(!!player?.natureSeedling);
  case 'FLASH: STORM CIRCUIT':return player?.flashChainBonus||0;
  case 'FLASH: CAPACITOR CASCADE':return player?.flashCritChainTargets||0;
  case 'CRIMSON: RED HARVEST':return player?.vengeanceRedHarvest||0;
  case 'CRIMSON: LAST RITES':return player?.vengeanceLastRites||0;
  case 'PHASE DRIVE':return Math.min(3,buildCount('PHASE DRIVE'));
  case 'TEMPORAL COMPRESSION':return player?.cooldownReduction||0;
  default:return buildCount(t);
  }
}

// Use the shared rank table; perks without a listed cap can keep stacking.

function perkMaxRank(title){const key=String(title||'').trim().toUpperCase();return PERK_MAX_RANK[key]??Infinity}

function perkAvailable({title}){
  if(!supportsPerk(core?.id,title))return false;
  if(title==='PREDICTIVE TARGETING'&&player?.critChance>=.75)return false;
  if(title==='ARMOR MATRIX'&&player?.armor>=70)return false;
  if(title==='CRITICAL PAYLOAD'&&player?.critDamage>=3.5)return false;
  return perkRank(title)<perkMaxRank(title);
}

function randomPerks(options,count=3){
  return drawPerks(options.filter(perkAvailable),count,Math.random,equippedExclusives());
}

function makeRunPerk(p){
  const rank=()=>player[p.field]||0;
  return {
    ...p,
    color:p.color||core.color,
    id:p.field,
    rank,
    maxRank:p.max,
    cost:p.rare?75:55,
    rarity:p.rare?'rare':undefined,
    action:()=>{
      if(rank()>=p.max)return;
      player[p.field]=rank()+1;
      build.push(p.title);
    }
  };
}
