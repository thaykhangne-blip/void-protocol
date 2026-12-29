// Runtime bridge for the endless arena. A run is committed only on deploy,
// so backing out of core selection never discards an existing checkpoint.
let survival=null,survivalData,saveAt=0,survivalSaved=true;
try{survivalData=readSurvival(localStorage.getItem(survivalKey));}
catch{survivalData=readSurvival(null);survivalSaved=false;}

function storeSurvival(data){
 survivalData=data;
 try{
  localStorage.setItem(survivalKey,JSON.stringify(data));
  survivalSaved=true;
 }catch{survivalSaved=false;}
 return survivalSaved;
}

function saveSurvival(){
 if(!survival||!core||!player||player.hp<=0||state==='dead')return false;
 saveAt=roomTime+12;
 try{
  const payload=packArena({
   width:W,height:H,camera,run:survival,player,build,level,xp,xpNext,levelUpsPending,coreEvolutionQueue,
   shards,energy,kills,ultLevel,roomTime,spawnTimer,shootCd,dash,dashCooldown,enemies,enemyShots,
   bullets,lasers,xpDrops,elementalSummons,skillMissiles,skillFx,ultFx,featherTraps,remielleFeathersSpawnedThisRoom,
   environmentHazards,hazardSpawnTimer,hazardHitCooldown,companionCombatState,roomCombatStats,
   ultimateCinematic,clock:performance.now()
  });
  return storeSurvival({...survivalData,checkpoint:{version:1,coreId:core.id,level,time:roomTime,
   score:survivalScore(survival,roomTime),payload}});
 }catch{survivalSaved=false;return false;}
}

function startSurvival(resume=false){
 let arena=null;
 if(resume){
  try{
   const check=survivalData.checkpoint;
   arena=unpackArena(check.payload);
   if(!cores.some(c=>c.id===check.coreId))throw Error('Unknown core');
  }catch{showSurvivalMenu('Unable to load this run. Your records are still available.');return;}
 }
 survival=arena?.run||newSurvival();
 currentWorld=3;
 start(resume);
 if(!arena){
  xpNext=survivalXPRequired(level);
  return;
 }
 core=cores.find(c=>c.id===survivalData.checkpoint.coreId);
 element=nativeElementForCore(core.id);
 // The saved player already has the loadout and temporary modifiers applied.
 player=Object.assign(newPlayer(),arena.player,{core,element});
 natureDrones=player.natureDrones||[];
 Object.assign(camera,arena.camera);
 ({build,level,xp,xpNext,levelUpsPending,coreEvolutionQueue,shards,energy,kills,ultLevel,
  roomTime,spawnTimer,shootCd,dash,dashCooldown,enemies,enemyShots,bullets,lasers,xpDrops,
  elementalSummons,skillMissiles,skillFx,ultFx,featherTraps,remielleFeathersSpawnedThisRoom,
  environmentHazards,hazardSpawnTimer,hazardHitCooldown,companionCombatState,roomCombatStats,
  ultimateCinematic}=arena);
 // Carry the fraction earned on an older XP bar into the new table once.
 const required=survivalXPRequired(level);
 if(xpNext!==required){
  xp=xpNext>0?Math.min(required-1,Math.round(xp*required/xpNext)):0;
  xpNext=required;
 }
 elementalSummons=activePrismSummons(elementalSummons,core.id,ultLevel);
 for(const e of enemies)for(const key of ['companionDeathMarkUntil','echoMarkUntil']){
  if(e[key])e[key]=performance.now()+Math.max(0,e[key]-arena.clock);
 }
 locateSurvivalEvent();
 reflowRoom(arena.width,arena.height);
 saveAt=roomTime+12;
 combatStatsDirty=true;
 state='playing';
 $('phase').textContent='SURVIVAL';
 updateUI();last=performance.now();
 if(coreEvolutionQueue.length)showCoreEvolution();
 else if(levelUpsPending)showLevelUp();
 else hideModal();
}

