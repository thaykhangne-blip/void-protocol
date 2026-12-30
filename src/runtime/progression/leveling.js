function clearToast(){toastTimer=0;toastPriority=0;const t=$('toast');if(t){t.classList.remove('show');t.textContent='';}}

function notify(){clearToast()}

function addEnergy(amount){
  if(core?.id==='nova'&&amount>0&&blackSunActive())return 0;
  const before=energy;
  energy=Math.max(0,Math.min(100,energy+amount));
  if(energy-before<amount&&amount>0)notify('ULTIMATE ENERGY AT CAP · 100');
  updateUI();
  return energy-before;
}

function addShards(amount){
  const gain=Math.max(0,Math.floor(amount*(1+.10*Math.min(3,player?.salvageDividend||0))));
  shards=Math.max(0,shards+gain);
  updateUI();
  return shards;
}

function xpRequired(lv){return Math.floor(30+lv*18+Math.max(0,lv-4)*5)}

function applyCoreEvolution(lv){
  if(!player||![5,10,15,20].includes(lv))return null;
  player.evolutions=player.evolutions||[];
  if(player.evolutions.some(e=>e.level===lv))return null;
  const id=core?.id||'ember';
  let name='',desc='';
  if(id==='ember'){
    if(lv===5){
      player.burnMult=(player.burnMult||1)*1.30;
      name='CINDERHEART';
      desc='Burn damage increased by 30%, including Ring of Fire and other burn sources.'
    }
    if(lv===10){
      player.burnSplash=true;
      name='ASHFALL';
      desc='Burning enemies explode on defeat, damaging and igniting nearby enemies.'
    }
    if(lv===15){player.phoenixHeal=3;name='PHOENIX FURNACE';desc='Defeating a burning enemy restores 3 HP.'}
    if(lv===20){player.infernoCrown=true;name='INFERNO CROWN';desc='Deal 20% more damage to burning enemies.'}
  }else if(id==='frost'){
    if(lv===5){player.frostSlowDuration=2.4;name='PERMAFROST';desc='Ice hits slow enemies for 50% longer.'}
    if(lv===10){
      player.glacialBastion=true;
      name='GLACIAL BASTION';
      desc='When your emergency ward activates, freeze enemies within 120 px for 2s.'
    }
    if(lv===15){player.shatterglass=true;name='SHATTERGLASS';desc='Deal 15% more damage to slowed enemies.'}
    if(lv===20){player.absoluteZero=true;player.frostSlowDuration=3.2;name='ABSOLUTE ZERO';desc='Slow lasts 3.2s.'}
  }else if(id==='nova'){
    if(lv===5){
      player.aetherStasisBonus=(player.aetherStasisBonus||0)+.6;
      name='AETHER: EVENT HORIZON';
      desc='Event Horizon stasis lasts 0.6s longer before the singularity begins moving.'
    }
    if(lv===10){
      player.aetherCollapsePerCaptureBonus=(player.aetherCollapsePerCaptureBonus||0)+.12;
      name='AETHER: SINGULARITY AMPLIFIER';
      desc='Collapse damage gains +12% per additional enemy caught, up to +60%.'
    }
    if(lv===15){
      player.aetherSlowFieldRank=1;
      name='AETHER: GRAVITATIONAL RESONANCE';
      desc='Enemies hit by Aether field pulses are slowed by 20% for 1.2s.'
    }
    if(lv===20){
      player.aetherAftershockRank=1;
      name='AETHER: BLACK SUN AFTERSHOCK';
      desc='Black Sun collapse releases a secondary shockwave dealing 35% of collapse damage.'
    }
  }else if(id==='flash'){
    if(lv===5){
      player.flashChainPower=(player.flashChainPower||1)*1.10;
      name='ARC CONDUCTOR';
      desc='Lightning chain hits deal 10% more damage.'
    }
    if(lv===10){
      player.flashStunDurationBonus=(player.flashStunDurationBonus||0)+.20;
      name='STATIC CHARGE';
      desc='Static Shock stuns last 20% longer.'
    }
    if(lv===15){
      player.capacitorSurge=true;
      name='CAPACITOR SURGE';
      desc='Critical primary bolts stun each chain target for 0.5s.'
    }
    if(lv===20){
      player.flashQPower=(player.flashQPower||1)*1.10;
      player.flashQSpeed=(player.flashQSpeed||1)*1.15;
      name='THUNDERFIELD OVERDRIVE';
      desc='Thunderfield strikes 15% faster and deal 10% more damage.'
    }
  }else if(id==='remielle'){
    if(lv===5){
      player.luminizeMult=(player.luminizeMult||1)*1.2;
      name='PRISMATIC SNARE';
      desc='Lumox burst damage increased by 20%.'
    }
    if(lv===10){
      player.phaseFlowBonus=(player.phaseFlowBonus||0)+1.5;
      name='PRISM FLIGHT';
      desc='Daybreak Waltz lasts 1.5 seconds longer, allowing more autonomous light strikes.'
    }
    if(lv===15){
      player.prismatic=true;
      name='PRISMATIC';
      desc='Enemies carrying Lumine Buildup take 15% more damage from all your attacks.'
    }
    if(lv===20){
      player.maxVoidflares=4;
      player.luminizeMult=(player.luminizeMult||1)*1.25;
      name='LUMINOUS ARMORY';
      desc='Light swords reach their maximum size and quantity; store a fourth Void Burst and gain +25% Lumox damage.'
    }
  }else if(id==='nature'){
    if(lv===5){
      player.natureDroneCap=3;
      natureDrones=natureDrones.filter(d=>d.hp>0);
      natureDrones.forEach((d,i)=>{d.type=i===0?'support':'dps';d.maxHp=droneHull(d.type);d.hp=Math.min(d.hp,d.maxHp);});
      while(natureDrones.length<3){
        const i=natureDrones.length,type=i===0?'support':'dps',angle=i*Math.PI*2/3;
        natureDrones.push({type,x:player.x+Math.cos(angle)*24,y:player.y+Math.sin(angle)*24,hp:droneHull(type),maxHp:droneHull(type),angle,attackTimer:.25,healTimer:1,life:Infinity,boost:0});
      }
      player.natureDrones=natureDrones;
      name='ROOT NETWORK';
      desc='Immediately deploys 2 DPS drones and 1 healing support drone, raising the active drone limit to 3.'
    }
    if(lv===10){
      player.natureDroneCap=4;
      natureDrones=natureDrones.filter(d=>d.hp>0);
      natureDrones.forEach((d,i)=>{d.type=i===0?'support':'dps';d.maxHp=droneHull(d.type);d.hp=Math.min(d.hp,d.maxHp);});
      while(natureDrones.length<4){
        const i=natureDrones.length,type=i===0?'support':'dps',angle=i*Math.PI/2;
        natureDrones.push({type,x:player.x+Math.cos(angle)*24,y:player.y+Math.sin(angle)*24,hp:droneHull(type),maxHp:droneHull(type),angle,attackTimer:.25,healTimer:1,life:Infinity,boost:0});
      }
      player.natureDrones=natureDrones;
      name='SYMBIOSIS';
      desc='Immediately deploys 3 DPS drones and 1 healing support drone, raising the active drone limit to 4.'
    }
    if(lv===15){
      player.natureDpsDamageUpgrade=(player.natureDpsDamageUpgrade||0)+1;
      name='PREDATOR BLOOM';
      desc='DPS drones deal 16% more damage.'
    }
    if(lv===20){
      player.natureWorldtreeProtocol=(player.natureWorldtreeProtocol||0)+1;
      name='WORLDTREE PROTOCOL';
      desc='DPS drone attacks deal 20% more damage.'
    }
  }else if(id==='elemental'){
    if(lv===5){
      player.elementalDamageMult=(player.elementalDamageMult||1)*1.10;
      name='SPECTRUM CALIBRATION';
      desc='Elemental attacks deal 10% more damage.'
    }
    if(lv===10){
      player.elementalCooldownBonus=2;
      name='CHROMATIC TEMPEST';
      desc='Elemental Convergence cooldown reduced by 2 seconds.'
    }
    if(lv===15){
      player.elementalDamageMult=(player.elementalDamageMult||1)*1.12;
      name='CONVERGENCE';
      desc='Elemental attack damage increased by another 12%.'
    }
    if(lv===20){
      player.elementalUltMult=(player.elementalUltMult||1)*1.25;
      name='FOURFOLD CATACLYSM';
      desc='Prismatic Cataclysm’s initial burst deals 25% more damage.'
    }
  }
  if(!name)return null;
  // Every evolution grants permanent core-specific stat growth as well as its unique mechanic.
  // These are applied once because the milestone is recorded only after this block.
  let growthDesc='';
  if(id==='ember'){
    player.damage+=1;
    player.maxHp+=8;
    restoreHull(8);
    player.armor=(player.armor||0)+2;
    growthDesc='Core growth: +1 ATK, +8 Max HP (restore 8 HP), +2 DEF.';
  }else if(id==='frost'){
    player.damage+=.8;
    player.maxHp+=10;
    player.hp=Math.min(player.maxHp,player.hp+10);
    player.armor=(player.armor||0)+2;
    growthDesc='Core growth: +0.8 ATK, +10 Max HP (restore 10 HP), +2 DEF.';
  }else if(id==='nova'){
    player.damage+=.8;
    player.maxHp+=6;
    player.hp=Math.min(player.maxHp,player.hp+6);
    growthDesc='Core growth: +0.8 ATK, +6 Max HP (restore 6 HP).';
  }else if(id==='flash'){
    player.damage+=.9;
    player.maxHp+=7;
    restoreHull(7);
    growthDesc='Core growth: +0.9 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='remielle'){
    player.damage+=.8;
    player.maxHp+=7;
    player.hp=Math.min(player.maxHp,player.hp+7);
    growthDesc='Core growth: +0.8 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='elemental'){
    player.damage*=1.10;
    player.maxHp+=8;
    restoreHull(8);
    growthDesc='Core growth: +10% ATK, +8 Max HP (restore 8 HP).';
  }
  desc += ' ' + growthDesc;
  const evo={level:lv,name,desc,core:id,color:core?.color||'#fff',growth:growthDesc};
  player.evolutions.push(evo);
  player.evoTier=player.evolutions.length;
  // Evolution artwork can grow without changing the pilot’s collision radius.
  build.push('LV '+lv+' · '+name);
  burst(player.x,player.y,evo.color,22);
  return evo;
}

