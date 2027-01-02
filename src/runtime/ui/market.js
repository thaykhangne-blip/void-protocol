function forgeOptions(){
  const owned=[];
  const add=(id,title,glyph,color,rank,maxRank,cost,desc,apply)=>{
    if(rank>0&&rank<maxRank&&perkAvailable({title}))owned.push({id,title,glyph,color,rank,maxRank,cost:cost+rank*20,desc,apply})
  };
  for(const p of createGeneralPerks()){
    const rank=Number(p.rank?.()||0),max=Number(typeof p.maxRank==='function'?p.maxRank():p.maxRank??99);
    if(rank>0&&rank<max)add(p.id,p.title,p.glyph,p.color,rank,max,30,p.desc,()=>p.action());
  }
  const count=n=>buildCount(n.toUpperCase());
  add('overcharged','OVERCHARGED PHOTONS','✦','#ffe38a',perkRank('OVERCHARGED PHOTONS'),5,35,'Gain 2.2 ATK.',()=>{player.damage+=2.2;build.push('Overcharged Photons')});
  add('predictive','PREDICTIVE TARGETING','◎','#d2a0ff',perkRank('PREDICTIVE TARGETING'),10,30,'Critical chance +5% per rank.',()=>{
    player.predictiveTargetingRank=Math.min(10,(player.predictiveTargetingRank||0)+1);
    player.critChance=perkStat(player.critChance||0,.05,.75);
    build.push('Predictive Targeting')
  });
  add('plating','REACTIVE PLATING','⬡','#83ffc5',perkRank('REACTIVE PLATING'),5,35,core.id==='corvus'?'+18 Max HP.':'Gain 18 Max HP and heal 18 HP.',()=>{player.maxHp+=18;restoreHull(18);build.push('Reactive Plating')});
  add('cycle','ACCELERATED CYCLE','»','#72f6ff',perkRank('ACCELERATED CYCLE'),5,35,'Attack 15% faster.',()=>{boostAttackRate(player,1.15);build.push('Accelerated Cycle')});
  add('ultimate','ULTIMATE MASTERY','✹','#c29aff',ultLevel,5,40,coreTactics[core.id].qRank,()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)});
  add('piercing','PIERCING PHOTONS','↠','#9deaff',player.pierce||0,4,35,'Shots pierce one additional enemy per rank.',()=>{player.pierce=Math.min(4,(player.pierce||0)+1);build.push('Piercing Photons')});
  add('siphon','VOID SIPHON','♥','#ff79b8',Math.floor((player.lifeSiphon||0)/2),5,35,'Heal 2 HP per rank on kill. Cooldown: 0.5s.',()=>{player.lifeSiphon=(player.lifeSiphon||0)+2;build.push('Void Siphon')});
  add('sidecannons','SIDE CANNONS','⊣','#72f6ff',player.sideCannons||0,2,50,core?.id==='flash'?flashCannonDescription:core?.id==='corvus'?phantomDescription:'Add 2 side cannons per rank. Aether gains 1 beam per rank. Auralis fires light lances.',()=>{player.sideCannons=Math.min(2,(player.sideCannons||0)+1);build.push('Side Cannons')});
  add('missiles','MISSILE SALVO','➤','#d2a0ff',player.autoMissiles||0,3,55,'Launch homing missiles more frequently.',()=>{
    player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);
    player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1);
    build.push('Missile Salvo '+player.autoMissiles)
  });
  add('ricochet','RICOCHET CIRCUIT','↗','#ff9ed8',player.ricochet||0,3,50,'Attacks bounce to additional nearby enemies.',()=>{player.ricochet=Math.min(3,(player.ricochet||0)+1);build.push('Ricochet Circuit')});
  add('chain','CHAIN LIGHTNING','ϟ','#ffe875',player.chainLightning||0,3,50,'Chain attacks jump to additional enemies.',()=>{player.chainLightning=Math.min(3,(player.chainLightning||0)+1);build.push('Chain Lightning')});
  add('critical','CRITICAL PAYLOAD','✹','#ffe875',perkRank('CRITICAL PAYLOAD'),7,35,'Critical hits deal 25% more damage.',()=>{player.critDamage=(player.critDamage||1.8)+.25;build.push('Critical Payload')});
  add('salvage','SALVAGE PROTOCOL','⬡','#ffe38a',player.shardBonus||0,5,30,'Gain additional Void Shards from enemy kills.',()=>{player.shardBonus=(player.shardBonus||0)+1;build.push('Salvage Protocol')});
  return owned;
}