function leaveSurvival(){
 endUltimateCinematic();
 returnBuildPanelHome();
 pausedPageNodes=null;pendingCoreSkill=false;
 survival=null;movement.clear(true);
 currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0));
 clearRoomProjectiles();
 enemies=[];portals=[];objectiveNodes=[];blackHole=null;
 natureDrones=[];elementalSummons=[];xpDrops=[];
 player=core=null;
 showSurvivalMenu();
}

function finishSurvival(){
 if(state==='dead')return;
 state='dead';movement.clear(true);sfx('defeat');
 const result={coreId:core.id,time:roomTime,wave:survival.wave,kills,level,
  score:survivalScore(survival,roomTime),combo:survival.bestCombo,bosses:survival.bosses};
 const record=result.score>survivalData.bestScore;
 storeSurvival(recordSurvival(survivalData,result));
 showSurvivalResult(result,record);
}

function spawnSurvivalPack(count,threat,boss=false){
 const wave=survival.wave;
 // Later packs increasingly cut across a moving pilot's path. Keep the
 // same approach distance and random spread, including during Frenzy.
 const intercept=!boss&&(movement.x||movement.y)&&Math.random()<threat.interceptChance;
 const direction=intercept?Math.atan2(movement.y,movement.x)+rand(-.72,.72):Math.random()*Math.PI*2;
 for(let i=0;i<count&&enemies.length<fleetSlots(blackHole);i++){
  // Packs alternate flanks. Larger screens should not buy extra seconds
  // of safety, so use a fixed approach distance with a brief warp shimmer.
  const a=direction+i*2.4+rand(-.18,.18);
  const distance=rand(340,430);
  const pool=worlds[Math.floor(Math.random()*Math.min(4,wave))].enemies;
  const roles=pool.filter(s=>({chaser:1,runner:1,shooter:2,tank:3,hunter:3,rammer:4,artillery:5,warden:6}[s.role]||1)<=wave);
  const spec=pick(roles);
  const elite=!boss&&threat.eliteChance>0&&Math.random()<threat.eliteChance;
  const hp=Math.round(threat.hp*(boss?threat.wardenHull:spec.hp*(elite?2.3:1)));
  const e={...spec,id:'horde-'+Math.random().toString(36).slice(2),
   x:player.x+Math.cos(a)*distance,y:player.y+Math.sin(a)*distance,
   role:boss?'miniboss':spec.role,type:boss?'DREAD WARDEN':spec.type,
   r:boss?24:elite?15:spec.role==='tank'?13:10,color:boss?'#ff9572':elite?'#ffd168':spec.color,
   hp,maxHp:hp,scaledAt:roomTime,isMiniBoss:boss,isElite:elite,cd:rand(1.1,1.9),
   speed:threat.speed*(boss?.86:spec.speed),
   damage:threat.damage*(boss?1.35:spec.damage)*(elite?1.3:1),
   slow:0,burn:0,frozen:0,frostStacks:0,telegraph:0,shieldHp:0,shieldMax:0,
   shieldPulse:rand(1,2),chargeTime:0,chargeWindup:0,chargeVx:0,chargeVy:0};
  enemies.push(e);
  burst(e.x,e.y,e.color,boss?26:5);
 }
}

function locateSurvivalEvent(){
 const event=survival.event;
 // Use the existing sector camera, radar, and resize path for beacons.
 objectiveNodes=event&&event.kind!=='rush'?[event]:[];
}

function openEncounter(){
 const kind=nextEncounter(survival);
 const duration={shop:shopSeconds,cache:14,relay:19,rush:14}[kind];
 const event={kind,duration,left:duration,held:0,r:kind==='shop'?106:kind==='relay'?82:40,
  ...eventPoint(player,W,H,rand(0,Math.PI*2))};
 if(kind==='shop'){
  const picks=randomPerks(levelPerks(),2);
  event.stock=picks.map((perk,i)=>({title:perk.title,cost:25+10*i+3*(survival.wave-1),sold:false}));
  event.stock.push({repair:true,title:'HULL REPAIR',cost:15,sold:false});
 }
 survival.event=event;
 survival.nextEvent=roomTime+duration+rand(10,17);
 locateSurvivalEvent();
 sfx('portal');
}

