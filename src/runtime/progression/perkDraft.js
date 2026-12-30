function createGeneralPerks(){
  return [
    ...newPerks.filter(p=>!perkOwner(p.title)).map(makeRunPerk),
    {
      id:'homing-guidance',
      title:'HOMING GUIDANCE',
      glyph:'◎',
      color:'#d2a0ff',
      cost:70,
      maxRank:1,
      rank:()=>player?.homingProjectiles||0,
      desc:'Primary auto-attack and side-cannon projectiles steer toward a living target.',
      action:()=>{player.homingProjectiles=1;build.push('Homing Guidance')}
    },
    {
      id:'phase-reserve',
      title:'PHASE RESERVE',
      glyph:'◇',
      color:'#9deaff',
      cost:65,
      maxRank:1,
      rank:()=>player?.extraDashChargeRank||0,
      desc:'Gain one extra dash charge. Charges recharge one at a time.',
      action:()=>{
        player.extraDashChargeRank=1;
        player.dashCharges=Math.min(2,(player.dashCharges||0)+1);
        build.push('Phase Reserve')
      }
    },
    {
      id:'afterglow-capacitor',
      title:'AFTERGLOW CAPACITOR',
      glyph:'✹',
      color:'#c29aff',
      cost:60,
      maxRank:3,
      rank:()=>player?.afterglowCapacitor||0,
      desc:'Your ultimate refunds 8 energy per rank after use.',
      action:()=>{
        player.afterglowCapacitor=Math.min(3,(player.afterglowCapacitor||0)+1);
        build.push('Afterglow Capacitor '+player.afterglowCapacitor)
      }
    },
    {
      id:'salvage-dividend',
      title:'SALVAGE DIVIDEND',
      glyph:'⬡',
      color:'#ffe38a',
      cost:45,
      maxRank:3,
      rank:()=>player?.salvageDividend||0,
      desc:'Collect 10% more Void Shards per rank.',
      action:()=>{
        player.salvageDividend=Math.min(3,(player.salvageDividend||0)+1);
        build.push('Salvage Dividend '+player.salvageDividend)
      }
    },
    {
      id:'last-stand',
      title:'LAST STAND',
      glyph:'♥',
      color:'#ff79b8',
      cost:55,
      maxRank:2,
      rank:()=>player?.lastStand||0,
      desc:'Deal 15% more damage per rank while at or below 35% HP.',
      action:()=>{player.lastStand=Math.min(2,(player.lastStand||0)+1);build.push('Last Stand '+player.lastStand)}
    },
    {
      id:'phase-momentum',
      title:'PHASE MOMENTUM',
      glyph:'➤',
      color:'#72f6ff',
      cost:60,
      maxRank:2,
      rank:()=>player?.phaseMomentumRank||0,
      desc:'After dashing, deal 10% more damage per rank for 2.5s.',
      action:()=>{
        player.phaseMomentumRank=Math.min(2,(player.phaseMomentumRank||0)+1);
        build.push('Phase Momentum '+player.phaseMomentumRank)
      }
    },
    {
      id:'repair-matrix',
      title:'REPAIR MATRIX',
      glyph:'✚',
      color:'#83ffc5',
      cost:50,
      maxRank:3,
      rank:()=>player?.repairMatrix||0,
      desc:survival?'Restore 8 HP per rank after each wave.':'Restore 8 HP per rank when you leave a cleared room.',
      action:()=>{
        player.repairMatrix=Math.min(3,(player.repairMatrix||0)+1);
        build.push('Repair Matrix '+player.repairMatrix)
      }
    },
    {
      id:'critical-battery',
      title:'CRITICAL BATTERY',
      glyph:'ϟ',
      color:'#ffe875',
      cost:55,
      maxRank:3,
      rank:()=>player?.criticalBattery||0,
      desc:'Critical hits grant 2 Ultimate Energy per rank, at most once every 0.4s.',
      action:()=>{
        player.criticalBattery=Math.min(3,(player.criticalBattery||0)+1);
        build.push('Critical Battery '+player.criticalBattery)
      }
    },
    {
      id:'singularity-hunter',
      title:'SINGULARITY HUNTER',
      glyph:'◉',
      color:'#c29aff',
      cost:70,
      maxRank:3,
      rank:()=>player?.singularityHunter||0,
      desc:'Deal 12% more damage per rank to singularities and bosses.',
      action:()=>{
        player.singularityHunter=Math.min(3,(player.singularityHunter||0)+1);
        build.push('Singularity Hunter '+player.singularityHunter)
      }
    },
    {
      id:'aegis-circuit',
      title:'AEGIS CIRCUIT',
      glyph:'⬢',
      color:'#8cecff',
      cost:55,
      maxRank:3,
      rank:()=>player?.aegisCircuit||0,
      desc:'Reduce incoming damage by 8% per rank, after DEF.',
      action:()=>{
        player.aegisCircuit=Math.min(3,(player.aegisCircuit||0)+1);
        build.push('Aegis Circuit '+player.aegisCircuit)
      }
    },
    {
      id:'overclock-relay',
      title:'OVERCLOCK RELAY',
      glyph:'»',
      color:'#ff9ed8',
      cost:60,
      maxRank:2,
      rank:()=>player?.overclockRelay||0,
      desc:'Gain up to 8% ATK Speed per rank as Ultimate Energy fills.',
      action:()=>{
        player.overclockRelay=Math.min(2,(player.overclockRelay||0)+1);
        build.push('Overclock Relay '+player.overclockRelay)
      }
    }
  ]
}