function showCoreEvolution(){
  if(!coreEvolutionQueue.length)return;
  const evo=coreEvolutionQueue[0];
  state='evolution';
  sfx('level');
  showModal('CORE EVOLUTION · LEVEL '+evo.level,evo.name.replace(/^AETHER: /,''),evo.desc.replace(evo.growth||'','').trim(),[
    {
      glyph:core?.glyph||'✦',
      color:evo.color,
      evolution:evo,
      title:'CONTINUE',
      action:()=>{
        coreEvolutionQueue.shift();
        if(coreEvolutionQueue.length){showCoreEvolution();return;}
        state='playing';
        updateUI();
        if(levelUpsPending>0){showLevelUp();return;}
        hideModal();
        last=performance.now();
        if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();}
        else if(pendingPortalReveal){continueAfterRoomClear();}
      }
    }
  ]);
  const modal=$('modal'),tier=evo.level/5;
  modal.classList.add('evolution-modal');
  modal.style.setProperty('--evo',evo.color);
  const stage=document.createElement('div');
  stage.className='evolution-stage';
  if(coreMedia.art?.has(core.id)){
    const canvas=document.createElement('canvas');
    canvas.id='evolutionPreview';
    canvas.width=canvas.height=224;
    canvas.dataset.tier=tier;
    canvas.setAttribute('aria-label',core.name+' · Level '+evo.level);
    stage.append(canvas);
    portraitFrame=-1;
  }
  const track=document.createElement('ol');
  track.innerHTML=[5,10,15,20].map((lv,i)=>'<li '+(lv===evo.level?'aria-current="step"':lv<evo.level?'class="attained"':'')+'>'+evolutionIcon(evo.core,i,'✦')+'<span>LV '+lv+'</span></li>').join('');
  stage.append(track);
  modal.querySelector('.deck-scroll').prepend(stage);
  if(!evo.growth||!modal.querySelector('.choice-summary'))return;
  const growth=document.createElement('span');
  growth.className='evolution-growth';
  growth.textContent=evo.growth.replace(/^Core growth: /,'');
  modal.querySelector('.choice-summary').append(growth);
}