function buildCount(label){return build.filter(x=>x.toUpperCase().includes(label.toUpperCase())).length}

function marketRank(id){
  switch(id){
  case'repair':return 0;
  case'damage':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');
  case'rate':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');
  case'hull':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');
  case'resonance':return perkRank('CORE RESONANCE');
  case'sidecannons':return player.sideCannons||0;
  case'missilesalvo':return player.autoMissiles||0;
  case'ultimate':return ultLevel;
  case'pierce':return player.pierce||0;
  case'siphon':return Math.floor((player.lifeSiphon||0)/2);
  case'ricochet':return player.ricochet||0;
  case'chain':return player.chainLightning||0;
  case'critpayload':return perkRank('CRITICAL PAYLOAD');
  case'salvage':return player.shardBonus||0;
  case'capacitor':return Math.floor((player.energyOnKill||0)/2);
  case'magnetar':return Math.max(0,Math.round(((player.magnet||55)-55)/45));
  case'pulse':return Math.ceil((player.pulseAura||0)/24);
  case'glass':return buildCount('GLASS CANNON');
  case'cooldown':return player?.cooldownReduction||0;
  default:return 0
  }
}

function perkRankMarkup(showMilestones=true){
  const summary=showMilestones?exclusiveBuildMarkup():'';
  const rows=[
    ...newPerks.map(p=>[p.title,player[p.field]||0,p.glyph,p.desc]),
    ['Overcharged Photons',buildCount('OVERCHARGED PHOTONS'),'✦','ATK +2.2 per rank.'],
    ['Homing Guidance',perkRank('HOMING GUIDANCE'),'◎','Basic attacks and side cannon shots home in on enemies.'],
    ['Predictive Targeting',perkRank('PREDICTIVE TARGETING'),'◎','Critical chance +5% per rank.'],
    ['Reactive Plating',buildCount('REACTIVE PLATING'),'⬡',core.id==='corvus'?'+18 Max HP per rank.':'Max HP +18 and restore 18 HP per rank.'],
    ['Reinforced Shell',buildCount('REINFORCED SHELL'),'⬢',core.id==='corvus'?'Room reward · +10 Max HP. Market · +20 Max HP.':'Room reward · +10 Max HP and restore 35 HP. Market · +20 Max HP and restore 20 HP.'],
    ['Dense Photons',buildCount('DENSE PHOTONS'),'✦','Gain 3 ATK as a room reward or 2 ATK at the Void Market.'],
    ['Accelerated Cycle',buildCount('ACCELERATED CYCLE'),'»','Attack speed +15% per rank.'],
    ['Rapid Pulsar',buildCount('RAPID PULSAR'),'ϟ','Attack speed +25% as a room reward or +18% at the Void Market.'],
    ['Kinetic Drive',buildCount('KINETIC DRIVE'),'➤','Movement speed +10% and attack speed +8% per rank.'],
    ['Ultimate Mastery',ultLevel,'✹',coreTactics[core.id].qRank],
    ['Piercing Photons',core?.id==='nova'?0:player.pierce||0,'↠','Shots pierce additional enemies.'],
    ['Void Siphon',Math.floor((player.lifeSiphon||0)/2),'♥','Heal 2 HP per rank on kill. Cooldown: 0.5s.'],
    ['Side Cannons',player.sideCannons||0,'⊣',core?.id==='flash'?flashCannonDescription:core?.id==='corvus'?phantomDescription:'Add 2 side cannons per rank. Aether gains 1 beam per rank. Auralis fires light lances.'],
    ['Missile Salvo',player.autoMissiles||0,'➤','Fire homing missiles every 5s, 3.8s or 2.8s by rank.'],
    ['Ricochet Circuit',player.ricochet||0,'↗','Attacks bounce for 65% damage. Each rank adds a bounce.'],
    ['Chain Lightning',player.chainLightning||0,'ϟ','Hits chain for 55% damage. Each rank adds a target.'],
    ['Critical Payload',perkRank('CRITICAL PAYLOAD'),'✹','Critical damage +25% per rank.'],
    ['Salvage Protocol',player.shardBonus||0,'⬡','Gain 1 extra Void Shard per kill per rank.'],
    ['Capacitor Killchain',Math.floor((player.energyOnKill||0)/2),'ϟ','Gain 2 extra energy per kill per rank.'],
    ['Magnetar Field',Math.max(0,Math.round(((player.magnet||55)-55)/45)),'◎',perkDescriptions.magnetarField],
    ['Pulse Reactor',perkRank('PULSE REACTOR'),'✺',perkDescriptions.pulseReactor],
    ['Phase Reserve',perkRank('PHASE RESERVE'),'◇','Store 1 more dash. Charges refill one at a time.'],
    ['Afterglow Capacitor',perkRank('AFTERGLOW CAPACITOR'),'✹','Recover 8 energy per rank after using your ultimate.'],
    ['Salvage Dividend',perkRank('SALVAGE DIVIDEND'),'⬡','Earn 10% more Void Shards per rank.'],
    ['Last Stand',perkRank('LAST STAND'),'♥','At 35% HP or less, deal 15% more damage per rank.'],
    ['Phase Momentum',perkRank('PHASE MOMENTUM'),'➤','Dash to gain 10% more damage per rank for 2.5s.'],
    ['Repair Matrix',perkRank('REPAIR MATRIX'),'✚','Restore 8 HP per rank after each room or Survival wave.'],
    ['Critical Battery',perkRank('CRITICAL BATTERY'),'ϟ','Critical hits restore 2 energy per rank. Cooldown: 0.4s.'],
    ['Singularity Hunter',perkRank('SINGULARITY HUNTER'),'◉','Deal 12% more damage per rank to singularities and bosses.'],
    ['Aegis Circuit',perkRank('AEGIS CIRCUIT'),'⬢','After DEF reduces a hit, take 8% less damage per rank.'],
    ['Overclock Relay',perkRank('OVERCLOCK RELAY'),'»','Attack faster as energy builds, up to +8% speed per rank.'],
    ['Light Field',player.lightField||0,'☼','Damage nearby enemies every 0.3s. Each rank increases range and damage.'],
    ['Prism Flight: Swift Current',player.phaseFlowCadence||0,'✧','Prism Flight strikes occur 12% faster per rank.'],
    ['Prism Flight: Lasting Radiance',player.phaseFlowDuration||0,'✧','Prism Flight lasts 0.8s longer per rank.'],
    ['Prism Flight: Prism Echo',player.phaseFlowPower||0,'✧','Prism Flight strikes and every third basic attack deal 18% more damage per rank.'],
    ['Prism Flight: Multiplicity',player.phaseFlowExtraStrikes||0,'✧','Each Prism Flight pulse fires 1 extra strike per rank.'],
    ['Core Skill Mastery',player.skillLevel||0,'✦',coreTactics[core.id].eRank],
    ['Infernal Conflux',player.emberSkillRelic||0,'♨',perkDescriptions.infernalConflux],
    ['Absolute Aegis',player.frostSkillRelic||0,'❄',perkDescriptions.absoluteAegis],
    ['Black Sun Catalyst',player.novaSkillRelic||0,'◉','Black Sun lasts 0.4s longer and deals 8% more periodic damage per rank.'],
    ['Daybreak Chorus',player.remielleSkillRelic||0,'✧','Each rank adds 22% Prism Flight damage and 0.7s of flight.'],
    ['Worldtree Protocol',perkRank('NATURE: WORLDTREE PROTOCOL'),'❧','Verdant Overdrive lasts 3s longer and attack drones deal 20% more damage per rank.'],
    ['Evergreen Covenant',player.natureEvergreenCovenant?1:0,'✧','Each active drone adds 6% damage and 4% damage reduction.'],
    ['Temporal Compression',player.cooldownReduction||0,'◷','Reduce core skill, dash and Missile Salvo cooldowns by 10% per rank.'],
    ['Glass Cannon',buildCount('GLASS CANNON'),'⚔','ATK +35%, but Max HP -12 per rank.'],
    ...coreRelics.map(p=>[p.title,player[p.field]||0,p.glyph,p.desc]),
    ['Pyre Cascade',player.pyreCascade||0,'♨','Burn damage +15% per rank.'],
    ['Gravitational Lens',perkRank('AETHER: GRAVITATIONAL LENS'),'◉','Singularity fields pull ordinary enemies 18% harder per rank.']
  ];
  const active=rows.filter(([,rank])=>Number(rank)>0);
  const normalize=value=>String(value||'').replace(/^MARKET:\s*/i,'').replace(/^LV\s*\d+\s*[·:]\s*/i,'').replace(/\s+\d+$/,'').replace(/\s+/g,' ').trim().toUpperCase();
  const variants=value=>{
    const full=normalize(value);
    const tail=full.includes(':')?full.slice(full.lastIndexOf(':')+1).trim():full;
    return [...new Set([full,tail])];
  };
  const extraMap=new Map();
  for(const raw of (build||[])){
    if(/^LIGHT RESONANCE$/i.test(raw))continue;
    const label=String(raw||'').trim().replace(/^MARKET:\s*/i,'').replace(/^LV\s*\d+\s*·\s*/i,'').replace(/\s+\d+$/,'').trim();
    if(!label)continue;
    const labelVariants=variants(label);
    if(active.some(([name])=>variants(name).some(v=>labelVariants.includes(v))))continue;
    const codex=PERKCODEXDATA.find(([title])=>variants(title).some(v=>labelVariants.includes(v)));
    const display=codex?codex[0]:label;
    const key=normalize(display);
    const rank=PERK_MAX_RANK[key]?Math.min(perkRank(key),PERK_MAX_RANK[key]):0;
    if(!extraMap.has(key))extraMap.set(key,{name:display,glyph:codex?.[1]||'✦',desc:codex?.[2]||'Acquired this run.',rank:rank||'✓'});
  }
  const extras=[...extraMap.values()];
  const displayRows=[
    ...active.map(([name,rank,glyph,desc])=>({name,rank,glyph,desc,acquired:false})),
    ...extras.map(({name,rank,glyph,desc})=>({name,rank,glyph,desc,acquired:rank==='✓'}))
  ];
  if(!displayRows.length)return summary+'<div class="upgrade" style="color:#72819e">No perks acquired yet.</div>';
  const colorFor=name=>/NATURE|WORLDTREE|EVERGREEN|SYMBIOSIS|ROOT NETWORK|PREDATOR BLOOM|SEEDLING/i.test(name)?'#70e58a':/FLASH|LIGHTNING|STORM CIRCUIT|LIVE WIRE|THUNDER GOD|STATIC OVERLOAD|NERVOUS SYSTEM|CAPACITOR CASCADE/i.test(name)?'#ffe875':/EMBER|PYRE|CINDER|INFERNAL CONFLUX/i.test(name)?'#ff9b68':/FROST|CRYSTAL|AEGIS|SHATTER/i.test(name)?'#8cecff':/AURALIS|PRISM FLIGHT|DAYBREAK CHORUS|LUMINOUS WINGS/i.test(name)?'#fff1f7':/PRISMATIC OVERDRIVE|PRISM:|SPECTRUM/i.test(name)?'#899aff':/NOVA|SUPERNOVA/i.test(name)?'#c29aff':'#ffe38a';
  return summary+'<div class="perk-icon-grid">'+displayRows.map(({name,rank,glyph,desc,acquired})=>{
    const color=colorFor(name);
    const rankLabel=acquired?'Acquired this run':('rank '+rank);
    const safeName=String(name).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const safeDesc=String(desc).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    return '<div class="perk-icon-item" tabindex="0" style="--perk-color:'+color+'" aria-label="'+safeName+', '+rankLabel+'. '+safeDesc+'"><span class="perk-icon-glyph">'+perkIcon(glyph,name,core?.id)+'</span><span class="perk-icon-rank">'+rank+'</span><span class="perk-hover-card"><b>'+safeName+'</b><em>'+(acquired?'ACQUIRED':('Rank '+rank))+'</em><span>'+safeDesc+'</span></span></div>';
  }).join('')+'</div>';
}

