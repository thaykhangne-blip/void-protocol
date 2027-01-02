function clearToast(){toastTimer=0;toastPriority=0;const t=$('toast');if(t){t.classList.remove('show');t.textContent='';}}

function notify(){clearToast()}

function addEnergy(amount){
  if(core?.id==='nova'&&amount>0&&blackSunActive())return 0;
  const before=energy;
  energy=Math.max(0,Math.min(100,energy+amount));
  if(energy-before<amount&&amount>0)notify('ENERGY FULL');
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

function applyStartingRank(rank){
  for(let tier=1;tier<=Math.min(4,rank);tier++){
    const evo=applyCoreEvolution(tier*5);
    if(evo?.level===10&&!player.path)coreEvolutionQueue.push(evo);
  }
}

function applyCoreEvolution(lv){
  if(!player||![5,10,15,20].includes(lv))return null;
  player.evolutions=player.evolutions||[];
  if(player.evolutions.some(e=>e.level===lv))return null;
  const id=core?.id||'ember';
  const [title,detail]=evolutionStep(id,lv,player.path);
  let name=title.toUpperCase(),desc=detail;
  player.ascension=lv;
  if(lv===20)energy=100;
  if(id==='ember'&&lv===5)player.burnMult=(player.burnMult||1)*1.30;
  if(id==='frost'){
    if(lv===5)player.frostSlowDuration=2.4;
    if(lv===10)player.glacialBastion=true;
  }
  if(id==='flash'&&lv===15)player.capacitorSurge=true;
  if(id==='remielle'&&lv===20)player.maxVoidflares=4;
  if(id==='nature'&&lv<=10){
    player.natureDroneCap=lv===5?3:4;
    natureDrones=natureDrones.filter(d=>d.hp>0);
    for(let i=0;i<player.natureDroneCap;i++){
      const type=i?'dps':'support',maxHp=droneHull(type);
      const drone=natureDrones[i]??={x:player.x,y:player.y,hp:maxHp,attackTimer:.25,healTimer:1,life:Infinity,boost:0};
      Object.assign(drone,{type,maxHp,hp:Math.min(maxHp,drone.hp),angle:i*2*Math.PI/player.natureDroneCap});
    }
    player.natureDrones=natureDrones;
  }
  const growthDesc=applyEvolutionGrowth(player,id,restoreHull);
  desc += ' ' + growthDesc;
  const evo={level:lv,name,desc,core:id,color:core?.color||'#fff',growth:growthDesc};
  player.evolutions.push(evo);
  player.evoTier=lv/5;
  // Evolution artwork can grow without changing the pilot’s collision radius.
  build.push('LV '+lv+' · '+name);
  burst(player.x,player.y,evo.color,22);
  return evo;
}

// Preview uses an isolated stat object and never triggers combat healing.
function applyEvolutionGrowth(stats,id,heal=()=>{}){
  let growthDesc='';
  if(id==='ember'){
    stats.damage+=1;
    stats.maxHp+=8;
    heal(8);
    stats.armor=(stats.armor||0)+2;
    growthDesc='Growth · +1 ATK, +8 Max HP (restore 8 HP), +2 DEF.';
  }else if(id==='frost'){
    stats.damage+=.8;
    stats.maxHp+=10;
    stats.hp=Math.min(stats.maxHp,stats.hp+10);
    stats.armor=(stats.armor||0)+2;
    growthDesc='Growth · +0.8 ATK, +10 Max HP (restore 10 HP), +2 DEF.';
  }else if(id==='nova'){
    stats.damage+=.8;
    stats.maxHp+=6;
    stats.hp=Math.min(stats.maxHp,stats.hp+6);
    growthDesc='Growth · +0.8 ATK, +6 Max HP (restore 6 HP).';
  }else if(id==='flash'){
    stats.damage+=.9;
    stats.maxHp+=7;
    heal(7);
    growthDesc='Growth · +0.9 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='remielle'){
    stats.damage+=.8;
    stats.maxHp+=7;
    stats.hp=Math.min(stats.maxHp,stats.hp+7);
    growthDesc='Growth · +0.8 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='vengeance'||id==='corvus'){
    stats.damage+=1;
    stats.maxHp+=7;
    if(id==='vengeance')stats.hp=Math.min(stats.maxHp,stats.hp+7);
    growthDesc=id==='corvus'?'Growth · +1 ATK, +7 Max HP.':'Growth · +1 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='elemental'){
    stats.damage*=1.055;
    stats.maxHp+=8;
    heal(8);
    growthDesc='Growth · +5.5% ATK, +8 Max HP (restore 8 HP).';
  }
  return growthDesc;
}

// Old checkpoints keep every earned bonus. Grant only the new abilities
// and the missing choice, without applying permanent growth a second time.
function restoreAscension(){
  player.ascension=Math.min(20,Math.max(Math.floor(level/5),player.evoTier||0)*5);
  player.evoTier=Math.max(player.evoTier||0,player.ascension/5);
  if(player.ascension>=10&&!player.path&&!coreEvolutionQueue.some(e=>e.level===10)){
    coreEvolutionQueue.unshift({level:10,core:core.id,color:core.color});
  }
}

function showCoreEvolution(){
  if(!coreEvolutionQueue.length)return;
  const evo=coreEvolutionQueue[0];
  state='evolution';
  sfx('level');
  const advance=()=>{
    coreEvolutionQueue.shift();
    if(coreEvolutionQueue.length){showCoreEvolution();return;}
    state='playing';
    updateUI();
    if(levelUpsPending>0){showLevelUp();return;}
    if(player.routeFork){restoreRouteFork();return;}
    hideModal();
    last=performance.now();
    if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();}
    else if(pendingPortalReveal){pendingPortalReveal=false;showPortals();}
  };
  const choose=evo.level===10&&!player.path;
  const spec=ascensions[evo.core];
  const pathLabel=name=>spec.pathLabels?.[name]??name;
  const choices=choose?spec.paths.map(([name,effect,next],i)=>({
    title:pathLabel(name).toUpperCase(),color:evo.color,desc:effect,pathBonus:next,bonusActive:player.ascension>=15,
    evolution:{core:evo.core,level:i?20:5},
    action:()=>{
      player.path=name;
      if(name==='Wildfire')player.burnSplash=true;
      if(name==='Seraph')player.phaseFlowBonus=(player.phaseFlowBonus||0)+1.5;
      build.push('PATH · '+pathLabel(name));
      advance();
    }
  })):[{title:'CONTINUE',color:evo.color,evolution:evo,action:advance}];
  const [title,detail]=evolutionStep(evo.core,evo.level,player.path);
  const desc=choose?'Your path lasts for this run.':highlightEffectNumbers(detail)+(evo.level===20?' Energy restored to 100%.':'');
  const stageLevel=choose?Math.max(evo.level,player.ascension):evo.level;
  const heading=choose?'CHOOSE YOUR PATH':evo.level===15&&player.path?pathLabel(player.path)+' · Ascension':title;
  showModal(core.name+' · EVOLUTION '+stageLevel/5+' / 4',heading.toUpperCase(),desc,choices);
  const modal=$('modal');
  modal.classList.add('evolution-modal');
  if(choose)modal.classList.add('path-modal');
  modal.style.setProperty('--evo',evo.color);
  const stage=document.createElement('div');
  stage.className='evolution-stage';
  if(coreMedia.art?.has(core.id)){
    const canvas=document.createElement('canvas');
    canvas.id='evolutionPreview';
    canvas.width=canvas.height=224;
    canvas.dataset.tier=stageLevel/5;
    canvas.setAttribute('aria-label',core.name+' · Evolution '+stageLevel/5);
    stage.append(canvas);
    portraitFrame=-1;
  }
  const track=document.createElement('ol');
  track.innerHTML=[5,10,15,20].map((lv,i)=>'<li '+(lv===stageLevel?'aria-current="step"':lv<stageLevel?'class="attained"':'')+'>'+evolutionIcon(evo.core,i,'✦')+'<span>LV '+lv+'</span></li>').join('');
  stage.append(track);
  modal.querySelector('.deck-scroll').prepend(stage);
  if(!evo.growth||!modal.querySelector('.choice-summary'))return;
  const growth=document.createElement('span');
  growth.className='evolution-growth';
  for(const bonus of evo.growth.replace(/^Growth · /,'').replace(/\.$/,'').split(', ')){
    const chip=document.createElement('span');
    chip.textContent=bonus;
    growth.append(chip);
  }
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
    }else notify('CORE LEVEL '+level);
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