function levelPerks(){
  const options=[
    ...newPerks.filter(p=>perkOwner(p.title)===core?.id).map(makeRunPerk),
    ...coreRelics.filter(p=>perkOwner(p.title)===core?.id).map(makeRunPerk),
    {title:'OVERCHARGED PHOTONS',glyph:'✦',color:'#ffe38a',desc:'ATK +2.2.',action:()=>player.damage+=2.2},
    {
      title:'PREDICTIVE TARGETING',
      glyph:'◎',
      color:'#72f6ff',
      desc:`Crit Chance +5% (rank ${perkRank('PREDICTIVE TARGETING')}/10 → ${Math.min(10,perkRank('PREDICTIVE TARGETING')+1)}/10).`,
      action:()=>{
        player.predictiveTargetingRank=Math.min(10,(player.predictiveTargetingRank||0)+1);
        player.critChance=perkStat(player.critChance||0,.05,.75)
      }
    },
    {title:'REACTIVE PLATING',glyph:'⬡',color:'#83ffc5',desc:'+18 Max HP and restore 18 HP.',action:()=>{player.maxHp+=18;restoreHull(18)}},
    {title:'ACCELERATED CYCLE',glyph:'»',color:'#c29aff',desc:'ATK Speed +15%.',action:()=>boostAttackRate(player,1.15)},
    {title:'KINETIC DRIVE',glyph:'➤',color:'#ff8fcb',desc:'Movement Speed +10%; ATK Speed +8%.',action:()=>{player.speed*=1.1;boostAttackRate(player,1.08)}},
    {
      title:'ULTIMATE MASTERY',
      glyph:'✹',
      color:core?.color||'#c29aff',
      desc:`Rank ${ultLevel}/5 → ${Math.min(5,ultLevel+1)}/5 · Ultimate damage +18% per rank.`,
      action:()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}
    },
    {title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',desc:'Shots pierce one additional enemy.',action:()=>player.pierce=Math.min(4,(player.pierce||0)+1)},
    {title:'VOID SIPHON',glyph:'♥',color:'#ff79b8',desc:'Kills restore 2 HP per rank, at most once every 0.5s.',action:()=>player.lifeSiphon=(player.lifeSiphon||0)+2},
    {
      title:'SIDE CANNONS',
      glyph:'⊣',
      color:core?.id==='nova'?'#fff0a6':'#72f6ff',
      desc:core?.id==='nova'?`TWIN CANNON RANK ${(player.sideCannons||0)+1}/2 · Aether fires +1 extra beam per rank (2 → 3 → 4 beams).`:`RANK ${(player.sideCannons||0)+1}/2 · Adds two small, glowing companion stars per rank, matching your core color; rank 2 gives four stars.`,
      action:()=>player.sideCannons=Math.min(2,(player.sideCannons||0)+1)
    },
    {
      title:'MISSILE SALVO',
      glyph:'➤',
      color:'#d2a0ff',
      desc:'Launch a homing missile every 5s. Higher ranks shorten the interval to 3.8s and 2.8s.',
      action:()=>{
        player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);
        player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1)
      }
    } ,
    {title:'RICOCHET CIRCUIT',glyph:'↗',color:'#72f6ff',desc:'Attacks bounce to nearby enemies for 65% damage. Each rank adds a bounce (max 3).',action:()=>player.ricochet=Math.min(3,(player.ricochet||0)+1)},
    {title:'CHAIN LIGHTNING',glyph:'ϟ',color:'#ffe875',desc:'Hits chain to nearby enemies for 55% damage. Each rank adds a target (max 3).',action:()=>player.chainLightning=Math.min(3,(player.chainLightning||0)+1)},
    {title:'CRITICAL PAYLOAD',glyph:'✹',color:'#ffe38a',desc:'Crit Damage multiplier +25%.',action:()=>player.critDamage=perkStat(player.critDamage,.25,3.5)},
    {title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',desc:'Gain +1 Void Shard per enemy kill.',action:()=>player.shardBonus=(player.shardBonus||0)+1},
    {title:'CAPACITOR KILLCHAIN',glyph:'ϟ',color:'#c29aff',desc:survival?'Kills give 2 extra energy. The kill energy reserve refills 1 point faster per second.':'Kills give 2 extra energy.',action:()=>player.energyOnKill=(player.energyOnKill||0)+2},
    {title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',desc:'Collect XP shards from 45 pixels farther away.',action:()=>player.magnet=(player.magnet||55)+45},
    {
      title:'PULSE REACTOR',
      glyph:'✺',
      color:'#72f6ff',
      desc:'Every 2.25s, release a damaging pulse (90px radius, 38% attack damage). Higher ranks increase range and damage.',
      action:()=>{
        player.pulseAura=Math.min(170,(player.pulseAura||0)+24);
        player.pulseTimer=Math.min(player.pulseTimer||2.25,1)
      }
    },
    {
      title:'LIGHT FIELD',
      glyph:'☼',
      color:'#fff0a8',
      desc:'Create a light field that damages nearby enemies every 0.3s. Higher ranks increase its size and damage (max 3).',
      action:()=>{
        player.lightField=Math.min(3,(player.lightField||0)+1);
        player.lightFieldTimer=0;
        build.push('Light Field '+player.lightField)
      }
    },
    {
      title:'TEMPORAL COMPRESSION',
      glyph:'◷',
      color:'#9deaff',
      desc:`Ability cooldowns -10% per rank (rank ${player.cooldownReduction||0} → ${Math.min(3,(player.cooldownReduction||0)+1)}), affecting E skill, dash, and Missile Salvo.`,
      action:()=>{
        player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);
        build.push('Temporal Compression '+player.cooldownReduction)
      }
    },
    {
      title:'CORE SKILL MASTERY',
      glyph:core?.id==='ember'?'♨':core?.id==='frost'?'❄':'➤',
      color:core?.color||'#72f6ff',
      desc:`Upgrade ${core?.id==='ember'?'Ring of Fire':core?.id==='frost'?'Crystal Ascendancy':core?.id==='remielle'?'Daybreak Waltz · Prism Flight':core?.id==='flash'?'Static Shock · Thunderfield':core?.id==='nature'?'Symbiotic Deployment · Verdant Overdrive · 2 charges':core?.id==='vengeance'?'Crimson Surge':core?.id==='nova'?'Event Horizon':'Core Skill'} (rank ${player.skillLevel||0} → ${Math.min(3,(player.skillLevel||0)+1)}): major boost to damage, duration or protection, plus shorter cooldown.`,
      action:()=>{
        player.skillLevel=Math.min(3,(player.skillLevel||0)+1);
        player.skillCooldown=Math.min(player.skillCooldown||0,1);
        build.push('Core Skill Mastery '+player.skillLevel)
      }
    },
    {title:'GLASS CANNON',glyph:'⚔',color:'#ff5a36',desc:'ATK +35%, but Max HP -12.',action:()=>{
      player.damage*=1.35;
      player.maxHp=Math.max(30,player.maxHp-12);
      player.hp=Math.min(player.hp,player.maxHp)
    }}
  ];
  const coreSignaturePerks={
    ember:{title:'EMBER: CINDER MARK',glyph:'♨',color:'#ff9c65',desc:'Burning enemies take 18% more damage from your attacks.',action:()=>{player.cinderMark=true;build.push('Ember: Cinder Mark')}},
    frost:{title:'FROST: SHATTER PROTOCOL',glyph:'❄',color:'#8cecff',desc:'Deal 25% more damage to frozen enemies and 10% more damage to chilled enemies.',action:()=>{player.shatterProtocol=true;build.push('Frost: Shatter Protocol')}},
    nova:{
      title:'AETHER: ORBITAL RESONANCE',
      glyph:'◉',
      color:'#fff7cf',
      desc:'Enemies inside Aether singularities take 15% more damage. Field pulses apply an extra Rend stack.',
      action:()=>{
        player.aetherOrbitalResonance=true;
        player.aetherRendPulseBonus=true;
        build.push('Aether: Orbital Resonance')
      }
    },
    'elemental':{
      title:'PRISM: SPECTRUM MASTERY',
      glyph:'◈',
      color:'#ff71cd',
      rarity:'rare',
      desc:'RARE · Elemental damage +15%. Prismatic Cataclysm burst damage +10%.',
      action:()=>{
        player.elementalSignature=true;
        player.elementalDamageMult=(player.elementalDamageMult||1)*1.15;
        player.elementalUltMult=(player.elementalUltMult||1)*1.10;
        build.push('Prism: Spectrum Mastery')
      }
    }
  };
  if(core?.id==='flash'||core?.id==='elemental'){for(let i=options.length-1;i>=0;i--)if(options[i].title==='CHAIN LIGHTNING')options.splice(i,1);}
  const signature=coreSignaturePerks[core?.id];
  if(signature&&!player[({ember:'cinderMark',frost:'shatterProtocol',nova:'aetherOrbitalResonance','elemental':'elementalSignature'})[core.id]])options.push(signature);
  // These relics are restricted to their matching core.
  const coreExclusiveAdditions={
    ember:[
      ['EMBER: ASHEN APPETITE','♥','Restore 2 HP when you defeat a burning enemy.',false,()=>{player.emberAppetite=true}],
    ],
    frost:[
      ['FROST: ZERO-POINT FRACTURE','✦','RARE · Frozen enemies take 15% more damage.',true,()=>{player.frostFractureBonus=.15}]
    ],
    nova:[
      ['AETHER: GRAVITATIONAL LENS','✦','Singularity fields pull ordinary enemies 18% harder and tighten grouping around their center.',false,()=>{player.aetherPullStrengthBonus=(player.aetherPullStrengthBonus||0)+.18}],
      ['AETHER: EVENT HORIZON','◉','Event Horizon stasis lasts 0.6s longer before the singularity begins moving.',false,()=>{player.aetherStasisBonus=(player.aetherStasisBonus||0)+.6}],
      ['AETHER: SINGULARITY AMPLIFIER','✦','Collapse damage gains +12% per enemy caught, up to +60%.',false,()=>{player.aetherCollapsePerCaptureBonus=(player.aetherCollapsePerCaptureBonus||0)+.12}],
      ['AETHER: COLLAPSING STAR','✹','RARE · Black Sun deals 20% more collapse damage to bosses and singularity cores.',true,()=>{player.aetherBossCollapseBonus=(player.aetherBossCollapseBonus||0)+.20}],
      ['AETHER: GRAVITY WELL','◉','RARE · Event Horizon moving-singularity phase lasts +0.8s per rank, up to +2.4s.',true,()=>{player.aetherWellDurationBonus=Math.min(2.4,(player.aetherWellDurationBonus||0)+.8)}],
      ['AETHER: LUMINAL OVERDRIVE','✦','RARE · Black Sun gravity field reaches 12% farther.',true,()=>{player.aetherBlackSunRadiusBonus=(player.aetherBlackSunRadiusBonus||0)+.12}],
      ['AETHER: BLACK SUN AFTERSHOCK','◉','Black Sun collapse releases a secondary shockwave dealing 35% of collapse damage.',true,()=>{player.aetherAftershockRank=1}],
      ['AETHER: GRAVITATIONAL RESONANCE','◎','Enemies hit by Aether field pulses are slowed by 20% for 1.2s.',false,()=>{player.aetherSlowFieldRank=1}]
    ],
    flash:[
      ['FLASH: OVERLOAD WINDOW','ϟ','Lightning chains deal 15% more damage.',true,()=>{player.flashChainPower=(player.flashChainPower||1)*1.15}]
    ],
    nature:[
      [
        'NATURE: SEEDLING RESERVE',
        '❧',
        'Drone charges recharge 20% faster. New drones gain 6 Max HP.',
        false,
        ()=>{
          player.natureSeedling=true;
        }
      ],
      ['NATURE: HUNTER BLOOM','✿','DPS drone attacks deal 16% more damage.',true,()=>{player.natureDpsDamageUpgrade=(player.natureDpsDamageUpgrade||0)+1}],
    ],
  };

  function makeCoreExclusivePerk(coreId,entry){
    const [title,glyph,desc,rare,effect]=entry;
    return {
      title,
      glyph,
      color:({ember:'#ff4b2e',frost:'#8cecff',nova:'#fff7cf',flash:'#ffe875',nature:'#70e58a',elemental:'#ff71cd',vengeance:'#ff304f'})[coreId],
      rarity:rare?'rare':undefined,
      desc:desc.replace(/^RARE · /,''),
      action:()=>{effect();build.push(title);updateUI();}
    };
  }

  const exclusiveCorePerks={
    flash:{
      title:'FLASH: STORM CIRCUIT',
      glyph:'ϟ',
      color:'#ffe875',
      rarity:'rare',
      desc:`RARE · +1 chain jump and +15% chain damage per rank (max 2).`,
      action:()=>{
        player.flashChainBonus=Math.min(2,(player.flashChainBonus||0)+1);
        player.flashChainPower=(player.flashChainPower||1)*1.15;
        build.push('Flash: Storm Circuit')
      }
    },
    flashStatic:{
      title:'FLASH: STATIC OVERLOAD',
      glyph:'ϟ',
      color:'#ffe875',
      desc:'Stunned enemies take 10% more damage. Static Shock heals 3 HP per enemy hit.',
      action:()=>{
        player.flashStaticOverload=true;
        player.flashStunDamageBonus=(player.flashStunDamageBonus||0)+.10;
        build.push('Flash: Static Overload')
      }
    },
    flashCascade:{
      title:'FLASH: CAPACITOR CASCADE',
      glyph:'ϟ',
      color:'#ffe875',
      desc:'A critical primary hit makes its chain deal 15% more damage and jump one extra time per rank.',
      action:()=>{
        player.flashCritChainBonus=Math.min(.30,(player.flashCritChainBonus||0)+.15);
        player.flashCritChainTargets=Math.min(2,(player.flashCritChainTargets||0)+1);
        build.push('Flash: Capacitor Cascade')
      }
    },
    flashThunder:{
      title:'FLASH: THUNDER GOD',
      glyph:'ϟ',
      color:'#ffe875',
      rarity:'rare',
      desc:'RARE · Thunderfield strikes 30% faster and deals 20% more damage.',
      action:()=>{
        player.flashQPower=(player.flashQPower||1)*1.20;
        player.flashQSpeed=(player.flashQSpeed||1)*1.30;
        build.push('Flash: Thunder God')
      }
    },
    flashNervous:{
      title:'FLASH: NERVOUS SYSTEM',
      glyph:'ϟ',
      color:'#ffe875',
      desc:'Static Shock stuns last 25% longer and stunned enemies take 10% more damage.',
      action:()=>{
        player.flashStunDurationBonus=(player.flashStunDurationBonus||0)+.25;
        player.flashStunDamageBonus=(player.flashStunDamageBonus||0)+.10;
        build.push('Flash: Nervous System')
      }
    },
    ember:{
      title:'EMBER: PYRE CASCADE',
      glyph:'♨',
      color:'#ff9c65',
      rarity:'rare',
      desc:`RARE · Burn potency +15% per rank (rank ${player.pyreCascade||0} → ${Math.min(3,(player.pyreCascade||0)+1)}).`,
      action:()=>{
        player.pyreCascade=Math.min(3,(player.pyreCascade||0)+1);
        player.burnMult=(player.burnMult||1)*1.15;
        build.push('Ember: Pyre Cascade '+player.pyreCascade)
      }
    },
    elementalCube:{
      title:'PRISM: CUBIC OVERLOAD',
      glyph:'⬢',
      color:'#ff71cd',
      desc:`Cube damage +10% and cube size +6% per rank (rank ${player.elementalCubeOverload||0} → ${Math.min(3,(player.elementalCubeOverload||0)+1)}).`,
      action:()=>{
        player.elementalCubeOverload=Math.min(3,(player.elementalCubeOverload||0)+1);
        player.elementalDamageMult=(player.elementalDamageMult||1)*1.10;
        player.elementalCubeSizeBonus=Math.min(.18,(player.elementalCubeSizeBonus||0)+.06);
        build.push('Prism: Cubic Overload '+player.elementalCubeOverload)
      }
    },
    elementalChain:{
      title:'PRISM: CHAIN REACTION',
      glyph:'ϟ',
      color:'#ffe66d',
      desc:`Lightning chains hit +1 additional enemy and deal +15% chain damage per rank (rank ${player.elementalChainReaction||0} → ${Math.min(2,(player.elementalChainReaction||0)+1)}).`,
      action:()=>{
        player.elementalChainReaction=Math.min(2,(player.elementalChainReaction||0)+1);
        player.elementalChainBonus=player.elementalChainReaction;
        player.elementalChainPower=(player.elementalChainPower||1)*1.15;
        build.push('Prism: Chain Reaction '+player.elementalChainReaction)
      }
    },
    elementalFrost:{
      title:'PRISM: FROST LATTICE',
      glyph:'❄',
      color:'#52dcff',
      desc:`Frost hits add +1 chill stack and need one fewer stack to freeze per rank (rank ${player.elementalFrostLattice||0} → ${Math.min(2,(player.elementalFrostLattice||0)+1)}).`,
      action:()=>{
        player.elementalFrostLattice=Math.min(2,(player.elementalFrostLattice||0)+1);
        player.elementalFrostBonus=player.elementalFrostLattice;
        build.push('Prism: Frost Lattice '+player.elementalFrostLattice)
      }
    },
    elementalVerdant:{
      title:'PRISM: VERDANT SWARM',
      glyph:'❧',
      color:'#70e58a',
      rarity:'rare',
      desc:`RARE · During Elemental Convergence, every Nature cube launches a salvo of 3 homing seed missiles; Verdant Swarm adds +1 missile and +5% missile damage per rank (rank ${player.elementalVerdantSwarm||0} → ${Math.min(2,(player.elementalVerdantSwarm||0)+1)}). Missiles retain 40% crit chance.`,
      action:()=>{
        player.elementalVerdantSwarm=Math.min(2,(player.elementalVerdantSwarm||0)+1);
        player.elementalMissileBonus=player.elementalVerdantSwarm;
        player.elementalMissilePower=(player.elementalMissilePower||1)*1.05;
        build.push('Prism: Verdant Swarm '+player.elementalVerdantSwarm)
      }
    },
    elementalBurn:{
      title:'PRISM: BURNING CONSTELLATION',
      glyph:'♨',
      color:'#ff4358',
      rarity:'rare',
      desc:`RARE · Fire burn damage +20% per rank (rank ${player.elementalBurningConstellation||0} → ${Math.min(2,(player.elementalBurningConstellation||0)+1)}).`,
      action:()=>{
        player.elementalBurningConstellation=Math.min(2,(player.elementalBurningConstellation||0)+1);
        player.elementalBurnPower=(player.elementalBurnPower||1)*1.20;
        build.push('Prism: Burning Constellation '+player.elementalBurningConstellation)
      }
    }
  };
  const vengeanceExclusivePerks=[
    {title:'CRIMSON: SANGUINE RESERVOIR',glyph:'⬡',color:'#ff8fa3',desc:'Blood Shield gained from damage and Sanguine Rampage is increased by 20%.',action:()=>{player.vengeanceSanguineReservoir=true;build.push('Crimson: Sanguine Reservoir');}},
    {
      title:'CRIMSON: BLOOD CONVERSION',
      glyph:'♥',
      color:'#ff304f',
      rarity:'rare',
      desc:'RARE · All healing you receive becomes Blood Shield instead of restoring HP. Shield can exceed missing HP and absorbs incoming damage.',
      action:()=>{
        player.vengeanceBloodConversion=true;
        const current=player.hp;
        player.hp=player.maxHp;
        const missing=Math.max(0,player.maxHp-current);
        player.hp=current;
        if(missing>0)grantVengeanceShield(missing,'vengeanceHealingShield');
        build.push('Crimson: Blood Conversion');
        updateUI();
      }
    },
    {
      title:'CRIMSON: RED HARVEST',
      glyph:'⟡',
      color:'#ff304f',
      rarity:'rare',
      desc:'RARE · Each rank adds 18% blade damage and grants 2% of blade damage dealt as Blood Shield.',
      action:()=>{
        player.vengeanceRedHarvest=Math.min(3,(player.vengeanceRedHarvest||0)+1);
        build.push('Crimson: Red Harvest '+player.vengeanceRedHarvest);
      }
    },
    {
      title:'CRIMSON: LAST RITES',
      glyph:'☠',
      color:'#ff7189',
      desc:'Each rank adds 0.05% damage reduction per 1% HP missing (75% cap) and 20% more starting shield for Sanguine Rampage.',
      action:()=>{
        player.vengeanceLastRites=Math.min(3,(player.vengeanceLastRites||0)+1);
        build.push('Crimson: Last Rites '+player.vengeanceLastRites);
      }
    }
  ];
  if(core?.id==='vengeance'){
    for(const perk of vengeanceExclusivePerks){
      const already=perk.title==='CRIMSON: BLOOD CONVERSION'?player.vengeanceBloodConversion:perk.title==='CRIMSON: RED HARVEST'?(player.vengeanceRedHarvest||0)>=3:perk.title==='CRIMSON: LAST RITES'?(player.vengeanceLastRites||0)>=3:perk.title==='CRIMSON: SANGUINE RESERVOIR'?player.vengeanceSanguineReservoir:false;
      if(!already)options.push(perk);
    }
  }
  for(const entry of (coreExclusiveAdditions[core?.id]||[])){const perk=makeCoreExclusivePerk(core.id,entry);if(perkAvailable(perk))options.push(perk);}
  const exclusiveCore=exclusiveCorePerks[core?.id];
  if(exclusiveCore&&perkAvailable(exclusiveCore))options.push(exclusiveCore);
  if(core?.id==='flash'){
    for(const key of ['flashStatic','flashCascade','flashThunder','flashNervous']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}
  }
  if(core?.id==='elemental'){
    for(const key of ['elementalCube','elementalChain','elementalFrost','elementalVerdant','elementalBurn']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}
  }
  const rareSkillPerks={
    ember:{
      title:'EMBER: INFERNAL CONFLUX',
      glyph:'♨',
      color:'#ff9c65',
      desc:`RARE · Ring of Fire deals +22% damage and burn DPS +4 per rank; radius +8 (rank ${player.emberSkillRelic||0} → ${Math.min(3,(player.emberSkillRelic||0)+1)}).`,
      action:()=>{
        player.emberSkillRelic=Math.min(3,(player.emberSkillRelic||0)+1);
        build.push('Ember: Infernal Conflux '+player.emberSkillRelic)
      }
    },
    frost:{
      title:'FROST: ABSOLUTE AEGIS',
      glyph:'❄',
      color:'#8cecff',
      desc:`RARE · Crystal Ascendancy lasts 0.7s longer and its frost field reaches 8 px farther per rank (rank ${player.frostSkillRelic||0} → ${Math.min(3,(player.frostSkillRelic||0)+1)}).`,
      action:()=>{
        player.frostSkillRelic=Math.min(3,(player.frostSkillRelic||0)+1);
        build.push('Frost: Absolute Aegis '+player.frostSkillRelic)
      }
    },
    nova:{
      title:'AETHER: BLACK SUN CATALYST',
      glyph:'◉',
      color:'#fff7cf',
      rarity:'rare',
      desc:`RARE · Black Sun lasts +0.4s per rank and gains +8% periodic damage per rank (rank ${player.novaSkillRelic||0} → ${Math.min(3,(player.novaSkillRelic||0)+1)}).`,
      action:()=>{
        player.novaSkillRelic=Math.min(3,(player.novaSkillRelic||0)+1);
        player.aetherBlackSunDurationBonus=(player.aetherBlackSunDurationBonus||0)+.4;
        player.aetherBlackSunDamageBonus=Math.min(.24,(player.aetherBlackSunDamageBonus||0)+.08);
        build.push('Aether: Black Sun Catalyst '+player.novaSkillRelic)
      }
    },
    remielle:{
      title:'AURALIS: DAYBREAK CHORUS',
      glyph:'✧',
      color:'#ff9ed8',
      desc:`RARE · Prism Flight strikes deal +22% damage and Daybreak Waltz lasts +0.7s per rank (rank ${player.remielleSkillRelic||0} → ${Math.min(3,(player.remielleSkillRelic||0)+1)}).`,
      action:()=>{
        player.remielleSkillRelic=Math.min(3,(player.remielleSkillRelic||0)+1);
        build.push('Auralis: Daybreak Chorus '+player.remielleSkillRelic)
      }
    }
  };
  const rareCoreSkill=rareSkillPerks[core?.id];
  if(rareCoreSkill&&perkAvailable(rareCoreSkill))options.push({...rareCoreSkill,rarity:'rare'});
  if(core?.id==='nature'){
    options.push({
      title:'NATURE: WORLDTREE PROTOCOL',
      glyph:'❧',
      color:'#70e58a',
      rarity:'rare',
      desc:`RARE · Verdant Overdrive lasts 3s longer and attack drones deal 20% more damage per rank.`,
      action:()=>{
        player.natureWorldtreeProtocol=(player.natureWorldtreeProtocol||0)+1;
        player.natureOverdriveBonus=(player.natureOverdriveBonus||0)+3;
        build.push('Nature: Worldtree Protocol '+perkRank('NATURE: WORLDTREE PROTOCOL'))
      }
    },{title:'NATURE: EVERGREEN COVENANT',glyph:'✧',color:'#70e58a',rarity:'rare',desc:'RARE · Each living drone grants +6% damage and 4% damage reduction.',action:()=>{player.natureEvergreenCovenant=true;build.push('Nature: Evergreen Covenant')}});
  }
  if(core?.id==='remielle'){
    options.push({
      title:'PRISM FLIGHT: SWIFT CURRENT',
      glyph:'✧',
      rarity:'rare',
      color:'#ff9ed8',
      desc:`Prism Flight strikes 12% faster per rank (rank ${player.phaseFlowCadence||0} → ${(player.phaseFlowCadence||0)+1}).`,
      action:()=>{
        player.phaseFlowCadence=Math.min(3,(player.phaseFlowCadence||0)+1);
        build.push('Prism Flight: Swift Current '+player.phaseFlowCadence)
      }
    },{
      title:'PRISM FLIGHT: LASTING RADIANCE',
      glyph:'✧',
      rarity:'rare',
      color:'#ffe3f4',
      desc:`Daybreak Waltz lasts 0.8 seconds longer per rank (rank ${player.phaseFlowDuration||0} → ${(player.phaseFlowDuration||0)+1}).`,
      action:()=>{
        player.phaseFlowDuration=Math.min(3,(player.phaseFlowDuration||0)+1);
        build.push('Prism Flight: Lasting Radiance '+player.phaseFlowDuration)
      }
    },{
      title:'PRISM FLIGHT: PRISM ECHO',
      glyph:'✧',
      rarity:'rare',
      color:'#ffd8f0',
      desc:`Prism Flight strikes and automatic third-attack procs deal 18% more damage per rank (rank ${player.phaseFlowPower||0} → ${(player.phaseFlowPower||0)+1}).`,
      action:()=>{
        player.phaseFlowPower=Math.min(3,(player.phaseFlowPower||0)+1);
        build.push('Prism Flight: Prism Echo '+player.phaseFlowPower)
      }
    },{
      title:'PRISM FLIGHT: MULTIPLICITY',
      glyph:'✧',
      color:'#ffb7e7',
      rarity:'rare',
      desc:`RARE · Each Prism Flight pulse launches one additional strike per rank (rank ${player.phaseFlowExtraStrikes||0} → ${Math.min(3,(player.phaseFlowExtraStrikes||0)+1)}), up to 4 strikes per pulse.`,
      action:()=>{
        player.phaseFlowExtraStrikes=Math.min(3,(player.phaseFlowExtraStrikes||0)+1);
        build.push('Prism Flight: Multiplicity '+player.phaseFlowExtraStrikes)
      }
    })
  }
  options.push(...createGeneralPerks().map(({id,cost,rank,maxRank,...perk})=>perk));
  if(player.sideCannons>=2){for(let i=options.length-1;i>=0;i--)if(options[i].title==='SIDE CANNONS')options.splice(i,1)}
  return options;
}