function playCoreLevelUpEffect(){
  if(!player)return;
  const x=player.x,y=player.y;
  burst(x,y,'#ffe38a',24);
  for(let i=0;i<18;i++){
    const a=(Math.PI*2*i/18)+rand(-.08,.08),speed=rand(42,105);
    pushParticle({x:x+Math.cos(a)*rand(5,player.r+4),y:y+Math.sin(a)*rand(5,player.r+4),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-18,life:rand(.45,.85),max:.85,color:i%3===0?'#fff2b0':'#ffc857',size:3,glyph:i%3===0?'✦':'+'});
  }
  skillFx.push({type:'levelUpHalo',x,y,life:.62,max:.62,color:'#ffd76a',r:player.r+10});
}

function gainXP(amount){
  xp+=amount;
  while(xp>=xpNext){
    xp-=xpNext;
    level++;
    xpNext=survival?survivalXPRequired(level):xpRequired(level);
    levelUpsPending++;
    player.maxHp+=3;
    restoreHull(5);
    player.damage+=.35;
    if(!survival||level<=20)player.armor=(player.armor||0)+1;
    if([5,10,15,20].includes(level)){
      player.damage+=1.2;
      player.maxHp+=8;
      restoreHull(8);
      const evo=applyCoreEvolution(level);
      if(evo)coreEvolutionQueue.push(evo);
    }else notify('ORB LEVEL UP · LV '+level);
  }
  updateUI();
  if((coreEvolutionQueue.length||levelUpsPending>0)&&state==='playing'){
    playCoreLevelUpEffect();
    state='levelupIntro';
    const levelingPlayer=player;
    setTimeout(()=>{
      if(player!==levelingPlayer||state!=='levelupIntro')return;
      state='playing';
      if(coreEvolutionQueue.length)showCoreEvolution();
      else if(levelUpsPending>0)showLevelUp();
    },560);
  }
}