function marketCost(baseCost,rank=0){
  const progression=survival?1+.025*(survival.wave-1):1.2+Math.max(0,room-1)*.01+Math.max(0,currentWorld)*.08;
  return Math.ceil((baseCost+rank*15)*progression)
}

function marketItems(sold=[]){
  const items=[
    {id:'repair',title:'HP REPAIR',glyph:'✚',color:'#83ffc5',cost:20,desc:'Restore 35 HP.',buy:()=>{restoreHull(35)}},
    {id:'damage',title:'DENSE PHOTONS',glyph:'✦',color:'#ffe38a',cost:35,rank:()=>marketRank('damage'),maxRank:5,desc:'ATK +2.',buy:()=>{player.damage+=2;build.push('Market: Dense photons')}},
    {id:'rate',title:'RAPID PULSAR',glyph:'»',color:'#72f6ff',cost:30,rank:()=>marketRank('rate'),maxRank:5,desc:'Attack speed +18%.',buy:()=>{boostAttackRate(player,1.18);build.push('Market: Rapid pulsar')}},
    {id:'hull',title:'REINFORCED SHELL',glyph:'⬡',color:'#83ffc5',cost:30,rank:()=>marketRank('hull'),maxRank:5,desc:core.id==='corvus'?'+20 Max HP.':'Gain 20 Max HP and restore 20 HP.',buy:()=>{player.maxHp+=20;restoreHull(20);build.push('Market: Reinforced shell')}},
    {
      id:'resonance',
      title:'AURALIS: CORE RESONANCE',
      glyph:'☼',
      color:'#fff1f7',
      cost:60,
      rank:()=>marketRank('resonance'),
      maxRank:5,
      desc:relicByTitle.get('AURALIS: CORE RESONANCE').desc,
      buy:()=>makeRunPerk(relicByTitle.get('AURALIS: CORE RESONANCE')).action()
    },
    {
      id:'sidecannons',
      title:'SIDE CANNONS',
      glyph:'⊣',
      color:'#72f6ff',
      cost:65,
      rank:()=>marketRank('sidecannons'),
      maxRank:2,
      desc:core?.id==='flash'?flashCannonDescription:core?.id==='corvus'?phantomDescription:'Add 2 side cannons per rank. Aether gains 1 beam per rank. Auralis fires light lances.',
      buy:()=>{player.sideCannons=Math.min(2,(player.sideCannons||0)+1);build.push('Side Cannons')}
    },
    {
      id:'missilesalvo',
      title:'MISSILE SALVO',
      glyph:'➤',
      color:'#d2a0ff',
      cost:70,
      rank:()=>marketRank('missilesalvo'),
      maxRank:3,
      desc:'Fire homing missiles every 5s, 3.8s or 2.8s by rank.',
      buy:()=>{
        player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);
        player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1);
        build.push('Missile Salvo '+player.autoMissiles)
      }
    },
    {
      id:'ultimate',
      title:'ULTIMATE MASTERY',
      glyph:'✹',
      color:core?.color||'#c29aff',
      cost:55,
      rank:()=>ultLevel,
      maxRank:5,
      desc:coreTactics[core.id].qRank,
      buy:()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}
    },
    {id:'pierce',title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',cost:45,rank:()=>marketRank('pierce'),maxRank:4,desc:'Shots pierce 1 more enemy.',buy:()=>{player.pierce=Math.min(4,(player.pierce||0)+1);build.push('Piercing Photons')}},
    {
      id:'siphon',
      title:'VOID SIPHON',
      glyph:'♥',
      color:'#ff79b8',
      cost:45,
      rank:()=>marketRank('siphon'),
      maxRank:5,
      desc:'Heal 2 HP per rank on kill. Cooldown: 0.5s.',
      buy:()=>{player.lifeSiphon=(player.lifeSiphon||0)+2;build.push('Void Siphon')}
    },
    {
      id:'ricochet',
      title:'RICOCHET CIRCUIT',
      glyph:'↗',
      color:'#72f6ff',
      cost:65,
      rank:()=>marketRank('ricochet'),
      maxRank:3,
      desc:'Shots bounce to 1 more enemy per rank for 65% damage.',
      buy:()=>{player.ricochet=Math.min(3,(player.ricochet||0)+1);build.push('Ricochet Circuit')}
    },
    {
      id:'chain',
      title:'CHAIN LIGHTNING',
      glyph:'ϟ',
      color:'#ffe875',
      cost:65,
      rank:()=>marketRank('chain'),
      maxRank:3,
      desc:'Hits chain to 1 more enemy per rank for 55% damage.',
      buy:()=>{player.chainLightning=Math.min(3,(player.chainLightning||0)+1);build.push('Chain Lightning')}
    },
    {
      id:'critpayload',
      title:'CRITICAL PAYLOAD',
      glyph:'✹',
      color:'#ffe38a',
      cost:55,
      rank:()=>marketRank('critpayload'),
      maxRank:7,
      desc:'Critical hits deal 25% more damage.',
      buy:()=>{player.critDamage=perkStat(player.critDamage,.25,3.5);build.push('Critical Payload')}
    },
    {id:'salvage',title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',cost:50,rank:()=>marketRank('salvage'),maxRank:5,desc:'Gain 1 extra Void Shard per kill.',buy:()=>{player.shardBonus=(player.shardBonus||0)+1;build.push('Salvage Protocol')}},
    {
      id:'capacitor',
      title:'CAPACITOR KILLCHAIN',
      glyph:'ϟ',
      color:'#c29aff',
      cost:55,
      rank:()=>marketRank('capacitor'),
      maxRank:5,
      desc:'Gain 2 extra energy per kill.',
      buy:()=>{player.energyOnKill=(player.energyOnKill||0)+2;build.push('Capacitor Killchain')}
    },
    {id:'magnetar',title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',cost:45,rank:()=>marketRank('magnetar'),maxRank:5,desc:perkDescriptions.magnetarField,buy:()=>{player.magnet=(player.magnet||55)+45;build.push('Magnetar Field')}},
    {
      id:'pulse',
      title:'PULSE REACTOR',
      glyph:'✺',
      color:'#72f6ff',
      cost:70,
      rank:()=>marketRank('pulse'),
      maxRank:8,
      desc:perkDescriptions.pulseReactor,
      buy:()=>{
        player.pulseAura=Math.min(170,(player.pulseAura||0)+24);
        player.pulseTimer=Math.min(player.pulseTimer||2.25,1);
        build.push('Pulse Reactor')
      }
    },
    {
      id:'lightfield',
      title:'LIGHT FIELD',
      glyph:'☼',
      color:'#fff0a8',
      cost:65,
      rank:()=>player.lightField||0,
      maxRank:3,
      desc:'Damage nearby enemies every 0.3s. Each rank increases range and damage.',
      buy:()=>{
        player.lightField=Math.min(3,(player.lightField||0)+1);
        player.lightFieldTimer=0;
        build.push('Light Field '+player.lightField)
      }
    },
    {
      id:'cooldown',
      title:'TEMPORAL COMPRESSION',
      glyph:'◷',
      color:'#9deaff',
      cost:55,
      rank:()=>marketRank('cooldown'),
      maxRank:3,
      desc:'Reduce core skill, dash and Missile Salvo cooldowns by 10% per rank.',
      buy:()=>{
        player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);
        build.push('Temporal Compression '+player.cooldownReduction)
      }
    },
    {
      id:'glass',
      title:'GLASS CANNON',
      glyph:'⚔',
      color:'#ff5a36',
      cost:45,
      rank:()=>marketRank('glass'),
      maxRank:3,
      desc:'ATK +35%, Max HP -12.',
      buy:()=>{
        player.damage*=1.35;
        player.maxHp=Math.max(30,player.maxHp-12);
        player.hp=Math.min(player.hp,player.maxHp);
        build.push('Glass Cannon')
      }
    }
  ];
  // Keep a sold terminal in place on reload even if the purchase capped its rank.
  // Keep existing prices and saved stock IDs. Fill gaps from both reward pools.
  const stocked=new Set(items.map(item=>item.title));
  const levels=levelPerks();
  for(const perk of [...createGeneralPerks(),...levels,...roomPerks(levels)]){
    const {title}=perk;
    if(perkOwner(title)||stocked.has(title))continue;
    stocked.add(title);
    items.push({
      ...perk,
      id:perk.id??title.toLowerCase().replaceAll(' ','-'),
      cost:perk.cost??45,
      rank:perk.rank??(()=>perkRank(title)),
      maxRank:perk.maxRank??perkMaxRank(title),
      buy:()=>grantPerk(build,perk)
    });
  }
  return items.filter(it=>sold.includes(it.id)||(perkAvailable(it)&&!(core?.id==='flash'&&it.id==='chain')));
}