function showLevelUp(){
  if(levelUpsPending<=0||state!=='playing')return;
  sfx('level');
  state='levelup';
  const picks=randomPerks(levelPerks(),3);
  if(!picks.length){
    levelUpsPending--;
    notify('ALL PERKS MAXED · LEVEL BONUS RETAINED');
    if(levelUpsPending>0){state='playing';if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(coreEvolutionQueue.length){state='playing';showCoreEvolution()}else{
      hideModal();
      last=performance.now();
      if(pendingWorldComplete){pendingWorldComplete=false;completeWorld()}else if(pendingPortalReveal){continueAfterRoomClear()}else state='playing'
    }
    return
  }
  showModal('LEVEL '+level,'CHOOSE AN UPGRADE',exclusiveBuildMarkup(),picks.map(o=>({
    title:o.title,
    glyph:o.glyph,
    color:o.color,
    desc:o.desc,
    rarity:o.rarity,
    action:()=>{
      grantPerk(build,o);
      levelUpsPending--;
      updateUI();
      if(levelUpsPending>0){state='playing';if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(coreEvolutionQueue.length){state='playing';showCoreEvolution()}else{
        hideModal();
        last=performance.now();
        if(pendingWorldComplete){pendingWorldComplete=false;completeWorld()}else if(pendingPortalReveal){pendingPortalReveal=false;showPortals()}else state='playing'
      }
    }
  })));
}