function canBuyRepair(){
 if(!player.vengeanceBloodConversion)return player.hp<player.maxHp;
 return (player.vengeanceShieldHp||0)+(player.vengeanceHealingShield||0)<1.5*player.maxHp;
}

function buySurvivalItem(index){
 const event=survival?.event;
 if(state!=='playing'||!canTrade(event,player,ultimateCinematic))return;
 const item=event.stock[index];
 if(!item||item.sold||shards<item.cost)return;
 if(item.repair){
  if(!canBuyRepair())return;
  restoreHull(Math.ceil(player.maxHp*.3));
 }else{
  const perk=levelPerks().find(o=>o.title===item.title);
  if(!perk||!perkAvailable(perk))return;
  const before=build.length;
  perk.action();
  if(build.length===before)build.push(perk.title);
 }
 item.sold=true;
 shards-=item.cost;
 sfx('level');updateUI();
 saveSurvival();
}

function tickSurvival(dt){
 const wave=waveAt(roomTime);
 if(wave>survival.wave){
  survival.wave=wave;
  if(wave%3===0)survival.bossPending=true;
  // A full screen of early enemies cannot freeze the difficulty curve.
  const now=pressure(roomTime);
  for(const e of enemies){
   // A fresh spawn just before the wave changes has already received
   // most of this increase. Older checkpoints lack the sample time.
   const before=pressure(e.scaledAt??Math.max(0,roomTime-waveSeconds));
   e.scaledAt=roomTime;
   e.speed*=now.speed/before.speed;
   e.damage*=now.damage/before.damage;
   if(Number.isFinite(e.aetherBaseDamage))e.aetherBaseDamage*=now.damage/before.damage;
  }
  if(player.repairMatrix)restoreHull(8*Math.min(3,player.repairMatrix));
  addShards(12);
  spawnTimer=0;
 }
 if(!survival.event&&roomTime>=survival.nextEvent)openEncounter();
 const event=survival.event;
 if(event){
  const outcome=updateEvent(event,dt,dist(player,event)<=event.r);
  if(outcome==='secured'){
   const rescue=event.kind==='relay';
   survival.events++;
   survival.eventScore+=rescue?450:200;
   survival.notice={text:rescue?'RESCUED · +450 PTS':'SALVAGE · +200 PTS',until:roomTime+2.4};
   addShards(rescue?45:30);
   addEnergy(rescue?35:15);
   if(rescue)restoreHull(Math.ceil(player.maxHp*.25));
   else for(const orb of xpDrops){orb.x=player.x;orb.y=player.y;}
   burst(event.x,event.y,'#84ffd4',28);sfx('level');
  }
  if(outcome!=='active'){
   survival.event=null;
   locateSurvivalEvent();
  }
 }
 spawnTimer-=dt;
 if(spawnTimer<=0){
  const threat=pressure(roomTime);
  const capacity=Math.min(threat.cap+(event?.kind==='rush'?6:0),fleetSlots(blackHole));
  let bossActive=enemies.some(e=>e.isMiniBoss);
  if(survival.bossPending&&enemies.length<fleetSlots(blackHole)&&!bossActive){
   spawnSurvivalPack(1,threat,true);
   survival.bossPending=false;bossActive=true;
  }
  // Keep a slot free for the next Warden even if no one has died.
  const free=Math.min(capacity,fleetSlots(blackHole)-(bossActive?0:1))-enemies.length;
  if(free>0)spawnSurvivalPack(Math.min(free,threat.batch),threat);
  spawnTimer=threat.interval*(event?.kind==='rush'?.45:1);
 }
}

function checkpointSurvivalOnHide(){
 if(survival&&core&&player&&state!=='dead')saveSurvival();
}
window.addEventListener('pagehide',checkpointSurvivalOnHide);