// Use the same exclusive pool and effects in both reward paths. Room
// rewards retain their stronger variants of the three basic stat cards.
function roomPerks(levels=levelPerks()){
  const variants=new Set(['OVERCHARGED PHOTONS','ACCELERATED CYCLE','REACTIVE PLATING']);
  const options=levels.filter(o=>!variants.has(o.title));
  options.push(
  {title:'DENSE PHOTONS',glyph:'✦',color:'#ffe38a',desc:'ATK +3.',action:()=>player.damage+=3},
  {title:'RAPID PULSAR',glyph:'»',color:'#72f6ff',desc:'Attack speed +25%.',action:()=>boostAttackRate(player,1.25)},
  {title:'REINFORCED SHELL',glyph:'⬡',color:'#83ffc5',desc:core.id==='corvus'?'+10 Max HP.':'Restore 35 HP and gain 10 Max HP.',action:()=>{player.maxHp+=10;restoreHull(35)}},
  {title:'ARMOR MATRIX',glyph:'▦',color:'#83ffc5',desc:'Gain 8 DEF, up to 70.',action:()=>player.armor=perkStat(player.armor,8,70)},
  {
    title:'PHASE DRIVE',
    glyph:'➤',
    color:'#ff8fcb',
    desc:'Move 12% faster and reduce base dash cooldown by 0.55s.',
    action:()=>{
      player.speed*=1.12;
      player.dashPower=Math.min(3,player.dashPower+1);
    }
  }
  );
  return options;
}

function chooseUpgrade(fork){
  const pool=roomPerks();
  fork.offers??=randomPerks(pool,3).map(p=>p.title);
  return fork.offers.map(title=>pool.find(p=>p.title===title)).filter(Boolean);
}
